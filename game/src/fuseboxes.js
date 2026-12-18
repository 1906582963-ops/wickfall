// A breaker interrupts a group of lamps without changing their individual wicks.
// Stewards patrol with a wide field of view and leave their beat to restore power.
'use strict';

const BLACKOUT_SECONDS=10, RESET_SECONDS=3;

function installCircuits(map,guards) {
  return (map.plan.circuits || []).map(({box,lamps,beam,beat},i)=>{
    const steward=newGuard(beat.map(point),null,guards.length);
    steward.steward=true;
    guards.push(steward);
    return {...point(box),name:String.fromCharCode(65+i),lamps,beam,steward:steward.id,
      expires:0,ready:0,reset:0};
  });
}

function nearbyDevice(s) {
  const lamp=nearestLamp(s);
  const panel=s.circuits.find(c=>distance(s.player,c)<=HEIST.reach &&
    clearLine(s.map,s.player,c) && (!lamp || distance(s.player,c)<distance(s.player,lamp)));
  return {panel,lamp:panel?null:lamp};
}

function operateDevice(s) {
  const {panel,lamp}=nearbyDevice(s);
  if(!panel) return toggleLamp(s,lamp);
  if(panel.expires || panel.ready>s.time) return;
  panel.expires=s.time+BLACKOUT_SECONDS;
  s.beams[panel.beam].offline=true;
  s.trips++;
  for(const i of panel.lamps) {
    const light=s.map.lamps[i];
    light.cut=true;
    releaseKeeper(light);
    ripple(s,light,'smoke',52);
  }
  const g=s.guards[panel.steward];
  g.panel=panel;
  g.wait=0;
  sound(s,'trip',panel);
  ripple(s,panel,'spark',96);
}

function blackoutLeft(s,c) {
  const left=c.expires-s.time;
  return Math.max(0,c.reset?Math.min(left,RESET_SECONDS-c.reset):left);
}

function restoreCircuit(s,c) {
  c.expires=c.reset=0;
  c.ready=s.time+6;
  s.beams[c.beam].offline=false;
  s.guards[c.steward].panel=null;
  for(const i of c.lamps) {
    const light=s.map.lamps[i];
    light.cut=false;
    if(light.lit) light.flash=s.time;
  }
  sound(s,'reset',c);
  ripple(s,c,'spark',64);
}

function tickCircuits(s) {
  for(const c of s.circuits) {
    if(c.expires && s.time+1e-8>=c.expires) restoreCircuit(s,c);
  }
}

function resetBreaker(s,g,dt) {
  const c=g.panel;
  if(distance(g,c)>28 || !clearLine(s.map,g,c)) {
    approach(s,g,c,83,dt);
    return;
  }
  turnTo(g,bearing(g,c),dt);
  c.reset+=dt;
  if(c.reset+1e-8>=RESET_SECONDS) restoreCircuit(s,c);
}
