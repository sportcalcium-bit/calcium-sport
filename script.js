const API_URL = 'https://script.google.com/macros/s/AKfycbwGK-Qg0o1UwBzU6np-y9_XA9KefEiuqGmEVax7kfT2cees6WD5zwBz4iCGHSYt5CwQ/exec';
const FIFA_RANKING_API_URL = 'https://script.google.com/macros/s/AKfycbxjq0izXvO8WSl969SpQI705fNJ5UqQsT8z8TGUWo2CxIZC5uflMaZQtM71M2feqdhSSA/exec';
const HUB_SPREADSHEET_ID = '1XpJYhVzkPLqj_xFBpUGYzY4Jn8hTmGvbFbTGJCEOKw0';
const MY_GAMES_NATIONAL_TEAMS = new Set([
  'portugal','spain','france','england','italy','netherlands',
  'germany','morocco','brazil','argentina'
]);
const MY_GAMES_CLUB_TEAMS = new Set([
  'man utd','man city','tottenham','chelsea','arsenal','liverpool',
  'juventus','inter','ac milan','napoli','as roma','lazio',
  'real madrid','barcelona','atletico madrid','psg','bayern'
]);

// Stable identities for confirmed namesakes. Names remain unchanged on screen.
const CONFIRMED_PLAYER_IDENTITIES = [{"id": "CS-P0001", "name": "Tyler Roberts", "team": "Birmingham", "position": "CAM", "fullName": "Tyler D'Whyte Roberts", "teamAliases": ["Birmingham"], "imageUrl": "https://static.flashscore.com/res/image/data/p2dqRedM-YehvUhK9.png", "note": ""}, {"id": "CS-P0002", "name": "Tyler Roberts", "team": "Wolves", "position": "RW", "fullName": "Tyler Ashley Roberts", "teamAliases": ["Wolves"], "imageUrl": "https://www.wolves.co.uk/media/of3p0g2v/roberts.jpg", "note": ""}, {"id": "CS-P0003", "name": "David López", "team": "Girona", "position": "CB", "fullName": "David López Silva", "teamAliases": ["Girona"], "imageUrl": "https://assets.laliga.com/squad/2025/t2893/p11129/2048x2048/p11129_t2893_2025_1_003_000.png", "note": ""}, {"id": "CS-P0004", "name": "David López", "team": "Mallorca", "position": "CB", "fullName": "David López Guijarro", "teamAliases": ["Mallorca"], "imageUrl": "https://media.futbolfantasy.com/thumb/400x400/v202602221844/uploads/images/jugadores/ficha/11712.png", "note": ""}, {"id": "CS-P0005", "name": "Rodri", "team": "Man City", "position": "CDM", "fullName": "Rodrigo Hernández Cascante", "teamAliases": ["Man City", "Manchester City", "Spain"], "imageUrl": "https://static.flashscore.com/res/image/data/IJ2FPQGG-zJ9Fa6T9.png", "note": ""}, {"id": "CS-P0006", "name": "Rodri", "team": "Betis", "position": "LM", "fullName": "Rodrigo Sánchez Rodríguez", "teamAliases": ["Betis", "Real Betis"], "imageUrl": "https://cdn-img.staticzz.com/img/jogadores/new/02/47/730247_rodri_sanchez_20250706002621.jpg", "note": ""}, {"id": "CS-P0007", "name": "Jacobo", "team": "Getafe", "position": "ST", "fullName": "Jacobo Alcalde Tellado", "teamAliases": ["Getafe"], "imageUrl": "", "note": "No verified portrait; use placeholder. Original ambiguous URL retained in backup."}, {"id": "CS-P0008", "name": "Jacobo", "team": "Real Madrid", "position": "CB", "fullName": "Jacobo Ramón Naveros", "teamAliases": ["Real Madrid"], "imageUrl": "https://cdn-img.staticzz.com/img/planteis/new/66/43/11686643_jacobo_ramon_20241029231256.png", "note": ""}, {"id": "CS-P0009", "name": "Arthur", "team": "Juventus", "position": "CDM", "fullName": "Arthur Henrique Ramos de Oliveira Melo", "teamAliases": ["Juventus"], "imageUrl": "https://static.flashscore.com/res/image/data/YDLmFcjl-fBCr4egh.png", "note": ""}, {"id": "CS-P0010", "name": "Arthur", "team": "Leverkusen", "position": "RB", "fullName": "Arthur Augusto de Matos Soares", "teamAliases": ["Leverkusen", "Bayer Leverkusen"], "imageUrl": "https://assets.bundesliga.com/player/dfl-obj-j01unl-dfl-clu-00000b-dfl-sea-0001k9.png", "note": ""}, {"id": "CS-P0011", "name": "Vitinha", "team": "Genoa", "position": "ST", "fullName": "Vítor Manuel Carvalho Oliveira", "teamAliases": ["Genoa", "Lecce"], "imageUrl": "https://static.sky.it/images/skysport/it/calcio/serie-a/probabili-formazioni/superscudetto/512/522479.png", "note": ""}, {"id": "CS-P0012", "name": "Vitinha", "team": "PSG", "position": "CM", "fullName": "Vítor Machado Ferreira", "teamAliases": ["PSG", "Paris SG", "Paris Saint-Germain", "Portugal"], "imageUrl": "https://static.flashscore.com/res/image/data/l67bUhGG-UuPdHetg.png", "note": ""}, {"id": "CS-P0013", "name": "Jacobo", "team": "Córdoba", "position": "RW", "fullName": "Jacobo González Rodrigáñez", "teamAliases": ["Córdoba", "Cordoba", "A Coruña"], "imageUrl": "https://www.ogol.com.br/img/jogadores/new/09/07/1320907_jacobo_gonzalez_20250805181603.jpg", "note": "Third Jacobo confirmed by user. Cup row records A Coruña; team retained as recorded."}];
let playerIdentityRegistry = CONFIRMED_PLAYER_IDENTITIES;
let playerIdentitiesLoaded = false;
let indexedIdentityRegistry=null, identityIdIndex=new Map(), identityNameIndex=new Map();
function ensureIdentityIndexes(){
  if(indexedIdentityRegistry===playerIdentityRegistry)return;
  identityIdIndex=new Map();identityNameIndex=new Map();
  for(const r of playerIdentityRegistry){
    identityIdIndex.set(r.id.toLowerCase(),r);
    for(const key of new Set([r.name,r.fullName,playerInitialSurname(r.name)].filter(Boolean).map(playerIdentityKey))){
      if(!identityNameIndex.has(key))identityNameIndex.set(key,[]);
      identityNameIndex.get(key).push(r);
    }
  }
  indexedIdentityRegistry=playerIdentityRegistry;
}
async function loadPlayerIdentities(){
  if(playerIdentitiesLoaded) return;
  try{
    const rows=tableToObjects(await loadGoogleVisualizationTable(HUB_SPREADSHEET_ID,'Player Identities'));
    const parsed=rows.filter(r=>r['Player ID']&&r['Player Name']).map(r=>({
      id:String(r['Player ID']),name:String(r['Player Name']),team:String(r.Team||''),
      position:String(r.Position||''),imageUrl:String(r['Player Image URL']||''),
      fullName:String(r['Full Name']||''),teamAliases:String(r['Team Aliases']||r.Team||'').split('|')
    }));
    // A partial or unavailable registry must not silently merge known namesakes.
    if(CONFIRMED_PLAYER_IDENTITIES.every(r=>parsed.some(p=>p.id===r.id))) playerIdentityRegistry=parsed;
  }catch(error){console.warn('Using confirmed player identity registry:',error);}
  playerIdentitiesLoaded=true;
}
function identityFromRef(ref){
  const id=String(ref||'').replace(/^@/,'').replace(/^id:/,'').toLowerCase();
  ensureIdentityIndexes();return identityIdIndex.get(id);
}
function identitiesForName(name){
  const key=playerIdentityKey(name);
  ensureIdentityIndexes();return identityNameIndex.get(key)||[];
}
function identityForPlayer(name,team=''){
  const direct=identityFromRef(name);if(direct)return direct;
  const matches=identitiesForName(name);
  if(!team)return matches.length===1?matches[0]:null;
  const teams=matches.filter(r=>[r.team,...r.teamAliases].some(t=>normaliseTeamName(t)===normaliseTeamName(team)));
  return teams.length===1?teams[0]:null;
}
function playerReference(name,team=''){
  const identity=identityForPlayer(name,team);
  return identity?'@'+identity.id:String(name||'').trim();
}
function playerDisplayName(ref){return identityFromRef(ref)?.name||String(ref||'').trim();}

let appData = null;
let playerImageLookup = new Map();
let playerTeamsLookup = new Map();
let playerAliasLookup = new Map();
let profileGlobalMatches = [];
let profileMatchesPromise = null;
let teamLogoLookup = new Map();
let activePlayerProfileName='';
let activePlayerSeason='';
const competitionDetailCache = new Map();
let currentCompetition = new URLSearchParams(window.location.search).get('competition') || '';
let currentSearch = '';
let currentGroup = '';
let currentRound = '';
let selectedDateKey = '';
let currentHomeTab = !currentCompetition && new URLSearchParams(window.location.search).get('section')==='rest-of-europe' ? 'europe' : 'allGames';
let calciumSportWeekData = null;
let expandedStats = { topScorers:false, topAssists:false, cleanSheets:false, yellowCards:false, redCards:false };
let myGamesDailyRefreshTimer = null;
const $ = id => document.getElementById(id);
function setText(id,value){
  const el = $(id);
  if(el) el.textContent = value;
}

function setHTML(id,value){
  const el = $(id);
  if(el) el.innerHTML = value;
}

document.addEventListener('DOMContentLoaded', init);

async function init(){
  setLoadingState();
  bindEvents();
  if(currentHomeTab==='europe'){
    document.body.classList.add('is-home-page');
    renderHomeTab();
  }
  try{
    await loadCompetition(currentCompetition);
    scheduleMyGamesDailyRefresh();
  }
  catch(error){ console.error(error); showError('Could not load competition data. Please check the Apps Script backend.'); }
}

let myGamesLastRefreshKey = '';
let myGamesRefreshInFlight = false;
async function refreshMyGamesAtCutoff(checkStatus=false){
  const key = dateToKey(getMyGamesSnapshotDate());
  if(myGamesRefreshInFlight || (!checkStatus && key===myGamesLastRefreshKey) || !isHomePage() || !appData) return;
  myGamesRefreshInFlight = true;
  try{
    await loadHomeData();
    if(selectedDateKey===myGamesLastRefreshKey) selectedDateKey=key;
    renderHomeGames();
    renderMyGames();
    renderCalciumSport();
    renderHomeTab();
    myGamesLastRefreshKey=key;
  }catch(error){
    console.warn('Could not refresh My Games at 03:00 Europe/London.',error);
  }finally{myGamesRefreshInFlight=false;}
}
function scheduleMyGamesDailyRefresh(){
  if(myGamesDailyRefreshTimer) clearTimeout(myGamesDailyRefreshTimer);
  if(!isHomePage()) return;
  if(!myGamesLastRefreshKey) myGamesLastRefreshKey=dateToKey(getMyGamesSnapshotDate());
  const pendingCutoff = myGamesLastRefreshKey !== dateToKey(getMyGamesSnapshotDate());
  const delay = pendingCutoff ? 60000 : Math.max(1000,getNextMyGamesRefresh()-Date.now());
  myGamesDailyRefreshTimer = setTimeout(async()=>{
    await refreshMyGamesAtCutoff();
    scheduleMyGamesDailyRefresh();
  },delay);
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible') refreshMyGamesAtCutoff(true);
});


/* =========================================================
   MAIN DATA LOADER

   Home page:
     Apps Script API (?action=home) -> Global Games hub sheet,
     already filtered into "All games" + "My Games" (favourite
     teams) by the backend.

   Competition page:
     Apps Script API (?action=competitions) -> resolves the
     selected competition's own Sheet ID, then
     (?action=competitionDetail) reads that competition's
     spreadsheet (Fixtures, Standings, Goals, Assists, Yellow
     Cards, Red Cards, Clean Sheets) server-side.

   Both paths also read the Website Hub's Players + Logos tabs
   via (?action=hubData), for player photos and team badges.

   Everything goes through the Apps Script backend rather than
   reading sheets directly from the browser, since a
   server-side read is always immune to any regular filter
   applied in the sheet - a filter only affects direct browser
   reads (like gviz), never SpreadsheetApp reads.
========================================================= */

let hubDataCache = null;
let playersMasterCache = null;
let playerDatabaseCache = null;
let competitionsListCache = null;
let defaultLineupsCache = null;
let defaultLineupsPromise = null;
let defaultLineupsError = false;

async function loadCompetition(competitionParam){

  appData = {
    matches:[], playoffs:[], allMatches:[], myGames:[],
    standings:[], stats:[], competitions:[],
    players:[], playerTeams:[],
    selectedCompetition:null, site:{}
  };

  if(!hubDataCache){
    const hubResponse = await fetch(`${API_URL}?action=hubData&v=${Date.now()}`, { cache:'no-store' }).catch(()=>null);
    hubDataCache = (hubResponse && hubResponse.ok) ? await hubResponse.json().catch(()=>null) : null;
  }
  const hubData = hubDataCache;

  teamLogoLookup = buildTeamLogoLookup((hubData && hubData.logos) || []);
  if(currentHomeTab==='europe') $('euroLeague')?.onchange?.();

if(!playersMasterCache){
  const playersMasterResponse = await fetch(
    `${API_URL}?action=playersMaster&v=${Date.now()}`,
    { cache:'no-store' }
  ).catch(()=>null);

  playersMasterCache =
    (playersMasterResponse && playersMasterResponse.ok)
      ? await playersMasterResponse.json().catch(()=>null)
      : null;
}

appData.players =
  (playersMasterCache && playersMasterCache.players) || [];
if(!playerDatabaseCache){
  const playerDatabaseResponse = await fetch(
    `${API_URL}?action=playerDatabase&v=${Date.now()}`,
    { cache:'no-store' }
  ).catch(()=>null);

  playerDatabaseCache =
    (playerDatabaseResponse && playerDatabaseResponse.ok)
      ? await playerDatabaseResponse.json().catch(()=>null)
      : null;
}

appData.playerTeams =
  (playerDatabaseCache && playerDatabaseCache.playerTeams) || [];
  if(!competitionParam){
    await loadHomeData();
  } else {
    await loadCompetitionData(competitionParam);
  }

  await loadPlayerIdentities();
  playerImageLookup = buildPlayerImageLookup(appData.players);
  playerTeamsLookup = buildPlayerTeamsLookup(appData.playerTeams);
  playerAliasLookup = buildPlayerAliasLookup();

  const selected = appData.selectedCompetition || appData.site || {};
  currentCompetition = makeCompetitionSlug(selected);
  if(!selectedDateKey) selectedDateKey = getTodayKey();
  expandedStats = { topScorers:false, topAssists:false, cleanSheets:false, yellowCards:false, redCards:false };
  populateCompetitionDropdowns();
  populateFilters();
  renderAll();
}
async function loadFifaRankingData(){
  try{
    const response = await fetch(
      `${FIFA_RANKING_API_URL}?action=fifaRanking&v=${Date.now()}`,
      { cache:'no-store' }
    );

    if(!response.ok){
      throw new Error(`FIFA Ranking API error: ${response.status}`);
    }

    const data = await response.json();

    if(!data || data.success !== true){
      throw new Error('Invalid FIFA Ranking response');
    }

    return data;
  } catch(error){
    console.error('Could not load FIFA Ranking.', error);
    return null;
  }
}
async function loadHomeData(){
  const response = await fetch(`${API_URL}?action=home&v=${Date.now()}`, { cache:'no-store' });
  if(!response.ok) throw new Error(`Backend error: ${response.status}`);
  const data = await response.json();
  if(data.error) throw new Error(data.error);

  appData.allMatches = (data.allGames||[]).map(mapApiMatchToPascal);
  appData.myGames = (data.myGames||[]).map(mapApiMatchToPascal);
  appData.competitions = (data.competitions||[]).map(mapApiCompetitionToPascal);

  const home = appData;
  const sources = home.competitions.filter(comp=>comp['Sheet ID']?.trim());
  const fixtures = [];
  // Limit concurrent Apps Script requests while covering every registered season.
  for(let index=0;index<sources.length;index+=12){
    const batch = await Promise.all(sources.slice(index,index+12).map(loadHomeCompetitionFixtures));
    fixtures.push(...batch.flat());
  }
  if(appData !== home) return;

  const fixtureKey = match => [normaliseCompetitionName(match.Competition), match.MatchID, match.Date].join('|');
  const kickoffByFixture = new Map(fixtures.filter(match=>match.Date && match.Time)
    .map(match=>[fixtureKey(match), match.Time]));
  const fillMissingKickoff = match => {
    const time = !match.Time && match.Date ? kickoffByFixture.get(fixtureKey(match)) : '';
    return time ? {...match, Time:time} : match;
  };
  const nationsLeague = fixtures.filter(match=>normaliseCompetitionName(match.Competition)==='nations league');
  home.allMatches = dedupeMatchArray(home.allMatches.map(fillMissingKickoff).concat(nationsLeague));
  home.myGames = home.myGames.map(fillMissingKickoff);
  const favouriteFixtures = home.allMatches.concat(fixtures).filter(match=>{
    const teams = isMyGamesNationalTeamMatch(match) ? MY_GAMES_NATIONAL_TEAMS : MY_GAMES_CLUB_TEAMS;
    return teams.has(normaliseTeamName(match.HomeTeam)) || teams.has(normaliseTeamName(match.AwayTeam));
  });
  const games = new Map();
  for(const match of home.myGames.concat(favouriteFixtures)){
    const key = [normaliseCompetitionName(match.Competition),match.MatchID].join('|');
    const existing = games.get(key);
    const schedule = parseMyGamesFixtureDate(match.Date);
    const time = parseMyGamesFixtureTime(match.Time) || schedule?.time;
    const result = !existing || (!hasMatchResult(existing) && hasMatchResult(match)) ? match : existing;
    games.set(key,{
      ...result,
      Date:schedule?.date || existing?.Date || '',
      Time:time || existing?.Time || result.Time
    });
  }
  home.myGames = [...games.values()].map(match=>({
    ...match,
    Status:hasMatchResult(match) ? 'FT' : 'Scheduled'
  }));
}

const homeFixtureCache = new Map();

async function loadHomeCompetitionFixtures(competition){
  const sheetId = competition['Sheet ID'].trim();
  const cached = homeFixtureCache.get(sheetId);
  const now = Date.now();
  const day = dateToKey(getMyGamesSnapshotDate(new Date(now)));
  if(cached?.day === day && now-cached.loadedAt < 60000) return cached.fixtures;

  try{
    const response = await fetch(`${API_URL}?action=competitionDetail&sheetId=${encodeURIComponent(sheetId)}&v=${Date.now()}`, { cache:'no-store' });
    if(!response.ok) return [];
    const detail = await response.json();
    if(detail.error) return [];

    const fixtures = parseFixturesTable(detail.fixtures || [],(row,home,away)=>[
      slugify(competition['Competition Name']),competition.Year,parseMyGamesFixtureDate(row.Date)?.date || '',
      normaliseTeamName(home),normaliseTeamName(away)
    ].join('|')).map(match=>({
      ...match,
      Competition:competition['Competition Name'],
      Year:competition.Year,
      Region:competition.Region,
      CompetitionType:competition['Competition Type']
    }));
    homeFixtureCache.set(sheetId,{day,loadedAt:Date.now(),fixtures});
    return fixtures;
  }catch(error){
    console.warn(`Could not load ${competition['Competition Name']} home fixtures.`,error);
    return [];
  }
}

async function loadCompetitionData(slug){
  if(!competitionsListCache){
    const response = await fetch(`${API_URL}?action=competitions&v=${Date.now()}`, { cache:'no-store' });
    if(!response.ok) throw new Error(`Backend error: ${response.status}`);
    const data = await response.json();
    if(data.error) throw new Error(data.error);
    competitionsListCache = (data.competitions||[]).map(mapApiCompetitionToPascal);
  }

  const competitions = competitionsListCache;
  appData.competitions = competitions;

  const selected = competitions.find(c => makeCompetitionSlug(c) === slug);
  if(!selected){
    throw new Error('Competition not found: ' + slug);
  }

  appData.selectedCompetition = selected;
  appData.site = {
    competition: selected['Competition Name'],
    year: selected.Year,
    logoUrl: selected['Logo URL'],
    region: selected.Region,
    competitionType: selected['Competition Type'] || ''
  };

  const sheetId = selected['Sheet ID'];
  if(!sheetId){
    throw new Error('No Sheet ID configured for this competition.');
  }

  const detailResponse = await fetch(`${API_URL}?action=competitionDetail&sheetId=${encodeURIComponent(sheetId)}&v=${Date.now()}`, { cache:'no-store' });
  if(!detailResponse.ok) throw new Error(`Backend error: ${detailResponse.status}`);
  const detail = await detailResponse.json();
  if(detail.error) throw new Error(detail.error);

  appData.matches = parseFixturesTable(detail.fixtures || []);
  appData.playoffs = [];
  appData.standings = parseStandingsTable(detail.standings || [], appData);
  appData.stats = mergeStatsTables({
    Goals: detail.goals || [],
    Assists: detail.assists || [],
    YellowCards: detail.yellowCards || [],
    RedCards: detail.redCards || [],
    CleanSheets: detail.cleanSheets || []
  });
}
function bindEvents(){
  $('seasonSelect')?.addEventListener('change', async e => { resetFilters(); updateUrlCompetition(e.target.value); await loadCompetition(e.target.value); });
  $('jumpSelect')?.addEventListener('change', e => jumpToSection(e.target.value));
  $('searchInput')?.addEventListener('input', e => { currentSearch = e.target.value.toLowerCase().trim(); renderAll(); });
  $('groupFilter')?.addEventListener('change', e => { currentGroup = e.target.value; renderAll(); });
  $('roundFilter')?.addEventListener('change', e => { currentRound = e.target.value; renderAll(); });
  $('clearFilters')?.addEventListener('click', () => { resetFilters(); renderAll(); });
  $('backToTop')?.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));
  $('masterSearchInput')?.addEventListener('input', e => renderMasterSearchResults(e.target.value));
  $('masterSearchInput')?.addEventListener('focus', e => renderMasterSearchResults(e.target.value));
  $('masterSearchClear')?.addEventListener('click', clearMasterSearch);
  document.addEventListener('click', event => {
    if(event.target.closest('[data-view]')){ const view = event.target.closest('[data-view]').dataset.view; setActiveTab(view); jumpToSection(view); }
    if(event.target.closest('[data-home-tab]')){ currentHomeTab = event.target.closest('[data-home-tab]').dataset.homeTab || 'allGames'; renderHomeTab(); }
    const nav = $('competitionCategoryNav'); if(nav && !nav.contains(event.target)) nav.querySelectorAll('.category-menu').forEach(menu=>menu.classList.remove('open'));
  });
}

