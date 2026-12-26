const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const values={};
const elements=new Map();
const document={
  addEventListener(){},
  querySelectorAll(){return[]},
  getElementById(id){
    if(!elements.has(id))elements.set(id,{
      set innerHTML(value){values[id]=value},
      get innerHTML(){return values[id]||''},
      set textContent(value){values[id]=String(value)},
      get textContent(){return values[id]||''},
      classList:{toggle(){}},
      value:''
    });
    return elements.get(id);
  }
};
const ctx=vm.createContext({
  console,URLSearchParams,navigator:{},document,
  window:{location:{search:''}},
  localStorage:{getItem(){return null},setItem(){}},
  setTimeout,clearTimeout
});
vm.runInContext(fs.readFileSync(__dirname+'/../script.js','utf8'),ctx);
const run=code=>vm.runInContext(code,ctx);
run(`
appData={allMatches:[],competitions:[],site:{},myGames:[
 {MatchID:'late',Competition:'Premier League',Date:'2026-12-30',Time:'20:00',HomeTeam:'Arsenal',AwayTeam:'Liverpool',Status:'Scheduled'},
 {MatchID:'early',Competition:'Premier League',Date:'2026-12-30',Time:'12:30',HomeTeam:'Chelsea',AwayTeam:'Man Utd',Status:'Scheduled'},
 {MatchID:'prior',Competition:'Ligue 1',Date:'2026-12-29',Time:'18:00',HomeTeam:'PSG',AwayTeam:'Lille',Status:'FT',HomeScore:2,AwayScore:1},
 {MatchID:'last',Competition:'Serie A',Date:'2027-01-03',Time:'19:45',HomeTeam:'Inter',AwayTeam:'Napoli',Status:'Scheduled'}
]};
selectedDateKey='2026-12-28';
renderMyGames();
renderCalciumSport();
`);
const source=values.calciumSportList;
const headings=[...source.matchAll(/home-time-heading my-games-day-heading[\\s\\S]*?<span>([^<]+)<\\/span>/g)].map(x=>x[1]);
assert.deepEqual(headings,['Monday 28.12','Tuesday 29.12','Wednesday 30.12','Thursday 31.12','Friday 01.01','Sunday 03.01']);
assert.ok(source.indexOf('Monday 28.12')<source.indexOf('Sunday 03.01'));
assert.ok(source.indexOf('Chelsea')<source.indexOf('Arsenal'),'Calcium Sport assignments must follow real kickoff chronology');
assert.doesNotMatch(source,/calcium-sport-play-day/);
assert.match(source,/29\\.12 - 18:00/);
assert.match(source,/30\\.12 - 12:30/);
assert.match(source,/30\\.12 - 20:00/);
assert.equal(run('calciumSportWeekData.matches.length'),4);
assert.equal(run('calciumSportWeekData.plan.size'),4);
assert.equal(values.calciumSportTotalValue,'4');
assert.equal(values.calciumSportPlayedValue,'1');
assert.equal(values.calciumSportScheduledValue,'3');
assert.equal((values.calciumSportAssignments.match(/games? to play/g)||[]).length,6);
assert.ok(!source.includes('Saturday 02.01'));
assert.equal((source.match(/home-time-heading my-games-day-heading/g)||[]).length,6);
const before=run('JSON.stringify([...calciumSportWeekData.plan].map(([m,day])=>[m.MatchID,day]))');
run('renderCalciumSport()');
assert.equal(run('JSON.stringify([...calciumSportWeekData.plan].map(([m,day])=>[m.MatchID,day]))'),before,'Calendar must not reassign games');
assert.ok(values.myGamesList.includes('No games.')&&values.myGamesList.includes('Chelsea'),'Original My Games still renders');

// A cup-first My Games plan can put Jan 9-10 ahead of Jan 5-6.
// Calcium Sport must use the same daily slot counts in kickoff order.
run(`
var chronologyMatches=[
  {MatchID:'cup-9',Competition:'FA Cup',Date:'2027-01-09',Time:'17:30',Status:'Scheduled'},
  {MatchID:'cup-10',Competition:'FA Cup',Date:'2027-01-10',Time:'15:00',Status:'Scheduled'},
  {MatchID:'league-5',Competition:'Serie A',Date:'2027-01-05',Time:'19:45',Status:'Scheduled'},
  {MatchID:'league-6',Competition:'Serie A',Date:'2027-01-06',Time:'11:30',Status:'Scheduled'}
];
var originalCupPlan=new Map([
  [chronologyMatches[0],'2027-01-04'],
  [chronologyMatches[1],'2027-01-05'],
  [chronologyMatches[2],'2027-01-06'],
  [chronologyMatches[3],'2027-01-07']
]);
var calciumPlan=getCalciumSportChronologicalPlan(chronologyMatches,originalCupPlan);
`);
assert.equal(run('chronologyMatches[2] && calciumPlan.get(chronologyMatches[2])'),'2027-01-04');
assert.equal(run('calciumPlan.get(chronologyMatches[3])'),'2027-01-05');
assert.equal(run('calciumPlan.get(chronologyMatches[0])'),'2027-01-06');
assert.equal(run('calciumPlan.get(chronologyMatches[1])'),'2027-01-07');
assert.equal(run('originalCupPlan.get(chronologyMatches[0])'),'2027-01-04');
assert.equal(run('originalCupPlan.get(chronologyMatches[2])'),'2027-01-06');

console.log('Calcium Sport chronological fixture and shared assignment tests passed');
