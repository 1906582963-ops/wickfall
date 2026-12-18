// Menu actions, field guide, wing rankings and the campaign ledger.
'use strict';

function brassCrest(y,t) {
  at(640,y,0,()=>{
    halo(0,0,89,'#F9851857');
    for(const d of [-1,1]) {
      line([d*36,0,d*180,0],'#98703B');
      gem(d*181,0,4,GOLD);
      for (let k=0;k<3;k++) line([d*(30-k*5),5+k*6,d*(68-k*10),5+k*6,d*(75-k*10),k*6],GOLD,1.5);
    }
    gem(0,0,33,'#121B29',GOLD,1.7);
    ring(0,0,23,null,'#845B35',1.5);
    box(-4,-1,8,17,PALE);
    flame(0,-7,6,t);
    line([-12,17,12,17],GOLD,3);
    for (const x of [-18,18]) star(x,-8,5,PALE);
  });
}

function menuOptions(app) {
  switch(app.mode) {
    case 'title': return [['ENTER THE MANOR','start'],['HOW TO PLAY','help'],['SELECT WING','select']];
    case 'select': return [...MANORS.map(m=>[m.numeral+'    '+m.name.toUpperCase(),m.numeral]),['BACK','title']];
    case 'help': return [['BACK',app.back]];
    case 'pause': return [['RESUME    [ESC]','play'],['RESTART WING    [R]','restart'],['HOW TO PLAY','help'],['SOUND   '+(app.muted?'OFF':'ON')+'   [M]','mute'],['TITLE SCREEN','title']];
    case 'lost': return [['TRY AGAIN    [R]','restart'],['TITLE SCREEN','title']];
    case 'clear': return [[app.state.index===MANORS.length-1?(app.ledger.filter(Boolean).length===MANORS.length?'VIEW LEDGER':'SELECT WING'):'NEXT WING','next'],['REPLAY FOR GHOST','restart'],['TITLE SCREEN','title']];
    case 'victory': return [['REPLAY CAMPAIGN','start'],['SELECT WING','select'],['TITLE SCREEN','title']];
    default: return [];
  }
}

function menuBounds(mode,i) {
  if(mode==='select') return i<MANORS.length?
    {x:i<4?216:652,y:196+i%4*78,w:412,h:66}:{x:480,y:538,w:320,h:42};
  const top={title:365,help:554,pause:264,clear:422,lost:391,victory:436}[mode];
  return {x:471,y:top+i*54,w:338,h:43};
}

function wingCard(app,i,active) {
  const {x,y,w,h}=menuBounds('select',i);
  const color=['#E8A843','#F15398','#48D4A3','#87BBFF','#F08040','#3CD6E8','#F2D27A'][i];
  const sub=['Atrium  /  Lamps  /  Patrols','Colonnade  /  Gold key  /  Alarm bells',
    'Ring vault  /  Timed alarm plates  /  Key','Glass dome  /  Searchlights  /  Master key',
    'Belfry nave  /  Lantern Hound  /  Beams','Fuse boxes  /  Stewards  /  Searchlights',
    'Royal rotunda  /  All 4 guards  /  All hazards'][i];
  const wing=MANORS[i], best=app.best[i];
  box(x,y,w,h,active?WING_THEME[i].frame:'#0E1827',active?color:'#3B485C',active?2:1,4);
  box(x,y,6,h,color,null,0,2);
  letters(wing.numeral+'  ·  '+wing.name.toUpperCase(),x+19,y+21,16,active?PALE:'#E7EDF7','left',SERIF,.7);
  letters(sub,x+19,y+45,13,'#B3C1D4','left',SANS,.2,false);
  if (best) {
    const seal={Ghost:JADE,Shadow:GOLD,Loud:'#FE8660'}[best.rating];
    letters(best.rating.toUpperCase(),x+w-16,y+22,13,seal,'right',SANS,1);
    letters(timecode(best.time),x+w-16,y+45,15,PALE,'right',MONO,1);
  } else letters('UNCLEARED',x+w-16,y+33,11,'#95A6BD','right',SANS,1);
}

function menuText(text,y,size=17,color='#E6ECF4',tracking=0,font=SANS) {
  letters(text,640,y,size,color,'center',font,tracking,font===SERIF||tracking>0);
}

function teachStealth() {
  const rows=[
    ['01','THE HEIST   /   WASD','Collect three relics and the key (II–VII). Leave unseen once alarms fade.'],
    ['02','LAMPKEEPERS   /   E','Snuff a lamp to shorten sight. Its keeper leaves his route to relight it.'],
    ['03','NIGHTWATCH   /   SHIFT','Sneak past the bell guard. Hide in curtains for four seconds to lose pursuers.'],
    ['04','LANTERN HOUNDS   /   CLICK','Toss a pebble to distract guards and foil scent rings. Pouches refill pebbles.'],
    ['05','TIMED BELLS & SEARCHLIGHTS','Cross plates on blue arrows. Red bells call guards. Cover blocks ice beams.'],
    ['06','STEWARDS   /   E  ·  TRIP FUSE','Cut power for up to 10s. Stewards hear 1.75× as far and can restore power early.']
  ];
  rows.forEach(([n,title,desc],i)=>{
    const y=201+i*58;
    gem(322,y+8,21,'#1C2B3B','#7F6943');
    letters(n,322,y+9,15,GOLD,'center',MONO);
    letters(title,362,y,15,PALE,'left',SANS,1.4);
    letters(desc,362,y+23,16,'#D6E0ED','left',SANS,0,false);
  });
}

