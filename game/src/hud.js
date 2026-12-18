// Fixed frame status, stealth meter and keyboard legend.
'use strict';

function renderHud(s,muted) {
  const {plan,lamps}=s.map;
  const {amount,label,hot,seen}=threat(s);
  const accent=hot?(seen?'#FF6953':'#FFA667'):label==='Hidden'?ICE:'#FFB449';
  const count=lamps.filter(l=>!burning(l)).length;
  const wired=!!s.circuits.length;
  const heading=plan.numeral+'  /  '+plan.name.toUpperCase();
  letters(heading,30,26,wired?16:19,PALE,'left',SERIF,wired?.9:2);
  for(let i=0;i<3;i++) gem(38+i*21,53,7,s.loot>i?JADE:'#202C38',s.loot>i?PALE:'#90A4AC',1.5);
  letters('RELICS  '+s.loot+'/3',100,54,14,JADE,'left',SANS,1);
  line([201,45,201,62],'#465063');
  ring(224,54,7,null,count?ICE:'#8597AB',1.6);
  line([219,59,229,49],count?ICE:'#8597AB',1.8);
  letters((wired?'DARK  ':'SNUFFED  ')+count+'/'+lamps.length,240,54,14,GOLD,'left',SANS,1);
  if(wired) circuitStatus(s);
  if (s.map.key) {
    const tint=s.map.key.taken?'#FFE07D':'#B1BDD1';
    keyGlyph(385,52,.52,tint);
    letters('KEY '+(s.map.key.taken?'1':'0')+'/1',404,54,13,tint,'left',SANS,.5);
  }
  box(475,14,330,46,'#101A29',accent+'88',1.4,5);
  if(label==='Hidden') {
    ring(502,37,10,accent);
    ring(506,33,9,'#101A29');
    star(510,34,5,accent);
  } else {
    path([488,37,495,30,503,28,511,30,517,37,509,43,502,45,494,42],accent);
    ring(503,37,6,INK);
    ring(505,35,2,accent);
  }
  letters(label.toUpperCase(),528,38,15,accent,'left',SANS,1.6);
  for(let i=0;i<16;i++) box(666+i*7.5,33,5.6,10,i<amount*16?accent:'#334256',null,0,1);
  for(let i=0;i<3;i++) oval(921+i*18,38,6,5,s.stones>i?'#EBE5D9':'#192332','#A1A9B5',1.5);
  letters('PEBBLES',977,39,14,'#DAE2EB','left',SANS,1);
  keycap(1066,37,'M',30);
  letters(muted?'MUTED':'SOUND',1106,39,13,muted?'#FF9C72':PALE,'left',SANS,.8);
  keycap(1176,37,'ESC',45);
  box(1234,30,5,15,PALE);
  box(1243,30,5,15,PALE);
  for(const [x,key,w,text] of [[25,'WASD',55,'Move'],[155,'SHIFT',60,'Sneak'],[304,'E',30,wired?'Lamp / trip fuse':'Snuff / relight'],[481,'CLICK',60,'Throw pebble'],[693,'R',30,'Restart'],[829,'H',30,'Help']]) {
    keycap(x,694,key,w);
    letters(text,x+w+10,695,15,'#CAD1DC','left',SANS,.3);
  }
  letters(timecode(s.time),1069,695,19,'#E7EDF6','right',MONO,1);
  const color=s.alerts?'#F67758':s.doubts?GOLD:JADE;
  line([1096,684,1096,705],'#526179');
  gem(1126,694,8,null,color,1.4);
  gem(1126,694,4,color);
  letters(rating(s).toUpperCase(),1147,695,16,color,'left',SERIF,1.6);
  if(s.time<4 && s.loot===0 && !seen) {
    ctx.save();
    ctx.globalAlpha=clamp(4-s.time,0,1);
    const objective=wired?(plan.hound?'Use fuses and pebbles to reach the reading room.':'Trip a fuse with E. Sneak past the returning Steward.'):
      plan.hound?'Throw a pebble to draw the hound away. Avoid its ring.':
      s.plates.length?'Blue arrows are safe. Red plates ring the alarm.':
      s.beams.length?'Dodge the ice beams. Take the key and three relics.':
      s.map.key?'Find the gold key and three relics. Escape unseen.':'Collect three relics. Reach the exit unseen.';
    box(408,609,464,33,'#071220E8','#B29055',1,4);
    letters(objective,640,626,16,PALE);
    ctx.restore();
  }
}

function keycap(x,y,str,w) {
  box(x,y-12,w,24,'#162033','#4D5D76',1,4);
  letters(str,x+w/2,y+1,14,'#F1E1BE','center',MONO,.6);
}
