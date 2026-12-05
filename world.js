"use strict";

const World = (() => {
  const {width,height,point,buildings,routes,lots,fields,water,distanceTo}=Campus;
  const roomPoint=(x,y)=>({x:x*16+8,y:y*16+8});
  const tileHash=(x,y)=>((Math.imul(x+711,374761393)^Math.imul(y+117,668265263))>>>0)%997;
  const spawn=point(914,328);
  const exits=[point(862,263),point(417,253)];
  const areas=[
    [914,328,"The Quad"],[845,354,"Academic Core"],[931,389,"Student Center"],[758,305,"Francis Hall"],
    [891,224,"PEC & Stadium"],[813,218,"Campus Residences"],[866,260,"Campus Commons"],
    [492,421,"The PLEX"],[364,386,"Baseball & Softball Fields"],[401,254,"Angelica Creek Park"],
    [280,176,"Angelica Creek Trail"],[658,448,"Greenway Terrace"],[866,448,"Commuter Lot C"],[415,585,"Upland Center"]
  ].map(([x,y,name])=>({...point(x,y),name}));
  const props=[
    [923,321,"bench"],[918,335,"bench"],[903,315,"lamp"],[935,332,"lamp"],
    [889,399,"lamp"],[864,396,"bench"],[755,309,"lamp"],[878,203,"bleacher"],
    [895,203,"bleacher"],[410,371,"bleacher"],[419,381,"bleacher"]
  ].map(([x,y,type])=>({...point(x,y),type}));
  const npcs=[
    [907,332,"Maya · Student","Try swinging at the flowerbed beside the Quad. Gold glints mark places worth searching.","#d17163"],
    [925,318,"Professor Rivera","The Dean’s syllabi can be sent back with a swing. In Franco Library, walk quietly and strike when the Specter appears.","#9b7bb7"],
    [902,393,"Campus Safety","Cut bushes for coffee and a Library Pass. Four badges open the PLEX across St. Bernardine Street.","#57a2b5"],
    [942,387,"Bookstore attendant","Earn 45 Golden Wolf Stars, then visit the Campus Bookstore to pick up your swing upgrade.","#dc9585"],
    [902,256,"Track coach","Earn 20 Golden Wolf Stars, then visit the PEC for dash sneakers.","#58a3ac"]
  ].map(([x,y,name,hint,color])=>({...point(x,y),name,hint,color}));
  const greenery=[
    [897,324,"flower","stairs"],[929,332,"bush","key"],[929,320,"bush","coffee"],[907,320,"flower","coin"],
    [413,247,"grass","trailstairs"],[861,339,"flower","key"],[762,310,"bush","coffee"],[535,419,"bush","coin"]
  ].map(([x,y,type,drop],i)=>({...point(x,y),type,drop,id:"plant"+i}));
  const landmarks=[
    [915,325],[938,313],[895,313],[946,328],[938,344],[850,301],[847,391],[908,385],
    [872,195],[902,194],[922,206],[404,369],[417,387],[411,431],[422,253],[375,244],[264,252]
  ].map(p=>point(...p));
  const near=(a,b,d)=>Math.hypot(a.x-b.x,a.y-b.y)<d;
  const inRect=(p,b,m=0)=>p.x>b.x-m&&p.x<b.x+b.w+m&&p.y>b.y-m&&p.y<b.y+b.h+m;
  const trees=[],candidates=[];
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const p=roomPoint(x,y),r=tileHash(x,y);
    if(buildings.some(b=>inRect(p,b,8)||near(p,b.door,27))||water(p.x,p.y)||
      props.concat(npcs,landmarks,greenery,exits,[spawn]).some(a=>near(p,a,14)))continue;
    const onRoute=routes.some(route=>distanceTo(p.x,p.y,route)<route.width/2+7);
    const landscaped=lots.concat(fields).some(b=>inRect(p,b,8));
    const park=p.x<510&&p.y<580||p.y<115||p.x>920&&p.y>938;
    if(!landscaped&&!onRoute&&r%(park?5:23)===0)trees.push(p);
    else if(!landscaped&&!onRoute&&r%29===0){
      greenery.push({...p,type:park?"grass":"bush",drop:r%2?"coffee":"coin",id:"hill-"+x+"-"+y});
    }else if(p.x>54&&p.x<1690&&p.y>76&&p.y<1120)candidates.push({...p,r});
  }
  // Distribute the remaining stars evenly by taking one per sector each pass.
  const sectors=Array.from({length:24},()=>[]);
  for(const p of candidates){
    const col=Math.min(5,Math.floor(p.x/300)), row=Math.min(3,Math.floor(p.y/288));
    sectors[row*6+col].push(p);
  }
  sectors.forEach(s=>s.sort((a,b)=>a.r-b.r));
  const spread=[];
  while(spread.length<48){
    for(const sector of sectors)if(sector.length&&spread.length<48)spread.push(sector.shift());
  }
  const stars=landmarks.concat(spread).map(({x,y},id)=>({x,y,id}));
  const dungeons = [
    {id:"dean",area:"Bernardine Hall",rooms:["Kestrel Café","Registrar’s Office","Dean’s Chamber"],boss:"The Tenured Dean of Red Tape",hint:"Swing toward the flying syllabi to reflect them.",color:"#a04460",puzzles:["switch","switch"]},
    {id:"library",area:"Franco Library",rooms:["Reading Room","The Stacks","Silent Archive"],boss:"The Shushing Specter",hint:"Walk quietly. Strike while the Specter is visible.",color:"#ad9bbb",puzzles:["shelf","shelf"]},
    {id:"lab",area:"O’Pake Science Center",rooms:["Chemistry Lab","Cryogenics Lab","Thermal Testing Chamber"],boss:"The Rogue Bunsen Golem",hint:"Dodge the flame and nitrogen volleys. Strike when the Golem flashes gold.",color:"#d37c55",puzzles:["beaker","beaker"]},
    {id:"cram",area:"Student Center",rooms:["Campus Bookstore","Espresso Bar","Late-Night Study Lounge"],boss:"The Late-Night Cram Monster",hint:"Switch off both espresso machines to expose the Cram Monster.",color:"#8a523e",puzzles:["switch","switch"]},
    {id:"wolf",area:"The PLEX",rooms:["Indoor Track","Turf Arena"],boss:"The Mecha-Mascot Shadow Wolf",hint:"Move across its charge line, then swing while the mascot recovers.",color:"#748795",puzzles:["track"]}
  ];
  const secretStars = [[7,7],[11,5],[14,8],[18,5],[21,7]].map(([x,y],i)=>({...roomPoint(x,y),id:95+i}));
  function roomStars(id,index){
    const offset=dungeons.findIndex(d=>d.id===id)*6;
    const pos=id==="wolf" ? (index===0 ? [[4,4],[23,4],[6,12]] : [[4,4],[23,4],[23,12]]) : [[4,4],[23,4]];
    return pos.map(([x,y],i)=>({...roomPoint(x,y),id:65+offset+(id==="wolf"?3:2)*index+i}));
  }
  return {...Campus,props,npcs,trees,greenery,stars,dungeons,secretStars,roomStars,tileHash,spawn,exits,areas};
})();


