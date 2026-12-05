"use strict";

const Art = (() => {
  const palette = {
    brick:["#743b48","#b46d66","#cf8974","#e3b084"],
    slate:["#3f5260","#718496","#94a7aa","#d4c1a5"],
    teal:["#375965","#598991","#80a4a1","#d1bc9a"],
    cream:["#80574f","#c49a79","#dbb68d","#f3d2a5"]
  };
  function box(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);}
  function label(g,value,x,y,color="#fff2cb",size=8){
    g.font="bold "+size+"px monospace";g.textAlign="center";
    g.fillStyle="#25202b";g.fillText(value,Math.round(x)+1,Math.round(y)+1);
    g.fillStyle=color;g.fillText(value,Math.round(x),Math.round(y));
  }
  function star(g,x,y,t=0,color="#ffda73"){
    y+=Math.round(Math.sin(t*5+x)*2);
    box(g,"#805b42",x-3,y-3,7,7);box(g,color,x-1,y-5,3,11);
    box(g,color,x-5,y-1,11,3);box(g,color,x-3,y-3,7,7);
    box(g,"#fff3bc",x-1,y-3,2,3);box(g,"#c88739",x+2,y+2,2,2);
  }
  function person(g,x,y,color,facing,walking,t){
    const step=walking?Math.floor(t*12)%2:0;
    box(g,"#27382e",x-6,y+4,13,4);
    box(g,"#302539",x-4,y+1,3,5+step);box(g,"#302539",x+2,y+1,3,6-step);
    box(g,"#352632",x-5,y-6,11,9);box(g,color,x-4,y-5,9,7);
    box(g,"#dda277",x-7,y-3,2,4);box(g,"#dda277",x+6,y-3,2,4);
    box(g,"#e6b088",x-4,y-11,9,7);box(g,"#402832",x-5,y-13,11,4);
    box(g,"#633844",x-4,y-14,8,2);box(g,"#efc67b",x-3,y-11,7,1);
    if(facing.y>=0)box(g,"#302338",x+(facing.x<0?-4:2),y-8,2,1);
    if(facing.y<0)box(g,"#e2b373",x-3,y-5,7,5);
  }
  function plant(g,p){
    const {x,y,type}=p;
    if(type==="flower"){
      box(g,"#876451",x-7,y-4,15,9);box(g,"#3f6546",x-6,y-5,12,7);
      for(let i=0;i<4;i++){box(g,i%2?"#f4c776":"#df8491",x-6+i*4,y-4+i%2*3,3,3);box(g,"#fff2b6",x-5+i*4,y-4+i%2*3,1,1);}
    }else if(type==="grass"){
      for(let i=0;i<5;i++){box(g,i%2?"#7c9850":"#45683b",x-6+i*3,y-5+i%3,2,8-i%3);}
    }else{
      box(g,"#2c503c",x-7,y-4,15,9);box(g,"#527b3f",x-6,y-7,12,9);
      box(g,"#709555",x-4,y-8,8,6);box(g,"#94ad60",x-3,y-7,3,2);
      box(g,"#3a6241",x+1,y+1,6,3);
    }
    if(["stairs","trailstairs","key"].includes(p.drop))box(g,"#ffe298",x+2,y-5,2,2);
  }
  function tree(g,x,y){
    box(g,"#4e6845",x-9,y+4,19,5);box(g,"#654a3d",x-2,y-2,5,11);
    box(g,"#2d523d",x-9,y-12,19,15);box(g,"#426744",x-7,y-16,15,16);
    box(g,"#577e4c",x-5,y-18,11,12);box(g,"#739450",x-5,y-14,5,3);
    box(g,"#36593f",x+2,y-4,7,4);
  }
  function building(g,b){
    const {x,y,w,h}=b,[dark,roof,light,trim]=palette[b.style];
    box(g,"#4b644b",x+4,y+6,w+1,h+2);box(g,dark,x,y,w,h);
    box(g,roof,x+2,y+2,w-4,h-15);box(g,light,x+3,y+3,w-6,3);
    for(let j=8;j<h-15;j+=6){
      box(g,dark,x+3,y+j,w-6,1);
      for(let i=8+j%8;i<w-5;i+=13)box(g,dark,x+i,y+j-4,1,4);
    }
    box(g,trim,x,y+h-14,w,2);
    for(let i=8;i<w-8;i+=16){box(g,trim,x+i,y+h-10,9,7);box(g,"#344b59",x+i+1,y+h-9,7,5);box(g,"#a7c7bc",x+i+2,y+h-8,3,1);}
    const bottom=b.door.y>=y+h;
    if(bottom){
      box(g,trim,b.door.x-7,y+h-12,14,12);box(g,"#412b38",b.door.x-5,y+h-10,10,10);
      box(g,"#edbc70",b.door.x+2,y+h-6,1,2);
    }
    if(b.id){
      box(g,"#8e735e",b.door.x-5,b.door.y-4,11,8);
      box(g,"#fff0a0",b.door.x-2,b.door.y-2,5,4);
    }
    label(g,b.name,x+w/2,y+Math.min(23,h/2),undefined,b.name.length>20?7:8);
  }
  const routeStyles={
    creek:{edge:"#445c66",base:"#6c9aab"},
    road:{edge:"#605b63",base:"#777377",seam:"#68646a",light:"#848082",tile:16,widen:0},
    trail:{edge:"#8b7451",base:"#b09868",seam:"#a28a60",light:"#bea475",tile:8,widen:2},
    walk:{edge:"#ad8e64",base:"#d6c19a",seam:"#bca27b",light:"#e0cda7",tile:8,widen:5}
  };
  function traceRoute(g,r){
    g.beginPath();g.moveTo(r.points[0].x,r.points[0].y);
    for(const p of r.points.slice(1))g.lineTo(p.x,p.y);
    g.lineJoin="round";g.lineCap="round";
  }
  function strokeRoutes(g,routes,color,width){
    g.strokeStyle=color;
    for(const r of routes){traceRoute(g,r);g.lineWidth=width(r);g.stroke();}
  }
  function pavedRoutes(g,routes,kind,compact){
    const style=routeStyles[kind];
    const width=r=>r.width+style.widen;
    if(compact){
      strokeRoutes(g,routes,style.base,r=>Math.max(9,width(r)));
      return;
    }
    strokeRoutes(g,routes,style.edge,width);
    // Paint the paving as one layer so that tile joints continue across junctions.
    const mask=document.createElement("canvas"), tile=document.createElement("canvas");
    mask.width=World.width*16;mask.height=World.height*16;
    tile.width=tile.height=style.tile;
    const surface=mask.getContext("2d"), paver=tile.getContext("2d");
    box(paver,style.seam,0,0,style.tile,style.tile);
    box(paver,style.base,1,1,style.tile-1,style.tile-1);
    box(paver,style.light,1,1,style.tile-1,1);
    strokeRoutes(surface,routes,"#fff",r=>width(r)-2);
    surface.globalCompositeOperation="source-in";
    box(surface,surface.createPattern(tile,"repeat"),0,0,mask.width,mask.height);
    g.drawImage(mask,0,0);
    if(kind==="road"){
      g.setLineDash([6,9]);
      strokeRoutes(g,routes.filter(r=>r.width>=16),"#c5a970",()=>1);
      g.setLineDash([]);
    }
  }
  function grounds(g,compact=false){
    const {routes,entranceWalks,lots,fields}=World;
    strokeRoutes(g,[routes[0]],routeStyles.creek.edge,r=>r.width);
    if(!compact)strokeRoutes(g,[routes[0]],routeStyles.creek.base,r=>r.width-3);
    for(const b of lots){
      const {x,y,w,h}=b;
      g.save();g.translate(x+w/2,y+h/2);g.rotate(b.angle*Math.PI/180);
      box(g,"#69676a",-w/2,-h/2,w,h);box(g,"#8d8987",-w/2+2,-h/2+2,w-4,h-4);
      if(!compact){
        for(let i=5;i<w-5;i+=8){
          box(g,"#c9bca5",i-w/2,-h/2+3,1,Math.min(9,h/3));
          box(g,"#c9bca5",i-w/2,h/2-Math.min(10,h/3),1,Math.min(8,h/3));
        }
        if(b.name)label(g,b.name,0,3);
      }
      g.restore();
    }
    for(const f of fields){
      const {x,y,w,h,kind}=f;
      g.save();g.translate(x+w/2,y+h/2);g.rotate((f.angle||0)*Math.PI/180);
      if(kind==="track"){
        for(const [i,c] of [[0,"#b27b65"],[3,"#e0a18a"],[4,"#965e58"],[8,"#ca8976"],[9,"#975f59"],[13,"#d6ad80"],[15,"#557e53"]]){
          g.beginPath();g.roundRect(-w/2+i,-h/2+i,w-i*2,h-i*2,h/2-i);g.fillStyle=c;g.fill();
        }
      }else{
        box(g,kind==="diamond"?"#ad865e":"#827b68",-w/2,-h/2,w,h);
        box(g,"#5d8254",-w/2+4,-h/2+4,w-8,h-8);
      }
      if(!compact){
        if(kind==="diamond"){
          box(g,"#bb956b",-h/6,-h/6,h/3,h/3);box(g,"#718d58",-h/9,-h/9,h/4.5,h/4.5);
          box(g,"#e9d5a2",h/6-2,h/6-2,3,3);
        }else{
          const inset=kind==="track"?19:6;
          for(let i=inset;i<w-inset;i+=13)box(g,"#64895a",i-w/2,inset-h/2,5,h-inset*2);
          g.strokeStyle="#bfc596";g.lineWidth=1;g.strokeRect(-w/2+inset,-h/2+inset,w-inset*2,h-inset*2);
          box(g,"#bfc596",-1,-h/2+inset,1,h-inset*2);
        }
      }
      g.restore();
    }
    for(const kind of ["road","trail","walk"]){
      const group=routes.filter(r=>r.kind===kind);
      if(kind==="walk")group.push(...entranceWalks);
      pavedRoutes(g,group,kind,compact);
    }
  }
  function campus(g){
    const {width,height,buildings,props,trees,tileHash,labels}=World;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const k=tileHash(x,y),px=x*16,py=y*16;
      const park=px<530&&py<520||py<111;
      const colors=park?["#648150","#6a884e","#708b54","#62804b"]:["#79945b","#7d985e","#829a61","#75915a"];
      box(g,colors[k%4],px,py,16,16);
      if(k%3===0){box(g,"#628450",px+k%11,py+3,2,1);box(g,"#a0a76b",px+4,py+11,3,1);}
      if(k%9===0)box(g,"#ddd297",px+11,py+6,1,1);
    }
    grounds(g);
    for(const p of labels){
      g.save();g.translate(p.x,p.y);g.rotate(p.angle*Math.PI/180);label(g,p.name,0,0);g.restore();
    }
    for(const p of trees)tree(g,p.x,p.y);
    for(const b of buildings)building(g,b);
    for(const {x,y,type} of props){
      if(type==="lamp"){
        box(g,"#4c6547",x-3,y+3,10,3);box(g,"#48414a",x,y-8,2,14);
        box(g,"#584456",x-3,y-11,8,5);box(g,"#ffe39a",x-2,y-10,6,3);
      }else{
        box(g,"#4d5746",x-8,y+3,16,3);box(g,"#553d41",x-7,y-4,14,8);
        box(g,type==="bench"?"#b98961":"#aeb4ad",x-8,y-4,16,2);
        box(g,type==="bench"?"#d7a876":"#d5d1bf",x-8,y,16,2);
      }
    }
  }
  function interior(g,scene){
    const turf=scene.id==="wolf"&&scene.arena,secret=scene.id==="secret";
    const floor=turf?["#405f4e","#466954"]:secret?["#514750","#574c58"]:["#68535b","#715c62"];
    box(g,"#2c2632",0,0,448,272);
    for(let y=1;y<16;y++)for(let x=1;x<27;x++){
      box(g,floor[(x+y)%2],x*16,y*16,16,16);
      box(g,turf?"#64886a":"#79636b",x*16+1,y*16+15,14,1);
    }
    box(g,scene.color||"#655069",12,12,424,12);
    box(g,"#c59778",15,24,418,2);
    if(turf){box(g,"#a9b28a",223,27,2,213);box(g,"#a9b28a",22,134,404,2);}
    for(const p of scene.blocks||[]){
      box(g,"#302732",p.x-8,p.y-8,16,16);box(g,"#9d705a",p.x-7,p.y-7,14,13);
      for(let i=0;i<5;i++)box(g,["#ba6e78","#d4aa70","#6e9490"][i%3],p.x-6+i*3,p.y-5,2,8);
    }
    if(scene.target){
      box(g,"#382d39",scene.target.x-7,scene.target.y-7,15,15);
      box(g,"#dda568",scene.target.x-5,scene.target.y-5,11,11);
      box(g,"#644e51",scene.target.x-3,scene.target.y-3,7,7);
    }
    for(const [i,p] of (scene.devices||[]).entries()){
      box(g,"#302630",p.x-8,p.y-7,16,15);box(g,"#b49179",p.x-7,p.y-7,14,4);
      box(g,p.on?"#8cd498":p.color||"#d88182",p.x-4,p.y-2,8,7);
      label(g,p.symbol||String(i+1),p.x,p.y+17);
    }
    for(const [i,p] of (scene.pads||[]).entries()){
      box(g,"#312f37",p.x-10,p.y-7,21,15);box(g,i<scene.padIndex?"#89b78e":"#e0af72",p.x-8,p.y-5,17,11);label(g,String(i+1),p.x,p.y+3);
    }
    if(!scene.arena&&scene.id!=="secret"){box(g,scene.solved?"#d2ab73":"#4b3548",210,13,28,14);label(g,scene.solved?"OPEN":"LOCK",224,23);}
    box(g,"#b38a72",209,247,30,10);label(g,"EXIT",224,255);
  }
  function boss(g,b,t){
    if(b.phase==="hidden")return;
    const {x,y}=b,bob=Math.round(Math.sin(t*6)*2);
    const flashing=b.hit>0&&Math.floor(t*24)%2===0;
    const c=flashing?"#fff2ca":b.phase==="open"?"#d3a469":b.id==="lab"?(b.element?"#79afcb":"#d16753"):b.color;
    box(g,"#34303b",x-18,y+9,37,8);box(g,"#342937",x-14,y-13+bob,29,25);
    box(g,c,x-12,y-15+bob,25,24);box(g,c,x-18,y-5+bob,7,13);box(g,c,x+12,y-5+bob,7,13);
    if(b.id==="wolf"){box(g,c,x-12,y-24,6,10);box(g,c,x+7,y-24,6,10);}
    if(b.id==="dean"){box(g,"#442b42",x-16,y-18,33,6);box(g,"#e6b679",x+11,y-17,2,7);}
    box(g,"#3b2c3e",x-9,y-7+bob,19,6);box(g,"#fff0ad",x-7,y-5+bob,4,2);box(g,"#fff0ad",x+4,y-5+bob,4,2);
    box(g,"#392734",x-21,y+21,42,4);box(g,"#dd7a8f",x-20,y+22,Math.max(0,Math.round(40*b.hp/b.max)),2);
  }
  return {box,label,star,person,plant,campus,grounds,interior,boss};
})();



