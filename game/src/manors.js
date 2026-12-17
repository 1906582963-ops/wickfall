'use strict';

// Each plan has twelve bays. A door's centre can shift within its partition.
// Zero omits the partition entirely, joining bays into a longer gallery.
const MANORS = [
  {
    name: 'The Briar Hall', numeral: 'I',
    start: [73,491], exit:[1138,39],
    northSouth: [[100,275,462],[70,0,490],[112,294,435]],
    eastWest: [[90,493,730,1085],[208,390,813,1004]],
    lamps: [[33,99],[430,36],[840,45],[968,147],[142,339],[517,211],[873,337],[1064,519],[355,412]],
    relics: [[86,43],[697,283],[1154,490]],
    crates: [[178,90],[229,90],[353,248],[478,466],[530,466],[995,320],[780,96],[214,512]],
    pillars: [[160,236],[540,302],[838,257],[1030,72],[710,484]],
    screens: [[440,110,0],[78,283,1],[952,484,1],[770,325,0]],
    curtains: [[234,249],[734,144],[1040,228],[395,510]],
    patrols: [
      [[240,142],[52,141],[52,68],[126,68],[126,143]],
      [[360,68],[676,68],[676,126],[360,126]],
      [[487,287],[198,287],[198,331],[487,331]],
      [[848,436],[648,436],[648,514],[848,514]],
      [[1035,473],[1136,473],[1136,264],[1035,264]]
    ],
    posts: [[799,209,2.08],[1102,118,3.34]]
  },
  {
    name: 'The Velvet Gallery', numeral: 'II',
    start:[47,280], exit:[1138,515],
    northSouth:[[122,315,440],[70,252,485],[0,316,483]],
    eastWest:[[97,482,802,1000],[214,419,704,1086]],
    lamps:[[245,37],[333,122],[678,35],[1160,130],[369,213],[751,344],[956,213],[51,513],[550,520],[871,421],[1161,416]],
    relics:[[64,49],[1130,58],[367,506]],
    crates:[[111,335],[166,335],[339,57],[688,303],[782,516],[1045,470]],
    pillars:[[198,116],[497,119],[810,83],[982,83],[490,246],[490,334],[180,464],[576,418],[1018,315]],
    screens:[[74,107,0],[740,130,1],[369,312,0],[230,252,1],[852,244,1],[1104,291,0],[655,448,1]],
    curtains:[[129,209],[414,77],[1093,138],[663,151],[889,513,24],[191,522]],
    patrols:[
      [[51,145],[51,64],[143,64],[143,145]],
      [[513,64],[707,64],[707,122],[571,122],[571,64]],
      [[1080,108],[1041,108],[1041,40],[1164,40]],
      [[410,268],[685,268],[685,220],[410,220]],
      [[475,501],[475,430],[254,430],[254,501]],
      [[969,439],[737,439],[737,488],[969,488]]
    ],
    posts:[[806,276,2.78],[1125,346,2.54]]
  },
  {
    name:'The Wax Vault', numeral:'III',
    start:[79,500], exit:[1135,40],
    northSouth:[[63,283,479],[116,314,425],[78,225,484]],
    eastWest:[[217,371,785,1090],[101,515,714,980]],
    lamps:[[38,124],[535,35],[668,142],[963,38],[261,214],[335,338],[865,342],[1165,330],[156,522],[565,510],[770,427],[984,516]],
    relics:[[59,48],[508,255],[1130,490]],
    crates:[[221,116],[474,464],[823,277],[1129,238],[1037,430],[820,490],[381,66]],
    pillars:[[110,224],[110,335],[192,453],[390,253],[554,322],[665,245],[747,93],[837,93],[963,121],[1019,266],[656,492],[1101,422]],
    screens:[[158,62,1],[483,130,0],[254,320,1],[422,327,0],[872,428,1],[1090,110,0],[959,322,1],[355,446,1]],
    curtains:[[226,235],[450,52],[724,329],[503,408],[1064,544],[1032,75]],
    patrols:[
      [[213,42],[56,42],[56,96],[112,96],[112,42]],
      [[360,130],[360,104],[559,104],[559,130]],
      [[634,49],[865,49],[865,144],[782,144]],
      [[318,290],[75,290],[75,267],[318,267]],
      [[1084,285],[1084,222],[769,222],[769,302]],
      [[1091,470],[926,470],[926,516],[1091,516]]
    ],
    posts:[[519,211,2.03],[715,525,-1.9]]
  }
];

function constructManor(index) {
  const plan = MANORS[index];
  const blocks = [], veils = [], rooms = [];
  const cuts = [0,180,380,H];
  function partition(x,y,length,door,vertical) {
    if (!door) return;
    const mid = door - (vertical ? y : x);
    const half = index === 0 ? 51 : 43;
    for (const [start,end] of [[0,mid-half],[mid+half,length]]) {
      if (end-start < 15) continue;
      blocks.push(vertical
        ? {kind:'wall', x:x-11,y:y+start,w:22,h:end-start}
        : {kind:'wall', x:x+start,y:y-11,w:end-start,h:22});
    }
  }
  plan.northSouth.forEach((doors,i) => doors.forEach((door,j) =>
    partition(300*(i+1),cuts[j],cuts[j+1]-cuts[j],door,true)));
  plan.eastWest.forEach((doors,j) => doors.forEach((door,i) =>
    partition(300*i,cuts[j+1],300,door,false)));
  const prop = (kind,x,y,w,h) => ({kind,x:x-w/2,y:y-h/2,w,h});
  for (const [x,y] of plan.crates) blocks.push(prop('crate',x,y,47,47));
  for (const [x,y] of plan.pillars) blocks.push(prop('pillar',x,y,38,38));
  for (const [x,y,v] of plan.screens) blocks.push(prop('screen',x,y,v?17:79,v?79:17));
  for (const [x,y,height=30] of plan.curtains) veils.push(prop('curtain',x,y,83,height));
  const lamps = plan.lamps.map(xy => ({...point(xy),lit:true,offAt:-10,owner:null}));
  for (let i=0; i<12; i++) {
    const row = Math.floor(i/4);
    rooms.push({x:300*(i%4),y:cuts[row],w:300,h:cuts[row+1]-cuts[row],
      lamp:lamps.find(l => roomAt(l)===i)});
  }
  const map = {index,plan,blocks,veils,rooms,lamps,exit:point(plan.exit),relics:plan.relics.map(point)};
  buildNavigation(map);
  return map;
}
