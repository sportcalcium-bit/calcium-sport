const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const context = vm.createContext({
  console, URLSearchParams, navigator: {},
  window: {location: {search: ''}},
  document: {addEventListener() {}},
  localStorage: {getItem() {return null;}, setItem() {}},
  setTimeout, clearTimeout
});
vm.runInContext(fs.readFileSync(__dirname + '/../script.js', 'utf8'), context);
const run = code => vm.runInContext(code, context);

context.fixtures = [
  ['prem-mid', 'Premier League', '2027-01-19'],
  ['france-weekend', 'Ligue 1', '2027-01-23'],
  ['germany-weekend', 'Bundesliga', '2027-01-23'],
  ['spain-weekend', 'La Liga', '2027-01-23'],
  ['italy-weekend', 'Serie A', '2027-01-23'],
  ['prem-weekend', 'Premier League', '2027-01-23']
].map(([MatchID, Competition, Date]) => ({
  MatchID, Competition, Date, HomeTeam: MatchID, Status: 'Scheduled'
}));
const expected = 'prem-mid,france-weekend,germany-weekend,spain-weekend,italy-weekend,prem-weekend';

run(`
const tiers = new Map();
for(const match of fixtures){
  const key = getMyGamesCanonicalCompetitionKey(match);
  tiers.set(key,Math.min(tiers.get(key) ?? Infinity,getMyGamesPriorityTier(match)));
}
var splitComparator=(a,b)=>compareMyGamesMatches(a,b,tiers);
`);
assert.equal(run('fixtures.slice().sort(splitComparator).map(x=>x.MatchID).join(",")'), expected);

run(`
var weekDays = {
  Monday:'2027-01-18',Tuesday:'2027-01-19',
  Wednesday:'2027-01-20',Thursday:'2027-01-21',
  Friday:'2027-01-22',Sunday:'2027-01-24'
};
var savedPlan = {weeks:{
  '2027-01-18': {
    policy:'competition-order',day:'2027-01-18',
    assignments:{
      'prem-mid':'2027-01-18','france-weekend':'2027-01-18',
      'germany-weekend':'2027-01-19','spain-weekend':'2027-01-20',
      'italy-weekend':'2027-01-21','prem-weekend':'2027-01-22'
    }
  }
}};
var reordered = buildMyGamesDayAssignment(
  fixtures,weekDays,'2027-01-18',savedPlan,splitComparator
);
`);
assert.equal(
  run('[...reordered].sort(([a,ad],[b,bd])=>ad.localeCompare(bd)||splitComparator(a,b)).map(([m])=>m.MatchID).join(",")'),
  expected
);
assert.equal(run('new Set([...reordered.values()]).size'), 5);

// Completed historical weeks remain unchanged; ordinary weeks follow the canonical country order.
run(`
var plainFixtures=fixtures.filter(m=>m.MatchID!=='prem-weekend');
var ordinary=new Map(plainFixtures.map((m,i)=>[m,MY_GAMES_PLAY_DAYS[i]]));
prioritiseMyGamesAcrossWeek(ordinary,splitComparator);
`);
assert.equal(run('[...ordinary.values()].join(",")'), 'Monday,Tuesday,Wednesday,Thursday,Friday');

run(`
var oldPlan = {weeks:{}};
var past = buildMyGamesDayAssignment(fixtures,weekDays,'2027-02-01',oldPlan,splitComparator);
`);
assert.equal(run('Object.keys(oldPlan.weeks).length'), 0);
console.log('Split midweek/weekend domestic league ordering: OK');