function setLoadingState(){
  setText('competitionTitle','Loading...'); setText('competitionSubtitle','Loading competition data');
  ['homeGamesList','myGamesList','calciumSportList','scoreboardList','resultsList','fixturesList','standingsContainer'].forEach(id=>setHTML(id,'<div class="empty">Loading...</div>'));
}
function renderAll(){
  if(!appData) return;
  document.body.classList.toggle('is-home-page', isHomePage());
  document.body.classList.toggle('is-competition-page', !isHomePage());
  renderHeader();
  if(isHomePage()){ renderHomeGames(); renderMyGames(); renderCalciumSport(); renderHomeTab(); return; }
  renderScoreboard(); renderResults(); renderFixtures(); renderStandings(); renderStats();
}
function isHomePage(){ return !new URLSearchParams(window.location.search).get('competition'); }
function renderHeader(){
  const site = appData.site || {}; const selected = appData.selectedCompetition || {};
  if(isHomePage()){ setText('siteSubtitle','Football results centre'); setText('competitionTitle','Football'); setText('competitionSubtitle','All games across every competition'); return; }
  const name = selected['Competition Name'] || site.competition || 'Competition'; const year = selected.Year || site.year || ''; const logo = selected['Logo URL'] || site.logoUrl || '';
  setText('competitionTitle',name); setText('competitionSubtitle',year ? `${name} ${year}` : name); setText('siteSubtitle',year ? `${name} ${year}` : 'Football results centre');
  const logoEl = $('competitionLogo'); if(logoEl){ logoEl.style.display = logo ? 'block' : 'none'; if(logo){ logoEl.src = logo; logoEl.alt = `${name} logo`; } }
}
function populateCompetitionDropdowns(){ renderCompetitionCategoryNav(); populateSeasonDropdown(); }
function populateSeasonDropdown(){
  const seasonSelect=$('seasonSelect'), seasonWrap=$('seasonSwitcherWrap');
  if(!seasonSelect || !seasonWrap || isHomePage() || !appData?.selectedCompetition){ seasonWrap?.classList.add('is-hidden'); return; }
  const selected=appData.selectedCompetition; const selectedName=normaliseCompetitionName(selected['Competition Name']); const selectedRegion=normaliseRegion(selected.Region);
  const seasons=(appData.competitions||[]).filter(c=>normaliseCompetitionName(c['Competition Name'])===selectedName && normaliseRegion(c.Region)===selectedRegion).sort((a,b)=>compareSeasonsDesc(a.Year,b.Year));
  if(seasons.length<=1){ seasonWrap.classList.add('is-hidden'); seasonSelect.innerHTML=''; return; }
  seasonWrap.classList.remove('is-hidden');
  seasonSelect.innerHTML=seasons.map(c=>`<option value="${escapeAttr(makeCompetitionSlug(c))}" ${makeCompetitionSlug(c)===currentCompetition?'selected':''}>${escapeHTML(c.Year||'Season')}</option>`).join('');
}
function populateFilters(){ populateGroupDropdown(); populateRoundDropdown(); }
/* =========================================================
   SHEET READING HELPERS
========================================================= */

function tableToObjects(table){
  if(!table || !Array.isArray(table.cols) || !Array.isArray(table.rows)) return [];
  const labels = table.cols.map(col => String(col?.label||'').trim());
  return table.rows.map(row=>{
    const obj={};
    labels.forEach((label,index)=>{
      if(!label) return;
      const cell = row?.c?.[index];
      obj[label] = cell?.f ?? cell?.v ?? '';
    });
    return obj;
  });
}

function buildTeamLogoLookup(rows){
  const lookup = new Map();
  rows.forEach(row=>{
    const name = String(row['Teams']||row['Team']||'').trim();
    const url = String(row['Logo URL']||'').trim();
    if(name && url) lookup.set(normaliseTeamName(name), url);
  });
  return lookup;
}

function isPresent(value){
  return value !== undefined && value !== null && value !== '';
}

function mapApiMatchToPascal(match){
  const home = match.homeTeam || '';
  const away = match.awayTeam || '';
  const kickoff = normaliseFixtureKickoff(match.date, match.time);
  return {
    MatchID: match.matchId || `${home}-${away}-${match.date}`,
    Competition: match.competition || '',
    Year: match.year || '',
    Region: match.region || '',
    CompetitionType: match.competitionType || '',
    Round: match.round || '',
    Date: kickoff.date,
    Time: kickoff.time,
    HomeTeam: home,
    AwayTeam: away,
    HomeScore: isPresent(match.homeScore) ? match.homeScore : '',
    AwayScore: isPresent(match.awayScore) ? match.awayScore : '',
    HomePens: isPresent(match.homePens) ? match.homePens : '',
    AwayPens: isPresent(match.awayPens) ? match.awayPens : '',
    Venue: match.venue || '',
    YouTubeURL: match.youtube || '',
    Status: match.status || '',
    HomeLogo: teamLogoLookup.get(normaliseTeamName(home)) || '',
    AwayLogo: teamLogoLookup.get(normaliseTeamName(away)) || ''
  };
}

function mapApiCompetitionToPascal(comp){
  return {
    'Competition Name': comp.name || '',
    Year: comp.year || '',
    'Sheet ID': comp.sheetId || '',
    Region: comp.region || '',
    'Logo URL': comp.logo || '',
    'Competition Type': comp.type || '',
    Active: comp.active || ''
  };
}

function splitScoreText(text){
  const match = String(text||'').trim().match(/^(\d+)\s*-\s*(\d+)$/);
  return match ? {home:match[1], away:match[2]} : {home:'', away:''};
}

function parseFixturesTable(rows, fallbackId){
  return (rows||[]).map((row,index)=>{
    const home = String(row['Home']||'').trim();
    const away = String(row['Away']||'').trim();
    if(!home || !away) return null;

    const kickoff = normaliseFixtureKickoff(row.Date, row.Time);
    const fallback = splitScoreText(row['S']);
    const homeScore = String(row['HG']??'').trim() || fallback.home;
    const awayScore = String(row['AG']??'').trim() || fallback.away;
    const homePens = String(row['HP']??'').trim();
    const awayPens = String(row['AP']??'').trim();
    const matchId = String(row['Match ID']||'').trim() || (fallbackId ? fallbackId(row,home,away) : `${home}-${away}-${index}`);

    return {
      MatchID: matchId,
      Round: String(row['R']||'').trim(),
      HomeTeam: home,
      AwayTeam: away,
      HomeScore: homeScore,
      AwayScore: awayScore,
      HomePens: homePens,
      AwayPens: awayPens,
      Date: kickoff.date,
      Time: kickoff.time,
      Venue: row['Venue']||'',
      YouTubeURL: row['YouTube URL']||'',
      Status: (homeScore!=='' && awayScore!=='') ? 'FT' : 'Scheduled',
      HomeLogo: teamLogoLookup.get(normaliseTeamName(home))||'',
      AwayLogo: teamLogoLookup.get(normaliseTeamName(away))||''
    };
  }).filter(Boolean);
}

