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
  if(mode==='select' && i<MANORS.length) return {x:304,y:216+i*58,w:672,h:50};
  const top={title:365,help:554,pause:264,select:524,clear:422,lost:391,victory:423}[mode];
  return {x:471,y:mode==='select'?top:top+i*54,w:338,h:43};
}

function wingCard(app,i,y,active) {
  const color=['#E8A843','#F15398','#48D4A3','#87BBFF','#F08040'][i];
  const sub=['Wall lamps  /  Patrols  /  Relics','Colonnade  /  Gold key  /  Alarm bells',
    'Ring vault  /  Timed alarm plates  /  Key','Glass dome  /  Clockwork searchlights  /  Master key',
    'Belfry nave  /  Lantern Hound  /  Searchlights'][i];
  const wing=MANORS[i], best=app.best[i];
  box(304,y,672,50,active?WING_THEME[i].frame:'#0E1827',active?color:'#3B485C',active?2:1,4);
  box(304,y,6,50,color,null,0,2);
  letters(wing.numeral+'   ·   '+wing.name.toUpperCase(),330,y+16,17,active?PALE:'#E7EDF7','left',SERIF,1);
  letters(sub,330,y+36,13,'#B3C1D4','left',SANS,.35,false);
  if (best) {
    const seal={Ghost:JADE,Shadow:GOLD,Loud:'#FE8660'}[best.rating];
    gem(775,y+25,9,null,seal,2);
    gem(775,y+25,4,seal);
    letters(best.rating.toUpperCase()+'  ·  '+timecode(best.time),947,y+26,16,seal,'right',MONO,.6);
  } else letters('UNPLUNDERED',948,y+26,12,'#95A6BD','right',SANS,1.6);
}

function menuText(text,y,size=17,color='#E6ECF4',tracking=0,font=SANS) {
  letters(text,640,y,size,color,'center',font,tracking,font===SERIF||tracking>0);
}

function teachStealth() {
  const rows=[
    ['01','THE HEIST','Collect three relics and the gold key (II–V). Leave unseen once alarms fade.'],
    ['02','SNUFF & LURE   /   E','Dim a lamp to shorten sight. Its keeper leaves his route to relight it.'],
    ['03','LISTEN   /   SHIFT  +  CLICK','Hold Shift to sneak. Click to throw a pebble. Walk over a pouch to restock.'],
    ['04','BREAK SIGHT','Bells summon guards. Hide behind cover or in curtains for four seconds.'],
    ['05','III   /   ALARM PLATES','Cross on blue arrows. Red bells sound an alarm. Watch the countdown.'],
    ['06','IV – V   /   BEAMS & HOUND','Cover blocks beams. In V, throw a pebble to break the hound’s scent ring.']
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
  box(248,72,784,576,'#080F1CF5','#BE9659',2,8);
  box(256,80,768,560,null,'#806C49',1,4);
  for(const x of [264,1016]) for(const y of [88,632]) gem(x,y,8,'#111C2F',GOLD,1.4);
  const headers={help:'HOW TO PLAY',pause:'PAUSED',select:'SELECT WING',lost:'CAPTURED IN THE LIGHT',clear:'WING CLEARED',victory:'ALL FIVE WINGS PLUNDERED'};
  if (mode==='title') {
    brassCrest(155,t);
    menuText('WICKFALL',240,73,'#F4D596',10,SERIF);
    menuText('Every lamp you snuff is a room a guard has to come back to.',298,20,'#E2E6F0');
    menuText(MANORS.length+' MANOR WINGS     ·     DYNAMIC SHADOWS     ·     SEARCHLIGHTS & KEYS',331,12,GOLD,1.4);
    const cleared=app.best.filter(Boolean);
    if(cleared.length) menuText('BEST RECORD   ·   '+cleared.length+'/'+MANORS.length+' WINGS CLEARED   ·   '+cleared.filter(r=>r.rating==='Ghost').length+' GHOST',536,13,JADE,1.2);
    menuText('Keyboard & mouse     /     Best played with sound on',568,15,'#B5C4D7');
  } else {
    menuText(headers[mode],152,31,PALE,2.8,SERIF);
    if(mode==='help') teachStealth();
    if(mode==='pause') menuText(name+'    /    '+timecode(s.time),204,15,GOLD,1.6);
    if(mode==='clear') {
      const best=app.best[s.index];
      const detail=app.preview?'PREVIEW RUN':'BEST    '+best.rating.toUpperCase()+'  '+timecode(best.time);
      menuText(name+'    /    '+detail,204,14,GOLD,1.3);
    }
    if(mode==='select') menuText('5 WINGS    /    Best escapes ranked by stealth, then time.',189,16);
    if(mode==='lost') {
      brassCrest(232,t);
      menuText(s.caught==='Lantern Hound'?'The hound picked up your scent. Toss a pebble to draw it away.':
        s.caught==='Nightwatch'?'The Nightwatch held the corridor and cut off your retreat.':'A Lampkeeper’s lantern found you before the shadows could.',305);
      menuText('TIP    /    Break sight for four seconds to shake an alarm.',346,16,ICE);
    }
    if(mode==='clear') wingReport(s);
    if(mode==='victory') {
      app.ledger.forEach((r,i)=>{
        const y=196+i*33;
        letters(MANORS[i].name,391,y,20,PALE,'left',SERIF);
        letters(timecode(r.time),705,y,18,PALE,'center',MONO);
        const medal={Ghost:JADE,Shadow:GOLD,Loud:'#FE8660'};
        letters(r.rating,878,y,19,medal[r.rating],'right',SERIF);
      });
      const overall=app.ledger.some(r=>r.rating==='Loud')?'Loud':app.ledger.some(r=>r.rating==='Shadow')?'Shadow':'Ghost';
      menuText(3*MANORS.length+' RELICS    /    '+overall.toUpperCase(),374,22,GOLD,3,SERIF);
    }
  }
  menuOptions(app).forEach(([label],i)=>{
    const {y}=menuBounds(mode,i), active=i===app.focus;
    if(mode==='select' && i<MANORS.length) return wingCard(app,i,y,active);
    box(471,y,338,43,active?'#E8BC70':'#182335',active?'#FFE6A5':'#9D804F',1.4,4);
    if(active) for(const d of [-1,1]) gem(640+151*d,y+22,5,'#553418');
    menuText(label,y+23,15,active?'#101724':PALE,1.4);
  });
}
