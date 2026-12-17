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
  135,[355,412],'E',[697,283],[86,43],{stone:[240,40]},125,
  [50,62,1],'E',[93,222,1],[142,339],'E',[355,412],'E',[408,459,1]
];
const GALLERY_ROUTE = [
  180,[64,49],[367,506],[550,520],'E',[831,514],[898,510,1],160,
  [979,454],[1092,425],[1142,422]
];
const VAULT_ROUTE = [
  560,[75,297,1],[224,264],[246,245],'E',[197,245,1],[178,155],[97,146],[41,116],
  'E',[58,50],[121,137],[172,154],[182,151],[183,45],[288,41],[334,55],[337,125],
  [381,146],[375,210],[435,218],{stone:[570,213]},[489,268,1],[508,408],60,[563,472],
  'E',[768,425],'E',[728,337],[868,339],'E',[975,379],[983,490],'E',[1108,497],
  [1163,334],'E',[1077,256],[1093,159]
];

const OBSERVATORY_ROUTE = [
  480,[161,328],[160,137],[62,55],[265,129],'E',[345,93],[467,158]
];

function captureReplay(name) {
  switch (name) {
    case 'cover': return replayHeist(0,[...BRIAR_ROUTE,124]);
    case 'snuff': return replayHeist(1,[
      140,[369,213],'E',[751,344],'E',[857,319],[937,306],[956,213],'E',
      [1020,212,1],[1101,126],{stone:[899,133]},31
    ]);
    case 'alert': return replayHeist(1,[...GALLERY_ROUTE.slice(0,7),450,...GALLERY_ROUTE.slice(8),
      [990,229],29,{stone:[1160,223]},35]);
    case 'vault': return replayHeist(2,VAULT_ROUTE);
    case 'observatory': return replayHeist(3,OBSERVATORY_ROUTE);
    default: return null;
  }
}
