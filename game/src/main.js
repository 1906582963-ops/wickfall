// Run the fixed-step clock and connect three heists into a campaign.
'use strict';

function navigateMenu(app,action) {
  const current=app.state.index;
  if(action==='mute') {
    app.muted=!app.muted;
    if(app.audio) app.audio.bus.gain.value=app.muted?0:.72;
    return;
  }
  if(action==='help') app.back=app.mode==='play'?'pause':app.mode;
  if(action==='start') app.ledger=[];
  if(action==='next' && current===2) action=app.ledger.filter(Boolean).length===3?'victory':'select';
  const index=({start:0,I:0,II:1,III:2,restart:current,next:current+1})[action];
  if(index!==undefined) {
    app.state=beginHeist(index,app.audio);
    action='play';
  }
  if(action==='title') app.state=beginHeist(0);
  app.mode=action;
  app.focus=0;
  document.getElementById('status').textContent=action+' · '+app.state.map.plan.name;
}

function stepGame(app,readKeys) {
  const s=app.state;
  if(app.mode==='title') {
    s.time+=STEP;
    for(const g of s.guards) patrol(s,g,STEP);
    s.ripples=[];
    return;
  }
  if(app.mode!=='play') return;
  advanceHeist(s,readKeys());
  if(s.caught) navigateMenu(app,'lost');
  if(s.escaped) {
    const result={time:s.time,rating:rating(s),alarms:s.alerts,doubts:s.doubts};
    app.ledger[s.index]=result;
    const best=app.best[s.index];
    if(!best || result.alarms<best.alarms || (result.alarms===best.alarms &&
      (result.doubts<best.doubts || (result.doubts===best.doubts && result.time<best.time)))) {
      app.best[s.index]=result;
    }
    navigateMenu(app,'clear');
  }
}

function drawGame(app) {
  const s=app.state;
  renderManor(s,s.time,app.mode==='play'?app.aim:null);
  if(app.mode==='play') renderHud(s,app.muted);
  else renderMenu(app,s.time);
}

function startGame() {
  const app={mode:'title',focus:0,ledger:[],best:[],audio:null,muted:false,state:beginHeist(0)};
  const still=captureReplay(new URLSearchParams(location.search).get('shot'));
  if(still) {
    app.mode='play';
    app.state=still;
    app.frozen=true;
    drawGame(app);
    const resume=()=>{app.frozen=false};
    window.addEventListener('keydown',resume,{once:true});
    window.addEventListener('pointerdown',resume,{once:true});
  }
  const readKeys=wireControls(app);
  let last=performance.now(), carry=0;
  function frame(now) {
    if(app.frozen) {
      last=now;
      requestAnimationFrame(frame);
      return;
    }
    carry+=Math.min(.1,(now-last)/1000);
    last=now;
    while(carry>=STEP) {
      stepGame(app,readKeys);
      carry-=STEP;
    }
    drawGame(app);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
startGame();