function mergeStatsTables(tables){
  const merged = new Map();

  function upsert(player, team, key, value){
    const cleanPlayer = String(player||'').trim();
    if(!cleanPlayer) return;
    const mapKey = normalisePlayerName(cleanPlayer) + '|' + normaliseTeamName(team);
    if(!merged.has(mapKey)){
      merged.set(mapKey, {
        Player:cleanPlayer, Team:String(team||'').trim(),
        Goals:0, Assists:0, CleanSheets:0, YellowCards:0, RedCards:0,
        Logo: teamLogoLookup.get(normaliseTeamName(team))||''
      });
    }
    merged.get(mapKey)[key] = safeNumber(value);
  }

  (tables.Goals||[]).forEach(r=>upsert(r['Player'], r['Team'], 'Goals', r['Goals']));
  (tables.Assists||[]).forEach(r=>upsert(r['Player'], r['Team'], 'Assists', r['Assists']));
  (tables.YellowCards||[]).forEach(r=>upsert(r['Player'], r['Team'], 'YellowCards', r['Yellow Cards']));
  (tables.RedCards||[]).forEach(r=>upsert(r['Player'], r['Team'], 'RedCards', r['Red Cards']));
  (tables.CleanSheets||[]).forEach(r=>upsert(r['Player'], r['Team'], 'CleanSheets', r['Clean Sheets']));

  return Array.from(merged.values());
}
function loadGoogleVisualizationTable(sheetId,sheetName,range=''){
  return new Promise((resolve,reject)=>{
    const callback=`calciumStandings_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script=document.createElement('script');
    const cleanup=()=>{ clearTimeout(timer); script.remove(); try{ delete window[callback]; }catch(_error){ window[callback]=undefined; } };
    const timer=setTimeout(()=>{ cleanup(); reject(new Error('Standings sheet request timed out.')); },15000);
    window[callback]=payload=>{
      cleanup();
      if(payload?.status!=='ok'||!payload?.table) reject(new Error(payload?.errors?.[0]?.detailed_message||'Invalid standings sheet response.'));
      else resolve(payload.table);
    };
    script.onerror=()=>{ cleanup(); reject(new Error('Could not load the Standings sheet.')); };
    const base=`https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq`;
    script.src=`${base}?tqx=responseHandler:${encodeURIComponent(callback)}&sheet=${encodeURIComponent(sheetName)}&headers=${range?'0&range='+encodeURIComponent(range):1}&v=${Date.now()}`;
    document.head.appendChild(script);
  });
}
function parseStandingsTable(rows,data){
  if(!Array.isArray(rows) || !rows.length) return [];
  const sampleLabels = Object.keys(rows[0]).map(normaliseStandingHeader);
  if(!sampleLabels.includes('team')) return [];
  const selected=data?.selectedCompetition||{};
  const competition=selected['Competition Name']||data?.site?.competition||'';
  const year=selected.Year||data?.site?.year||'';
  const region=selected.Region||data?.site?.region||'';
  const competitionType=selected['Competition Type']||data?.competitionType||data?.site?.competitionType||'';
  return rows.map(row=>{
    const values={};
    Object.keys(row).forEach(key=>{
      const label=normaliseStandingHeader(key);
      if(label) values[label]=row[key]??'';
    });
    return {
      Competition:competition, Year:year, Region:region, CompetitionType:competitionType,
      League:values.league||'', Group:values.group||'', Team:values.team||'', Logo:values.logo||'',
      Points:safeNumber(values.points), Played:safeNumber(values.played), Won:safeNumber(values.won),
      Drawn:safeNumber(values.drawn), Lost:safeNumber(values.lost), GoalsFor:safeNumber(values.goalsFor),
      GoalsAgainst:safeNumber(values.goalsAgainst), GoalDifference:safeNumber(values.goalDifference),
      AwayGoals:safeNumber(values.awayGoals), AwayWins:safeNumber(values.awayWins),
      DisciplinaryPoints:safeNumber(values.disciplinaryPoints), FairPlayPoints:safeNumber(values.fairPlayPoints),
      ClubCoefficient:safeNumber(values.clubCoefficient), AccessListRank:safeNumber(values.accessListRank)
    };
  }).filter(row=>String(row.Team).trim());
}
function normaliseStandingHeader(value){
  const key=String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  return ({
    league:'league', group:'group', team:'team', teams:'team', logo:'logo', logourl:'logo',
    pt:'points', pts:'points', points:'points',
    gw:'played', p:'played', played:'played', matches:'played',
    w:'won', won:'won', wins:'won',
    d:'drawn', drawn:'drawn', draws:'drawn',
    l:'lost', lost:'lost', losses:'lost',
    gf:'goalsFor', goalsfor:'goalsFor', goals:'goalsFor',
    ga:'goalsAgainst', goalsagainst:'goalsAgainst',
    gd:'goalDifference', goaldifference:'goalDifference', goaldiff:'goalDifference',
    ag:'awayGoals', awaygoals:'awayGoals',
    aw:'awayWins', awaywins:'awayWins',
    dp:'disciplinaryPoints', disciplinarypoints:'disciplinaryPoints', discipline:'disciplinaryPoints', fairplay:'fairPlayPoints', fairplaypoints:'fairPlayPoints',
    coefficient:'clubCoefficient', clubcoefficient:'clubCoefficient', coeff:'clubCoefficient',
    accesslist:'accessListRank', accesslistrank:'accessListRank', nationleagueaccesslist:'accessListRank', nationsleagueaccesslist:'accessListRank'
  })[key]||'';
}
function formatStandingLeague(league){ const value=String(league||'').trim(); return !value ? '' : /^league\s/i.test(value) ? value : `League ${value}`; }
function formatStandingGroup(group){ const value=String(group||'').trim(); return !value ? '' : /^group\s/i.test(value) ? value : `Group ${value}`; }
function getStandingGroupKey(row){ const league=formatStandingLeague(row?.League); const group=formatStandingGroup(row?.Group); return [league,group].filter(Boolean).join(' · ') || 'Table'; }
function populateGroupDropdown(){ const select=$('groupFilter'); if(!select) return; const groups=[...new Set((appData.standings||[]).map(getStandingGroupKey).filter(Boolean))]; select.innerHTML=`<option value="">All groups/tables</option>${groups.map(g=>`<option value="${escapeAttr(g)}">${escapeHTML(g)}</option>`).join('')}`; if(currentGroup&&groups.includes(currentGroup)) select.value=currentGroup; }
function populateRoundDropdown(){ const select=$('roundFilter'); if(!select) return; const rounds=[...new Set(getCompetitionMatches().map(m=>String(m.Round||'').trim()).filter(Boolean))].sort((a,b)=>roundSortValue(a)-roundSortValue(b)); select.innerHTML=`<option value="">All rounds</option>${rounds.map(r=>`<option value="${escapeAttr(r)}">${escapeHTML(formatRoundLabel(r))}</option>`).join('')}`; if(currentRound&&rounds.includes(currentRound)) select.value=currentRound; else currentRound=''; }
function renderDateTabs(){
  const container = $('dateTabs');
  if(!container) return;

  const myGames = currentHomeTab === 'myGames' || currentHomeTab === 'calciumSport';
  const today = myGames ? getMyGamesSnapshotDate() : new Date();
  const thisWeekStart = getWeekStart(today);
  const lastWeekStart = addDays(thisWeekStart,-7);
  const nextWeekStart = addDays(thisWeekStart,7);

  const selected = myGames ? getSelectedMyGamesDate() : parseDateOnly(selectedDateKey) || today;
  const selectedWeekStart = getWeekStart(selected);

  const weeks = [
    {key:dateToKey(lastWeekStart),label:'Last week',start:lastWeekStart},
    {key:dateToKey(thisWeekStart),label:'This week',start:thisWeekStart},
    {key:dateToKey(nextWeekStart),label:'Next week',start:nextWeekStart}
  ];

  const buttons = weeks.map(item=>{
    const isActive = dateToKey(selectedWeekStart)===dateToKey(item.start);
    return `
    <button type="button" class="${isActive?'active':''}" onclick="selectDateTab('${escapeAttr(item.key)}')">
      <span>${escapeHTML(item.label)}</span>
      <strong>${escapeHTML(getWeekRangeLabel(item.start))}</strong>
    </button>
  `;
  }).join('');

  const isCustomWeek = !weeks.some(item=>dateToKey(item.start)===dateToKey(selectedWeekStart));
  const picked = selectedDateKey || getTodayKey();

  container.innerHTML = `
    ${buttons}
    <div class="date-picker-button ${isCustomWeek?'active':''}" id="datePickerButton">
      <span>📅</span>
      <span>Pick a week</span>
      <input id="homeDatePicker" type="date" value="${escapeAttr(picked)}">
    </div>
  `;

  const pickerButton = $('datePickerButton');
  const input = $('homeDatePicker');

  if(input){
    input.addEventListener('change', e => {
      pickHomeDate(e.target.value);
    });
  }

  if(pickerButton && input){
    pickerButton.addEventListener('click', () => {
      if(typeof input.showPicker === 'function'){
        input.showPicker();
      } else {
        input.click();
      }
    });
  }
}
function selectDateTab(key){
  if(!key) return;

  selectedDateKey = key;

  renderHomeGames();
  renderMyGames();
  renderCalciumSport();
  renderHomeTab();
}
window.selectDateTab = selectDateTab;

function pickHomeDate(value){
  if(!value) return;

  selectedDateKey = value;

  renderHomeGames();
  renderMyGames();
  renderCalciumSport();
  renderHomeTab();
}
window.pickHomeDate = pickHomeDate;

function openTeamFromGame(teamName,event,matchId=''){
  event?.stopPropagation?.();
  closeMatchModal();
  window.openTeamProfile(teamName,matchId);
}
window.openTeamFromGame=openTeamFromGame;
function backToTeamGame(matchId){
  closeTeamProfile();
  openMatchDetail(matchId);
}
window.backToTeamGame=backToTeamGame;
function gameTeamAction(teamName,matchId=''){
  return `onclick="openTeamFromGame(${escapeAttr(JSON.stringify(String(teamName||'')))},event,${escapeAttr(JSON.stringify(String(matchId||'')))})" aria-label="${escapeAttr('Open '+teamName+' team profile')}"`;
}
function renderMatchRowFlat(match,showKickoff=true,assignedPlayDay=''){
  const p = showKickoff ? formatScoreboardDateParts(match.Date,match.Time) : null;
  const score = match.Status==='FT' ? renderScoreText(match) : 'vs';
  const click = match.MatchID ? `onclick="openMatchDetail('${escapeAttr(match.MatchID)}')"` : '';
  const league = match.CompetitionLabel || match.Competition || 'Competition';
  const statusText = match.Status || 'Scheduled';
  const statusClass = statusText.trim().toUpperCase()==='FT' ? 'status-ft' : 'status-scheduled';
  return `<article class="my-games-match" ${click}><div class="my-games-date">${p ? `<span>${escapeHTML(p.date)} - ${escapeHTML(p.time)}</span><span>${escapeHTML(league)}</span>` : `<small class="scoreboard-time-main">${escapeHTML(league)}</small>`}${assignedPlayDay ? `<span class="calcium-sport-play-day">Play ${escapeHTML(assignedPlayDay)}</span>` : ''}</div><button type="button" class="my-games-team-name home game-team-link" ${gameTeamAction(match.HomeTeam,match.MatchID||match.ID)}>${escapeHTML(match.HomeTeam)}</button><button type="button" class="my-games-logo game-team-link" ${gameTeamAction(match.HomeTeam,match.MatchID||match.ID)}>${renderTeamLogo(match.HomeLogo,match.HomeTeam)}</button><div class="my-games-score">${score}</div><button type="button" class="my-games-logo game-team-link" ${gameTeamAction(match.AwayTeam,match.MatchID||match.ID)}>${renderTeamLogo(match.AwayLogo,match.AwayTeam)}</button><button type="button" class="my-games-team-name away game-team-link" ${gameTeamAction(match.AwayTeam,match.MatchID||match.ID)}>${escapeHTML(match.AwayTeam)}</button><div class="my-games-status ${statusClass}">${escapeHTML(statusText)}</div></article>`;
}
function renderHomeGames(){
  const selected = parseDateOnly(selectedDateKey) || new Date();
  const weekStart = getWeekStart(selected);
  const weekEnd = addDays(weekStart,6);

  const matches = getGlobalMatches().filter(m=>{
    const d = parseDateOnly(m.Date);
    if(!d) return false;
    const cd = new Date(d.getFullYear(),d.getMonth(),d.getDate());
    return cd >= weekStart && cd <= weekEnd;
  }).sort((a,b)=>matchDateSortValue(a)-matchDateSortValue(b) || compareCompetitionPriority(a,b));

  setText('homeMatchCount', matches.length);
  setText('homeAllGamesTitle', `All games (${matches.length})`);

  if(!matches.length){
    setHTML('homeGamesList','<div class="empty home-empty">No games scheduled this week.</div>');
    return;
  }

  const dayGroups = groupBy(matches, m=>getDateKey(m.Date));
  const html = Object.keys(dayGroups).sort((a,b)=>a.localeCompare(b)).map(dayKey=>{
    const dayMatches = dayGroups[dayKey].sort((a,b)=>matchDateSortValue(a)-matchDateSortValue(b) || compareCompetitionPriority(a,b));
    const dayDate = parseDateOnly(dayKey);
    const dayLabel = dayDate ? `${weekdayNameFromDate(dayDate)} ${formatShortDateFromDate(dayDate).replace(/\.$/,'')}` : dayKey;
    return `<section class="home-time-block">
      <div class="home-time-heading my-games-day-heading">
        <span>${escapeHTML(dayLabel)}</span>
        <span class="my-games-day-counts"><span>${dayMatches.length} ${dayMatches.length===1?'GAME':'GAMES'}</span></span>
      </div>
      ${dayMatches.map(match=>renderMatchRowFlat(match)).join('')}
    </section>`;
  }).join('');

  setHTML('homeGamesList', html);
}
function renderHomeTab(){
  const allPanel=$('allGamesPanel'), myPanel=$('myGamesPanel'), calciumPanel=$('calciumSportPanel'), jump=$('jumpSelect');
  document.querySelectorAll('[data-home-tab]').forEach(b=>{
    b.classList.toggle('active',b.dataset.homeTab===currentHomeTab);
    b.setAttribute('aria-selected',String(b.dataset.homeTab===currentHomeTab));
  });
  const europe=currentHomeTab==='europe';
  document.body.classList.toggle('rest-europe-view',europe);
  $('europePanel')?.classList.toggle('hidden',!europe);
  $('dateTabs')?.classList.toggle('hidden',europe);
  $('homeMatchCount')?.classList.toggle('hidden',europe);
  if(europe){
    if(jump) jump.value='europe';
    loadEurope();
  }
  allPanel?.classList.toggle('hidden',currentHomeTab!=='allGames');
  myPanel?.classList.toggle('hidden',currentHomeTab!=='myGames');
  calciumPanel?.classList.toggle('hidden',currentHomeTab!=='calciumSport');
  if(isHomePage()&&!europe){
    if(jump) jump.value=currentHomeTab==='myGames'?'myGames':currentHomeTab==='calciumSport'?'calciumSport':'nextUp';
    const count=currentHomeTab==='allGames' ? getHomeGamesCount() : calciumSportWeekData?.matches.length||0;
    setText('homeMatchCount',count);
    renderDateTabs();
  }
}
function getHomeGamesCount(){
  const selected=parseDateOnly(selectedDateKey)||new Date();
  const weekStart=getWeekStart(selected),weekEnd=addDays(weekStart,6);
  return getGlobalMatches().filter(match=>{
    const date=parseDateOnly(match.Date);
    return date && date>=weekStart && date<=weekEnd;
  }).length;
}
const WEEKDAY_NAMES_BY_JS_INDEX = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function weekdayNameFromDate(d){ return WEEKDAY_NAMES_BY_JS_INDEX[d.getDay()]; }

function getSelectedMyGamesDate(){
  const today = dateToKey(getLondonClock().date);
  return selectedDateKey === today
    ? getMyGamesSnapshotDate()
    : parseDateOnly(selectedDateKey) || getMyGamesSnapshotDate();
}

// Calendar arithmetic uses local date-only values; the clock always uses London.
function getLondonClock(now=new Date()){
  const parts = new Intl.DateTimeFormat('en-GB',{
    timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(p=>[p.type,p.value]));
  return {date:new Date(+values.year,+values.month-1,+values.day),hour:+values.hour,minute:+values.minute};
}
function getMyGamesSnapshotDate(now=new Date()){
  const clock = getLondonClock(now);
  return clock.hour<3 ? addDays(clock.date,-1) : clock.date;
}
function getNextMyGamesRefresh(now=new Date()){
  const target = dateToKey(addDays(getMyGamesSnapshotDate(now),1));
  // 03:00 exists exactly once on both London DST transition dates.
  const utc = Date.parse(target+'T03:00:00Z');
  return getLondonClock(new Date(utc)).hour===3 ? utc : utc-3600000;
}

function formatFixtureTime(hour,minute){
  if(hour<0 || hour>23 || minute<0 || minute>59) return '';
  return [hour,minute].map(part=>String(part).padStart(2,'0')).join(':');
}

const SHEETS_EPOCH = Date.UTC(1899, 11, 30);
const MS_PER_FIXTURE_DAY = 86400000;

function parseSheetSerial(value){
  const text = String(value ?? '').trim();
  if(!/^\d+(?:\.\d+)?$/.test(text)) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

function formatSheetFraction(fraction){
  const minutes = Math.floor((fraction * MS_PER_FIXTURE_DAY + 0.01) / 60000) % 1440;
  return formatFixtureTime(Math.floor(minutes / 60), minutes % 60);
}

function normaliseFixtureKickoff(date, time){
  const schedule = parseMyGamesFixtureDate(date);
  const shortDate = /^(\d{1,2})\.(\d{1,2})\.?$/.exec(String(date ?? '').trim());
  const partial = shortDate && parseMyGamesFixtureDate(`${shortDate[1]}.${shortDate[2]}.2000`);
  return {
    date: schedule?.date || (partial ? partial.date.slice(8) + '.' + partial.date.slice(5,7) : ''),
    time: parseMyGamesFixtureTime(time) || schedule?.time || ''
  };
}

function parseMyGamesFixtureTime(value){
  const serial = parseSheetSerial(value);
  if(serial !== null && serial < 1) return formatSheetFraction(serial);
  const text = String(value ?? '').trim();
  const time = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(text)
    || /^Date\(1899,\s*11,\s*30,\s*(\d{1,2}),\s*(\d{1,2})(?:,\s*\d{1,2})?(?:,\s*\d{1,3})?\)$/.exec(text);
  if(time) return formatFixtureTime(+time[1],+time[2]);
  const twelveHour = /^(0?[1-9]|1[0-2]):([0-5]\d)(?::[0-5]\d)?\s*([AP]M)$/i.exec(text);
  if(twelveHour){
    return formatFixtureTime(+twelveHour[1] % 12 + (/pm/i.test(twelveHour[3]) ? 12 : 0), +twelveHour[2]);
  }
  return parseMyGamesFixtureDate(value)?.time || '';
}

function parseMyGamesFixtureDate(value){
  const serial = parseSheetSerial(value);
  if(serial !== null){
    // Serial dates are calendar days in the sheet, independent of browser time zone.
    // Four-digit integers may be years, so leave those unresolved.
    if(serial < 10000 || serial >= 2958466) return null;
    const wholeDays = Math.floor(serial);
    return {
      date: new Date(SHEETS_EPOCH + wholeDays * MS_PER_FIXTURE_DAY).toISOString().slice(0,10),
      time: serial === wholeDays ? '' : formatSheetFraction(serial - wholeDays)
    };
  }
  const text = String(value ?? '').trim();
  const appsScriptDate = /^(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}) (\d{4}) (\d{2}):(\d{2}):([0-5]\d) GMT([+-]\d{4})(?: \(.*\))?$/.exec(text);
  if(appsScriptDate){
    const [,monthName,day,year,hour,minute,second,offset] = appsScriptDate;
    const month = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(monthName) + 1;
    const pad = part => String(part).padStart(2,'0');
    return parseMyGamesFixtureDate(`${year}-${pad(month)}-${pad(day)}T${hour}:${minute}:${second}${offset}`);
  }
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/.exec(text);
  const dayFirst = /^(\d{1,2})([./-])(\d{1,2})\2(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?)?$/.exec(text);
  // Google Visualization dates use a zero-based month and sheet-local time.
  const sheet = /^Date\((\d{4}),\s*(\d{1,2}),\s*(\d{1,2})(?:,\s*(\d{1,2}),\s*(\d{1,2})(?:,\s*\d{1,2})?(?:,\s*\d{1,3})?)?\)$/.exec(text);

  let year, month, day, hour, minute;
  if(iso){
    [,year,month,day,hour,minute] = iso;
  }else if(dayFirst){
    [,day,,month,year,hour,minute] = dayFirst;
  }else if(sheet){
    [,year,month,day,hour,minute] = sheet;
    month = +month+1;
  }else{
    return null;
  }

  const date = new Date(+year,+month-1,+day);
  if(date.getFullYear()!==+year || date.getMonth()!==+month-1 || date.getDate()!==+day) return null;
  const time = hour === undefined ? '' : formatFixtureTime(+hour,+minute);
  if(hour !== undefined && !time) return null;

  // A zoned timestamp is an instant. Display its London fixture day and time.
  if(iso?.[6]){
    const timestamp = Date.parse(text.replace(' ','T'));
    if(!Number.isFinite(timestamp)) return null;
    const clock = getLondonClock(new Date(timestamp));
    return {date:dateToKey(clock.date),time:formatFixtureTime(clock.hour,clock.minute)};
  }
  return {date:dateToKey(date),time};
}

const PERSONAL_DAY_PRIORITY = ['Sunday','Monday','Friday','Thursday','Tuesday','Wednesday'];
const MY_GAMES_PLAY_DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Sunday'];

function computeDayQuotas(total, dayNames){
  const dayCount = dayNames.length;
  if(!dayCount) return {};

  const base = Math.floor(total/dayCount);
  const remainder = total % dayCount;

  const priorityOrder = PERSONAL_DAY_PRIORITY.filter(name=>dayNames.includes(name));
  const remainderDays = new Set(priorityOrder.slice(0,remainder));

  const quota = {};
  dayNames.forEach(name=>{
    quota[name] = base + (remainderDays.has(name) ? 1 : 0);
  });
  return quota;
}

function fillDaysInCalendarOrder(sortedMatches,dayNames,quota){
  const assignment = new Map();
  if(!dayNames.length) return assignment;

  let index = 0;

  dayNames.forEach(dayName=>{
    const count = quota[dayName] || 0;
    for(let n=0;n<count && index<sortedMatches.length;n++,index++){
      assignment.set(sortedMatches[index],dayName);
    }
  });

  while(index<sortedMatches.length){
    assignment.set(sortedMatches[index],dayNames[dayNames.length-1]);
    index++;
  }

  return assignment;
}

// Only kickoff dates use the Tuesday–Monday window.
function getMyGamesKickoffWeekStart(date){
  return getWeekStart(addDays(date,-1));
}

const MY_GAMES_SCHEDULE_STORAGE_KEY = 'calciumSport.myGamesDailySchedule.v4';
let myGamesScheduleStore;

function loadMyGamesScheduleStore(){
  if(myGamesScheduleStore) return myGamesScheduleStore;
  try{
    const saved = JSON.parse(localStorage.getItem(MY_GAMES_SCHEDULE_STORAGE_KEY));
    if(saved?.weeks) return myGamesScheduleStore = saved;
  }catch(_error){
    // Keep the plan in memory when browser storage is unavailable.
  }
  return myGamesScheduleStore = {weeks:{}};
}

function saveMyGamesScheduleStore(store){
  try{
    localStorage.setItem(MY_GAMES_SCHEDULE_STORAGE_KEY,JSON.stringify(store));
  }catch(_error){
    // The in-memory plan remains usable.
  }
}

function getMatchStorageKey(match){
  const direct = String(match?.MatchID || match?.ID || '').trim();
  if(direct) return direct;

  return [
    getMyGamesCanonicalCompetitionKey(match),
    getDateKey(match?.Date),
    String(match?.Time||'').trim(),
    normaliseTeamName(match?.HomeTeam),
    normaliseTeamName(match?.AwayTeam)
  ].join('|');
}

// Saved assignments may originate from an older priority policy. Reorder
// only unplayed fixtures into their existing slots, preserving counts per day
// and never moving matches that have already been completed.
function prioritiseMyGamesAcrossWeek(assignment,compareMatches){
  const slots=[...assignment]
    .filter(([match])=>!isPlayedMatch(match))
    .sort(([a,aDate],[b,bDate])=>aDate.localeCompare(bDate)||compareMatches(a,b));
  const ordered=slots.map(([match])=>match).sort(compareMatches);
  if(slots.every(([match],index)=>match===ordered[index]))return;
  ordered.forEach((match,index)=>assignment.set(match,slots[index][1]));
}

function buildMyGamesDayAssignment(weekMatches,dayDates,snapshotKey,store,compareMatches){
  const weekKey = dayDates.Monday;
  const pastWeek = dayDates.Sunday < snapshotKey;
  const currentWeek = weekKey <= snapshotKey && !pastWeek;
  const plan = store.weeks[weekKey];
  const frozen = plan?.day === snapshotKey && plan?.policy === 'competition-order';
  const dayKeys = new Set(Object.values(dayDates));
  const eligible = MY_GAMES_PLAY_DAYS.filter(day=>pastWeek || dayDates[day] >= snapshotKey);
  const assignment = new Map();
  const unassignedPlayed = [];
  const remaining = [];

  for(const match of weekMatches){
    const saved = plan?.assignments?.[getMatchStorageKey(match)];
    const played = isPlayedMatch(match);
    if(dayKeys.has(saved) && (played || pastWeek || (frozen && saved >= snapshotKey))){
      assignment.set(match,saved);
    }else{
      (played ? unassignedPlayed : remaining).push(match);
    }
  }

  const elapsed = MY_GAMES_PLAY_DAYS.filter(day=>dayDates[day] < snapshotKey);
  const playedDays = elapsed.length ? elapsed : ['Monday'];
  fillDaysInCalendarOrder(
    unassignedPlayed.sort(compareMatches),playedDays,
    computeDayQuotas(unassignedPlayed.length,playedDays)
  ).forEach((day,match)=>assignment.set(match,dayDates[day]));

  remaining.sort(compareMatches);
  if(frozen){
    const priority = PERSONAL_DAY_PRIORITY.filter(day=>eligible.includes(day));
    const counts = Object.fromEntries(eligible.map(day=>[day,0]));
    for(const [match,date] of assignment){
      if(isPlayedMatch(match)) continue;
      const day = eligible.find(name=>dayDates[name] === date);
      if(day) counts[day]++;
    }
    for(const match of remaining){
      const day = priority.reduce((best,name)=>counts[name] < counts[best] ? name : best);
      assignment.set(match,dayDates[day]);
      counts[day]++;
    }
  }else{
    fillDaysInCalendarOrder(remaining,eligible,computeDayQuotas(remaining.length,eligible))
      .forEach((day,match)=>assignment.set(match,dayDates[day]));
  }

  // Reconcile old saved plans with the full master priority:
  // national teams, domestic cups, UEFA cups, other cups, midweek leagues,
  // then regular leagues. Never rearrange completed historical weeks.
  if(!pastWeek) prioritiseMyGamesAcrossWeek(assignment,compareMatches);

  if(currentWeek){
    store.weeks[weekKey] = {
      playWeek:'monday-sunday',
      policy:'competition-order',
      day:snapshotKey,
      assignments:Object.fromEntries([...assignment].map(([match,date])=>[getMatchStorageKey(match),date]))
    };
    saveMyGamesScheduleStore(store);
  }
  return assignment;
}

function renderMyGames(){
  const all =
    Array.isArray(appData?.myGames)
      ? appData.myGames
      : [];

  const weekStart = getWeekStart(getSelectedMyGamesDate());
  const weekKey = dateToKey(weekStart);
  const dayDates = Object.fromEntries(MY_GAMES_PLAY_DAYS.map(day=>[
    day,dateToKey(addDays(weekStart,(WEEKDAY_NAMES_BY_JS_INDEX.indexOf(day)+6)%7))
  ]));
  const groups = new Map(Object.values(dayDates).map(date=>[date,[]]));
  const weekMatches = all.filter(match=>
    match.Date && dateToKey(getMyGamesKickoffWeekStart(parseDateOnly(match.Date))) === weekKey
  );
  const competitionTiers = new Map();
  for(const match of weekMatches){
    const key = getMyGamesCanonicalCompetitionKey(match);
    competitionTiers.set(key,Math.min(competitionTiers.get(key) ?? Infinity,getMyGamesPriorityTier(match)));
  }
  const compareMatches = (a,b)=>compareMyGamesMatches(a,b,competitionTiers);
  const snapshotKey = dateToKey(getMyGamesSnapshotDate());
  const plan = buildMyGamesDayAssignment(weekMatches,dayDates,snapshotKey,loadMyGamesScheduleStore(),compareMatches);
  calciumSportWeekData={weekStart,weekKey,matches:weekMatches,plan,dayDates,compareMatches};
  for(const [match,date] of plan){
    groups.get(date).push(match);
  }

  setText(
    'myGamesTitle',
    getSeasonWeekLabel(weekStart)
  );

  setText(
    'myGamesSubtitle',
    getWeekRangeLabel(weekStart)
  );

  const playedCount =
    weekMatches.filter(isPlayedMatch).length;

  const scheduledCount =
    weekMatches.length-playedCount;

  setText(
    'myGamesTotalValue',
    weekMatches.length
  );

  setText(
    'myGamesPlayedValue',
    playedCount
  );

  setText(
    'myGamesScheduledValue',
    scheduledCount
  );

  const html = [...groups]
      .map(([key,dayMatches])=>{
        const date = parseDateOnly(key);
        const label = `${weekdayNameFromDate(date)} ${formatShortDateFromDate(date).replace(/\.$/,'')}`;

        const body =
          dayMatches.length
            ? dayMatches
                .sort(compareMatches)
                .map(match=>renderMatchRowFlat(match,false))
                .join('')
            : '<div class="empty home-empty">No games.</div>';

        return `
          <section class="home-time-block">
            <div class="home-time-heading my-games-day-heading">
              <span>${escapeHTML(label)}</span>
              <span class="my-games-day-counts"><span>${dayMatches.length} ${dayMatches.length === 1 ? 'GAME' : 'GAMES'}</span></span>
            </div>
            ${body}
          </section>
        `;
      })
      .join('');

  setHTML('myGamesList',html);
}

// Calcium Sport uses the same fixtures and daily workload as My Games, but
// plays them in real kickoff order. Its display-only assignment never changes
// the saved My Games competition-priority plan.
function getCalciumSportChronologicalPlan(matches,originalPlan){
  const chronological=new Map();
  const availableSlots=[];
  const unplayed=[];
  for(const [match,playDate] of originalPlan){
    if(isPlayedMatch(match)){
      chronological.set(match,playDate);
    }else{
      availableSlots.push(playDate);
      unplayed.push(match);
    }
  }
  availableSlots.sort();
  unplayed.sort((a,b)=>
    matchDateSortValue(a)-matchDateSortValue(b) ||
    String(a.MatchID||'').localeCompare(String(b.MatchID||'')));
  unplayed.forEach((match,index)=>chronological.set(match,availableSlots[index]));
  return chronological;
}

// The Calcium Sport calendar never changes My Games or its saved assignments.
function renderCalciumSport(){
  const data=calciumSportWeekData;
  if(!data){
    setHTML('calciumSportList','<div class="empty home-empty">No personal fixtures available.</div>');
    return;
  }
  const {weekStart,matches,plan,dayDates}=data;
  const played=matches.filter(isPlayedMatch).length;
  setText('calciumSportTitle',getSeasonWeekLabel(weekStart));
  setText('calciumSportSubtitle',getWeekRangeLabel(weekStart));
  setText('calciumSportTotalValue',matches.length);
  setText('calciumSportPlayedValue',played);
  setText('calciumSportScheduledValue',matches.length-played);

  // Display only the six existing personal play days; Saturday is never scheduled.
  // Use the same dates and assignment plan as My Games.
  const calendarDays=MY_GAMES_PLAY_DAYS;
  const groups=new Map(calendarDays.map(day=>[dayDates[day],[]]));
  const chronologicalPlan=getCalciumSportChronologicalPlan(matches,plan);
  for(const [match,date] of chronologicalPlan){
    if(groups.has(date)) groups.get(date).push(match);
  }

  setHTML('calciumSportAssignments',calendarDays.map(day=>{
    const date=dayDates[day];
    const amount=groups.get(date)?.length||0;
    return `<div class="calcium-sport-day-count"><span>${escapeHTML(day)}</span><strong>${amount}</strong><small>${amount===1?'game':'games'} to play</small></div>`;
  }).join(''));

  const html=[...groups].map(([key,dayMatches])=>{
    const date=parseDateOnly(key);
    const label=`${weekdayNameFromDate(date)} ${formatShortDateFromDate(date).replace(/\.$/,'')}`;
    // Keep each play day in real kickoff order, irrespective of competition.
    dayMatches.sort((a,b)=>
      matchDateSortValue(a)-matchDateSortValue(b) ||
      String(a.MatchID||'').localeCompare(String(b.MatchID||'')));
    const body=dayMatches.length
      ? dayMatches.map(match=>renderMatchRowFlat(match,true)).join('')
      : '<div class="empty home-empty">No games.</div>';
    return `<section class="home-time-block">
      <div class="home-time-heading my-games-day-heading">
        <span>${escapeHTML(label)}</span>
        <span class="my-games-day-counts"><span>${dayMatches.length} ${dayMatches.length===1?'GAME':'GAMES'}</span></span>
      </div>
      ${body}
    </section>`;
  }).join('');
  setHTML('calciumSportList',html);
}

function renderScoreboard(){ const matches=getFilteredMatches(); if(!matches.length){ setHTML('scoreboardList','<div class="empty">No matches found.</div>'); return; } const round=getNextUpRound(matches); if(!round){ setHTML('scoreboardList','<div class="empty">No matches found.</div>'); return; } const rows=matches.filter(m=>normaliseText(m.Round||'')===normaliseText(round)).sort((a,b)=>matchDateSortValue(a)-matchDateSortValue(b)); const scheduled=rows.some(m=>m.Status!=='FT'); setHTML('scoreboardList',`${scheduled?'':'<div class="season-complete-note">Season completed. Showing the last round played.</div>'}<section class="round-block"><div class="round-heading">${escapeHTML(formatRoundLabel(round))}</div>${rows.map(renderScoreboardRow).join('')}</section>`); }
function renderScoreboardRow(match){ const p=formatScoreboardDateParts(match.Date,match.Time); const score=match.Status==='FT'?renderScoreText(match):'vs'; const click=match.MatchID?`onclick="openMatchDetail('${escapeAttr(match.MatchID)}')"`:''; return `<article class="scoreboard-row ${match.MatchID?'is-clickable':''}" ${click}><div class="scoreboard-date"><span class="scoreboard-date-main">${escapeHTML(p.date)}</span><span class="scoreboard-time-main">${escapeHTML(p.time)}</span></div><div class="score-team-home-name">${escapeHTML(match.HomeTeam)}</div><div class="score-team-home-logo">${renderTeamLogo(match.HomeLogo,match.HomeTeam)}</div><div class="scoreboard-score">${score}</div><div class="score-team-away-logo">${renderTeamLogo(match.AwayLogo,match.AwayTeam)}</div><div class="score-team-away-name">${escapeHTML(match.AwayTeam)}</div></article>`; }
function renderResults(){ const results=getFilteredMatches().filter(m=>m.Status==='FT').sort((a,b)=>matchDateSortValue(a)-matchDateSortValue(b)); setHTML('resultsList',results.length?renderGroupedScoreboard(results):'<div class="empty">No results found.</div>'); setText('resultsCount',`${results.length} matches`); }
function renderFixtures(){ const fixtures=getFilteredMatches().filter(m=>m.Status!=='FT').sort((a,b)=>matchDateSortValue(a)-matchDateSortValue(b)); setHTML('fixturesList',fixtures.length?renderGroupedScoreboard(fixtures):'<div class="empty">No scheduled games found.</div>'); setText('fixturesCount',`${fixtures.length} matches`); }
function renderGroupedScoreboard(matches){ const grouped=groupBy(matches,m=>formatRoundLabel(m.Round)); return Object.keys(grouped).map(round=>`<section class="round-block"><div class="round-heading">${escapeHTML(round)}</div>${grouped[round].map(renderScoreboardRow).join('')}</section>`).join(''); }
let standingsCompactView=true;

function toggleStandingsView(){
  standingsCompactView=!standingsCompactView;
  if(currentHomeTab==='europe' && isHomePage()) return $('euroLeague').onchange?.();
  renderStandings();
}

window.toggleStandingsView=toggleStandingsView;
function renderStandings(){

  const liveLabel=$('standingsLiveLabel');
  if(liveLabel){
    liveLabel.style.display=standingsCompactView ? 'none' : '';
  }

  const standings=getFilteredStandings();

 if(!standings.length){

  const knockoutMatches=getCompetitionMatches();

  if(knockoutMatches.length){
    setHTML(
      'standingsContainer',
      renderKnockoutBracket(knockoutMatches)
    );
    return;
  }

  setHTML(
    'standingsContainer',
    '<div class="empty">No standings found.</div>'
  );

  return;
}

  const groups=groupBy(standings,getStandingGroupKey);

  renderStandingGroups(groups,'standingsContainer',false);
}

function renderStandingGroups(groups,target,fromSheet){
  const orderedGroups=Object.keys(groups).sort((a,b)=>
    a.localeCompare(b,undefined,{numeric:true})
  );

  const isGroupStage=!fromSheet && isGroupStageCompetition();

  const viewToggle=`
    <div class="standings-view-controls">
      <button
        type="button"
        class="standings-view-toggle"
        onclick="toggleStandingsView()"
      >
        ${standingsCompactView ? '▤ Detailed Table' : '▦ Full Table'}
      </button>
    </div>
  `;

  /* =========================
     COMPACT FULL TABLE
     ========================= */

  if(standingsCompactView){

  const compactGroups=orderedGroups.map(groupName=>{

    const rows=fromSheet ? groups[groupName] : [...groups[groupName]].sort(compareStandingRows);
    const showGroupName=orderedGroups.length>1;

    const compactRows=rows.map((team,i)=>{

      const zone=fromSheet ? team.zone : getRankClass(
        i,
        rows.length,
        isGroupStage,
        team,
        groupName
      );

      return `
        <div class="compact-standing-row standing-row-${zone.replace('rank-','')}">

          <span class="rank-badge ${zone}">
            ${i+1}
          </span>

          <div class="compact-standing-team">
            ${renderTeamLogo(getStandingTeamLogo(team),team.Team)}
            <span>${escapeHTML(team.Team)}</span>
          </div>

          <strong class="compact-games-played">
            ${safeNumber(team.Played)}
          </strong>

          <strong class="compact-points-box">
            ${safeNumber(team.Points)}
          </strong>

        </div>
      `;
    }).join('');

    return `
      <section class="table-card compact-table-card">

        ${showGroupName ? `
          <div class="compact-group-title">
            ${escapeHTML(groupName)}
          </div>
        ` : ''}

        <div class="compact-standings-list" data-team-count="${rows.length}">
          ${compactRows}
        </div>

      </section>
    `;

  }).join('');

  setHTML(
    target,
    viewToggle + '<div class="compact-standings-groups">' + compactGroups + '</div>' + (fromSheet ? routeLegend(groups[orderedGroups[0]]) : '')
  );

  return;
}

  /* =========================
     EXISTING DETAILED TABLE
     ========================= */

  const detailedTables=orderedGroups.map(groupName=>{

    const rows=fromSheet ? groups[groupName] : [...groups[groupName]].sort(compareStandingRows);
    const legend=fromSheet ? routeLegend(rows) : getCompetitionLegend(isGroupStage);

    return `
      <section class="table-card">

        <div class="table-card-header">
          <h3>${escapeHTML(groupName)}</h3>
          <span>${rows.length} teams</span>
        </div>

        <div class="standings-table-wrap">

          <table class="standings-table">

            <thead>
              <tr>
                <th>#</th>
                <th>Team</th>
                <th>PT</th>
                <th>GW</th>
                <th>W</th>
                <th>D</th>
                <th>L</th>
                <th>GF</th>
                <th>GA</th>
                <th>GD</th>
              </tr>
            </thead>

            <tbody>

              ${rows.map((team,i)=>{

                const zone=fromSheet ? team.zone : getRankClass(
                  i,
                  rows.length,
                  isGroupStage,
                  team,
                  groupName
                );

                return `
                  <tr class="standing-row standing-row-${zone.replace('rank-','')}">

                    <td>
                      <span class="rank-badge ${zone}">
                        ${i+1}
                      </span>
                    </td>

                    <td class="team-cell">
                      <div class="standing-team-content">
                        ${renderTeamLogo(getStandingTeamLogo(team),team.Team)}
                        <span class="standing-team-name">
                          ${escapeHTML(team.Team)}
                        </span>
                      </div>
                    </td>

                    <td class="standings-points">
                      <strong>${safeNumber(team.Points)}</strong>
                    </td>

                    <td>${safeNumber(team.Played)}</td>
                    <td>${safeNumber(team.Won)}</td>
                    <td>${safeNumber(team.Drawn)}</td>
                    <td>${safeNumber(team.Lost)}</td>
                    <td>${safeNumber(team.GoalsFor)}</td>
                    <td>${safeNumber(team.GoalsAgainst)}</td>
                    <td>${formatGoalDifference(team.GoalDifference)}</td>

                  </tr>
                `;
              }).join('')}

            </tbody>

          </table>

        </div>

        ${legend}

      </section>
    `;
  }).join('');

  setHTML(
    target,
    `${viewToggle}${detailedTables}`
  );
}
let activeKnockoutRound='';

function renderKnockoutBracket(matches){

  const knockoutMatches=(matches||[])
    .filter(match=>String(match.Round||'').trim());

  if(!knockoutMatches.length){
    return '<div class="empty">No standings found.</div>';
  }

  const grouped=groupBy(
    knockoutMatches,
    match=>String(match.Round||'').trim()
  );

  const stages=Object.keys(grouped)
    .map(round=>({
      label:round,
      matches:[...grouped[round]].sort(
        (a,b)=>matchDateSortValue(a)-matchDateSortValue(b)
      )
    }))
    .sort((a,b)=>{

      const dateDifference=
        matchDateSortValue(a.matches[0])-
        matchDateSortValue(b.matches[0]);

      if(dateDifference!==0){
        return dateDifference;
      }

      return roundSortValue(a.label)-roundSortValue(b.label);
    });

  if(!stages.length){
    return '<div class="empty">No standings found.</div>';
  }

  /* Default = latest available round */
  const activeExists=stages.some(
    stage=>stage.label===activeKnockoutRound
  );

  if(!activeExists){
    activeKnockoutRound=stages[stages.length-1].label;
  }

  const activeStage=
    stages.find(stage=>stage.label===activeKnockoutRound)
    || stages[stages.length-1];

  return `
    <div class="knockout-round-view">

      <div class="knockout-round-tabs">

        ${stages.map(stage=>`
          <button
            type="button"
            class="knockout-round-tab ${
              stage.label===activeStage.label ? 'is-active' : ''
            }"
            onclick="selectKnockoutRound(
              ${escapeAttr(JSON.stringify(stage.label))}
            )"
          >
            ${escapeHTML(stage.label)}
          </button>
        `).join('')}

      </div>

      <div class="knockout-selected-round">

        <div class="knockout-selected-round-header">
          <h3>${escapeHTML(activeStage.label)}</h3>
          <span>${activeStage.matches.length} matches</span>
        </div>

        <div class="knockout-selected-round-grid">

          ${activeStage.matches.map(match=>
            renderKnockoutBracketMatch(match)
          ).join('')}

        </div>

      </div>

    </div>
  `;
}


function selectKnockoutRound(round){

  activeKnockoutRound=String(round||'').trim();

  renderStandings();
}

window.selectKnockoutRound=selectKnockoutRound;

function renderKnockoutBracketMatch(match){

  const played=isPlayedMatch(match);

  const homeScore=safeNumber(match.HomeScore);
  const awayScore=safeNumber(match.AwayScore);

  const homePens=Number(match.HomePens);
  const awayPens=Number(match.AwayPens);

  let homeWinner=false;
  let awayWinner=false;

  if(played){

    if(homeScore>awayScore){
      homeWinner=true;
    }

    else if(awayScore>homeScore){
      awayWinner=true;
    }

    else if(
      Number.isFinite(homePens) &&
      Number.isFinite(awayPens)
    ){
      homeWinner=homePens>awayPens;
      awayWinner=awayPens>homePens;
    }
  }

  const click=match.MatchID
    ? `onclick="openMatchDetail('${escapeAttr(match.MatchID)}')"`
    : '';

  const renderScore=(score,pens)=>{

    if(!played){
      return '';
    }

    const penalty=
      Number.isFinite(Number(pens)) &&
      String(pens??'').trim()!==''
        ? `<small>(${escapeHTML(pens)})</small>`
        : '';

    return `
      <strong class="knockout-team-score">
        ${escapeHTML(score)}
        ${penalty}
      </strong>
    `;
  };

  return `
    <button
      type="button"
      class="knockout-match-card ${match.MatchID?'is-clickable':''}"
      ${click}
    >

      <div class="knockout-team ${homeWinner?'is-winner':''}">

        ${renderTeamLogo(
          match.HomeLogo || findTeamLogo(match.HomeTeam),
          match.HomeTeam
        )}

        <span class="knockout-team-name">
          ${escapeHTML(match.HomeTeam)}
        </span>

        ${renderScore(match.HomeScore,match.HomePens)}

      </div>

      <div class="knockout-team ${awayWinner?'is-winner':''}">

        ${renderTeamLogo(
          match.AwayLogo || findTeamLogo(match.AwayTeam),
          match.AwayTeam
        )}

        <span class="knockout-team-name">
          ${escapeHTML(match.AwayTeam)}
        </span>

        ${renderScore(match.AwayScore,match.AwayPens)}

      </div>

    </button>
  `;
}
function renderStats(){ const stats=getFilteredStats(); renderStatList('topScorers',stats,'Goals','topScorers'); renderStatList('topAssists',stats,'Assists','topAssists'); renderStatList('cleanSheets',stats,'CleanSheets','cleanSheets'); renderStatList('yellowCards',stats,'YellowCards','yellowCards'); renderStatList('redCards',stats,'RedCards','redCards'); }
function renderStatList(id,stats,key,expandKey){ const all=stats.filter(r=>Number(r[key])>0).sort((a,b)=>Number(b[key])-Number(a[key])||String(a.Player||'').localeCompare(String(b.Player||''))); if(!all.length){ setHTML(id,'<div class="empty">No data yet.</div>'); return; } const visible=expandedStats[expandKey]?all:all.slice(0,3); const rows=visible.map((r,i)=>`<div class="stat-row"><span class="stat-rank">${i+1}</span><span class="stat-player">${renderTeamLogo(r.Logo,r.Team)}${renderPlayerLink(r.Player,'stat-player-name',r.Team)}</span><strong class="stat-value">${safeNumber(r[key])}</strong></div>`).join(''); const btn=all.length>3?`<button class="stat-toggle" type="button" onclick="toggleStatList('${expandKey}')">${expandedStats[expandKey]?'Show less':`See more (${all.length})`}</button>`:''; setHTML(id,rows+btn); }
window.toggleStatList = key => { expandedStats[key]=!expandedStats[key]; renderStats(); };
// Match team crests by the same canonical spelling used throughout the site.
window.CALCIUM_LOGO_KEYS=new Map(
  Object.entries(window.CALCIUM_LOGO_FALLBACKS||{}).map(([team,url])=>[normaliseTeamName(team),url])
);
function teamLogoImage(url,teamName='Team logo'){
  const original=String(url||'').trim();
  const name=String(teamName||'').trim();
  const stable=window.CALCIUM_LOGO_FALLBACKS?.[name]
    || window.CALCIUM_LOGO_KEYS?.get(normaliseTeamName(name))
    || '';
  const source=stable||original;
  if(!source)return '';
  const mirror=stable.replace(/^https:\/\/raw\.githubusercontent\.com\/([^/]+\/[^/]+)\/([^/]+)\//,'https://cdn.jsdelivr.net/gh/$1@$2/');
  const backup=original||stable;
  const alternatives=[...new Set([original,mirror,'https://images.weserv.nl/?url='+encodeURIComponent(backup)])]
    .filter(src=>src && src!==source);
  return `<img src="${escapeAttr(source)}" alt="${escapeAttr(teamName)}" loading="lazy" referrerpolicy="no-referrer" data-crests="${escapeAttr(JSON.stringify(alternatives))}" onerror="retryTeamCrest(this)">`;
}
function retryTeamCrest(img){
  const remaining=JSON.parse(img.dataset.crests);
  if(!remaining.length){img.onerror=null;img.style.visibility='hidden';return;}
  const next=remaining.shift();
  img.dataset.crests=JSON.stringify(remaining);
  img.src=next;
}
function renderTeamLogo(url,teamName){
  const hasSource=!!(url||window.CALCIUM_LOGO_FALLBACKS?.[String(teamName||'').trim()]||window.CALCIUM_LOGO_KEYS?.get(normaliseTeamName(teamName)));
  if(!hasSource) return '<span class="team-logo team-logo-empty"></span>';
  return `<span class="team-logo">${teamLogoImage(url,teamName||'Team logo')}</span>`;
}
function buildPlayerImageLookup(players){
  const lookup=new Map();
  if(!Array.isArray(players)) return lookup;

  players.forEach(row=>{
    const name=String(row?.playerName??'').trim();
    const imageUrl=String(row?.imageUrl??'').trim();
    const identity=identityForPlayer(row.playerId||row['Player ID']||name,row.team||row.Team||'');
    const key=identity?'id:'+identity.id.toLowerCase():playerIdentityKey(name);
    if(!identity&&identitiesForName(name).length>1)return;

    if(key && imageUrl && !lookup.has(key)){
      lookup.set(key,imageUrl);
    }
  });

  return lookup;
}
function buildPlayerTeamsLookup(rows){
  const lookup=new Map();
  if(!Array.isArray(rows)) return lookup;
  rows.forEach(row=>{
    const name=String(row?.['Player Name']??row?.Player??'').trim();
    const team=String(row?.Team??'').trim();
    if(!name||!team) return;
    const ref=playerReference(identityFromRef(row['Player ID'])?row['Player ID']:name,team);
    const key=canonicalPlayerKey(ref,team);
    if(key.startsWith('ambiguous:'))return;
    if(!lookup.has(key)) lookup.set(key,[]);
    lookup.get(key).push({
  playerRef:ref,
  playerName:name,
  team,
  startDate:String(row['Start Date']??'').trim(),
  endDate:String(row['End Date']??'').trim(),
  position:String(row.Position??'').trim(),
  teamType:String(row['Team Type']??row.TeamType??'').trim(),
  status:String(row.Status??'').trim()
});
  });
  return lookup;
}
// Identity normalization is separate from the event-name cleanup below.
function playerIdentityKey(value){
  return String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[.‘’']/g,'').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
}
function playerInitialSurname(value){
  const parts=playerIdentityKey(value).split(' ');
  return parts.length>1?`${parts[0][0]} ${parts.slice(1).join(' ')}`:'';
}
function buildPlayerAliasLookup(){
  const aliases=new Map(), candidates=new Map();
  for(const key of playerTeamsLookup.keys()){
    if(key.startsWith('id:'))continue;
    aliases.set(key,key);
    const short=playerInitialSurname(key);
    if(short){ if(!candidates.has(short)) candidates.set(short,[]); candidates.get(short).push(key); }
  }
  for(const row of appData?.players||[]){
    const key=playerIdentityKey(row['Player Name']??row.Player??row.Name??row[0]);
    if(aliases.has(key)) continue;
    const matches=candidates.get(playerInitialSurname(key))||[];
    // A shared initial is insufficient for two different full first names.
    if(matches.length===1 && (key.split(' ')[0].length===1 || matches[0].split(' ')[0].length===1)) aliases.set(key,matches[0]);
  }
  return aliases;
}
let canonicalIndexSource=null,canonicalInitialIndex=new Map();
function ensureCanonicalInitialIndex(){
  if(canonicalIndexSource===playerTeamsLookup)return;
  canonicalInitialIndex=new Map();
  for(const key of playerTeamsLookup.keys()){
    if(key.startsWith('id:'))continue;
    const short=playerInitialSurname(key);
    if(!short)continue;
    if(!canonicalInitialIndex.has(short))canonicalInitialIndex.set(short,[]);
    canonicalInitialIndex.get(short).push(key);
  }
  canonicalIndexSource=playerTeamsLookup;
}
function canonicalPlayerKey(name,team=''){
  const identity=identityForPlayer(name,team);
  if(identity)return 'id:'+identity.id.toLowerCase();
  const known=identitiesForName(name);
  if(known.length>1)return 'ambiguous:'+playerIdentityKey(name);
  const key=playerIdentityKey(name);
  if(playerAliasLookup.has(key)) return playerAliasLookup.get(key);
  ensureCanonicalInitialIndex();
  const matches=canonicalInitialIndex.get(playerInitialSurname(key))||[];
  return matches.length===1 && (key.split(' ')[0].length===1 || matches[0].split(' ')[0].length===1)?matches[0]:key;
}
function canonicalPlayerName(name){ return identityFromRef(name)?.name||playerTeamsLookup.get(canonicalPlayerKey(name))?.[0]?.playerName||String(name||'').trim(); }
function normaliseProfileSeason(value){
  const text=String(value??'').trim(),range=text.match(/^(\d{4})\s*[-/]\s*(\d{2}|\d{4})$/);
  return range?(range[2].length===2?String(Number(range[1].slice(0,2)+range[2])):range[2]):text;
}
function isManagerAssignment(item){
  return normaliseText(item?.position)==='manager';
}
function getAssignmentSeason(item){
  return normaliseProfileSeason(getSeasonYearForDate(item?.startDate));
}
function getAssignmentLastSeason(item){
  const startSeason=Number(getAssignmentSeason(item));
  if(!startSeason) return '';

  if(normaliseText(item?.status)==='active'){
    return String(Math.max(startSeason,getCurrentSeasonYear()));
  }

  const end=parseDateOnly(item?.endDate);
  if(!end) return String(startSeason);

  const endSeason=Number(getSeasonYearForDate(end));
  const finalSeason=end.getMonth()>=7 ? endSeason-1 : endSeason;
  return String(Math.max(startSeason,finalSeason));
}
function assignmentAppliesToSeason(item,season){
  const selected=Number(normaliseProfileSeason(season));
  if(!selected) return false;

  if(!isManagerAssignment(item)){
    const first=Number(getAssignmentSeason(item));
    const last=Number(getAssignmentLastSeason(item));
    return !!first && selected>=first && selected<=last;
  }

  const seasonStart=new Date(selected-1,7,1);
  const seasonEnd=new Date(selected,6,31,23,59,59);
  const start=parseDateOnly(item?.startDate);
  const end=parseDateOnly(item?.endDate);
  return !!start && start<=seasonEnd && (!end || end>=seasonStart);
}
function getAssignmentSeasons(rows){
  const seasons=new Set();
  (rows||[]).forEach(item=>{
    if(!isManagerAssignment(item)){
      let season=Number(getAssignmentSeason(item));
      const lastSeason=Number(getAssignmentLastSeason(item));
      while(season && season<=lastSeason){
        seasons.add(String(season));
        season++;
      }
      return;
    }

    const start=parseDateOnly(item?.startDate);
    if(!start) return;
    const end=parseDateOnly(item?.endDate)||new Date();
    let season=Number(getSeasonYearForDate(start));
    const lastSeason=Number(getSeasonYearForDate(end));
    while(season && season<=lastSeason){
      seasons.add(String(season));
      season++;
    }
  });
  return [...seasons].sort((a,b)=>Number(b)-Number(a));
}
function getProfileMatchSeason(match){
  return normaliseProfileSeason(match.Year||match.Season||getSeasonYearForDate(match.Date));
}
function getPlayerSeasonRows(name,season){
  return (playerTeamsLookup.get(canonicalPlayerKey(name))||[])
    .filter(row=>assignmentAppliesToSeason(row,season));
}
function getPreferredPlayerSeason(name,requested){
  const available=getAssignmentSeasons(
    playerTeamsLookup.get(canonicalPlayerKey(name))||[]
  );
  const preferred=normaliseProfileSeason(
    requested||appData?.selectedCompetition?.Year||getCurrentSeasonYear()
  );
  return available.includes(preferred) ? preferred : (available[0]||'');
}
function renderPlayerSearchLabel(ref){
  const rows=getPlayerSeasonRows(ref,getPreferredPlayerSeason(ref));
  const identity=identityFromRef(ref);
  const detail=[...new Set(rows.map(r=>[r.team,r.position].filter(Boolean).join(' · ')))].join(' / ')||
    (identity?[identity.team,identity.position].filter(Boolean).join(' · '):'');
  return `<span><strong>${escapeHTML(playerDisplayName(ref))}</strong>${detail?`<small style="display:block">${escapeHTML(detail)}</small>`:''}</span>`;
}
function findSearchPlayers(players,query){
  const q=playerIdentityKey(query);
  const aliasMatches=new Set([...playerAliasLookup].filter(([alias])=>alias.includes(q)).map(([,key])=>key));
  const exact=players.filter(ref=>playerIdentityKey(playerDisplayName(ref))===q);
  if(exact.length)return exact.slice(0,8);
  return players.filter(ref=>{
    const identity=identityFromRef(ref);
    return [playerDisplayName(ref),identity?.fullName||''].some(n=>playerIdentityKey(n).includes(q))||
      aliasMatches.has(canonicalPlayerKey(ref));
  }).slice(0,8);
}
function normalisePlayerName(value){
  return String(value||'')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/^\s*[•\-–—]\s*/,'')
    .replace(/^\s*\+\s*/,'')
    .replace(/^\s*\d+(?:\+\d+)?\s*['’]?\s*/,'')
    .replace(/\(\s*\d+(?:\+\d+)?\s*['’]?\s*\)/g,'')
    .replace(/\s+\d+(?:\+\d+)?\s*['’]?\s*$/,'')
    .replace(/\s*OG\s*$/i,'')
    .replace(/P\s*$/i,'')
    .replace(/\s+/g,' ')
    .trim()
    .toLocaleLowerCase();
}
function getPlayerImageUrl(playerName){
  const identity=identityFromRef(playerName);
  if(identity)return identity.imageUrl||'';
  if(identitiesForName(playerName).length>1)return '';
  const key=canonicalPlayerKey(playerName),name=canonicalPlayerName(playerName);
  const exact=playerImageLookup.get(playerIdentityKey(name));
  if(exact) return exact;
  const images=new Set();
  for(const row of appData?.players||[]){
    const alias=String(row['Player Name']??row.Player??row.Name??row[0]??'');
    if(playerAliasLookup.get(playerIdentityKey(alias))===key){
      const url=playerImageLookup.get(playerIdentityKey(alias));
      if(url) images.add(url);
    }
  }
  return images.size===1?[...images][0]:'';
}
function renderPlayerImage(playerName){
  const ref=String(playerName||'').trim(),name=playerDisplayName(ref)||'Player';
  const imageUrl=getPlayerImageUrl(ref)||'player-placeholder.svg';
  return `<span class="player-photo"><img src="${escapeAttr(imageUrl)}" alt="${escapeAttr(name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='player-placeholder.svg'"></span>`;
}
function renderPlayerLink(playerName,nameClass='',team=''){
  const ref=playerReference(playerName,team),name=playerDisplayName(ref);
  if(!name)return '';
  return `<button class="player-link ${escapeAttr(nameClass)}" type="button" onclick="openPlayerProfile(${escapeAttr(JSON.stringify(ref))},event)" title="Open ${escapeAttr(name)} profile">${renderPlayerImage(ref)}<span>${escapeHTML(name)}</span></button>`;
}
async function openMatchDetail(matchId){
  const unique=getProfileMatches();
  const match=unique.find(m=>m.MatchID===matchId||m.ID===matchId);
  if(!match) return;
  const modal=$('matchModal'),content=$('matchDetailContent');
  if(!modal||!content) return;
  const hasEvents=getMatchEvents(match.MatchID||match.ID).length>0;
  content.innerHTML=renderMatchDetail(match,!hasEvents&&isHomePage());
  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  if(!hasEvents&&isHomePage()){
    await loadCompetitionDetailsForMatch(match);
    if(!modal.classList.contains('hidden')&&!content.querySelector('.match-history-panel.is-open')){
      content.innerHTML=renderMatchDetail(match,false);
    }
  }
}
window.openMatchDetail=openMatchDetail;
function closeMatchModal(){ $('matchModal')?.classList.add('hidden'); document.body.classList.remove('modal-open'); }
window.closeMatchModal=closeMatchModal;
function renderMatchDetail(match,eventsLoading=false){
  const events=getMatchEvents(match.MatchID||match.ID);
  const youtube=match.YouTubeURL||match.YoutubeURL||match.HighlightsURL||'';
  const penalty=getPenaltyWinnerText(match);
  const motm=getMatchMOTM(match);

  const competition =
    match.Competition ||
    match.CompetitionLabel ||
    match['Competition Name'] ||
    appData?.selectedCompetition?.['Competition Name'] ||
    appData?.site?.competition ||
    '';
  const roundLabel = String(match.Round || '').trim();

  const eventContent=events.length
    ? renderTimelineEvents(events,match)
    : renderMatchHistoryAction(match);

  return `
    <section class="match-hero">

      <div class="match-date-main">
  ${escapeHTML(formatFullDateTime(match.Date,match.Time))}

  ${competition ? `
    <div style="margin-top:4px;font-size:13px;font-weight:700;opacity:.72;">
      ${escapeHTML(competition)}
    </div>
  ` : ''}

  ${roundLabel ? `
    <div style="font-size:13px;font-weight:700;opacity:.72;">
      ${escapeHTML(roundLabel)}
    </div>
  ` : ''}
</div>

      <div class="match-main-teams">

        <button type="button" class="match-main-team game-team-link" ${gameTeamAction(match.HomeTeam,match.MatchID||match.ID)}>
          <div class="match-main-logo">
            ${teamLogoImage(match.HomeLogo,match.HomeTeam)}
          </div>
          <strong>${escapeHTML(match.HomeTeam)}</strong>
        </button>

        <div class="match-main-score">
          <div>${renderScoreText(match)}</div>
          ${penalty ? `<span>${escapeHTML(penalty)}</span>` : ''}
        </div>

        <button type="button" class="match-main-team game-team-link" ${gameTeamAction(match.AwayTeam,match.MatchID||match.ID)}>
          <div class="match-main-logo">
            ${teamLogoImage(match.AwayLogo,match.AwayTeam)}
          </div>
          <strong>${escapeHTML(match.AwayTeam)}</strong>
        </button>

      </div>

    </section>

    <section class="venue-row">
      <span>🏟️ Venue:</span>
      <strong>${escapeHTML(match.Venue||match.Stadium||'Venue unavailable')}</strong>
    </section>

    <section class="event-section">
      ${eventContent}
    </section>

    ${motm ? `
      <section class="motm-row">
        <span>⭐ Man of the Match:</span>
        ${renderPlayerLink(motm)}
      </section>
    ` : ''}

    ${renderHighlights(youtube)}
  `;
}
function renderMatchHistoryAction(match){
  const home=escapeAttr(JSON.stringify(String(match.HomeTeam||'')));
  const away=escapeAttr(JSON.stringify(String(match.AwayTeam||'')));

  return `
    <div id="matchHistoryPanel" class="match-history-panel">
      <button
        class="match-history-button"
        type="button"
        aria-expanded="false"
        onclick="showMatchHistory(${home},${away})"
      >
        History
      </button>
      <div id="matchHistoryContent" class="match-history-content" aria-live="polite"></div>
    </div>
  `;
}
async function showMatchHistory(homeTeam,awayTeam){
  const panel=$('matchHistoryPanel');
  const content=$('matchHistoryContent');
  if(!panel||!content) return;

  panel.classList.add('is-open');
  panel.querySelector('.match-history-button')?.setAttribute('aria-expanded','true');
  content.innerHTML='<div class="empty">Loading history...</div>';

  await ensureProfileMatches();

  if(!$('matchHistoryContent')) return;

  const homeKey=normaliseTeamName(homeTeam);
  const awayKey=normaliseTeamName(awayTeam);
  const history=getProfileMatches()
    .filter(match=>{
      if(!isPlayedMatch(match)) return false;
      const matchHome=normaliseTeamName(match.HomeTeam);
      const matchAway=normaliseTeamName(match.AwayTeam);
      return (
        (matchHome===homeKey&&matchAway===awayKey) ||
        (matchHome===awayKey&&matchAway===homeKey)
      );
    })
    .sort((a,b)=>matchDateSortValue(b)-matchDateSortValue(a));

  content.innerHTML=history.length
    ? history.map(match=>{
        const matchId=match.MatchID||match.ID||'';
        const competition=match.Competition||match['Competition Name']||'Competition';
        const round=String(match.Round||'').trim();
        const context=[competition,round].filter(Boolean).join(' · ');
        const action=matchId
          ? `onclick="openMatchDetail(${escapeAttr(JSON.stringify(matchId))})"`
          : '';

        return `
          <button class="match-history-row" type="button" ${action}>
            <span class="match-history-date">
              ${escapeHTML(formatFullDateTime(match.Date,''))}
            </span>
            <span class="match-history-game">
              <strong>
                ${escapeHTML(match.HomeTeam)}
                ${escapeHTML(renderScoreText(match))}
                ${escapeHTML(match.AwayTeam)}
              </strong>
              <small>${escapeHTML(context)}</small>
            </span>
          </button>
        `;
      }).join('')
    : '<div class="empty">No previous meetings found.</div>';
}
window.showMatchHistory=showMatchHistory;

function resolveMatchCompetitionSlug(match){
  const direct=String(match.CompetitionSlug||match.Slug||'').trim();
  if(direct) return direct;
  const matchName=normaliseCompetitionName(match.Competition||match['Competition Name']||'');
  const matchYear=String(match.Year||match.Season||'').trim();
  const candidates=(appData?.competitions||[]).filter(comp=>{
    const candidateName=normaliseCompetitionName(comp['Competition Name']||comp.Competition);
    return candidateName===matchName||candidateName.includes(matchName)||matchName.includes(candidateName);
  });
  const selected=candidates.find(comp=>!matchYear||String(comp.Year||'').trim()===matchYear)||candidates[0];
  if(selected) return makeCompetitionSlug(selected);
  return matchName?slugify(`${matchName} ${matchYear}`.trim()):'';
}
function mergeUniqueEvents(first,second){
  const seen=new Set();
  return ([]).concat(Array.isArray(first)?first:[],Array.isArray(second)?second:[]).filter(event=>{
    const key=[event.MatchID,event.Half,event.Minute,event.Team,event.Event,event.Player,event.Detail].join('|').toLowerCase();
    if(seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function getMatchEvents(matchId){ const targetId=String(matchId||'').trim(); const seen=new Set(); return (appData.allEvents||[]).filter(e=>String(e.MatchID||e['Match ID']||e.ID||'').trim()===targetId).filter(e=>{ const key=[e.MatchID,e.Half,e.Minute,e.Team,e.Event,e.Player,e.Detail].join('|').toLowerCase(); if(seen.has(key)) return false; seen.add(key); return true; }).sort((a,b)=>Number(a.Minute||0)-Number(b.Minute||0)); }
function renderHalfEvents(title,events,match){ if(!events.length) return `<div class="half-block"><div class="half-title">${escapeHTML(title)}</div><div class="empty">No events.</div></div>`; let liveHome=0, liveAway=0; const rows=events.map(e=>{ if(isGoalEvent(e)){ if(sameTeam(e.Team,match.HomeTeam)) liveHome++; if(sameTeam(e.Team,match.AwayTeam)) liveAway++; } return renderEventRow(e,match,liveHome,liveAway); }).join(''); return `<div class="half-block"><div class="half-title">${escapeHTML(title)}</div>${rows}</div>`; }
function renderEventRow(event,match,liveHome,liveAway){ const side=sameTeam(event.Team,match.HomeTeam)?'event-home':'event-away'; return `<div class="event-row ${side}"><div class="event-minute">${escapeHTML(event.Minute)}'</div><div class="event-content">${getEventLabel(event,liveHome,liveAway)}</div></div>`; }
function getEventLabel(event,liveHome,liveAway){
  const type=String(event.Event||'').toLowerCase().trim(), detail=String(event.Detail||'').trim(), player=String(event.Player||'').trim();
  const playerLabel=renderPlayerLink(player,'',event.Team);
  const detailLabel=renderEventDetail(detail,event.Team);
  if(type==='goal') return `<span class="goal-pill">⚽ ${liveHome} - ${liveAway}</span>${playerLabel}${detailLabel}`;
  if(type==='yellow card') return `<span>🟨</span>${playerLabel}${detailLabel}`;
  if(type==='red card') return `<span>🟥</span>${playerLabel}${detailLabel}`;
  if(type==='penalty missed'||type==='missed penalty') return `<span>❌</span>${playerLabel}<span class="event-detail">(Penalty missed)</span>`;
  return `<span>•</span>${playerLabel}${detailLabel}`;
}
function renderEventDetail(detail,team=''){
  const cleanDetail=cleanEventDetail(detail);
  if(!cleanDetail) return '';
  const assist=String(detail||'').match(/(?:^|,\s*)Assist:\s*(.+)$/i)?.[1]?.trim();
  if(assist) return `<span class="event-detail event-assist">(Assist: ${renderPlayerLink(assist,'',team)})</span>`;
  return `<span class="event-detail">(${escapeHTML(cleanDetail)})</span>`;
}

function renderTimelineEvents(events,match){ if(!events.length) return '<div class="empty">No events.</div>'; let liveHome=0, liveAway=0; const rows=events.map(e=>{ if(isGoalEvent(e)){ if(sameTeam(e.Team,match.HomeTeam)) liveHome++; if(sameTeam(e.Team,match.AwayTeam)) liveAway++; } return renderEventRow(e,match,liveHome,liveAway); }).join(''); return `<div class="timeline-block">${rows}</div>`; }
function cleanEventDetail(detail){ const text=String(detail||'').trim(); if(!text) return ''; return text.replace(/^Assist:\s*/i,'').replace(/^Penalty,\s*Assist:\s*/i,'Penalty, ').replace(/,\s*Assist:\s*/i,', '); }
function getMatchMOTM(match){ if(match.MOTM) return match.MOTM; const matchId=match.MatchID||match.ID; const row=(appData.matchData||appData.data||[]).find(item=>(item.MatchID||item['Match ID'])===matchId); return row ? (row.MOTM || row.Motm || '') : ''; }
function renderHighlights(url){ const cleanUrl=String(url||'').trim(); if(!cleanUrl) return ''; const id=getYouTubeId(cleanUrl); if(!id) return `<section class="highlights-card"><div class="highlights-header"><span>📺 Highlights</span><a href="${escapeAttr(cleanUrl)}" target="_blank" rel="noopener noreferrer">Open video</a></div></section>`; return `<section class="highlights-card"><div class="highlights-header"><span>📺 Highlights</span><a href="${escapeAttr(cleanUrl)}" target="_blank" rel="noopener noreferrer">Open on YouTube</a></div><a class="youtube-preview" href="${escapeAttr(cleanUrl)}" target="_blank" rel="noopener noreferrer"><img src="https://img.youtube.com/vi/${escapeAttr(id)}/maxresdefault.jpg" alt="YouTube highlights thumbnail" onerror="this.src='https://img.youtube.com/vi/${escapeAttr(id)}/hqdefault.jpg'"><span class="youtube-play">▶</span></a></section>`; }
function getYouTubeId(url){ const text=String(url||'').trim(); const patterns=[/youtube\.com\/watch\?v=([^&]+)/i,/youtu\.be\/([^?&]+)/i,/youtube\.com\/shorts\/([^?&]+)/i,/youtube\.com\/embed\/([^?&]+)/i]; for(const p of patterns){ const m=text.match(p); if(m?.[1]) return m[1]; } return ''; }
let playerProfileBackTeam='';

function openPlayerProfileFromTeam(playerName,teamName){
  playerProfileBackTeam=String(teamName||'').trim();

  closeTeamProfile();
  openPlayerProfile(playerName,null,undefined,teamName);

  const content=$('playerDetailContent');

  if(content && playerProfileBackTeam){
    content.insertAdjacentHTML(
      'afterbegin',
      `<div class="team-profile-back"><button type="button" onclick="backFromPlayerProfile()">← Back</button></div>`
    );
  }
}
window.openPlayerProfileFromTeam=openPlayerProfileFromTeam;
function openPlayerProfile(playerName,event,season,backTeam=''){
  playerProfileBackTeam=String(backTeam||'').trim();
  event?.stopPropagation?.();

  const ref=playerReference(playerName,backTeam);
  if(!identityFromRef(ref)&&identitiesForName(playerName).length>1){
    $('playerDetailContent').innerHTML='<div class="master-search-label">Choose player</div>'+identitiesForName(playerName).map(r=>`<button class="master-search-result" onclick="openPlayerProfile(${escapeAttr(JSON.stringify('@'+r.id))})">${renderPlayerImage('@'+r.id)}${renderPlayerSearchLabel('@'+r.id)}</button>`).join('');
    $('playerModal')?.classList.remove('hidden');document.body.classList.add('modal-open');return;
  }
  activePlayerProfileName=ref;
  activePlayerSeason=getPreferredPlayerSeason(activePlayerProfileName,season);

  renderActivePlayerProfile();
  $('playerModal')?.classList.remove('hidden');
  document.body.classList.add('modal-open');

  ensureProfileMatches().then(()=>{
    if(!$('playerModal')?.classList.contains('hidden')){
      renderActivePlayerProfile();
    }
  });
}
window.openPlayerProfile=openPlayerProfile;
function closePlayerProfile(){ $('playerModal')?.classList.add('hidden'); if($('matchModal')?.classList.contains('hidden')&&$('teamModal')?.classList.contains('hidden')) document.body.classList.remove('modal-open'); }
window.closePlayerProfile=closePlayerProfile;
function backFromPlayerProfile(){
  const team=playerProfileBackTeam;
  if(!team) return;

  playerProfileBackTeam='';

  closePlayerProfile();
  openTeamProfile(team);
}
window.backFromPlayerProfile=backFromPlayerProfile;
function renderActivePlayerProfile(){
  if(!$('playerDetailContent')) return;

  $('playerDetailContent').innerHTML=
    `${playerProfileBackTeam
      ? `<div class="team-profile-back"><button type="button" class="player-profile-back" onclick="backFromPlayerProfile()">← Back</button></div>`
      : ''
    }${renderPlayerProfile(activePlayerProfileName,activePlayerSeason)}`;
}
function changePlayerSeason(value){ activePlayerSeason=String(value); renderActivePlayerProfile(); }
window.changePlayerSeason=changePlayerSeason;
function getCurrentSeasonYear(date=new Date()){ return date.getMonth()>=7?date.getFullYear()+1:date.getFullYear(); }
function getSeasonYearForDate(value){ const d=parseDateOnly(value); return d?(d.getMonth()>=7?d.getFullYear()+1:d.getFullYear()):''; }
function isPlayedMatch(match){
  return String(match?.Status||'').toUpperCase()==='FT' || hasMatchResult(match);
}
function hasMatchResult(match){
  const home=String(match?.HomeScore??'').trim();
  const away=String(match?.AwayScore??'').trim();
  return /^\d+$/.test(home) && /^\d+$/.test(away);
}
function renderPlayerProfile(playerName,seasonYear=getCurrentSeasonYear()){
  const ref=playerReference(playerName),name=canonicalPlayerName(ref);
  const allAssignments=playerTeamsLookup.get(canonicalPlayerKey(ref))||[];

  const availableSeasons=getAssignmentSeasons(allAssignments);

  const selected=getPreferredPlayerSeason(ref,seasonYear);
  const assignments=getPlayerSeasonRows(ref,selected);
  const matches=getPlayerMatches(assignments,ref);

  const teams=assignments.length
    ? assignments.map(item=>renderPlayerTeamAssignment(item,selected)).join('')
    : '<div class="empty">Team information has not been added yet.</div>';

  const rows=matches.length
    ? matches.map(renderPlayerMatchRow).join('')
    : '<div class="empty">No played games are available for this player in this season.</div>';

  const options=availableSeasons
    .map(y=>`
      <option
        value="${escapeAttr(y)}"
        ${y===selected?'selected':''}
      >
        ${escapeHTML(y)}
      </option>
    `)
    .join('');

  /* =====================================================
     CURRENT LIVE TEAM
     ===================================================== */

  /*
    Profile header shows CURRENT situation only.

    Active:
    Spain · Manager

    No active assignment:
    No Current Team · Manager
  */

  const currentAssignment=allAssignments.find(x=>
  String(x.status||'').trim().toLowerCase()==='active' &&
  !String(x.endDate||'').trim()
);

const latestPosition=
  currentAssignment?.position ||
  allAssignments[allAssignments.length-1]?.position ||
  '';

const description=currentAssignment
  ? [currentAssignment.team,currentAssignment.position].filter(Boolean).join(' · ')
  : ['No Current Team',latestPosition].filter(Boolean).join(' · ');

  return `
    <section class="player-profile-hero">

      <div class="player-profile-photo">
        ${renderPlayerImage(ref)}
      </div>

      <div class="player-profile-copy">

        <div class="eyebrow">
          Player profile
        </div>

        <h2>
          ${escapeHTML(name)}
        </h2>

        <p>
          ${escapeHTML(description)}
        </p>

      </div>

      ${availableSeasons.length ? `
        <label class="profile-season-select">

          <span>Season</span>

          <select onchange="changePlayerSeason(this.value)">
            ${options}
          </select>

        </label>
      ` : ''}

    </section>

    <section class="player-teams-section">

      <h3>Teams</h3>

      ${teams}

    </section>

    <section class="player-matches-section">

      <h3>
        Games${selected ? ' · '+escapeHTML(selected) : ''}
      </h3>

      ${rows}

    </section>
  `;
}
function renderPlayerTeamAssignment(item,selectedSeason=''){
  const startDate=String(item.startDate||'').trim();
  const endDate=String(item.endDate||'').trim();
  let period='';

  if(isManagerAssignment(item)){
    const isCurrent=!endDate && normaliseText(item.status)==='active';
    period=isCurrent
      ? (startDate ? `Since ${startDate}` : 'Current')
      : (startDate && endDate
          ? `${startDate} – ${endDate}`
          : endDate ? `Until ${endDate}` : 'Previous team');
  }else{
    const season=normaliseProfileSeason(selectedSeason)||getAssignmentSeason(item);
    period=season ? `Season ${season}` : 'Season not listed';
  }

  const detail=[item.teamType,item.position,period]
    .filter(Boolean)
    .join(' · ');

  return `
    <div class="player-team-row">
      ${renderTeamLogo(findTeamLogo(item.team),item.team)}
      <span>
        <strong>${escapeHTML(item.team)}</strong>
        <small>${escapeHTML(detail)}</small>
      </span>
    </div>
  `;
}
// Competition pages only load their own fixtures. Fetch the existing home data
// on profile demand without touching the homepage or My Games scheduling arrays.
async function ensureProfileMatches(){
  if(appData?.allMatches?.length || profileGlobalMatches.length) return;
  if(!profileMatchesPromise){
    profileMatchesPromise=fetch(`${API_URL}?action=home&v=${Date.now()}`,{cache:'no-store'})
      .then(response=>{if(!response.ok) throw new Error('Could not load profile games'); return response.json();})
      .then(data=>{if(data.error) throw new Error(data.error); profileGlobalMatches=(data.allGames||[]).map(mapApiMatchToPascal);})
      .catch(error=>console.warn('Could not load all profile games.',error))
      .finally(()=>{profileMatchesPromise=null;});
  }
  return profileMatchesPromise;
}
function getProfileMatches(){
  const competition=appData?.selectedCompetition;
  const local=getCompetitionMatches().map(match=>({...match,
    Year:match.Year||competition?.Year||'',
    Competition:match.Competition||competition?.['Competition Name']||''}));
  return dedupeMatchArray(getGlobalMatches().concat(profileGlobalMatches,local,appData?.myGames||[]));
}
function orderProfileGames(matches,now=new Date()){
  const today=parseDateOnly(now);
  const completed=matches.filter(m=>String(m.Status||'').trim().toUpperCase()==='FT'&&parseDateOnly(m.Date)).sort((a,b)=>matchDateSortValue(b)-matchDateSortValue(a));
  const latestPlayed=completed.length?parseDateOnly(completed[0].Date):today;
  const next=matches.filter(m=>{
    const status=String(m.Status||'').trim().toUpperCase();
    return !['FT','POSTPONED','CANCELLED','CANCELED','PST','CANC','ABD'].includes(status)&&parseDateOnly(m.Date)>=today&&parseDateOnly(m.Date)>=latestPlayed;
  }).sort((a,b)=>matchDateSortValue(a)-matchDateSortValue(b))[0];
  return next?[next,...completed]:completed;
}
function getPlayerMatches(assignments,playerName){
  if(!assignments.length)return [];
  const eligible=getProfileMatches().filter(match=>assignments.some(item=>assignmentIncludesMatch(item,match)));
  return orderProfileGames(eligible).map(match=>({match,stats:getPlayerMatchStats(match,playerName)}));
}
function assignmentIncludesMatch(item,match){
  if(!sameTeam(item.team,match.HomeTeam)&&!sameTeam(item.team,match.AwayTeam)) return false;

  if(!isManagerAssignment(item)){
    return assignmentAppliesToSeason(item,getProfileMatchSeason(match));
  }

  const date=parseDateOnly(match.Date);
  const start=parseDateOnly(item.startDate);
  const end=parseDateOnly(item.endDate);
  if(!date||!start) return false;
  if(String(item.endDate||'').trim()&&!end) return false;
  return date>=start&&(!end||date<=end);
}
function profileGameScore(match){return String(match.Status||'').trim().toUpperCase()==='FT'?renderScoreText(match):'vs';}
function profileNextBadge(match){return String(match.Status||'').trim().toUpperCase()==='FT'?'':'<span class="profile-next-badge">Next game</span>';}
function getTeamSquad(teamName,season){
  const squad=[];
  const selectedSeason=normaliseProfileSeason(season);
  const currentSeason=String(getCurrentSeasonYear());

  for(const rows of playerTeamsLookup.values()){
    const teamRows=rows.filter(item=>
      !isManagerAssignment(item) &&
      sameTeam(item.team,teamName)
    );

    let row=null;

    if(selectedSeason===currentSeason){
      row=teamRows
        .filter(item=>
          normaliseText(item.status)==='active' &&
          Number(getAssignmentSeason(item))<=Number(selectedSeason)
        )
        .sort((a,b)=>Number(getAssignmentSeason(b))-Number(getAssignmentSeason(a)))[0]||null;
    }else{
      row=teamRows.find(item=>getAssignmentSeason(item)===selectedSeason)||null;
    }

    if(row) squad.push(row);
  }

  const positionOrder={
    GK:1,
    CB:10, RB:11, LB:12,
    CDM:20, CM:21, RM:22, LM:23, CAM:24,
    RW:30, LW:31, ST:32
  };

  return squad.sort((a,b)=>{
    const posA=String(a.position||'').trim().toUpperCase();
    const posB=String(b.position||'').trim().toUpperCase();
    const orderA=positionOrder[posA]??999;
    const orderB=positionOrder[posB]??999;
    return orderA!==orderB ? orderA-orderB : a.playerName.localeCompare(b.playerName);
  });
}

function renderTeamSquad(teamName,season){
  const squad=getTeamSquad(teamName,season);

  if(!squad.length){
    return '<div class="empty">No squad players found for this season.</div>';
  }

  const groups=[
    {
      title:'Goalkeepers',
      positions:['GK']
    },
    {
      title:'Defenders',
      positions:['CB','RB','LB']
    },
    {
      title:'Midfielders',
      positions:['CDM','CM','RM','LM','CAM']
    },
    {
      title:'Forwards',
      positions:['RW','LW','ST']
    }
  ];

  const renderPlayer=row=>`
    <button
      class="team-squad-player"
      type="button"
      onclick="closeTeamProfile();openPlayerProfile(${escapeAttr(JSON.stringify(row.playerRef||row.playerName))},null,${escapeAttr(JSON.stringify(String(season)))},${escapeAttr(JSON.stringify(teamName))})" >
      ${renderPlayerImage(row.playerRef||row.playerName)}
      <span>
        <strong>${escapeHTML(row.playerName)}</strong>
        <small style="display:block">${escapeHTML(row.position)}</small>
      </span>
    </button>
  `;

  return groups.map(group=>{
    const players=squad.filter(row=>
      group.positions.includes(String(row.position||'').trim().toUpperCase())
    );

    if(!players.length) return '';

    return `
      <div class="team-squad-group">
        <h4>${group.title}</h4>
        <div class="team-squad-grid">
          ${players.map(renderPlayer).join('')}
        </div>
      </div>
    `;
  }).join('');
}
function getPlayerMatchStats(match,playerName){
  const key=canonicalPlayerKey(playerName);
  const totals={goals:0,assists:0,yellow:0,red:0};
  getMatchEvents(match.MatchID||match.ID).forEach(event=>{
    const type=normaliseText(event.Event),player=canonicalPlayerKey(normalisePlayerName(event.Player),event.Team);
    if(player===key){ if(type==='goal') totals.goals++; if(type==='yellow card') totals.yellow++; if(type==='red card') totals.red++; }
    const assist=String(event.Detail||'').match(/(?:^|,\s*)Assist:\s*(.+)$/i)?.[1]?.trim();
    if(assist&&canonicalPlayerKey(assist,event.Team)===key) totals.assists++;
  });
  return totals;
}
function renderPlayerMatchRow(item){
  const match=item.match;
  const s=item.stats;

  const click=match.MatchID
    ? `onclick="closePlayerProfile();openMatchDetail('${escapeAttr(match.MatchID)}')"`
    : '';

  const badges=[
    s.goals ? `⚽ ${s.goals}` : '',
    s.assists ? `A ${s.assists}` : '',
    s.yellow ? `🟨 ${s.yellow}` : '',
    s.red ? `🟥 ${s.red}` : ''
  ].filter(Boolean).join(' ');

  const profileAssignments=
    playerTeamsLookup.get(
      canonicalPlayerKey(activePlayerProfileName)
    ) || [];

  const matchAssignment=profileAssignments.find(a=>
    assignmentIncludesMatch(a,match)
  );

  let result='';
  let resultClass='';

  if(matchAssignment && String(match.Status||'').trim().toUpperCase()==='FT'){
    const homeScore=Number(match.HomeScore);
    const awayScore=Number(match.AwayScore);

    if(Number.isFinite(homeScore) && Number.isFinite(awayScore)){
      const isHome=sameTeam(
        matchAssignment.team,
        match.HomeTeam
      );

      const teamScore=isHome ? homeScore : awayScore;
      const opponentScore=isHome ? awayScore : homeScore;

      if(teamScore>opponentScore){
        result='W';
        resultClass='win';
      }else if(teamScore<opponentScore){
        result='L';
        resultClass='loss';
      }else{
        result='D';
        resultClass='draw';
      }
    }
  }

  return `
    <button class="player-match-row" type="button" ${click}>
      <span class="player-match-date">
        ${escapeHTML(formatScoreboardDateParts(match.Date,match.Time).date)}
      </span>

      <span class="player-match-teams">
        <strong>
          ${escapeHTML(match.HomeTeam)}
          ${escapeHTML(profileGameScore(match))}
          ${escapeHTML(match.AwayTeam)}
        </strong>
        <small>
          ${escapeHTML(
            match.Competition ||
            match['Competition Name'] ||
            match.Round ||
            ''
          )}
        </small>
      </span>

      <span class="player-match-events">
        ${profileNextBadge(match)}${badges || ''}
        ${result
          ? `<span class="player-result-badge ${resultClass}">${result}</span>`
          : ''
        }
      </span>
    </button>
  `;
}

function getMasterSearchItems(){
 const players=[],seenP=new Set(),teams=[],seenT=new Set();
 const addP=(name,team='')=>{const ref=playerReference(name,team),key=canonicalPlayerKey(ref,team);if(ref&&!key.startsWith('ambiguous:')&&!seenP.has(key)){seenP.add(key);players.push(ref)}};
 const addT=name=>{name=String(name||'').trim();const key=normaliseTeamName(name);if(name&&!seenT.has(key)){seenT.add(key);teams.push(name)}};
 (appData?.playerTeams||[]).forEach(r=>{addP(identityFromRef(r?.['Player ID'])?r['Player ID']:(r?.['Player Name']||r?.Player),r?.Team);addT(r?.Team)});
 playerIdentityRegistry.forEach(r=>addP('@'+r.id));
 return {players,teams};
}
function renderMasterSearchResults(value){
 const box=$('masterSearchResults'),q=normaliseText(value); $('masterSearchClear')?.classList.toggle('hidden',!q);
 if(!box)return;if(!q){box.classList.add('hidden');box.innerHTML='';return}
 const data=getMasterSearchItems(),players=findSearchPlayers(data.players,q),teams=data.teams.filter(n=>normaliseText(n).includes(q)).slice(0,8);
 box.innerHTML=(players.length?`<div class="master-search-label">Players</div>${players.map(n=>`<button class="master-search-result" onclick="selectMasterPlayer(${escapeAttr(JSON.stringify(n))})">${renderPlayerImage(n)}${renderPlayerSearchLabel(n)}</button>`).join('')}`:'')+(teams.length?`<div class="master-search-label">Teams</div>${teams.map(n=>`<button class="master-search-result" onclick="selectMasterTeam(${escapeAttr(JSON.stringify(n))})">${renderTeamLogo(findTeamLogo(n),n)}<strong>${escapeHTML(n)}</strong></button>`).join('')}`:'')+(!players.length&&!teams.length?'<div class="empty">No players or teams found.</div>':''); box.classList.remove('hidden');
}
function clearMasterSearch(){if($('masterSearchInput'))$('masterSearchInput').value='';$('masterSearchResults')?.classList.add('hidden');$('masterSearchClear')?.classList.add('hidden')}
window.clearMasterSearch=clearMasterSearch;
function selectMasterPlayer(n){clearMasterSearch();openPlayerProfile(n)} window.selectMasterPlayer=selectMasterPlayer;
function selectMasterTeam(n){clearMasterSearch();openTeamProfile(n)} window.selectMasterTeam=selectMasterTeam;
function openTeamProfile(teamName){
  if(!$('teamModal')||!$('teamDetailContent'))return;
  $('teamDetailContent').innerHTML=renderTeamProfile(teamName);
  $('teamModal').classList.remove('hidden');
  document.body.classList.add('modal-open');
  loadDefaultLineups().then(()=>{
    if(!$('teamModal')?.classList.contains('hidden') && $('teamDetailContent')?.dataset.teamName===String(teamName)){
      $('teamDetailContent').innerHTML=renderTeamProfile(teamName);
    }
  });
}
window.openTeamProfile=openTeamProfile;
function closeTeamProfile(){$('teamModal')?.classList.add('hidden');if($('matchModal')?.classList.contains('hidden')&&$('playerModal')?.classList.contains('hidden'))document.body.classList.remove('modal-open')}
window.closeTeamProfile=closeTeamProfile;
async function loadDefaultLineups(){
  if(defaultLineupsCache) return defaultLineupsCache;
  if(!defaultLineupsPromise){
    defaultLineupsError=false;
    defaultLineupsPromise=fetch(`${API_URL}?action=defaultLineups&v=${Date.now()}`,{cache:'no-store'})
      .then(r=>{if(!r.ok)throw new Error('Lineup API HTTP '+r.status);return r.json()})
      .then(data=>{if(!data.success||!Array.isArray(data.lineups))throw new Error('Invalid lineup API response');return (defaultLineupsCache=data.lineups)})
      .catch(err=>{console.warn('Default lineups unavailable:',err);defaultLineupsError=true;return null})
      .finally(()=>{defaultLineupsPromise=null});
  }
  return defaultLineupsPromise;
}
function lineupPlayerButton(playerName,teamName,season,extraClass=''){
  if(!playerName)return '<span class="lineup-empty">—</span>';
  const ref=playerReference(playerName,teamName);
  const jsName=escapeAttr(JSON.stringify(ref));
  const jsTeam=escapeAttr(JSON.stringify(teamName));
  const jsSeason=escapeAttr(JSON.stringify(String(season)));
  return `<button type="button" class="lineup-player ${extraClass}" onclick="closeTeamProfile();openPlayerProfile(${jsName},null,${jsSeason},${jsTeam})">${renderPlayerImage(ref)}<span>${escapeHTML(playerName)}</span></button>`;
}
function renderDefaultTeamLineup(teamName,season='2027'){
  season=normaliseProfileSeason(season);
  if(!defaultLineupsCache)return defaultLineupsError?'<div class="empty" role="status">Default lineup could not be loaded. Reopen the team profile to retry.</div>':'<div class="lineup-loading" role="status">Loading default lineup…</div>';
  const rows=defaultLineupsCache.filter(r=>sameTeam(r.team,teamName)&&normaliseProfileSeason(r.season)===season);
  if(!rows.length)return `<section class="team-profile-section"><h3>Default Lineup · ${escapeHTML(season)}</h3><div class="empty">No default lineup available for this season.</div></section>`;
  const slots=new Map(rows.map(r=>[String(r.slot).toUpperCase().trim(),String(r.playerName||'').trim()]));
  const formation=String(rows[0].formation||'4-3-3').trim();
  const lines=formation.split('-').map(Number);
  if(lines.some(n=>!Number.isInteger(n)||n<1)||lines.reduce((a,b)=>a+b,0)!==10)return '<div class="empty">Invalid formation data.</div>';
  let index=2;
  const outfield=lines.map(count=>{
    const group=Array.from({length:count},()=>slots.get('XI'+index++)||'');
    return `<div class="lineup-pitch-row">${group.map(name=>lineupPlayerButton(name,teamName,season)).join('')}</div>`;
  });
  const bench=Array.from({length:9},(_,i)=>slots.get('BENCH'+(i+1))||'');
  const excluded=Array.from({length:10},(_,i)=>slots.get('OUT'+(i+1))||'');
  const renderList=(players)=>`<div class="lineup-list">${players.map((name,i)=>`<div class="lineup-list-item"><span class="lineup-number">${i+1}</span>${lineupPlayerButton(name,teamName,season)}</div>`).join('')}</div>`;
  return `<section class="team-profile-section default-lineup-section"><h3>Default Lineup · ${escapeHTML(season)} <small>${escapeHTML(formation)}</small></h3>
    <h4>Starting XI — ${escapeHTML(formation)}</h4>
    <div class="lineup-pitch-scroll"><div class="lineup-pitch" style="--lineup-columns:${Math.max(...lines)}" aria-label="${escapeAttr(formation)} formation, goalkeeper to forwards"><div class="lineup-pitch-markings"></div>
      <div class="lineup-pitch-row lineup-goalkeeper">${lineupPlayerButton(slots.get('XI1'),teamName,season)}</div>
      ${outfield.join('')}</div></div>
    <div class="lineup-lists"><div><h4>Substitutes (9)</h4>${renderList(bench)}</div><div><h4>Not Called Up (10)</h4>${renderList(excluded)}</div></div>
  </section>`;
}
function renderTeamProfile(teamName){
 const name=String(teamName||'').trim(),key=normaliseTeamName(name);
 const detail=$('teamDetailContent');if(detail)detail.dataset.teamName=name;
 const matches=dedupeMatchArray(getGlobalMatches().concat(getCompetitionMatches()).concat(appData?.myGames||[])).filter(m=>isPlayedMatch(m)&&(normaliseTeamName(m.HomeTeam)===key||normaliseTeamName(m.AwayTeam)===key)).sort((a,b)=>matchDateSortValue(b)-matchDateSortValue(a));
 const seen=new Set(),squad=[];(appData?.playerTeams||[]).forEach(r=>{const t=String(r?.Team??r?.[1]??''),p=String(r?.['Player Name']??r?.Player??r?.[0]??'').trim(),pk=normalisePlayerName(p);if(p&&normaliseTeamName(t)===key&&!seen.has(pk)){seen.add(pk);squad.push(p)}});
 const sq=squad.length?squad.sort().map(p=>`<button class="team-squad-player" onclick="openPlayerProfileFromTeam(${escapeAttr(JSON.stringify(p))},${escapeAttr(JSON.stringify(name))})">${renderPlayerImage(p)}<strong>${escapeHTML(p)}</strong></button>`).join(''):'<div class="empty">No squad players found.</div>';
 const games=matches.length?matches.map(m=>`<button class="team-profile-match" ${m.MatchID?`onclick="closeTeamProfile();openMatchDetail('${escapeAttr(m.MatchID)}')"`:''}><span>${escapeHTML(formatScoreboardDateParts(m.Date,m.Time).date)}</span><span><strong>${escapeHTML(m.HomeTeam)} ${escapeHTML(renderScoreText(m))} ${escapeHTML(m.AwayTeam)}</strong><small>${escapeHTML(m.Competition||m['Competition Name']||'Competition')}</small></span></button>`).join(''):'<div class="empty">No played games found.</div>';
 return `<section class="team-profile-hero">${renderTeamLogo(findTeamLogo(name),name)}<div><div class="eyebrow">Team profile</div><h2>${escapeHTML(name)}</h2></div></section>${renderDefaultTeamLineup(name)}<section class="team-profile-section"><h3>Squad</h3><div class="team-squad-grid">${sq}</div></section><section class="team-profile-section"><h3>All played games</h3>${games}</section>`;
}

function getCompetitionMatches(){ return dedupeMatchArray((Array.isArray(appData?.matches)?appData.matches:[]).concat(Array.isArray(appData?.playoffs)?appData.playoffs:[])); }
function getGlobalMatches(){ return dedupeMatchArray(Array.isArray(appData?.allMatches)?appData.allMatches:[]); }
function findTeamLogo(teamName){
  const team=normaliseTeamName(teamName);
  const directLogo = teamLogoLookup.get(team);
  if(directLogo) return directLogo;

  const matches=getGlobalMatches().concat(getCompetitionMatches()).concat(Array.isArray(appData?.myGames)?appData.myGames:[]);
  for(const match of matches){
    if(normaliseTeamName(match.HomeTeam)===team&&match.HomeLogo) return match.HomeLogo;
    if(normaliseTeamName(match.AwayTeam)===team&&match.AwayLogo) return match.AwayLogo;
  }
  return '';
}

function getStandingTeamLogo(standing){
  if(standing?.Logo) return standing.Logo;

  const team=normaliseTeamName(standing?.Team);
  if(!team) return '';

  const directLogo = teamLogoLookup.get(team);
  if(directLogo) return directLogo;

  const matches=[]
    .concat(Array.isArray(appData?.matches)?appData.matches:[])
    .concat(Array.isArray(appData?.playoffs)?appData.playoffs:[])
    .concat(Array.isArray(appData?.allMatches)?appData.allMatches:[])
    .concat(Array.isArray(appData?.myGames)?appData.myGames:[]);

  for(const match of matches){
    if(normaliseTeamName(match?.HomeTeam)===team&&match?.HomeLogo) return match.HomeLogo;
    if(normaliseTeamName(match?.AwayTeam)===team&&match?.AwayLogo) return match.AwayLogo;
  }

  return '';
}
function dedupeMatchArray(matches){ const seen=new Set(); return (matches||[]).filter(m=>{ const key=String(m.MatchID||m.ID||'').trim(); if(!key||seen.has(key)) return false; seen.add(key); return true; }); }
function getFilteredMatches(){ let matches=getCompetitionMatches(); if(currentSearch) matches=matches.filter(m=>[m.HomeTeam,m.AwayTeam,m.Round,m.Competition,m.Date,m.Time].join(' ').toLowerCase().includes(currentSearch)); if(currentRound){ const key=normaliseText(currentRound); matches=matches.filter(m=>normaliseText(m.Round)===key); } if(currentGroup){ const key=normaliseText(currentGroup); const teams=(appData.standings||[]).filter(r=>normaliseText(getStandingGroupKey(r))===key).map(r=>normaliseTeamName(r.Team)).filter(Boolean); matches=matches.filter(m=>teams.includes(normaliseTeamName(m.HomeTeam))||teams.includes(normaliseTeamName(m.AwayTeam))||normaliseText(m.Round)===key||normaliseText(m.Round).includes(key)); } return matches; }
function getFilteredStandings(){ let standings=appData.standings||[]; if(currentSearch) standings=standings.filter(r=>[r.Team,r.League,r.Group,r.Competition].join(' ').toLowerCase().includes(currentSearch)); if(currentGroup) standings=standings.filter(r=>normaliseText(getStandingGroupKey(r))===normaliseText(currentGroup)); return standings; }
function getFilteredStats(){ let stats=appData.stats||[]; if(currentSearch) stats=stats.filter(r=>[r.Player,r.Team].join(' ').toLowerCase().includes(currentSearch)); return stats; }
function getNextUpRound(matches){ const ordered=[...matches].sort((a,b)=>matchDateSortValue(a)-matchDateSortValue(b)); const now=Date.now()-86400000; const next=ordered.find(m=>m.Status!=='FT'&&matchDateSortValue(m)>=now); if(next) return next.Round||''; const completed=ordered.filter(m=>m.Status==='FT'&&matchDateSortValue(m)>0).sort((a,b)=>matchDateSortValue(b)-matchDateSortValue(a)); return completed.length?completed[0].Round||'':''; }
const TABLE_TIEBREAKER_RULES = {
  'premier-league': ['goalDifference','goalsFor','headToHeadPoints','headToHeadAwayGoals'],
  'serie-a': ['headToHeadPoints','headToHeadGoalDifference','goalDifference','goalsFor'],
  'la-liga': ['headToHeadPoints','headToHeadGoalDifference','goalDifference','goalsFor','fairPlayPoints'],
  'bundesliga': ['goalDifference','goalsFor','headToHeadPoints','headToHeadGoalDifference','headToHeadAwayGoals','awayGoals'],
  'ligue-1': ['goalDifference','headToHeadPoints','headToHeadGoalDifference','goalsFor','won','awayWins','disciplinaryPoints'],
  'champions-league': ['goalDifference','goalsFor','awayGoals','won','awayWins','opponentsPoints','opponentsGoalDifference','opponentsGoalsFor','disciplinaryPoints','clubCoefficient'],
  'nations-league': ['headToHeadPoints','headToHeadGoalDifference','headToHeadGoalsFor','goalDifference','goalsFor','awayGoals','won','awayWins','disciplinaryPoints','accessListRank'],
  'europa-league-old-groups': ['headToHeadPoints','headToHeadGoalDifference','headToHeadGoalsFor','goalDifference','goalsFor','awayGoals','won','awayWins','disciplinaryPoints','clubCoefficient'],
  'conference-league-old-groups': ['headToHeadPoints','headToHeadGoalDifference','headToHeadGoalsFor','goalDifference','goalsFor','awayGoals','won','awayWins','disciplinaryPoints','clubCoefficient'],
  default: ['goalDifference','goalsFor','goalsAgainst']
};

function compareStandingRows(a,b){
  const pA=safeNumber(a.Points), pB=safeNumber(b.Points);
  if(pB!==pA) return pB-pA;

  const tiedTeams=(appData.standings||[]).filter(r=>
    getStandingGroupKey(r)===getStandingGroupKey(a) &&
    safeNumber(r.Points)===pA
  );

  const ruleKey=getStandingsRuleKey();
  // FC25's confirmed knockout draw settles qualification ties in League A.
  if(ruleKey==='nations-league' && getNationsLeagueLevel(a,getStandingGroupKey(a))==='A'){
    const group=new Set((appData.standings||[])
      .filter(row=>getStandingGroupKey(row)===getStandingGroupKey(a))
      .map(row=>normaliseTeamName(row.Team)));
    const qualified=new Set();
    for(const match of getCompetitionMatches()){
      if(!/^\s*quarter[\s-]*finals?\b/i.test(match.Round||'')) continue;
      for(const team of [match.HomeTeam,match.AwayTeam]){
        const key=normaliseTeamName(team);
        if(key && group.has(key)) qualified.add(key);
      }
    }
    if(qualified.size===2){
      const difference=Number(qualified.has(normaliseTeamName(b.Team))) -
        Number(qualified.has(normaliseTeamName(a.Team)));
      if(difference) return difference;
    }
  }
  const rules=TABLE_TIEBREAKER_RULES[ruleKey] || TABLE_TIEBREAKER_RULES.default;

  for(const metric of rules){
    const result=compareStandingMetric(a,b,metric,tiedTeams);
    if(result!==0) return result;
  }

  // Final stable fallback for criteria that are not in the sheets yet
  // such as fair play, UEFA access list, coefficients or drawing lots.
  return String(a.Team||'').localeCompare(String(b.Team||''));
}

function getStandingsRuleKey(){
  const selected=appData?.selectedCompetition||{};
  const site=appData?.site||{};
  const name=slugify(normaliseCompetitionName(
    selected['Competition Name'] || selected.competition || site.competition || currentCompetition || ''
  ));
  const type=normaliseText(selected['Competition Type'] || selected.CompetitionType || site.competitionType || appData?.competitionType || '');

  if(name.includes('premier-league')) return 'premier-league';
  if(name.includes('serie-a')) return 'serie-a';
  if(name.includes('la-liga') || name.includes('laliga')) return 'la-liga';
  if(name.includes('bundesliga')) return 'bundesliga';
  if(name.includes('ligue-1') || name.includes('ligue1')) return 'ligue-1';
  if(name.includes('champions-league')) return 'champions-league';
  if(name.includes('nations-league')) return 'nations-league';

  // The user's Europa League / Conference League data is the old 8-group format.
  if(name.includes('europa-league') && !type.includes('league phase')) return 'europa-league-old-groups';
  if(name.includes('conference-league') && !type.includes('league phase')) return 'conference-league-old-groups';

  return 'default';
}

function compareStandingMetric(a,b,metric,tiedTeams){
  const direction = ['disciplinaryPoints','fairPlayPoints','goalsAgainst','accessListRank'].includes(metric) ? 'asc' : 'desc';
  const aValue = getStandingMetricValue(a,metric,tiedTeams);
  const bValue = getStandingMetricValue(b,metric,tiedTeams);

  if(aValue===bValue) return 0;
  return direction==='asc' ? aValue-bValue : bValue-aValue;
}

function getStandingMetricValue(row,metric,tiedTeams){
  const teamKey=normaliseTeamName(row.Team);
  const h2h=getHeadToHeadStatsForTie(tiedTeams || []);
  const overall=getOverallMatchStatsForTable(tiedTeams || []);
  const opponents=getOpponentStrengthStatsForTable(tiedTeams || []);

  switch(metric){
    case 'goalDifference': return safeNumber(row.GoalDifference);
    case 'goalsFor': return safeNumber(row.GoalsFor);
    case 'goalsAgainst': return safeNumber(row.GoalsAgainst);
    case 'won': return safeNumber(row.Won);
    case 'awayGoals': return getOptionalOrCalculated(row,'AwayGoals',overall[teamKey]?.awayGoals);
    case 'awayWins': return getOptionalOrCalculated(row,'AwayWins',overall[teamKey]?.awayWins);
    case 'disciplinaryPoints': return getOptionalOrCalculated(row,'DisciplinaryPoints',0);
    case 'fairPlayPoints': return getOptionalOrCalculated(row,'FairPlayPoints',0);
    case 'clubCoefficient': return getOptionalOrCalculated(row,'ClubCoefficient',0);
    case 'accessListRank': return getOptionalOrCalculated(row,'AccessListRank',9999);
    case 'opponentsPoints': return opponents[teamKey]?.points || 0;
    case 'opponentsGoalDifference': return opponents[teamKey]?.goalDifference || 0;
    case 'opponentsGoalsFor': return opponents[teamKey]?.goalsFor || 0;
        case 'headToHeadPoints':
      if(!isHeadToHeadTieReady(tiedTeams || [])) return 0;
      return h2h[teamKey]?.points || 0;

    case 'headToHeadGoalDifference':
      if(!isHeadToHeadTieReady(tiedTeams || [])) return 0;
      return h2h[teamKey]?.goalDifference || 0;

    case 'headToHeadGoalsFor':
      if(!isHeadToHeadTieReady(tiedTeams || [])) return 0;
      return h2h[teamKey]?.goalsFor || 0;

    case 'headToHeadAwayGoals':
      if(!isHeadToHeadTieReady(tiedTeams || [])) return 0;
      return h2h[teamKey]?.awayGoals || 0;
  }
}

function getOptionalOrCalculated(row,key,calculatedValue){
  const own = Number(row?.[key]);
  if(Number.isFinite(own) && own !== 0) return own;
  const calculated = Number(calculatedValue);
  return Number.isFinite(calculated) ? calculated : 0;
}

function getHeadToHeadStatsForTie(tiedTeams){
  const keys=(tiedTeams||[]).map(t=>normaliseTeamName(t.Team)).filter(Boolean);
  const uniqueKeys=[...new Set(keys)];
  const output={};

  uniqueKeys.forEach(key=>{
    const row=(tiedTeams||[]).find(t=>normaliseTeamName(t.Team)===key) || {};
    output[key]={team:row.Team||'',points:0,goalsFor:0,goalsAgainst:0,goalDifference:0,awayGoals:0,wins:0,awayWins:0,matches:0};
  });

  if(uniqueKeys.length<2) return output;

  getCompetitionMatches().forEach(match=>{
    if(!isPlayedMatch(match)) return;

    const home=normaliseTeamName(match.HomeTeam);
    const away=normaliseTeamName(match.AwayTeam);
    if(!output[home] || !output[away]) return;

    const homeScore=safeNumber(match.HomeScore);
    const awayScore=safeNumber(match.AwayScore);

    output[home].matches += 1;
    output[away].matches += 1;

    output[home].goalsFor += homeScore;
    output[home].goalsAgainst += awayScore;
    output[home].goalDifference += homeScore-awayScore;

    output[away].goalsFor += awayScore;
    output[away].goalsAgainst += homeScore;
    output[away].goalDifference += awayScore-homeScore;
    output[away].awayGoals += awayScore;

    if(homeScore>awayScore){
      output[home].points += 3;
      output[home].wins += 1;
    } else if(awayScore>homeScore){
      output[away].points += 3;
      output[away].wins += 1;
      output[away].awayWins += 1;
    } else {
      output[home].points += 1;
      output[away].points += 1;
    }
  });

  return output;
}
function isHeadToHeadTieReady(tiedTeams){

  const keys = [...new Set(
    (tiedTeams || [])
      .map(team => normaliseTeamName(team.Team))
      .filter(Boolean)
  )];

  if(keys.length < 2){
    return false;
  }

  let playedHeadToHeadMatches = 0;

  getCompetitionMatches().forEach(match => {
    if(!isPlayedMatch(match)) return;

    const home = normaliseTeamName(match.HomeTeam);
    const away = normaliseTeamName(match.AwayTeam);

    if(keys.includes(home) && keys.includes(away)){
      playedHeadToHeadMatches += 1;
    }
  });

  const competitionKey = getStandingsRuleKey();

  const doubleRoundRobinCompetitions = [
    'serie-a',
    'la-liga',
    'bundesliga',
    'ligue-1',
    'premier-league',
    'europa-league-old-groups',
    'conference-league-old-groups',
    'nations-league'
  ];

  if(doubleRoundRobinCompetitions.includes(competitionKey)){
    const requiredMatches = keys.length * (keys.length - 1);
    return playedHeadToHeadMatches >= requiredMatches;
  }

  return playedHeadToHeadMatches > 0;
}
function getOverallMatchStatsForTable(tableRows){
  const keys=(tableRows||[]).map(row=>normaliseTeamName(row.Team)).filter(Boolean);
  const output={};

  keys.forEach(key=>{
    output[key]={awayGoals:0,awayWins:0,wins:0};
  });

  getCompetitionMatches().forEach(match=>{
    if(!isPlayedMatch(match)) return;

    const home=normaliseTeamName(match.HomeTeam);
    const away=normaliseTeamName(match.AwayTeam);
    if(!output[home] && !output[away]) return;

    const homeScore=safeNumber(match.HomeScore);
    const awayScore=safeNumber(match.AwayScore);

    if(output[home] && homeScore>awayScore) output[home].wins += 1;
    if(output[away]){
      output[away].awayGoals += awayScore;
      if(awayScore>homeScore){
        output[away].wins += 1;
        output[away].awayWins += 1;
      }
    }
  });

  return output;
}

function getOpponentStrengthStatsForTable(tableRows){
  const standingLookup={};
  (tableRows||[]).forEach(row=>{
    const key=normaliseTeamName(row.Team);
    if(key) standingLookup[key]=row;
  });

  const output={};
  Object.keys(standingLookup).forEach(key=>{
    output[key]={points:0,goalDifference:0,goalsFor:0};
  });

  getCompetitionMatches().forEach(match=>{
    if(!isPlayedMatch(match)) return;

    const home=normaliseTeamName(match.HomeTeam);
    const away=normaliseTeamName(match.AwayTeam);

    if(output[home] && standingLookup[away]){
      output[home].points += safeNumber(standingLookup[away].Points);
      output[home].goalDifference += safeNumber(standingLookup[away].GoalDifference);
      output[home].goalsFor += safeNumber(standingLookup[away].GoalsFor);
    }

    if(output[away] && standingLookup[home]){
      output[away].points += safeNumber(standingLookup[home].Points);
      output[away].goalDifference += safeNumber(standingLookup[home].GoalDifference);
      output[away].goalsFor += safeNumber(standingLookup[home].GoalsFor);
    }
  });

  return output;
}

function getMiniTableRank(tiedTeams){
  const rules=['headToHeadPoints','headToHeadGoalDifference','headToHeadGoalsFor','headToHeadAwayGoals'];
  const rows=[...(tiedTeams||[])];
  const ranked=rows.sort((a,b)=>{
    for(const metric of rules){
      const result=compareStandingMetric(a,b,metric,tiedTeams);
      if(result!==0) return result;
    }
    return String(a.Team||'').localeCompare(String(b.Team||''));
  });

  const output={};
  ranked.forEach((item,index)=>{
    output[normaliseTeamName(item.Team)]=index;
  });
  return output;
}

function getHeadToHeadWinner(a,b){
  const rows=[{Team:a},{Team:b}];
  const stats=getHeadToHeadStatsForTie(rows);
  const aKey=normaliseTeamName(a), bKey=normaliseTeamName(b);
  const aStats=stats[aKey] || {};
  const bStats=stats[bKey] || {};

  if((aStats.points||0)!==(bStats.points||0)) return (aStats.points||0)>(bStats.points||0)?a:b;
  if((aStats.goalDifference||0)!==(bStats.goalDifference||0)) return (aStats.goalDifference||0)>(bStats.goalDifference||0)?a:b;
  if((aStats.goalsFor||0)!==(bStats.goalsFor||0)) return (aStats.goalsFor||0)>(bStats.goalsFor||0)?a:b;
  if((aStats.awayGoals||0)!==(bStats.awayGoals||0)) return (aStats.awayGoals||0)>(bStats.awayGoals||0)?a:b;

  return '';
}
function renderCompetitionCategoryNav(){
  const nav = $('competitionCategoryNav');
  if(!nav || !appData?.competitions) return;

  const restEurope=isHomePage() && currentHomeTab==='europe';
  const home = `
    <div class="competition-category ${isHomePage()&&!restEurope?'is-active':''}">
      <button type="button" class="category-button" onclick="goHomePage()">
        <span class="category-icon">🏠</span>
        <span class="category-name">Home</span>
      </button>
    </div>
  `;

  const categories = getCompetitionCategories().map(cat => {
    const comps = getUniqueCompetitionsForCategory(cat.key);

    const active = (restEurope && cat.key==='europe') ||
      !isHomePage() &&
      comps.some(c =>
        normaliseCompetitionName(c['Competition Name']) ===
          normaliseCompetitionName(appData.selectedCompetition?.['Competition Name']) &&
        getCompetitionCategoryKey(c) ===
          getCompetitionCategoryKey(appData.selectedCompetition || {})
      );

    const items = comps.length
      ? comps.map(comp => {
          const latest = getLatestSeasonForCompetition(comp);
          const slug = makeCompetitionSlug(latest);

          const isActive =
            !isHomePage() &&
            normaliseCompetitionName(comp['Competition Name']) ===
              normaliseCompetitionName(appData.selectedCompetition?.['Competition Name']) &&
            getCompetitionCategoryKey(comp) ===
              getCompetitionCategoryKey(appData.selectedCompetition || {});

          return `
            <button
              type="button"
              class="category-menu-item ${isActive?'active-item':''}"
              onclick="selectCompetitionFromCategory('${escapeAttr(slug)}')"
            >
              <span>${escapeHTML(comp['Competition Name'] || 'Competition')}</span>
              ${isActive ? '<strong>Current</strong>' : ''}
            </button>
          `;
        }).join('')
      : `<div class="category-empty">No competitions yet</div>`;

    return `
      <div class="competition-category ${active?'is-active':''} ${comps.length?'':'is-empty'}">
        <button
          type="button"
          class="category-button"
          onclick="toggleCompetitionCategory('${escapeAttr(cat.key)}')"
        >
          <span class="category-icon">${cat.icon}</span>
          <span class="category-name">${escapeHTML(cat.label)}</span>
          <span class="category-arrow">⌄</span>
        </button>

        <div class="category-menu" data-category-menu="${escapeAttr(cat.key)}">
          <div class="category-menu-title">
            <span>${cat.icon}</span>
            <strong>${escapeHTML(cat.label)}</strong>
          </div>
          ${items}
          ${cat.key==='europe' ? `<a class="category-menu-item rest-europe-link" href="?section=rest-of-europe"><span>Rest of Europe</span><span aria-hidden="true">›</span></a>` : ''}
        </div>
      </div>
    `;
  }).join('');

  const fifaRanking = `
    <div class="competition-category">
      <button
        type="button"
        class="category-button"
        onclick="openFifaRanking()"
      >
        <span class="category-icon">🌐</span>
        <span class="category-name">FIFA Ranking</span>
      </button>
    </div>
  `;

  nav.innerHTML = home + categories + fifaRanking;
}
function getCompetitionCategories(){ return [{key:'england',label:'England',icon:'🏴󠁧󠁢󠁥󠁮󠁧󠁿'},{key:'italy',label:'Italy',icon:'🇮🇹'},{key:'spain',label:'Spain',icon:'🇪🇸'},{key:'germany',label:'Germany',icon:'🇩🇪'},{key:'france',label:'France',icon:'🇫🇷'},{key:'europe',label:'Europe',icon:'🇪🇺'},{key:'world',label:'World',icon:'🌍'},{key:'national-teams',label:'National Teams',icon:'🏆'}]; }
function getUniqueCompetitionsForCategory(key){ const map=new Map(); (appData.competitions||[]).filter(c=>getCompetitionCategoryKey(c)===key).forEach(c=>{ const k=`${key}|${normaliseCompetitionName(c['Competition Name'])}`; if(!map.has(k)||compareSeasonsDesc(c.Year,map.get(k).Year)<0) map.set(k,c); }); return Array.from(map.values()).sort((a,b)=>getCompetitionPriority(key,a)-getCompetitionPriority(key,b)||String(a['Competition Name']||'').localeCompare(String(b['Competition Name']||''))); }
function getLatestSeasonForCompetition(comp){ const key=getCompetitionCategoryKey(comp), name=normaliseCompetitionName(comp['Competition Name']); return (appData.competitions||[]).filter(c=>getCompetitionCategoryKey(c)===key&&normaliseCompetitionName(c['Competition Name'])===name).sort((a,b)=>compareSeasonsDesc(a.Year,b.Year))[0]||comp; }
function toggleCompetitionCategory(key){ const nav=$('competitionCategoryNav'); if(!nav) return; const menu=nav.querySelector(`[data-category-menu="${key}"]`); nav.querySelectorAll('.category-menu').forEach(m=>{ if(m!==menu)m.classList.remove('open'); }); menu?.classList.toggle('open'); }
window.toggleCompetitionCategory=toggleCompetitionCategory;
async function selectCompetitionFromCategory(slug){
  closeFifaRankingView();

  $('competitionCategoryNav')
    ?.querySelectorAll('.category-menu')
    .forEach(m => m.classList.remove('open'));

  resetFilters();
  updateUrlCompetition(slug);
  await loadCompetition(slug);
  setActiveTab('nextUp');

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}
window.selectCompetitionFromCategory=selectCompetitionFromCategory;
async function goHomePage(){
  closeFifaRankingView();

  $('competitionCategoryNav')
    ?.querySelectorAll('.category-menu')
    .forEach(m => m.classList.remove('open'));

  resetFilters();
  updateUrlCompetition('');
  await loadCompetition('');
  scheduleMyGamesDailyRefresh();

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}
window.goHomePage=goHomePage;
function resetFilters(){ currentSearch=''; currentGroup=''; currentRound=''; if($('searchInput')) $('searchInput').value=''; if($('groupFilter')) $('groupFilter').value=''; if($('roundFilter')) $('roundFilter').value=''; }
function jumpToSection(section){
  if(section==='europe'){ location.assign('?section=rest-of-europe'); return; }
  if(currentHomeTab==='europe'){ updateUrlCompetition(''); renderCompetitionCategoryNav(); }
  if((section==='myGames'||section==='calciumSport')&&isHomePage()){ currentHomeTab=section; renderHomeTab(); $('homeSection')?.scrollIntoView({behavior:'smooth',block:'start'}); return; } if(isHomePage()){ currentHomeTab='allGames'; renderHomeTab(); window.scrollTo({top:0,behavior:'smooth'}); return; } const map={home:'homeSection',nextUp:'nextUpSection',myGames:'homeSection',results:'resultsSection',fixtures:'fixturesSection',standings:'standingsSection',stats:'statsSection'}; $(map[section]||section)?.scrollIntoView({behavior:'smooth',block:'start'}); }
function setActiveTab(view){ document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view)); }
function updateUrlCompetition(slug){ const url=new URL(window.location.href);
  if(currentHomeTab==='europe') currentHomeTab='allGames';
  document.body.classList.remove('rest-europe-view');
  url.searchParams.delete('section');
  if(!slug||slug==='home') url.searchParams.delete('competition'); else url.searchParams.set('competition',slug); window.history.replaceState({},'',url.toString()); }
function getCompetitionCategoryKey(comp){ const region=normaliseRegion(comp.Region); if(['england','italy','spain','germany','france','europe','world'].includes(region)) return region; if(['national teams','national-teams','international','africa','south america','north america','asia'].includes(region)) return 'national-teams'; const c=String(comp.Competition||comp.CompetitionLabel||comp['Competition Name']||'').toLowerCase(); if(c.includes('premier league')||c.includes('fa cup')||c.includes('carabao')||c.includes('community shield'))return'england'; if(c.includes('serie a')||c.includes('coppa')||c.includes('supercoppa'))return'italy'; if(c.includes('la liga')||c.includes('copa del rey')||c.includes('supercopa'))return'spain'; if(c.includes('bundesliga')||c.includes('dfb')||c.includes('dfl'))return'germany'; if(c.includes('ligue 1')||c.includes('trophee')||c.includes('trophée')||c.includes('coupe de france'))return'france'; if(c.includes('champions league')||c.includes('europa league')||c.includes('conference league')||c.includes('uefa super cup'))return'europe'; if(c.includes('world cup')||c.includes('afcon')||c.includes('euro')||c.includes('copa america'))return'national-teams'; return'world'; }
function getCompetitionPriority(key,comp){ const n=String(comp['Competition Name']||comp.Competition||'').toLowerCase(); const map={england:['premier league','fa cup','carabao cup','community shield','championship'],italy:['serie a','coppa italia','italian super cup','supercoppa'],spain:['la liga','copa del rey','supercopa'],germany:['bundesliga','dfb-pokal','dfl-supercup'],france:['ligue 1','coupe de france','trophee des champions'],europe:['champions league','europa league','conference league','uefa super cup'],world:['world cup','club world cup','intercontinental cup'],'national-teams':['world cup','euro','nations league','afcon','copa america','asian cup','gold cup']}; const list=map[key]||[]; for(let i=0;i<list.length;i++) if(n.includes(list[i])) return i; return 999; }
function compareHomeMatches(a,b){ return timeSortValue(normaliseKickoffTime(a.Time))-timeSortValue(normaliseKickoffTime(b.Time))||compareCompetitionPriority(a,b)||String(a.HomeTeam||'').localeCompare(String(b.HomeTeam||'')); }
function compareCompetitionPriority(a,b){ const order=['england','italy','spain','germany','france','europe','world','national-teams']; const ak=getCompetitionCategoryKey(a), bk=getCompetitionCategoryKey(b); return (order.indexOf(ak)===-1?999:order.indexOf(ak))-(order.indexOf(bk)===-1?999:order.indexOf(bk))||getCompetitionPriority(ak,{'Competition Name':a.Competition||a.CompetitionLabel||''})-getCompetitionPriority(bk,{'Competition Name':b.Competition||b.CompetitionLabel||''}); }
function compareCompetitionNamePriority(a,b,grouped){ return compareCompetitionPriority(grouped[a][0]||{},grouped[b][0]||{})||a.localeCompare(b); }
function compareCompetitionNamePriorityFromName(groupName,a,b){ const key={England:'england',Italy:'italy',Spain:'spain',Germany:'germany',France:'france',Europe:'europe',World:'world','National Teams':'national-teams'}[groupName]||'world'; return getCompetitionPriority(key,{'Competition Name':a})-getCompetitionPriority(key,{'Competition Name':b})||a.localeCompare(b); }
/* =========================================================
   MY GAMES MASTER COMPETITION PRIORITY — FINAL LOCKED

   Global Games is intentionally untouched.

   1. National-team fixtures (when present)
   2. Domestic cups: France -> Germany -> Spain -> Italy -> England
   3. UEFA cups: Champions League -> Europa League -> Conference League
   4. Other club cups (e.g. FIFA Intercontinental Cup)
   5. Midweek domestic leagues (Tuesday–Thursday):
      France -> Germany -> Spain -> Italy -> England
   6. Regular domestic leagues (Friday–Monday):
      France -> Germany -> Spain -> Italy -> England

   Inside the SAME competition and priority band, REAL kickoff datetime is absolute.
   Canonical competition keys below make this rule survive harmless
   naming variations such as "Champions League" vs
   "UEFA Champions League".
========================================================= */
const MY_GAMES_DOMESTIC_COUNTRY_ORDER = [
  'france',
  'germany',
  'spain',
  'italy',
  'england'
];

const MY_GAMES_LEAGUE_NAME_KEYWORDS = [
  'premier league',
  'serie a',
  'la liga',
  'bundesliga',
  'ligue 1',
  'championship'
];

const MY_GAMES_CUP_NAME_KEYWORDS = [
  'cup',
  'coppa',
  'copa',
  'pokal',
  'coupe',
  'trophee',
  'trophée',
  'shield',
  'supercoppa',
  'supercopa',
  'supercup',
  'super cup'
];

function getMyGamesCompetitionName(match){
  return normaliseCompetitionName(
    match?.Competition ||
    match?.CompetitionLabel ||
    match?.['Competition Name'] ||
    ''
  );
}

function isMyGamesUCL(match){
  const name = getMyGamesCompetitionName(match);

  return (
    name.includes('uefa champions league') ||
    (
      getCompetitionCategoryKey(match)==='europe' &&
      name.includes('champions league')
    )
  );
}

function isMyGamesUEL(match){
  const name = getMyGamesCompetitionName(match);

  if(name.includes('conference league')){
    return false;
  }

  return (
    name.includes('uefa europa league') ||
    (
      getCompetitionCategoryKey(match)==='europe' &&
      name.includes('europa league')
    )
  );
}

function isMyGamesUECL(match){
  const name = getMyGamesCompetitionName(match);

  return (
    name.includes('uefa conference league') ||
    name.includes('uefa europa conference league') ||
    (
      getCompetitionCategoryKey(match)==='europe' &&
      name.includes('conference league')
    )
  );
}

function isCupCompetition(match){
  const name = getMyGamesCompetitionName(match);

  if(
    MY_GAMES_LEAGUE_NAME_KEYWORDS
      .some(keyword=>name.includes(keyword))
  ){
    return false;
  }

  return MY_GAMES_CUP_NAME_KEYWORDS
    .some(keyword=>name.includes(keyword));
}

function isMyGamesDomesticLeague(match){
  const country =
    getCompetitionCategoryKey(match);

  if(
    !MY_GAMES_DOMESTIC_COUNTRY_ORDER
      .includes(country)
  ){
    return false;
  }

  const name =
    getMyGamesCompetitionName(match);

  return MY_GAMES_LEAGUE_NAME_KEYWORDS
    .some(keyword=>name.includes(keyword));
}

function getMyGamesCanonicalCompetitionKey(match){
  const name = getMyGamesCompetitionName(match);
  const country = getCompetitionCategoryKey(match);

  if(isMyGamesUCL(match)){
    return 'uefa-champions-league';
  }

  if(isMyGamesUEL(match)){
    return 'uefa-europa-league';
  }

  if(isMyGamesUECL(match)){
    return 'uefa-conference-league';
  }

  if(country==='france'){
    if(name.includes('ligue 1')) return 'france-ligue-1';
    if(name.includes('coupe de france')) return 'france-coupe-de-france';
    if(name.includes('trophee') || name.includes('trophée')) return 'france-trophee-des-champions';
  }

  if(country==='germany'){
    if(name.includes('bundesliga')) return 'germany-bundesliga';
    if(name.includes('dfb') || name.includes('pokal')) return 'germany-dfb-pokal';
    if(name.includes('dfl') || name.includes('supercup') || name.includes('super cup')) return 'germany-super-cup';
  }

  if(country==='spain'){
    if(name.includes('la liga')) return 'spain-la-liga';
    if(name.includes('copa del rey')) return 'spain-copa-del-rey';
    if(name.includes('supercopa')) return 'spain-supercopa';
  }

  if(country==='italy'){
    if(name.includes('serie a')) return 'italy-serie-a';
    if(name.includes('coppa italia')) return 'italy-coppa-italia';
    if(name.includes('supercoppa')) return 'italy-supercoppa';
  }

  if(country==='england'){
    if(name.includes('premier league')) return 'england-premier-league';
    if(name.includes('fa cup')) return 'england-fa-cup';
    if(name.includes('carabao')) return 'england-carabao-cup';
    if(name.includes('community shield')) return 'england-community-shield';
    if(name.includes('championship')) return 'england-championship';
  }

  return `${country}|${slugify(name)}`;
}

function isMyGamesMidweekLeagueMatch(match){
  if(!isMyGamesDomesticLeague(match)) return false;
  const date = parseDateOnly(match.Date);
  if(!date) return false;
  const day = date.getDay();
  return day >= 2 && day <= 4;
}

function getMyGamesPriorityTier(match){
  // This applies even when a national-team fixture is played during a cup week.
  if(isMyGamesNationalTeamMatch(match)) return -10;

  const countryIndex=MY_GAMES_DOMESTIC_COUNTRY_ORDER
    .indexOf(getCompetitionCategoryKey(match));

  // Domestic cups must precede every UEFA cup, regardless of actual kickoff.
  if(countryIndex!==-1 && isCupCompetition(match)) return countryIndex;

  // Preserve the familiar UEFA cup order inside the UEFA priority group.
  if(isMyGamesUCL(match)) return 10;
  if(isMyGamesUEL(match)) return 11;
  if(isMyGamesUECL(match)) return 12;
  if((getCompetitionCategoryKey(match)==='europe' || getMyGamesCompetitionName(match).includes('uefa super cup')) && isCupCompetition(match)) return 13;

  // Other club cups, including international cups, follow UEFA competitions.
  if(isCupCompetition(match)) return 20;

  if(countryIndex!==-1 && isMyGamesMidweekLeagueMatch(match)){
    return 30+countryIndex;
  }
  if(countryIndex!==-1 && isMyGamesDomesticLeague(match)){
    return 40+countryIndex;
  }
  return 100;
}

function getMyGamesGroupLabel(match){
  return ({
    england:'England',
    italy:'Italy',
    spain:'Spain',
    germany:'Germany',
    france:'France',
    europe:'Europe',
    world:'World',
    'national-teams':'National Teams'
  }[getCompetitionCategoryKey(match)] || 'World');
}
function isMyGamesNationalTeamMatch(match){
  const competition = getMyGamesCompetitionName(match);
  const region = normaliseRegion(match.Region);

  if(/\b(?:clubs?|champions league|champions cup|europa league|conference league|super league|super cup|supercup|intercontinental cup|libertadores|sudamericana|recopa|leagues cup)\b/.test(competition)){
    return false;
  }

  return (
    ['national teams','national-teams','international','africa','south america','north america','asia'].includes(region) ||
    /\b(?:nations league|world cup|euro(?:s|pean championship)?|afcon|africa cup of nations|copa america|asian cup|gold cup|ofc nations cup)\b/.test(competition.normalize('NFD').replace(/[\u0300-\u036f]/g,'')) ||
    (/\b(?:friendlies|friendly)\b/.test(competition) &&
      (!region || region === 'world' || /\b(?:international|national team)\b/.test(competition)))
  );
}

function compareMyGamesMatches(a,b,competitionTiers){
  const aIsNationalTeam = isMyGamesNationalTeamMatch(a);
  const bIsNationalTeam = isMyGamesNationalTeamMatch(b);
  if(aIsNationalTeam !== bIsNationalTeam) return aIsNationalTeam ? -1 : 1;

  const aCompetition = getMyGamesCanonicalCompetitionKey(a);
  const bCompetition = getMyGamesCanonicalCompetitionKey(b);
  // Mixed midweek/weekend rounds of the SAME domestic league must use
  // each fixture's own tier, rather than the minimum tier of its league.
  const tierFor = (match,key)=>isMyGamesDomesticLeague(match)
    ? getMyGamesPriorityTier(match)
    : (competitionTiers?.get(key) ?? getMyGamesPriorityTier(match));
  const tierOrder = aIsNationalTeam ? 0 :
    tierFor(a,aCompetition) - tierFor(b,bCompetition);
  return tierOrder ||
    aCompetition.localeCompare(bCompetition) ||
    String(a.HomeTeam || '').localeCompare(String(b.HomeTeam || '')) ||
    String(a.AwayTeam || '').localeCompare(String(b.AwayTeam || '')) ||
    String(a.MatchID || '').localeCompare(String(b.MatchID || ''));
}

function getRankClass(index,size,isGroup,teamRow,groupName){

  const pos = index + 1;
  const competitionKey = getStandingsRuleKey();
  const league = getLeagueKeyForStandings();

  const competitionName = slugify(normaliseCompetitionName(
    appData?.selectedCompetition?.['Competition Name'] ||
    appData?.site?.competition ||
    currentCompetition ||
    ''
  ));

  // Champions League league phase
  if(competitionKey === 'champions-league' || competitionName.includes('champions-league')){
    if(pos <= 8) return 'rank-qualified';
    if(pos <= 24) return 'rank-uel';
    return 'rank-eliminated';
  }

  // Europa League and Conference League old 8-group format
  if(
    competitionKey === 'europa-league-old-groups' ||
    competitionKey === 'conference-league-old-groups'
  ){
    if(pos <= 2) return 'rank-qualified';
    return 'rank-eliminated';
  }

    // Nations League
  if(competitionKey === 'nations-league' || competitionName.includes('nations-league')){

    const leagueLabel = getNationsLeagueLevel(teamRow, groupName);

    // League A
    // 1st + 2nd = qualify to Finals
    // 3rd = safe
    // 4th = relegated to League B
    if(leagueLabel === 'A'){
      if(pos <= 2) return 'rank-qualified';
      if(pos === 4) return 'rank-relegation';
      return 'rank-neutral';
    }

    // League B
    // 1st to 4th = promoted to League A
    // 5th + 6th = safe
    // 7th to 10th = relegated to League C
    if(leagueLabel === 'B'){
      if(pos <= 4) return 'rank-qualified';
      if(pos >= 7) return 'rank-relegation';
      return 'rank-neutral';
    }

    // League C
    // 1st to 4th = promoted to League B
    // 5th to 10th = safe
    if(leagueLabel === 'C'){
      if(pos <= 4) return 'rank-qualified';
      return 'rank-neutral';
    }

    return 'rank-neutral';
  }

  // Generic group stage
  if(isGroup){
    if(size <= 2) return 'rank-neutral';
    return pos <= 2 ? 'rank-qualified' : 'rank-eliminated';
  }

  // Domestic leagues
  if(['premier-league','serie-a','la-liga'].includes(league)){
    if(pos <= 4) return 'rank-ucl';
    if(pos <= 6) return 'rank-uel';
    if(pos <= 8) return 'rank-uecl';
    if(pos >= 18) return 'rank-relegation';
  }

  if(league === 'bundesliga'){
    if(pos <= 4) return 'rank-ucl';
    if(pos <= 6) return 'rank-uel';
    if(pos <= 8) return 'rank-uecl';
    if(pos === 16) return 'rank-playout';
    if(pos >= 17) return 'rank-relegation';
  }

  if(league === 'ligue-1'){

    const seasonYear = String(
      appData?.selectedCompetition?.Year ||
      appData?.site?.year ||
      ''
    ).trim();

    const teamName = normaliseTeamName(teamRow?.Team || '');

    // ONE-OFF OVERRIDE: Ligue 1 2026
    if(seasonYear === '2026'){

      // 1st to 3rd = Champions League
      if(pos <= 3) return 'rank-ucl';

      // Toulouse = Europa League = orange
      if(teamName === normaliseTeamName('Toulouse')){
        return 'rank-uel';
      }

      // AS Monaco + Lyon = Conference League = green
      if(
        teamName === normaliseTeamName('AS Monaco') ||
        teamName === normaliseTeamName('Lyon')
      ){
        return 'rank-uecl';
      }

      // Nice = no colour
      if(teamName === normaliseTeamName('Nice')){
        return 'rank-neutral';
      }

      // 4th = Europa League normally
      if(pos === 4) return 'rank-uel';

      if(pos === 16) return 'rank-playout';
      if(pos >= 17) return 'rank-relegation';

      return 'rank-neutral';
    }

    // Normal Ligue 1 seasons
    if(pos <= 3) return 'rank-ucl';
    if(pos <= 5) return 'rank-uel';
    if(pos <= 7) return 'rank-uecl';
    if(pos === 16) return 'rank-playout';
    if(pos >= 17) return 'rank-relegation';
  }

  return 'rank-neutral';
}
function getNationsLeagueLevel(teamRow, groupName){

  const values = [
    teamRow?.League,
    teamRow?.Group,
    groupName
  ].map(value => String(value || '').trim());

  const text = values.join(' ').toLowerCase();

  if(/\bleague\s*a\b/.test(text)) return 'A';
  if(/\bleague\s*b\b/.test(text)) return 'B';
  if(/\bleague\s*c\b/.test(text)) return 'C';

  return '';
}
function getLeagueKeyForStandings(){ const selected=appData?.selectedCompetition||{}, site=appData?.site||{}; const slug=slugify(normaliseCompetitionName(selected['Competition Name']||selected.competition||site.competition||currentCompetition||'')); if(slug.includes('premier-league'))return'premier-league'; if(slug.includes('serie-a'))return'serie-a'; if(slug.includes('la-liga')||slug.includes('laliga'))return'la-liga'; if(slug.includes('bundesliga'))return'bundesliga'; if(slug.includes('ligue-1'))return'ligue-1'; return''; }
function renderLeagueLegend(){

  const league = getLeagueKeyForStandings();

  if(!['premier-league','serie-a','la-liga','bundesliga','ligue-1'].includes(league)){
    return '';
  }

  const seasonYear = String(
    appData?.selectedCompetition?.Year ||
    appData?.site?.year ||
    ''
  ).trim();

  if(league === 'ligue-1' && seasonYear === '2026'){
    return `<div class="qualification-note">
      <span class="note-dot ucl"></span> Champions League
      <span class="note-dot uel"></span> Europa League
      <span class="note-dot uecl"></span> Conference League
      <span class="note-dot playout"></span> Play-out relegation
      <span class="note-dot relegation"></span> Relegation
    </div>`;
  }

  const items = [
    ['ucl','Champions League'],
    ['uel','Europa League'],
    ['uecl','Conference League']
  ];

  if(['bundesliga','ligue-1'].includes(league)){
    items.push(['playout','Play-out relegation']);
  }

  items.push(['relegation','Relegation']);

  return `<div class="qualification-note">${items.map(i =>
    `<span class="note-dot ${i[0]}"></span>${escapeHTML(i[1])}`
  ).join('')}</div>`;
}
function getCompetitionLegend(isGroupStage){

  const competitionKey = getStandingsRuleKey();
  const competitionName = slugify(normaliseCompetitionName(
    appData?.selectedCompetition?.['Competition Name'] ||
    appData?.site?.competition ||
    currentCompetition ||
    ''
  ));

    if(competitionKey === 'nations-league' || competitionName.includes('nations-league')){
    return '<div class="qualification-note"><span class="note-dot qualified"></span> Green = Finals / Promotion <span class="note-dot relegation"></span> Red = Relegation</div>';
  }

  if(
    competitionKey === 'europa-league-old-groups' ||
    competitionKey === 'conference-league-old-groups'
  ){
    return '<div class="qualification-note"><span class="note-dot qualified"></span> Top 2 qualify <span class="note-dot eliminated"></span> Bottom 2 eliminated</div>';
  }

  if(competitionKey === 'nations-league' || competitionName.includes('nations-league')){
    return '<div class="qualification-note"><span class="note-dot qualified"></span> Green = qualification / promotion <span class="note-dot eliminated"></span> Red = relegation / eliminated</div>';
  }

  if(isGroupStage){
    return '<div class="qualification-note"><span class="note-dot qualified"></span> Top 2 qualify <span class="note-dot eliminated"></span> Bottom 2 eliminated</div>';
  }

  return renderLeagueLegend();
}
function getCurrentCompetitionType(){
  const selected=appData?.selectedCompetition||{};
  const site=appData?.site||{};
  return String(selected['Competition Type'] || selected.CompetitionType || appData?.competitionType || site.competitionType || '').toLowerCase();
}

function isGroupStageCompetition(){
  const type = getCurrentCompetitionType();
  return type.includes('group') && !type.includes('league phase');
}

function isLeaguePhaseCompetition(){
  const type = getCurrentCompetitionType();
  const name = slugify(normaliseCompetitionName(appData?.selectedCompetition?.['Competition Name'] || appData?.site?.competition || currentCompetition || ''));
  return type.includes('league phase') || name.includes('champions-league');
}
function getRegionForCompetition(m){ return String(m.Region||'World').toUpperCase(); }
function getDateKey(v){ const d=parseDateOnly(v); return d?dateToKey(d):''; }
function parseDateOnly(v){ if(v instanceof Date) return new Date(v.getFullYear(),v.getMonth(),v.getDate()); const t=String(v||'').trim(); if(!t || /^\d{1,2}\.\d{1,2}\.?$/.test(t))return null; if(/^\d{4}-\d{2}-\d{2}$/.test(t)){ const p=t.split('-'); return new Date(+p[0],+p[1]-1,+p[2]); } if(/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(t)){ const p=t.split(/[./-]/); return new Date(+p[2],+p[1]-1,+p[0]); } const fallback=new Date(t); if(!isNaN(fallback)) return new Date(fallback.getFullYear(),fallback.getMonth(),fallback.getDate()); return null; }
function matchDateSortValue(match){
  const kickoff = normaliseFixtureKickoff(match.Date, match.Time);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(kickoff.date)) return 0;
  return Date.parse(`${kickoff.date}T${kickoff.time || '00:00'}:00Z`);
}
function formatScoreboardDateParts(date,time){
  const kickoff = normaliseFixtureKickoff(date,time);
  const label = kickoff.date.length === 10
    ? kickoff.date.slice(8) + '.' + kickoff.date.slice(5,7)
    : kickoff.date;
  return {date:label,time:kickoff.time};
}
function formatFullDateTime(date,time){
  const kickoff = normaliseFixtureKickoff(date,time);
  const label = kickoff.date.length === 10 ? kickoff.date.split('-').reverse().join('/') : kickoff.date;
  return [label,kickoff.time].filter(Boolean).join(' ');
}
function dateToKey(d){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function getTodayKey(){ return dateToKey(new Date()); }
function addDays(date,days){ const d=new Date(date); d.setDate(d.getDate()+days); return new Date(d.getFullYear(),d.getMonth(),d.getDate()); }
function getWeekStart(date){ const d=new Date(date.getFullYear(),date.getMonth(),date.getDate()); const day=d.getDay(); d.setDate(d.getDate()+(day===0?-6:1-day)); return d; }
function getWeekRangeLabel(date){ const start=getWeekStart(date), end=addDays(start,6); return `${formatMyGamesDate(start)} - ${formatMyGamesDate(end)}`; }
function getSeasonWeekLabel(date){ const selected=new Date(date.getFullYear(),date.getMonth(),date.getDate()); let y=selected.getMonth()>=7?selected.getFullYear():selected.getFullYear()-1; let first=getFirstWeekStartOfAugust(y); if(selected<first){ y--; first=getFirstWeekStartOfAugust(y); } return `Week ${Math.max(1,Math.floor((selected-first)/604800000)+1)}`; }
function getFirstWeekStartOfAugust(y){ const d=new Date(y,7,1); const day=d.getDay(); d.setDate(d.getDate()+(day===1?0:(8-day)%7)); return d; }
function formatShortDateFromDate(d){ return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.`; }
function formatMyGamesDate(d){ return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`; }
function normaliseKickoffTime(v){ return String(v||'').trim()||'Scheduled'; }
function timeSortValue(v){ const m=String(v||'').trim().match(/^(\d{1,2}):(\d{2})$/); return m?(+m[1]*60)+(+m[2]):99999; }
function renderScoreText(m){ const hp=String(m.HomePens||'').trim(), ap=String(m.AwayPens||'').trim(), home=safeScore(m.HomeScore), away=safeScore(m.AwayScore); return hp&&ap?`(${escapeHTML(hp)}) ${escapeHTML(home)} - ${escapeHTML(away)} (${escapeHTML(ap)})`:`${escapeHTML(home)} - ${escapeHTML(away)}`; }
function getPenaltyWinnerText(m){ const hp=Number(m.HomePens), ap=Number(m.AwayPens); if(!Number.isFinite(hp)||!Number.isFinite(ap))return''; if(hp>ap)return`${m.HomeTeam} win ${hp}-${ap} on penalties`; if(ap>hp)return`${m.AwayTeam} win ${ap}-${hp} on penalties`; return''; }
function isGoalEvent(e){ return String(e.Event||'').toLowerCase().trim()==='goal'; }
function sameTeam(a,b){ return normaliseTeamName(a)===normaliseTeamName(b); }
function getHalfNumber(v){ const t=String(v||'').toLowerCase().trim(); if(t==='1'||t.includes('1st')||t.includes('first'))return 1; if(t==='2'||t.includes('2nd')||t.includes('second'))return 2; return 0; }
function makeCompetitionSlug(comp){ return slugify(`${comp['Competition Name']||comp.competition||''} ${comp.Year||comp.year||''}`.trim()); }
function slugify(v){ return String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''); }
function normaliseText(v){ return String(v||'').toLowerCase().trim().replace(/\s+/g,' '); }
function normaliseTeamName(v){ return String(v||'').toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\([a-z]{2,4}\)/gi,'').replace(/[^a-z0-9\s]/gi,'').replace(/\s+/g,' ').trim(); }
function normaliseCompetitionName(v){ return normaliseText(v); }
function normaliseRegion(v){ return String(v||'').toLowerCase().trim().replace(/_/g,' ').replace(/\s+/g,' '); }
function compareSeasonsDesc(a,b){ const ay=extractSeasonStartYear(a), by=extractSeasonStartYear(b); return by!==ay?by-ay:String(b||'').localeCompare(String(a||'')); }
function extractSeasonStartYear(v){ const m=String(v||'').match(/\d{4}/); return m?Number(m[0]):0; }
function roundSortValue(v){ const t=String(v||'').toLowerCase().trim(); if(/^\d+$/.test(t))return Number(t); if(t.includes('final')&&!t.includes('semi')&&!t.includes('quarter'))return 100; if(t.includes('semi'))return 90; if(t.includes('quarter'))return 80; if(t.includes('16'))return 70; if(t.includes('32'))return 60; return 0; }
function formatRoundLabel(v){ const t=String(v||'').trim(); if(!t)return'MATCHES'; if(/^\d+$/.test(t))return`ROUND ${t}`; return t.toUpperCase(); }
function groupBy(items,fn){ return items.reduce((acc,item)=>{ const key=fn(item); (acc[key] ||= []).push(item); return acc; },{}); }
function setText(id,value){ const el=$(id); if(el) el.textContent=value; }
function setHTML(id,value){ const el=$(id); if(el) el.innerHTML=value; }
function showError(message){ setText('competitionTitle','Error'); setText('competitionSubtitle',message); setHTML('homeGamesList',`<div class="empty">${escapeHTML(message)}</div>`); setHTML('scoreboardList',`<div class="empty">${escapeHTML(message)}</div>`); }
function safeNumber(v){ const n=Number(v); return Number.isFinite(n)?n:0; }
function safeScore(v){ return v===''||v===undefined||v===null?'-':v; }
function formatGoalDifference(v){ const n=Number(v); if(!Number.isFinite(n))return'0'; return n>0?`+${n}`:String(n); }
function escapeHTML(v){ return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }
function escapeAttr(v){ return escapeHTML(v); }
window.CALCIUM_SCRIPT_VERSION='six-days-london-3';
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .then(() => {
        console.log("Calcium Sport PWA ready");
      })
      .catch(error => {
        console.error("Service Worker registration failed:", error);
      });
  });
}
/* =========================================================
   FIFA RANKING
========================================================= */

