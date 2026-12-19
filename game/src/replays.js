'use strict';

// The four stills are playable checkpoints. From spawn, use just the inputs
// available to the player, through the same fixed-step simulation as live play.
function replayHeist(index,commands) {
  const s=beginHeist(index);
  const idle={x:0,y:0};
  for (const cmd of commands) {
    if (s.caught || s.escaped) break;
    if (typeof cmd==='number') {
      for (let n=0;n<cmd;n++) advanceHeist(s,idle);
    } else if (cmd==='E') {
      advanceHeist(s,{...idle,use:true});
    } else if (cmd.stone) {
      advanceHeist(s,{...idle,throwAt:point(cmd.stone)});
    } else {
      const quiet=Boolean(cmd[2]), p=s.player;
      const unit=STEP*(quiet?HEIST.sneak:HEIST.run);
      for (const dest of routeTo(s.map,p,point(cmd))) {
        let limit=610;
        while (distance(dest,p)>.79*unit && !s.caught && !s.escaped) {
          if (--limit===0) throw new Error('Unreachable replay waypoint '+dest.x+','+dest.y);
          const dx=dest.x-p.x, dy=dest.y-p.y;
          advanceHeist(s,{
            x:Math.abs(dx)>.51*unit?Math.sign(dx):0,
            y:Math.abs(dy)>.51*unit?Math.sign(dy):0,
            quiet
          });
        }
      }
    }
  }
  return s;
}

const BRIAR_ROUTE = [
  90,[166,393],'E',[170,262],[63,51],[270,51],'E',[330,199],{stone:[618,214]},90,
  [401,270],'E',[600,299],[689,311],[794,352],[772,497],'E',[776,420,1]
];
// The alarm preview waits for the sentry to turn. The quiet route crosses immediately.
const galleryRoute = pause => [
  30,[209,163],[194,64],[62,56],[294,38],'E',[356,26],[628,70],[685,185],
  [740,265],pause,[857,348],[856,497],23,{stone:[711,454]},27
];
const VAULT_ROUTE = [
  [243,400],'E',[245,181],[62,54],{stone:[161,151]},110,[184,35],[342,47],'E',
  240,[586,65],[598,279],[602,472],[652,468],[730,449],[804,475],'E',{stone:[937,507]},150,[1044,530],
  [1136,485],[1157,325],'E',[987,240],[974,151],'E',[1068,45],360
];
const OBSERVATORY_ROUTE = [
  510,[161,328],[160,137],[62,55],[265,129],'E',[345,93],[467,158]
];
const BELFRY_ROUTE = [
  90,[209,426],[216,310],[96,176],[66,54],[65,145],{stone:[191,72]},90,
  [114,218],[193,333],[338,320]
];
const DYNAMO_ROUTE = [
  [179,493],[163,361],'E',150,[154,184],[64,58],60,[150,158],[232,277],[600,280]
];
const ARCHIVE_ROUTE = [
  [196,483],[149,351],'E',90,[145,160],[66,57,1],[82,117],[148,211,1],[359,278],
  30,{stone:[529,369]},[600,280],15,[822,280],[821,217,1],'E',[815,284],15,
  [1046,280],[1046,393,1],60,[1046,466,1],[1138,493,1],60,[1050,471],[1046,365],
  [1046,280],[1048,152],[1135,57],60,[1137,118],[1007,120],[839,137],[700,44]
];

function captureReplay(name) {
  switch (name) {
    case 'cover': return replayHeist(0,[...BRIAR_ROUTE,150]);
    case 'snuff': return replayHeist(0,BRIAR_ROUTE);
    case 'alert': return replayHeist(1,galleryRoute(78));
    // Reach the open gate before the two keepers start relighting.
    case 'vault': return replayHeist(2,[...VAULT_ROUTE.slice(0,-1),230]);
    case 'observatory': return replayHeist(3,OBSERVATORY_ROUTE);
    // Snuff the west lamp and slip between the pillars as the beams cross.
    case 'finale': return replayHeist(4,[...BELFRY_ROUTE.slice(0,-4),60,[114,218],[46,307],'E',[359,280]]);
    // Double back onto the lit bridge as the east Steward heads for breaker B.
    case 'dynamo': return replayHeist(5,[...DYNAMO_ROUTE,[644,327],'E',90,[535,272],[562,272]]);
    // Pause just outside the unlocked exit while the beams sweep past the hound.
    case 'archive': return replayHeist(6,[...ARCHIVE_ROUTE.slice(0,-1),[704,46],45]);
    default: return null;
  }
}
