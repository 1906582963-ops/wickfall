// Translate pointer positions and held keys into one input sample per tick.
'use strict';

function wireControls(app) {
  const down=new Set();
  const oneShot={};
  function unlock() {
    if(!window.AudioContext) return;
    if(!app.audio) app.audio=createAmbience();
    app.audio.ac.resume();
    app.audio.bus.gain.value=app.muted?0:.72;
    if (app.mode==='play') app.state.audio=app.audio;
  }
  function run(cmd) {
    oneShot.use=false;
    oneShot.throwAt=null;
    navigateMenu(app,cmd);
  }
  function select(i) {
    const option=menuOptions(app)[i];
    if(option) run(option[1]);
  }
  window.addEventListener('keydown',e=>{
    if(e.metaKey || e.altKey || e.ctrlKey) return;
    const k=e.code;
    if(k.startsWith('Arrow') || k==='Space') e.preventDefault();
    down.add(k);
    if(e.repeat) return;
    unlock();
    const mode=app.mode;
    if(k==='KeyM') return run('mute');
    if(k==='KeyR' && ['play','pause','lost','clear'].includes(mode)) return run('restart');
    if(k==='KeyH') return run(mode==='help'?app.back:'help');
    if(k==='Escape'||k==='KeyP') {
      if(mode==='play') return run('pause');
      if(mode==='pause') return run('play');
      if(mode==='help') return run(app.back);
      if(mode!=='title') return run('title');
    }
    if(mode==='play') {
      if(k==='KeyE') oneShot.use=true;
      return;
    }
    if(k==='Space'||k==='Enter') return select(app.focus);
    if(mode==='select') {
      if((k==='ArrowRight'||k==='KeyD') && app.focus<4) app.focus+=4;
      if((k==='ArrowLeft'||k==='KeyA') && app.focus>=4) app.focus-=4;
    }
    const n=menuOptions(app).length;
    if(k==='ArrowDown'||k==='KeyS') app.focus=(app.focus+1)%n;
    if(k==='ArrowUp'||k==='KeyW') app.focus=(app.focus+n-1)%n;
  });
  window.addEventListener('keyup',e=>down.delete(e.code));
  window.addEventListener('blur',()=>{
    down.clear();
    if(app.mode==='play') run('pause');
  });
  function pointer(e) {
    const rect=canvas.getBoundingClientRect();
    const x=1280*(e.clientX-rect.left)/rect.width;
    const y=720*(e.clientY-rect.top)/rect.height;
    const i=menuOptions(app).findIndex((_,index)=>{
      const b=menuBounds(app.mode,index);
      return x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h;
    });
    const button=i>=0;
    if(button) app.focus=i;
    const inside=x>=ORIGIN.x && x<=W+ORIGIN.x && y>=ORIGIN.y && y<=H+ORIGIN.y;
    app.aim=inside?{x:x-ORIGIN.x,y:y-ORIGIN.y}:null;
    const toolbar=app.mode==='play' && y<70 && x>1060;
    canvas.style.cursor=button||toolbar?'pointer':app.mode==='play'&&inside?'crosshair':'default';
    return {x,y,i,button};
  }
  canvas.addEventListener('pointermove',pointer);
  canvas.addEventListener('pointerleave',()=>{app.aim=null});
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0) return;
    unlock();
    const {x,y,i,button}=pointer(e);
    if(button) return select(i);
    if(app.mode!=='play') return;
    if(y<70 && x>1060) return run(x>1170?'pause':'mute');
    if(app.aim) oneShot.throwAt=app.aim;
  });
  const held=(a,b)=>Number(down.has(a)||down.has(b));
  return ()=>{
    const keys={x:held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),
      y:held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),
      quiet:held('ShiftLeft','ShiftRight')===1,...oneShot};
    oneShot.use=false;
    oneShot.throwAt=null;
    return keys;
  };
}
