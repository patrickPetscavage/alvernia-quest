"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const canvas=$("game"), g=canvas.getContext("2d"), map=$("map").getContext("2d");
  const background=document.createElement("canvas");
  background.width=World.width*16; background.height=World.height*16;
  Art.campus(background.getContext("2d"));
  const saveKey="alvernia-quest-v1";
  const fresh={stars:[],badges:[],plants:[],drops:[],coins:0,coffee:1,key:false,shoes:false,swing:false,won:false};
  let saved={};
  try {saved=JSON.parse(localStorage.getItem(saveKey))||{};} catch {}
  const data={...fresh,...saved};
  if(saved.mapVersion!==2){
    // Keep progress from the previous layout and relocate any unclaimed outdoor drops.
    data.drops=data.drops.map(drop=>{
      const plant=World.greenery.find(p=>p.id===drop.id);
      return {...drop,...(plant||World.spawn)};
    });
    data.mapVersion=2;
  }
  const persist=()=>{try{localStorage.setItem(saveKey,JSON.stringify(data));}catch{}};
  const keys=new Set(), used=new Set();
  const player={...World.spawn,hp:6,stamina:100,face:{x:0,y:-1},moving:false,attack:0,blink:0,vern:0,winded:false};
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const overlaps=(x,y,r,b)=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h;
  const centered=(p,w,h)=>({x:p.x-w/2,y:p.y-h/2,w,h});
  const on=(...k)=>k.some(v=>keys.has(v));
  const pressed=k=>used.has(k);
  const maxStamina=()=>data.badges.includes("cram")?200:100;
  let story=null, returnPoint=null, shots=[], t=0, audio, muted=false, currentItem="coffee", notice=0;
  const bossIds=World.dungeons.map(d=>d.id);
  function sound(type){
    if(muted||!audio||audio.state!=="running")return;
    const tunes={pick:[660,880],hit:[180,100],swing:[320,150],unlock:[440,600,780],win:[392,523,659,784],hurt:[155,90]};
    const values=tunes[type]||tunes.pick;
    values.forEach((hz,i)=>{
      const osc=audio.createOscillator(), volume=audio.createGain(), start=audio.currentTime+i*.075;
      osc.type=type==="hurt"?"triangle":"square";osc.frequency.value=hz;
      volume.gain.setValueAtTime(.037,start);volume.gain.exponentialRampToValueAtTime(.001,start+.09);
      osc.connect(volume);volume.connect(audio.destination);osc.start(start);osc.stop(start+.1);
    });
  }
  function initAudio(){
    try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});}catch{}
  }
  function say(text,seconds=4){$("notice").textContent=text;notice=seconds;}
  function makeRoom(d,index){
    const boss=index===d.rooms.length-1;
    const room={...d,index,name:d.rooms[index],solved:boss,arena:boss,stars:World.roomStars(d.id,index),boss:null,
      puzzle:d.puzzles[index],blocks:[],devices:[]};
    if(boss){
      if(data.badges.includes(d.id))return room;
      const hp={dean:5,library:5,lab:6,cram:7,wolf:8}[d.id];
      room.boss={id:d.id,x:224,y:91,hp,max:hp,color:d.color,phase:"wait",timer:1.1,hit:0,element:0,cycle:0};
      if(d.id==="cram")room.devices=[{x:78,y:80,on:true,symbol:"ESP"},{x:370,y:80,on:true,symbol:"ESP"}];
    }else if(room.puzzle==="shelf"){
      room.blocks=[{x:216,y:136},{x:152,y:104,fixed:true},{x:296,y:104,fixed:true}];
      room.target={x:216,y:index===0?88:72};
    }else if(room.puzzle==="beaker"){
      const colors=["#79bdcf","#db8799","#dfbb69"];
      room.order=index===0?[1,0,2]:[2,1,0];
      room.devices=colors.map((color,i)=>({x:120+i*104,y:120,color,symbol:["BLUE","ROSE","GOLD"][i]}));
      room.step=0;
    }else if(room.puzzle==="track"){
      room.pads=[{x:96,y:164},{x:220,y:104},{x:352,y:157}];
      room.padIndex=0;room.deadline=0;
    }else{
      room.devices=[{x:120,y:120,symbol:d.id==="cram"?"ESP A":"FILE A"},{x:328,y:120,symbol:d.id==="cram"?"ESP B":"FILE B"}];
    }
    return room;
  }
  function loadRoom(d,index,fromNorth=false){
    story=makeRoom(d,index);shots=[];
    Object.assign(player,{x:224,y:fromNorth?47:226,face:{x:0,y:fromNorth?1:-1},attack:0});
    const hints={switch:"Swing beside both stations to open the north door.",shelf:"Face the loose bookshelf and swing to push it onto the gold floor tile.",track:"Run over pads 1 → 2 → 3 before the timer expires."};
    const beakers=index===0?"BLUE follows ROSE; GOLD comes last.":"GOLD leads ROSE; BLUE comes last.";
    say(story.boss?d.hint:story.puzzle==="beaker"?"Match the beakers. "+beakers:hints[story.puzzle]||"The boss badge is already yours.",6);
  }
  function enter(b){
    if(b.id==="pec"){
      if(data.stars.length>=20&&!data.shoes){data.shoes=true;persist();sound("unlock");say("PEC upgrade equipped: dash sneakers!");}
      else say(data.shoes?"The coach waves. The PLEX arena is across St. Bernardine Street.":"PEC coach: Bring me 20 Golden Wolf Stars for dash sneakers.");
      return;
    }
    if(b.id==="library"&&!data.key){say("The library requires a pass. Search the gold-glint bushes near the Quad.");return;}
    if(b.id==="wolf"&&bossIds.slice(0,4).some(id=>!data.badges.includes(id))){say("Earn the four campus badges to unlock the PLEX.");return;}
    returnPoint={...b.door};
    loadRoom(World.dungeons.find(d=>d.id===b.id),0);
  }
  function secret(p){
    returnPoint={x:p.x,y:p.y+12};shots=[];
    story={id:"secret",name:"Hidden Service Tunnels",stars:World.secretStars,devices:[]};
    Object.assign(player,{x:224,y:226,attack:0});
    say("Hidden service tunnels. Use the side ladders to emerge near the Commons or Angelica Park.",6);
  }
  function exit(x=returnPoint.x,y=returnPoint.y){
    Object.assign(player,{x,y,attack:0});story=null;shots=[];say("Back on the Hill Campus.",2);
  }
  function hurt(amount){
    if(player.blink>0)return;
    player.hp-=amount;player.blink=1.15;sound("hurt");
    if(player.hp<=0){
      story=null;shots=[];
      Object.assign(player,{...World.spawn,hp:6,stamina:maxStamina()});
      say("You caught your breath back at the Quad. Your stars, items, and badges are safe.",5);
    }
  }
  function unlock(){
    if(!story.solved){story.solved=true;sound("unlock");say("The north door is open.");}
  }
  function useDevice(p,index){
    if(story.boss?.id==="cram"){
      if(p.on){p.on=false;sound("unlock");}
      if(story.devices.every(d=>!d.on)){story.boss.phase="open";say("Espresso power cut. The Cram Monster is vulnerable.");}
    }else if(story.puzzle==="beaker"&&!story.solved){
      if(story.order[story.step]!==index){
        story.step=0;story.devices.forEach(d=>d.on=false);sound("hurt");say("The beakers reset. Try the sequence again.");
      }else{
        p.on=true;story.step++;sound("pick");if(story.step===3)unlock();
      }
    }else if(story.puzzle==="switch"){
      p.on=true;sound("pick");if(story.devices.every(d=>d.on))unlock();
    }
  }
  function bossHit(b,amount){
    if(b.hit>0)return;
    b.hp-=amount;b.hit=.29;sound("hit");
    if(b.hp>0)return;
    data.badges.push(b.id);story.boss=null;shots=[];data.coffee++;player.hp=6;player.stamina=maxStamina();
    if(b.id==="wolf"){data.won=true;$("victory").hidden=false;$("continue").focus();sound("win");}
    else {sound("unlock");say(b.id==="cram"?"Badge earned. Maximum stamina doubled!":"Badge earned. Exit south to return to campus.",5);}
    persist();
  }
  function vulnerable(b){return b.phase==="open"||(b.id==="library"&&b.phase==="visible");}
  function inSwing(p,reach=31){
    const dx=p.x-player.x,dy=p.y-player.y;
    return distance(p,player)<reach&&(dx*player.face.x+dy*player.face.y>-5||distance(p,player)<12);
  }
  function attack(){
    if(player.attack>0)return;
    player.attack=.24;sound("swing");
    if(!story){
      const b=World.buildings.find(p=>p.id&&distance(player,p.door)<19);
      if(b){enter(b);return;}
      const npc=World.npcs.find(n=>distance(player,n)<19);
      if(npc){say(npc.name+" · "+npc.hint,7);return;}
      const p=World.greenery.find(p=>inSwing(p,26)&&(!data.plants.includes(p.id)||p.drop.endsWith("stairs")));
      if(p){
        if(!data.plants.includes(p.id)){
          data.plants.push(p.id);
          if(!p.drop.endsWith("stairs")){data.drops.push({...p,kind:p.drop});persist();sound("hit");}
          else {persist();say("A staircase! Press Space beside it to descend.",4);sound("unlock");}
        }else secret(p);
      }
      return;
    }
    if(story.id==="secret"){
      if(distance(player,{x:48,y:136})<24){const p=World.exits[0];exit(p.x,p.y);}
      else if(distance(player,{x:400,y:136})<24){const p=World.exits[1];exit(p.x,p.y);}
      return;
    }
    if(story.id==="cram"&&story.index===0&&data.stars.length>=45&&!data.swing){
      data.swing=true;persist();sound("unlock");say("Campus Bookstore upgrade equipped: reinforced textbook swing!");
    }
    const d=story.devices.findIndex(p=>distance(player,p)<30);
    if(d>=0)useDevice(story.devices[d],d);
    const box=story.blocks.find(p=>!p.fixed&&inSwing(p,30));
    if(box&&!story.solved){
      const next={x:box.x+player.face.x*16,y:box.y+player.face.y*16};
      if(next.x>=40&&next.x<=408&&next.y>=40&&next.y<=216&&!story.blocks.some(p=>p!==box&&distance(p,next)<15)){
        Object.assign(box,next);
        if(distance(box,story.target)<2)unlock();
      }
    }
    for(const p of shots)if(p.type==="paper"&&!p.reflected&&inSwing(p,37)){
      p.reflected=true;sound("unlock");
    }
    const boss=story.boss;
    if(boss&&vulnerable(boss)&&inSwing(boss,data.swing?49:42))bossHit(boss,data.swing?2:1);
  }
  function item(){
    if(currentItem==="coffee"){
      if(!data.coffee){say("No Kestrel Coffee left. Search bushes or switch to Vern.");return;}
      if(player.hp===6&&player.stamina>=maxStamina()-2){say("Your health and stamina are already full.");return;}
      data.coffee--;player.hp=Math.min(6,player.hp+3);player.stamina=maxStamina();sound("pick");persist();say("Kestrel Coffee restored health and stamina.");
    }else{
      if(player.vern>0)return;
      if(data.coins<3){say("Summoning Vern costs 3 Paw Coins.");return;}
      data.coins-=3;player.vern=10;persist();sound("unlock");say("Vern is here! He strikes exposed bosses and shields you from projectiles.",5);
    }
  }
  function solid(x,y){
    if(story)return x<22||x>426||y<26||y>248||
      story.blocks?.some(p=>overlaps(x,y,5,centered(p,16,15)))||
      story.devices?.some(p=>overlaps(x,y,5,centered(p,14,12)));
    return x<7||x>background.width-7||y<7||y>background.height-7||
      World.water(x,y)||World.buildings.some(b=>overlaps(x,y,5,b))||
      World.trees.some(p=>overlaps(x,y,4,centered(p,9,9)))||
      World.props.some(p=>overlaps(x,y,4,centered(p,p.type==="lamp"?6:15,8)))||
      World.greenery.some(p=>p.type==="bush"&&!data.plants.includes(p.id)&&overlaps(x,y,4,centered(p,11,8)));
  }
  function projectile(b,angle,speed,type){
    shots.push({x:b.x,y:b.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,type,age:0});
  }
  function tickBoss(dt,sprint){
    const b=story?.boss;
    if(!b)return;
    b.hit=Math.max(0,b.hit-dt);b.timer-=dt;
    const aim=()=>Math.atan2(player.y-b.y,player.x-b.x);
    if(b.id==="dean"&&b.timer<=0){
      b.timer=1.25;projectile(b,aim(),69,"paper");if(++b.cycle%3===0)projectile(b,aim()+.27,85,"stack");
    }else if(b.id==="library"){
      if(sprint&&player.moving&&b.timer>0&&b.cycle!==-1){
        b.phase="hidden";b.timer=.8;b.cycle=-1;projectile(b,aim(),118,"ink");say("Shh! Walk to keep the Specter visible.",2);
      }
      if(b.timer<=0){
        if(b.phase==="visible"){b.phase="hidden";b.timer=.65;}
        else{
          b.phase="visible";b.timer=2.8;b.cycle=0;
          b.x=clamp(player.x+(player.x>224?-42:42),44,404);b.y=clamp(player.y-30,54,211);
          projectile(b,aim()+.33,66,"ink");
        }
      }
    }else if(b.id==="lab"&&b.timer<=0){
      if(b.phase==="open"){
        b.phase="wait";b.element=1-b.element;b.timer=.65;
      }else{
        b.phase="open";b.timer=2.35;
        for(const offset of (b.element?[-.52,-.26,0,.26,.52]:[-.23,0,.23]))
          projectile(b,aim()+offset,b.element?74:118,b.element?"ice":"fire");
      }
    }else if(b.id==="cram"&&b.timer<=0){
      b.timer=b.phase==="open"?1.3:.82;
      projectile(b,aim(),103,"espresso");
      if(b.phase!=="open")projectile(b,aim()-.32,82,"espresso");
    }else if(b.id==="wolf"){
      if(b.phase==="charge"){
        b.x=clamp(b.x+b.vx*dt,30,418);b.y=clamp(b.y+b.vy*dt,43,230);
        if(distance(player,b)<21)hurt(2);
      }
      if(b.timer<=0){
        if(b.phase==="charge"){b.phase="open";b.timer=1.9;}
        else if(b.phase==="aim"){
          const a=aim();b.phase="charge";b.timer=.7;b.vx=Math.cos(a)*330;b.vy=Math.sin(a)*330;
        }else{b.phase="aim";b.timer=.75;sound("hit");}
      }
    }
    if(player.vern>0&&vulnerable(b)&&distance(b,player)<49&&Math.floor(t*3)!==Math.floor((t-dt)*3))bossHit(b,1);
    for(const p of shots){
      p.age+=dt;
      if(p.reflected){
        const a=Math.atan2(b.y-p.y,b.x-p.x);
        p.vx=Math.cos(a)*230;p.vy=Math.sin(a)*230;
      }
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.reflected&&distance(p,b)<16){p.age=9;bossHit(b,1);}
      else if(!p.reflected&&distance(p,player)<9){p.age=9;if(player.vern<=0)hurt(1);}
      if(!story?.boss)break;
    }
    shots=shots.filter(p=>p.age<6&&p.x>12&&p.y>12&&p.x<436&&p.y<260);
  }
  function collect(){
    for(const star of story?story.stars:World.stars){
      if(distance(player,star)<11&&!data.stars.includes(star.id)){
        data.stars.push(star.id);sound("pick");persist();
        if(data.stars.length===20)say("20 stars! Visit the PEC for dash sneakers.");
        if(data.stars.length===45)say("45 stars! Visit the Campus Bookstore for a stronger swing.");
        if(data.stars.length===100){say("All 100 Golden Wolf Stars collected!");sound("win");}
      }
    }
    if(story)return;
    const remaining=data.drops.filter(p=>{
      if(distance(player,p)>=12)return true;
      if(p.kind==="coin")data.coins++;
      if(p.kind==="coffee")data.coffee++;
      if(p.kind==="key"){data.key=true;say("Library Pass acquired. Franco Library is open.");}
      sound("pick");return false;
    });
    if(remaining.length!==data.drops.length){data.drops=remaining;persist();}
  }
  function tick(dt){
    t+=dt;notice-=dt;if(notice<=0&&$("notice").textContent)$("notice").textContent="";
    if(!$("victory").hidden){used.clear();return;}
    player.attack=Math.max(0,player.attack-dt);player.blink=Math.max(0,player.blink-dt);
    player.vern=Math.max(0,player.vern-dt);
    const dx=Number(on("d","arrowright"))-Number(on("a","arrowleft"));
    const dy=Number(on("s","arrowdown"))-Number(on("w","arrowup"));
    player.moving=Boolean(dx||dy);
    if(!on("shift")||player.stamina>=20)player.winded=false;
    const sprint=player.moving&&on("shift")&&!player.winded&&player.stamina>0;
    player.stamina=clamp(player.stamina+(sprint?-43:29)*dt,0,maxStamina());
    if(player.stamina===0)player.winded=true;
    if(player.moving){
      player.face=dx?{x:dx,y:0}:{x:0,y:dy};
      const speed=(sprint?(data.shoes?160:127):77)*dt/Math.hypot(dx,dy);
      if(!solid(player.x+dx*speed,player.y))player.x+=dx*speed;
      if(!solid(player.x,player.y+dy*speed))player.y+=dy*speed;
    }
    if(pressed(" "))attack();
    if(pressed("e"))item();
    if(story){
      if(story.puzzle==="track"&&!story.solved){
        if(story.padIndex>0&&t>story.deadline){story.padIndex=0;say("Time expired. Start again on pad 1.");}
        if(distance(player,story.pads[story.padIndex])<12){
          if(story.padIndex++===0)story.deadline=t+3.9;
          sound("pick");if(story.padIndex===3)unlock();
        }
      }
      if(story.boss)tickBoss(dt,sprint);
      if(story&&Math.abs(player.x-224)<14){
        const dungeon=World.dungeons.find(d=>d.id===story.id);
        if(player.y>=246&&dy>0){
          if(!dungeon||story.index===0||story.index===dungeon.rooms.length-1&&!story.boss)exit();
          else loadRoom(dungeon,story.index-1,true);
        }else if(player.y<30&&dy<0&&story.solved&&dungeon&&story.index<dungeon.rooms.length-1){
          loadRoom(dungeon,story.index+1);
        }
      }
    }
    collect();used.clear();
  }
  function render(){
    const cx=story?0:Math.round(clamp(player.x-canvas.width/2,0,background.width-canvas.width));
    const cy=story?0:Math.round(clamp(player.y-canvas.height/2,0,background.height-canvas.height));
    g.imageSmoothingEnabled=false;
    g.save();g.translate(-cx,-cy);
    if(story){
      Art.interior(g,story);
      if(story.id==="secret"){
        for(const [x,name] of [[48,"COMMONS"],[400,"ANGELICA"]]){
          Art.box(g,"#d3a976",x-7,124,14,20);
          for(let y=125;y<144;y+=5)Art.box(g,"#79575b",x-5,y,10,2);
          Art.label(g,name,x,157);
        }
      }
    }else{
      g.drawImage(background,0,0);
      for(const p of World.greenery){
        if(!data.plants.includes(p.id))Art.plant(g,p);
        else if(p.drop.endsWith("stairs")){
          Art.box(g,"#3c343b",p.x-7,p.y-6,14,12);
          for(let j=0;j<3;j++)Art.box(g,"#cba373",p.x-5,p.y-4+j*3,10,1);
        }
      }
      for(const p of World.npcs){
        Art.person(g,p.x,p.y,p.color,{x:0,y:1},false,t);
        Art.label(g,"…",p.x,p.y-17);
      }
      for(const p of data.drops)Art.star(g,p.x,p.y,t,{coin:"#eeb15a",key:"#c5e0e2",coffee:"#f4b398"}[p.kind]);
    }
    for(const p of story?story.stars:World.stars)if(!data.stars.includes(p.id))Art.star(g,p.x,p.y,t);
    if(story?.boss){
      const b=story.boss;
      if(b.id==="wolf"&&b.phase==="aim"){
        g.strokeStyle="#f29b83";g.setLineDash([5,4]);g.beginPath();g.moveTo(b.x,b.y);g.lineTo(player.x,player.y);g.stroke();g.setLineDash([]);
      }
      Art.boss(g,b,t);
    }
    for(const p of shots){
      const color=p.reflected?"#ffcf74":{paper:"#fff2d4",stack:"#ddaf82",ice:"#9edff0",fire:"#f88355",ink:"#c38ad4",espresso:"#d88a68"}[p.type];
      Art.box(g,"#433240",p.x-4,p.y-3,9,7);Art.box(g,color,p.x-3,p.y-2,7,4);
    }
    if(player.vern>0){
      const x=player.x-14+Math.sin(t*6)*3,y=player.y+3;
      Art.box(g,"#533a3b",x-7,y+1,15,6);Art.box(g,"#e4ad5b",x-6,y-3,12,7);
      Art.box(g,"#f3d28b",x-6,y-7,3,6);Art.box(g,"#f3d28b",x+3,y-7,3,6);
      Art.box(g,"#fff0bb",x-2,y,4,3);Art.box(g,"#4e3640",x-3,y-2,1,1);Art.box(g,"#4e3640",x+3,y-2,1,1);
    }
    if(player.blink<=0||Math.floor(t*16)%2===0)Art.person(g,player.x,player.y,"#9d3e59",player.face,player.moving,t);
    if(player.attack>0){
      const x=player.x+player.face.x*11,y=player.y+player.face.y*11;
      for(let i=-2;i<=2;i++){
        const a=Math.atan2(player.face.y,player.face.x)+i*.36;
        Art.box(g,i%2?"#f9d282":"#fff1bf",x+Math.cos(a)*11-2,y+Math.sin(a)*11-3,5,5);
      }
    }
    if(!story){
      const door=World.buildings.find(b=>b.id&&distance(player,b.door)<19);
      const prompt=door?.name||World.npcs.find(n=>distance(player,n)<19)?.name;
      if(prompt)Art.label(g,"SPACE · "+prompt,clamp(player.x,cx+66,cx+382),Math.max(cy+12,player.y-23));
    }
    g.restore();
    if(story?.boss)Art.label(g,World.dungeons.find(d=>d.id===story.id).boss,224,21);
    else if(story)Art.label(g,story.name,224,38);
  }

  const mapBase=document.createElement("canvas");
  mapBase.width=160;mapBase.height=103;
  const mg=mapBase.getContext("2d");
  mg.fillStyle="#384e3d";mg.fillRect(0,0,mapBase.width,mapBase.height);
  const miniX=x=>x/background.width*mapBase.width, miniY=y=>y/background.height*mapBase.height;
  mg.save();mg.scale(miniX(1),miniY(1));Art.grounds(mg,true);mg.restore();
  for(const b of World.buildings){
    mg.fillStyle=b.id?"#bc7d70":"#aaa18b";mg.fillRect(miniX(b.x),miniY(b.y),miniX(b.w),miniY(b.h));
  }
  mg.strokeStyle="#f8e6aa";mg.lineWidth=1;
  mg.beginPath();mg.moveTo(150,90);mg.lineTo(144,99);mg.lineTo(145,95);mg.moveTo(144,99);mg.lineTo(148,98);mg.stroke();
  Art.label(mg,"N",153,89);
  const taskNames=["Bernardine Hall","Franco Library","O’Pake Science Center","Student Center","The PLEX"];
  const entries=taskNames.map(name=>{
    const li=document.createElement("li");li.textContent=name;$("quests").append(li);return li;
  });
  let lastHUD="";
  function hud(){
    const pos=story?returnPoint:player;
    map.drawImage(mapBase,0,0);
    Art.box(map,"#292130",miniX(pos.x)-3,miniY(pos.y)-3,7,7);
    Art.box(map,"#fff0a7",miniX(pos.x)-2,miniY(pos.y)-2,5,5);
    const stamina=Math.round(player.stamina/maxStamina()*100);
    $("stamina").style.width=stamina+"%";
    const closest=World.areas.reduce((a,b)=>distance(b,player)<distance(a,player)?b:a);
    const area=story ? (story.area ? story.area+" · "+story.name : story.name) : closest.name;
    const hash=JSON.stringify([area,player.hp,data.badges,data.stars.length,data.coins,data.coffee,data.key,data.shoes,data.swing,currentItem]);
    if(hash===lastHUD)return;
    lastHUD=hash;
    $("location").textContent=area;
    $("health").textContent="♥".repeat(player.hp)+"♡".repeat(6-player.hp);
    $("health").setAttribute("aria-label",player.hp+" of 6 hearts");
    $("coins").textContent=String(data.coins).padStart(2,"0");
    $("badges").textContent=data.badges.length+" / 5";
    $("stars").innerHTML=data.stars.length+" <small>/ 100</small>";
    $("progress").style.width=data.stars.length+"%";
    $("milestone").textContent=!data.shoes?"20 stars · PEC dash sneakers":!data.swing?"45 stars · Bookstore swing":"Both upgrades equipped";
    $("inventory").textContent=(currentItem==="coffee"?"Kestrel Coffee ×"+data.coffee:"Vern summon · 3 Paw Coins")+(data.key?" · Library Pass":"");
    $("objective").textContent=data.won?"Golden Degree earned.":data.badges.length>=4?"The PLEX arena is open.":"Earn four campus badges to open the PLEX arena.";
    entries.forEach((li,i)=>li.classList.toggle("done",data.badges.includes(bossIds[i])));
  }
  const keyboard=new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," ","shift","e"]);
  function down(k){if(!keys.has(k))used.add(k);keys.add(k);}
  window.addEventListener("keydown",event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.target.closest("button,a"))return;
    const k=event.key.toLowerCase();if(!keyboard.has(k))return;
    event.preventDefault();initAudio();down(k);
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur",()=>{keys.clear();used.clear();});
  canvas.addEventListener("pointerdown",()=>{canvas.focus();initAudio();});
  document.querySelectorAll("[data-key]").forEach(button=>{
    const k=button.dataset.key;
    button.addEventListener("pointerdown",event=>{
      event.preventDefault();button.setPointerCapture(event.pointerId);initAudio();down(k);
    });
    for(const name of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(name,()=>keys.delete(k));
  });
  $("mute").addEventListener("click",()=>{
    muted=!muted;$("mute").textContent=muted?"♫ Sound off":"♫ Sound on";
    $("mute").setAttribute("aria-pressed",String(muted));canvas.focus();if(!muted){initAudio();sound("pick");}
  });
  $("equip").addEventListener("click",()=>{currentItem=currentItem==="coffee"?"vern":"coffee";canvas.focus();});
  $("continue").addEventListener("click",()=>{$("victory").hidden=true;canvas.focus();});
  say("Find a Library Pass in the Quad or follow the path past Franco Library to Bernardine Hall. Press Space to swing or talk.",7);
  let previous=performance.now();
  function frame(now){
    tick(Math.min(.033,(now-previous)/1000));previous=now;
    render();hud();requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();