function wingReport(s) {
  const name=rating(s);
  const tint=s.alerts?'#FE8660':s.doubts?GOLD:JADE;
  for (const x of [465,815]) {
    ring(x,259,20,'#1D283B',tint,2);
    ring(x,259,16,null,tint);
    gem(x,259,11,tint);
    gem(x,259,5,INK);
  }
  menuText(name.toUpperCase(),260,42,tint,6,SERIF);
  menuText({Ghost:'Not a wick stirred without your leave.',Shadow:'They checked the dark and found only smoke.',Loud:'They heard you. They still lost the treasure.'}[name],302);
  const results=[['TIME',timecode(s.time)],['RELICS',s.loot+'/3'],['SNUFFED',s.snuffed],['SUSPICIONS',s.doubts],['ALERTS',s.alerts]];
  results.forEach(([k,v],i)=>{
    const x=382+i*129;
    letters(k,x,348,13,GOLD,'center',SANS,1.3);
    letters(String(v),x,374,21,PALE,'center',MONO);
  });
}

function renderMenu(app,t) {
  const mode=app.mode, s=app.state;
  const name=s.map.plan.name.toUpperCase();
  box(0,0,1280,720,'#05091693');
  const wide=mode==='select'||mode==='victory';
  const left=wide?180:248, top=wide?66:72;
  box(left,top,1280-left*2,720-top*2,'#080F1CF5','#BE9659',2,8);
  box(left+8,top+8,1264-left*2,704-top*2,null,'#806C49',1,4);
  for(const x of [left+16,1264-left]) for(const y of [top+16,704-top]) gem(x,y,8,'#111C2F',GOLD,1.4);
  const headers={help:'HOW TO PLAY',pause:'PAUSED',select:'SELECT WING',lost:'CAPTURED IN THE LIGHT',clear:'WING CLEARED',victory:'ALL SEVEN WINGS PLUNDERED'};
  const cleared=app.best.filter(Boolean);
  const progress=cleared.length+'/'+CAMPAIGN.wings+' WINGS CLEARED   ·   '+cleared.filter(r=>r.rating==='Ghost').length+' GHOST';
  if (mode==='title') {
    brassCrest(155,t);
    menuText('WICKFALL',240,73,'#F4D596',10,SERIF);
    menuText('Snuff a lamp to lure its keeper. Trip a fuse to slip past the beams.',294,19,'#E2E6F0');
    menuText(CAMPAIGN.wings+' WINGS   ·   '+CAMPAIGN.relics+' RELICS   ·   '+CAMPAIGN.lamps+' LAMPS   ·   '+CAMPAIGN.guards+' GUARDS   ·   4 GUARD KINDS',321,14,GOLD,1.5);
    menuText('HOUNDS   /   SEARCHLIGHTS   /   KEY GATES   /   FUSE BOXES   /   TIMED BELLS',342,12,'#BDCDDF',1);
    if(cleared.length) menuText('BEST RECORD   ·   '+progress,536,13,JADE,1.2);
    menuText('Keyboard & mouse     /     Best played with sound on',568,15,'#B5C4D7');
  } else {
    menuText(headers[mode],wide?127:152,31,PALE,2.8,SERIF);
    if(mode==='help') teachStealth();
    if(mode==='pause') menuText(name+'    /    '+timecode(s.time),204,15,GOLD,1.6);
    if(mode==='clear') {
      const best=app.best[s.index];
      const detail=app.preview?'PREVIEW RUN':'BEST    '+best.rating.toUpperCase()+'  '+timecode(best.time);
      menuText(name+'    /    '+detail,204,14,GOLD,1.3);
    }
    if(mode==='select') {
      menuText(CAMPAIGN.wings+' WINGS    /    Best escapes ranked by stealth, then time.',163,16);
      box(652,430,412,66,'#1E1D22','#AA884E',1.5,4);
      for(const x of [680,1036]) gem(x,463,8,'#302839',GOLD,1.5);
      letters('CAMPAIGN LEDGER',858,452,15,GOLD,'center',SERIF,2);
      letters(progress,858,475,13,PALE,'center',SANS,.7);
    }
    if(mode==='lost') {
      brassCrest(232,t);
      menuText(s.caught==='Lantern Hound'?'The hound picked up your scent. Toss a pebble to draw it away.':
        s.caught==='Steward'?'The Steward heard you. Sneak away from the fuse or toss a pebble.':
        s.caught==='Nightwatch'?'The Nightwatch held the corridor and cut off your retreat.':'A Lampkeeper’s lantern found you before the shadows could.',305);
      menuText('TIP    /    Break sight for four seconds to shake an alarm.',346,16,ICE);
    }
    if(mode==='clear') wingReport(s);
    if(mode==='victory') {
      app.ledger.forEach((r,i)=>{
        const y=179+i*30;
        letters(MANORS[i].name,391,y,20,PALE,'left',SERIF);
        letters(timecode(r.time),705,y,18,PALE,'center',MONO);
        const medal={Ghost:JADE,Shadow:GOLD,Loud:'#FE8660'};
        letters(r.rating,878,y,19,medal[r.rating],'right',SERIF);
      });
      const overall=app.ledger.some(r=>r.rating==='Loud')?'Loud':app.ledger.some(r=>r.rating==='Shadow')?'Shadow':'Ghost';
      menuText(CAMPAIGN.relics+' RELICS    /    '+overall.toUpperCase(),400,22,GOLD,3,SERIF);
    }
  }
  menuOptions(app).forEach(([label],i)=>{
    const {x,y,w,h}=menuBounds(mode,i), active=i===app.focus;
    if(mode==='select' && i<MANORS.length) return wingCard(app,i,active);
    box(x,y,w,h,active?'#E8BC70':'#182335',active?'#FFE6A5':'#9D804F',1.4,4);
    if(active) for(const d of [-1,1]) gem(640+151*d,y+22,5,'#553418');
    menuText(label,y+23,15,active?'#101724':PALE,1.4);
  });
}