let fifaRankingCache = null;

async function renderFifaRanking(){
  const section = $('fifaRankingSection');
  const container = $('fifaRankingContainer');

  if(!section || !container) return;

  section.classList.remove('hidden');
  container.innerHTML = '<div class="empty">Loading FIFA Ranking...</div>';

  if(!fifaRankingCache){
    fifaRankingCache = await loadFifaRankingData();
  }

  const data = fifaRankingCache;

  if(!data || !Array.isArray(data.ranking)){
    container.innerHTML =
      '<div class="empty">FIFA Ranking could not be loaded.</div>';
    return;
  }

  setText(
    'fifaRankingEdition',
    `Ranking #${data.edition} · ${data.totalTeams} teams`
  );

  const formatRankingDate = value => {
    const parts = String(value || '').split('-');
    if(parts.length !== 3) return value || '';
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  setText(
    'fifaRankingLastUpdated',
    `Last updated: ${formatRankingDate(data.lastUpdated)} · Next update: ${formatRankingDate(data.nextUpdate)}`
  );

  container.innerHTML = `
    <section class="table-card fifa-ranking-card">
      <div class="standings-table-wrap">
        <table class="standings-table fifa-ranking-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Movement</th>
              <th>Team</th>
              <th>Points</th>
            </tr>
          </thead>

          <tbody>
            ${data.ranking.map(team => {
              const movement = Number(team.movement || 0);

              const movementText =
                movement > 0 ? `▲ ${movement}` :
                movement < 0 ? `▼ ${Math.abs(movement)}` :
                '—';

              const movementClass =
                movement > 0 ? 'is-up' :
                movement < 0 ? 'is-down' :
                'is-same';

              return `
                <tr class="standing-row fifa-ranking-row">

                  <td>
                    <span class="rank-badge fifa-rank-badge">
                      ${team.rank}
                    </span>
                  </td>

                  <td>
                    <span class="fifa-ranking-movement ${movementClass}">
                      ${movementText}
                    </span>
                  </td>

                  <td class="team-cell">
                    <button
                      type="button"
                      class="standing-team-content fifa-ranking-team"
                      onclick="openTeamProfile('${escapeAttr(team.team)}')"
                    >
                      ${renderTeamLogo(findTeamLogo(team.team), team.team)}
                      <span class="standing-team-name">
                        ${escapeHTML(team.team)}
                      </span>
                    </button>
                  </td>

                  <td class="standings-points fifa-ranking-points">
                    <strong>${Number(team.points).toFixed(2)}</strong>
                  </td>

                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}
async function openFifaRanking(){
  // Close any open competition dropdown.
  $('competitionCategoryNav')
    ?.querySelectorAll('.category-menu')
    .forEach(menu => menu.classList.remove('open'));

  // Hide the normal homepage / competition-page content.
  [
    'homeSection',
    'nextUpSection',
    'resultsSection',
    'fixturesSection',
    'standingsSection',
    'statsSection'
  ].forEach(id => $(id)?.classList.add('hidden'));

  document.querySelector('.hero-card')?.classList.add('hidden');
  document.querySelector('.filters-card')?.classList.add('hidden');

  // Show the FIFA Ranking.
  const rankingSection = $('fifaRankingSection');
  rankingSection?.classList.remove('hidden');

  document.body.classList.remove('is-home-page');
  document.body.classList.remove('is-competition-page');
  document.body.classList.add('is-fifa-ranking-page');

  setText('siteSubtitle', 'FIFA World Ranking');

  await renderFifaRanking();

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

window.openFifaRanking = openFifaRanking;
function closeFifaRankingView(){
  document.body.classList.remove('is-fifa-ranking-page');

  $('fifaRankingSection')?.classList.add('hidden');

  document.querySelector('.hero-card')?.classList.remove('hidden');
  document.querySelector('.filters-card')?.classList.remove('hidden');

  [
    'homeSection',
    'nextUpSection',
    'resultsSection',
    'fixturesSection',
    'standingsSection',
    'statsSection'
  ].forEach(id => $(id)?.classList.remove('hidden'));
}

function renderTeamMatchResult(match,teamName){
  if(String(match.Status||'').trim().toUpperCase()!=='FT')return profileNextBadge(match);
  if(!sameTeam(teamName,match.HomeTeam)&&!sameTeam(teamName,match.AwayTeam))return '';
  const home=String(match.HomeScore??'').trim(),away=String(match.AwayScore??'').trim();
  if(!/^\d+$/.test(home)||!/^\d+$/.test(away))return '';
  const diff=(Number(home)-Number(away))*(sameTeam(teamName,match.HomeTeam)?1:-1);
  const [label,kind,title]=diff>0?['W','win','Win']:diff<0?['L','loss','Loss']:['D','draw','Draw'];
  return `<span class="player-result-badge team-result-badge ${kind}" aria-label="${title}" title="${title}">${label}</span>`;
}

// European part of Standings 2026-27, ending with Finland.
function europeanTables(table){
  const leagues=[];
  let league;
  for(const row of table.rows){
    const [pos,name,pts,p,w,d,l,gf,ga,gd,route]=row.c.map(cell=>cell?.v??'');
    if(!pos && String(name).includes(' · ')){
      if(name.startsWith('Argentina · ')) break;
      league={name,clubs:[]};
      leagues.push(league);
    }else if(league && Number(pos)>0 && name){
      const zone=/^U(CL|EL|ECL)/.test(route)?route.split(' ')[0].toLowerCase():
        route.includes('play-off')?'playout':route==='Promotion'?'qualified':route==='Relegation'?'relegation':'neutral';
      league.clubs.push({Team:name,Points:pts,Played:p,Won:w,Drawn:d,Lost:l,GoalsFor:gf,
        GoalsAgainst:ga,GoalDifference:gd,route,zone:'rank-'+zone});
    }
  }
  return leagues.filter(item=>item.clubs.length);
}

function routeLegend(rows){
  const routes=new Map();
  rows.forEach(({route,zone},i)=>{
    if(!route) return;
    if(!routes.has(route)) routes.set(route,{zone,positions:[]});
    routes.get(route).positions.push(i+1);
  });
  return '<div class="qualification-note">'+Array.from(routes,([route,{zone,positions}])=>
    `<span class="note-dot ${zone.slice(5)}"></span> ${positions.join(', ')} · ${escapeHTML(route)}`).join('')+'</div>';
}

let europeLoadedAt=0, europePending=false;
async function loadEurope(){
  const output=$('euroTable'), select=$('euroLeague'), search=$('euroSearch');
  if(!output || europePending || Date.now()-europeLoadedAt<120000) return;
  europePending=true;
  output.innerHTML='<div class="empty">Loading standings…</div>';
  try{
    const leagues=europeanTables(await loadGoogleVisualizationTable(HUB_SPREADSHEET_ID,'Standings 2026-27','A3:K468'));
    if(!leagues.length) throw Error('Empty league list');
    function show(){
      const league=leagues[select.value];
      if(!league){
        output.innerHTML='<div class="empty">No matching leagues or clubs.</div>';
        return;
      }
      renderStandingGroups({[league.name]:league.clubs},'euroTable',true);
      const query=normaliseTeamName(search.value.trim());
      if(query) output.querySelectorAll('.compact-standing-row,.standing-row').forEach((row,i)=>{
        if(normaliseTeamName(league.clubs[i].Team).includes(query)) row.classList.add('euro-hit');
      });
    }
    function filter(){
      const previous=select.value, query=normaliseTeamName(search.value.trim());
      select.replaceChildren();
      leagues.forEach(({name,clubs},index)=>{
        if(!query || [name,...clubs.map(c=>c.Team)].some(v=>normaliseTeamName(v).includes(query)))
          select.add(new Option(name,index));
      });
      select.disabled=!select.length;
      if([...select.options].some(o=>o.value===previous)) select.value=previous;
      show();
    }
    search.oninput=filter;
    select.onchange=show;
    filter();
    europeLoadedAt=Date.now();
  }catch(error){
    console.warn(error);
    output.innerHTML='<div class="empty">Standings unavailable. <button type="button">Retry</button></div>';
    output.querySelector('button').onclick=loadEurope;
  }finally{ europePending=false; }
}
