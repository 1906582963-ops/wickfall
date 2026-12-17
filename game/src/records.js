// Each wing keeps its cleanest escape, using time to break stealth ties.
'use strict';

function scoreKey(wing) {
  return 'wickfall.v2.best.'+MANORS[wing].numeral;
}

function loadPersonalBests() {
  return MANORS.map((_,i)=>{
    try {
      const r=JSON.parse(localStorage.getItem(scoreKey(i)));
      if(!r || !Number.isFinite(r.time) || r.time<=0 ||
        ![r.alarms,r.doubts].every(n=>Number.isSafeInteger(n) && n>=0)) return null;
      return {...r,rating:rating({alerts:r.alarms,doubts:r.doubts})};
    } catch {
      return null;
    }
  });
}

function recordEscape(app,s) {
  if (app.preview) return;
  const result={time:s.time,rating:rating(s),alarms:s.alerts,doubts:s.doubts};
  app.ledger[s.index]=result;
  const previous=app.best[s.index];
  if (previous) {
    const ranks={Ghost:0,Shadow:1,Loud:2};
    const delta=ranks[result.rating]-ranks[previous.rating] || result.time-previous.time;
    if (delta>=0) return;
  }
  app.best[s.index]=result;
  try {
    localStorage.setItem(scoreKey(s.index),JSON.stringify(result));
  } catch {
    // A blocked or full store still leaves the record available until reload.
  }
}
