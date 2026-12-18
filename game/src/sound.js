// Synthesise position-dependent footsteps, flint, chimes and the alarm heartbeat.
'use strict';

function createAmbience() {
  const ac = new AudioContext();
  const bus = ac.createGain();
  bus.gain.value = .72;
  bus.connect(ac.destination);
  const air = ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const data = air.getChannelData(0);
  for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
  const wind = ac.createBufferSource(), low = ac.createBiquadFilter(), gain = ac.createGain();
  wind.buffer = air;
  wind.loop = true;
  low.frequency.value = 260;
  gain.gain.value = .035;
  wind.connect(low).connect(gain).connect(bus);
  wind.start();
  return {ac,bus,air};
}

function sound(s,kind,at) {
  if (!s.audio) return;
  const {ac,bus,air} = s.audio;
  const local = ['boot','clink','flint','flame','snuff','bell'].includes(kind);
  const d = local ? distance(s.player,at) : 0;
  const level = 1/(1+(d/180)**2);
  if (kind==='boot' && d>510) return;
  const stereo = ac.createStereoPanner();
  stereo.pan.value = local ? clamp((at.x-s.player.x)/420,-1,1) : 0;
  stereo.connect(bus);
  function note(hz,end,volume,length,delay=0,type='sine') {
    const t = ac.currentTime+delay;
    const gain = ac.createGain(), noise = type==='noise';
    const src = noise ? ac.createBufferSource() : ac.createOscillator();
    const filter = ac.createBiquadFilter();
    if (noise) {
      src.buffer = air;
      filter.type = 'bandpass';
      src.connect(filter).connect(gain);
    } else {
      src.type = type;
      src.connect(gain);
    }
    const f = noise ? filter.frequency : src.frequency;
    f.setValueAtTime(hz,t);
    f.exponentialRampToValueAtTime(end,t+length);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(volume*level,t+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    gain.connect(stereo);
    src.start(t);
    src.stop(t+length+.01);
  }
  switch(kind) {
    case 'boot': note(115,62,.29,.16); note(400,290,.34,.09,0,'noise'); break;
    case 'step': note(220,83,.096,.095); break;
    case 'brush': note(1400,650,.018,.13,0,'noise'); break;
    case 'snuff': note(1500,210,.5,.38,0,'noise'); note(4500,3300,.07,.22,.07,'noise'); break;
    case 'flame': note(280,580,.47,.42,0,'noise'); break;
    case 'flint': case 'clink':
      note(1850,1640,.16,.083,0,'triangle'); note(2300,2100,.1,.104,.063,'triangle'); break;
    case 'toss': note(580,1350,.18,.21,0,'noise'); break;
    case 'notice': note(364,755,.065,.5,0,'triangle'); break;
    case 'lens': note(1440,880,.12,.16); note(1760,1320,.1,.14,.093); break;
    case 'trip': note(4100,140,.45,.21,0,'noise'); note(325,54,.22,.63,.03,'triangle'); break;
    case 'reset': note(260,1170,.13,.32,0,'triangle'); note(1350,1210,.1,.36,.19); break;
    case 'bark':
      for(const gap of [0,.21]) {
        note(287,94,.18,.22,gap,'triangle');
        note(970,206,.36,.18,gap,'noise');
      }
      break;
    case 'bell':
      for (const gap of [0,.27]) for(const h of [580,876,1182,1675]) note(h,h*.996,.17,1.3,gap);
      break;
    case 'alarm': for (const h of [130,138,260]) note(h,h*.91,.14,.7,0,'triangle'); break;
    case 'pulse': note(76,42,.25,.19); note(65,44,.15,.22,.18); break;
    case 'chime': [587,880,1480].forEach((h,i)=>note(h,h,.15,.8,i*.08)); break;
    case 'key': note(2400,2260,.09,.21); note(3100,2910,.085,.29,.08); break;
    case 'unlock': note(156,72,.35,.32,.3,'noise');
      [294,440,659].forEach(h=>note(h,h,.1,1.65,.46,'triangle')); break;
  }
}
