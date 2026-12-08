"use strict";

(() => {
  const { games, zones, rect, label, pixel, line, circ, clamp } = Arcade;
  const layouts = [
    { x: 41, y: 33, w: 272, h: 153, name: "ARCADE" },
    { x: 41, y: 262, w: 272, h: 130, name: "LOGIC LAB" },
    { x: 401, y: 33, w: 280, h: 174, name: "SPORTS" },
    { x: 401, y: 262, w: 280, h: 130, name: "CASINO" },
  ];
  const exchange = { x: 324, y: 351, w: 70, h: 33, name: "Směnárna", id: "exchange" };
  const walls = [
    {x: 26, y: 42, w: 13, h: 18}, {x: 680, y: 51, w: 15, h: 18},
    {x: 25, y: 376, w: 14, h: 20}, {x: 682, y: 374, w: 14, h: 20},
    {x: 326, y: 40, w: 13, h: 20}, {x: 380, y: 40, w: 13, h: 20},
  ];
  const size = g => g.id === "darts" ? { w: 40, h: 35 } : { w: 41, h: 41 };
  function sign(ctx, text, x, y, color, width) {
    rect(ctx, x - width / 2 - 3, y - 10, width + 6, 20, "#0b0913");
    rect(ctx, x - width / 2, y - 8, width, 16, color + "36");
    rect(ctx, x - width / 2, y - 8, width, 1, color);
    rect(ctx, x - width / 2, y + 7, width, 1, color + "89");
    ctx.shadowColor = color;
    ctx.shadowBlur = 7;
    label(ctx, text, x, y, 11, color, "center");
    ctx.shadowBlur = 0;
  }
  function plant(ctx, x, y) {
    rect(ctx, x - 3, y + 17, 26, 7, "#100d19");
    rect(ctx, x + 3, y + 13, 14, 8, "#684c68");
    rect(ctx, x + 4, y + 14, 12, 3, "#ad8298");
    rect(ctx, x + 2, y + 11, 16, 3, "#3e263a");
    rect(ctx, x + 8, y - 3, 3, 16, "#4e9e63");
    for (const [dx,dy,w,h,c] of [[0,0,9,3,"#378d64"],[-3,3,7,3,"#31865e"],[1,-4,9,3,"#60c67c"],[10,-5,7,3,"#79d88b"],[13,-2,7,3,"#4baa72"],[13,3,9,3,"#5ab179"],[7,-9,4,8,"#9be89f"],[3,5,4,4,"#3e995f"]]) {
      rect(ctx, x+dx,y+dy,w,h,c);
    }
  }
  function carpet(ctx, region, zone, index) {
    const { x, y, w, h } = region;
    rect(ctx, x-4,y+1,w+8,h+5,"#0e0a17");
    rect(ctx,x,y,w,h,zone.floor);
    rect(ctx,x+3,y+3,w-6,h-6,"#0c0b161f");
    ctx.save();
    ctx.beginPath(); ctx.rect(x+4,y+4,w-8,h-8); ctx.clip();
    for (let yy = y+9; yy < y+h; yy += 16) {
      for (let xx = x+8; xx < x+w; xx += 18) {
        const shift = Math.floor((yy-y)/16) % 2 * 8;
        const tint = zone.edge + (index === 0 ? "9e" : "71");
        const xp = xx + shift;
        rect(ctx,xp,yy,3,1,tint);
        rect(ctx,xp+1,yy-1,1,3,tint);
        rect(ctx,xp+8,yy+7,2,1,zone.color+"46");
        if (index === 0) rect(ctx,xp-3,yy+6,3,1,"#e97cbd42");
        if (index === 3) rect(ctx,xp+2,yy-2,1,5,zone.color+"2f");
      }
    }
    ctx.restore();
    for (const inset of [0,4]) {
      ctx.strokeStyle = inset ? zone.edge+"6f" : zone.edge;
      ctx.strokeRect(x+inset+.5,y+inset+.5,w-inset*2-1,h-inset*2-1);
    }
    for (const cx of [x+2,x+w-12]) {
      rect(ctx,cx,y,10,2,zone.color+"99");
      rect(ctx,cx,y+h-2,10,2,zone.color+"99");
    }
    if(index===2) {
      rect(ctx,x+68,y+31,141,h-46,"#5a344848");
      const mark="#f15bb54d";
      line(ctx,x+69,y+31,x+69,y+h-15,mark);
      line(ctx,x+208,y+31,x+208,y+h-15,mark);
      line(ctx,x+69,y+91,x+208,y+91,mark);
      ctx.strokeStyle=mark;ctx.beginPath();ctx.arc(x+139,y+91,17,0,Math.PI*2);ctx.stroke();
    }
    sign(ctx,region.name,x+w/2,y+2,zone.color,index===1?101:86);
  }
  function floor(ctx) {
    rect(ctx,0,0,720,440,"#1a1829");
    for(let y=16;y<440;y+=16) for(let x=16;x<720;x+=16) {
      const n = Math.abs(Math.sin(x*9.17+y*3.35));
      rect(ctx,x,y,15,15,n>.68?"#2b223b":n>.31?"#261f34":"#211b2e");
      rect(ctx,x+1,y+1,14,1,"#4537526a");
      if(n>.63) rect(ctx,x+3,y+9,4,1,"#7e5a9140");
    }
    rect(ctx,0,0,720,29,"#181220");
    rect(ctx,0,0,720,7,"#0f0e17");
    rect(ctx,0,28,720,3,"#090711");
    rect(ctx,0,26,720,2,"#583c67");
    for(let x=12;x<720;x+=37) {
      rect(ctx,x,8,2,16,"#30233d");
      rect(ctx,x+3,10,30,1,"#251b34");
    }
    for(const x of [25,118,287,429,600,683]) {
      rect(ctx,x,13,16,4,"#0c0914");
      rect(ctx,x+2,14,12,1,x%2?"#ab62da":"#61ddcc");
      rect(ctx,x-3,18,22,6,"#77508c37");
    }
    rect(ctx,0,29,21,393,"#0f0b18");
    rect(ctx,699,29,21,393,"#0f0b18");
    rect(ctx,19,29,2,393,"#66457b");
    rect(ctx,699,29,2,393,"#66457b");
    for(let y=51;y<406;y+=39) {
      for(const x of [9,705]) {
        rect(ctx,x,y,6,12,"#3b2951");
        rect(ctx,x+2,y+1,2,10,"#9b69b6");
      }
    }
    rect(ctx,0,418,720,22,"#100c18");
    rect(ctx,20,415,680,3,"#533b65");
    for (let x=35;x<690;x+=32) {
      if(x>303&&x<408) continue;
      rect(ctx,x,423,18,2,"#352644");
    }
    rect(ctx,320,398,80,40,"#25213b");
    rect(ctx,323,397,3,40,"#b28ae6");
    rect(ctx,394,397,3,40,"#b28ae6");
    rect(ctx,330,406,60,28,"#14101d");
    for(let x=335;x<391;x+=6) rect(ctx,x,409,2,23,"#292137");
    sign(ctx,"VÝCHOD",360,413,"#cfa9f8",54);

    rect(ctx,41,217,638,37,"#312440");
    rect(ctx,41,218,638,1,"#574365");
    rect(ctx,41,251,638,1,"#574365");
    rect(ctx,329,56,62,288,"#302540");
    rect(ctx,330,58,1,286,"#5a4567");
    rect(ctx,390,58,1,286,"#5a4567");
    for(let x=50;x<679;x+=13) {
      rect(ctx,x,222,6,1,"#6e54798b"); rect(ctx,x,247,6,1,"#6e54798b");
      if(x<304||x>414) rect(ctx,x,234,3,2,x%3?"#8b699249":"#bc9bc755");
    }
    for(let y=64;y<344;y+=12) {
      rect(ctx,335,y,1,5,"#8a65917a");rect(ctx,384,y,1,5,"#8a65917a");
    }
    for(const x of [94,621]) {
      line(ctx,x-34,235,x-13,235,"#6a527b");
      line(ctx,x+13,235,x+34,235,"#6a527b");
    }
    for (const [x,y] of [[312,215],[408,215],[312,256],[408,256]]) {
      rect(ctx,x-2,y-2,5,5,"#100d1c");rect(ctx,x,y,2,2,"#f192cf");
    }
    ctx.strokeStyle="#9267b1";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(360,199);ctx.lineTo(397,235);ctx.lineTo(360,271);ctx.lineTo(323,235);ctx.closePath();ctx.stroke();
    ctx.strokeStyle="#c783c5a1";ctx.beginPath();ctx.moveTo(360,205);ctx.lineTo(391,235);ctx.lineTo(360,265);ctx.lineTo(329,235);ctx.closePath();ctx.stroke();
    pixel(ctx,"invaders",348,223,3,"#e48bc9");
    rect(ctx,353,232,14,6,"#302540");
    sign(ctx,"NEON",360,84,"#fa8be1",46);
    sign(ctx,"COIN",360,101,"#75f9e3",46);

    layouts.forEach((region,i) => carpet(ctx,region,zones[i],i));
    for (const p of walls) plant(ctx,p.x-2,p.y-4);
    for(const [x,y,color] of [[61,197,"#ba93ff"],[284,197,"#ba93ff"],[420,210,"#9bed69"],[651,210,"#9bed69"],[65,402,"#51f8d7"],[284,402,"#51f8d7"],[422,402,"#fbd66b"],[651,402,"#fbd66b"]]) {
      rect(ctx,x,y,18,3,"#130e1d");rect(ctx,x+2,y+1,14,1,color);
    }

    rect(ctx,323,352,74,34,"#0c0914");
    rect(ctx,325,351,70,31,"#543551");
    rect(ctx,328,354,64,16,"#2d203d");
    rect(ctx,327,374,66,8,"#7c5071");
    rect(ctx,327,382,66,3,"#372444");
    rect(ctx,329,374,62,1,"#e6a5bf");
    label(ctx,"ŽETONY",360,362,9,"#ffdf89","center");
    for(const x of [332,379]) {
      rect(ctx,x,366,8,5,"#100e19");rect(ctx,x+2,367,4,2,"#fab96c");
    }
  }
  function cabinet(ctx,g,time,near) {
    const { x,y,color } = g;
    const {w,h} = size(g);
    rect(ctx,x-3,y+10,w+14,h-3,"#0b081688");
    rect(ctx,x-1,y+2,w+5,h,"#0b0816");
    if (near) {
      ctx.shadowColor=color;ctx.shadowBlur=10;
      rect(ctx,x-2,y-2,w+4,h+4,color);
      ctx.shadowBlur=0;
    }
    rect(ctx,x,y,w,h,"#34264a");
    rect(ctx,x+1,y+1,w-2,10,color+"b0");
    rect(ctx,x+2,y+1,w-4,2,color);
    rect(ctx,x+4,y+4,w-8,6,"#160f24");
    label(ctx,g.label,x+w/2,y+7,6,color,"center");
    rect(ctx,x+1,y+12,3,h-14,color+"8e");
    rect(ctx,x+w-4,y+12,3,h-14,color+"6e");
    rect(ctx,x+5,y+12,w-10,h-20,"#0a0a13");
    rect(ctx,x+7,y+14,w-14,h-24,color+"2b");
    rect(ctx,x+8,y+15,w-16,1,color+"5d");
    const tick=Math.floor(time*5)+x;
    const shift = tick%4===0 ? -1 : tick%4===2 ? 1 : 0;
    pixel(ctx,g.id,x+16+shift,y+15,1,color);
    for(let i=0;i<3;i++) rect(ctx,x+9+i*3,y+22,1,1,color+"a0");
    rect(ctx,x+4,y+h-9,w-8,8,color+"6d");
    rect(ctx,x+5,y+h-8,w-10,1,color);
    rect(ctx,x+10,y+h-6,5,4,"#1b132c");
    rect(ctx,x+11,y+h-7,3,3,color);
    rect(ctx,x+w-13,y+h-6,2,2,"#ffecaa");
    rect(ctx,x+w-9,y+h-6,2,2,"#fff");
    rect(ctx,x+3,y+h-1,w-6,2,"#21152f");
    dressCabinet(ctx,g,w,h,tick);
  }
  function dressCabinet(ctx,g,w,h,tick) {
    const {x,y,id,color}=g,mid=x+w/2;
    if(id==="darts") {
      rect(ctx,x-4,y-2,w+8,4,"#856779");
      rect(ctx,x+3,y+12,w-6,h-11,"#211b2c");
      rect(ctx,x+2,y+h-3,w-4,2,"#8a647c");
      for(const [r,c] of [[11,"#675075"],[9,"#d4ac8e"],[7,"#9f4f66"],[5,"#302238"],[3,"#55b49e"],[1,color]])circ(ctx,mid,y+23,r,c);
      rect(ctx,mid+4,y+24,6,1,tick%2?color:"#ffdfae");
      return;
    }
    if(id==="hockey"||id==="roulette"||id==="blackjack") {
      rect(ctx,x+3,y+12,w-6,h-13,"#171528");
      rect(ctx,x+5,y+14,w-10,h-18,color+"34");
      rect(ctx,x+5,y+14,w-10,1,color);
      rect(ctx,x+5,y+h-5,w-10,1,color);
      if(id==="hockey") {
        line(ctx,x+6,y+25,x+w-6,y+25,color+"ae");
        rect(ctx,mid-6,y+15,12,2,"#d8fcff");rect(ctx,mid-6,y+33,12,2,"#d8fcff");
        circ(ctx,mid-6,y+20,3,"#ff83ba");circ(ctx,mid+7,y+30,3,color);
        rect(ctx,mid+Math.round(Math.sin(tick)*6),y+23,2,2,"#fff");
      } else if(id==="roulette") {
        for(const [r,c] of [[10,"#e8a47f"],[8,"#a34c67"],[6,"#392947"],[2,"#fbd66b"]])circ(ctx,mid-5,y+25,r,c);
        circ(ctx,mid-5+Math.cos(tick)*7,y+25+Math.sin(tick)*7,1.3,"#fff");
        rect(ctx,x+26,y+20,7,10,"#477c62");rect(ctx,x+27,y+21,2,7,color);
      } else {
        for(let i=0;i<3;i++) {
          rect(ctx,x+10+i*8,y+18+i%2,5,8,"#eee2cb");
          rect(ctx,x+12+i*8,y+20+i%2,1,2,i%2?"#b5455b":"#443353");
        }
        rect(ctx,mid-5,y+31,10,2,color+"ac");
      }
      return;
    }
    if(id==="mole") {
      rect(ctx,x+5,y+12,w-10,19,"#80536d");
      for(let i=0;i<9;i++) {
        const a=x+12+i%3*8,b=y+16+Math.floor(i/3)*5;
        circ(ctx,a,b,2.4,"#2b1c34");
        if(i===tick%9)rect(ctx,a-1,b-2,3,3,color);
      }
      return;
    }
    if(id==="slots") {
      for(let i=0;i<3;i++) {
        rect(ctx,x+8+i*9,y+15,7,12,"#c9b0cb");
        rect(ctx,x+9+i*9,y+18+(tick+i)%4,5,4,i===1?"#fee440":"#f15bb5");
      }
      rect(ctx,x+w-2,y+21,3,14,"#d7a2c6");
      circ(ctx,x+w-1,y+20,2.5,"#ff2a54");
      return;
    }
    const stripe=id==="maze"||id==="snake"||id==="fruit"?"#fee440":id==="invaders"||id==="plinko"?"#00f5d4":"#9b5de5";
    rect(ctx,x+1,y+h-13,2,7,stripe);
    rect(ctx,x+w-3,y+h-16,2,6,stripe+"ac");
    if(id==="hoops") {
      rect(ctx,mid-8,y+14,16,6,"#514462");
      line(ctx,mid-5,y+20,mid+5,y+20,"#ff865a",2);
      line(ctx,mid-5,y+21,mid-3,y+27,"#f1d8e6");line(ctx,mid+5,y+21,mid+3,y+27,"#f1d8e6");
    } else if(id==="mines") {
      rect(ctx,x+9,y+14,w-18,14,"#81728f");
      for(let i=0;i<15;i++)rect(ctx,x+11+i%5*4,y+16+Math.floor(i/5)*4,3,3,i===tick%15?color:"#bdacc7");
    } else if(id==="fruit") {
      circ(ctx,x+13,y+22,4,"#ff6d8d");circ(ctx,x+21,y+21,5,"#c79ce9");circ(ctx,x+28,y+23,3,"#ffbe72");
    }
  }
  function avatar(ctx,p) {
    const x=Math.round(p.x), y=Math.round(p.y);
    const step=p.moving?Math.floor(p.walk*11)%4:0;
    rect(ctx,x-9,y+3,18,5,"#0a0817a1");
    rect(ctx,x-7,y-14,14,15,"#101021");
    rect(ctx,x-5,y-17,10,4,"#9e7ad9");
    rect(ctx,x-6,y-15,12,4,"#d1a7f9");
    rect(ctx,x-4,y-12,9,5,"#ffd0a5");
    if (p.dir!=="up") rect(ctx,x+(p.dir==="left"?-4:2),y-11,1,2,"#2c1733");
    else rect(ctx,x-4,y-13,9,5,"#76579d");
    rect(ctx,x-6,y-7,12,8,"#7859c9");
    rect(ctx,x-4,y-7,8,7,"#bc8bf7");
    rect(ctx,x-2,y-6,4,4,"#6ff6e4");
    rect(ctx,x-7,y-5,2,4,"#f4af99"); rect(ctx,x+5,y-5,2,4,"#f4af99");
    rect(ctx,x-5,y+step%2,4,4,"#ece4fa"); rect(ctx,x+1,y+(step>>1),4,4,"#ece4fa");
  }
  function prompt(ctx,g,time) {
    const x = g.x+(g.w||size(g).w)/2, y=g.y-11;
    const title=g.id==="exchange"?"[E] ŽETONY":g.cost?"[E] HRÁT  ·  "+g.cost+" Ž":"[E] HRÁT  ·  SÁZKA";
    const w=g.id==="exchange"?72:104;
    rect(ctx,x-w/2,y-7,w,14,"#120e20");
    ctx.strokeStyle=g.color||"#fbd66b"; ctx.strokeRect(x-w/2+.5,y-7+.5,w-1,13);
    label(ctx,title,x,y,8,Math.sin(time*5)>-.3?"#f5fff6":"#a7d6c6","center");
  }
  Arcade.createHall = (canvas, onNear, sound) => {
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    const art = document.createElement("canvas");
    art.width=720; art.height=440;
    floor(art.getContext("2d"));
    const p = {x:360,y:226,dir:"down",walk:0,moving:false};
    let cameraX=0,cameraY=0;
    function resize() {
      const {width,height}=canvas.getBoundingClientRect();
      if(!width||!height)return;
      const scale=Math.min(Math.max(width/720,height/440),height/260,width/200);
      canvas.width=Math.round(width/scale);
      canvas.height=Math.round(height/scale);
      ctx.imageSmoothingEnabled=false;
    }
    new ResizeObserver(resize).observe(canvas);
    const blockers = [...games.map(g=>({...g,...size(g)})),...walls,exchange];
    let near = null;
    let foot = 0;
    function collision(x,y) {
      return x<26||x>694||y<38||y>410||blockers.some(b => x+5>b.x&&x-5<b.x+b.w&&y+4>b.y&&y-6<b.y+b.h);
    }
    function step(dt,keys) {
      const dx=Number(keys.has("ArrowRight")||keys.has("KeyD"))-Number(keys.has("ArrowLeft")||keys.has("KeyA"));
      const dy=Number(keys.has("ArrowDown")||keys.has("KeyS"))-Number(keys.has("ArrowUp")||keys.has("KeyW"));
      const speed=(dx&&dy?96:136)*dt;
      const beforeX=p.x,beforeY=p.y;
      if(dx&&!collision(p.x+dx*speed,p.y)) p.x+=dx*speed;
      if(dy&&!collision(p.x,p.y+dy*speed)) p.y+=dy*speed;
      p.moving=beforeX!==p.x||beforeY!==p.y;
      if (dx||dy) p.dir=dy?(dy>0?"down":"up"):(dx>0?"right":"left");
      if (p.moving) {
        p.walk+=dt;
        foot-=dt;
        if(foot<=0) { sound.play("step");foot=.23; }
      }
      const interactive=[...games,exchange];
      let best=null, dist=21;
      for(const g of interactive) {
        const {w,h}=g.w?g:size(g);
        const d=Math.hypot(p.x-clamp(p.x,g.x,g.x+w),p.y-clamp(p.y,g.y,g.y+h));
        if(d<dist) { best=g;dist=d; }
      }
      const region=layouts.findIndex(r=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h);
      near=best;
      onNear(near,region>=0?zones[region]:null);
    }
    function draw(time) {
      cameraX=canvas.width>=720?Math.round((720-canvas.width)/2):Math.round(clamp(p.x-canvas.width/2,0,720-canvas.width));
      cameraY=canvas.height>=440?Math.round((440-canvas.height)/2):Math.round(clamp(p.y-canvas.height/2,0,440-canvas.height));
      ctx.save();
      ctx.translate(-cameraX,-cameraY);
      ctx.drawImage(art,0,0);
      for(const game of games) cabinet(ctx,game,time,game===near);
      avatar(ctx,p);
      if(near) prompt(ctx,near,time);
      ctx.restore();
    }
    return {
      step,draw,
      near:()=>near,
      hit(x,y) { x+=cameraX;y+=cameraY;return [...games,exchange].find(g => {
        const {w,h}=g.w?g:size(g);
        return x>=g.x-2&&x<=g.x+w+2&&y>=g.y-2&&y<=g.y+h+2;
      }); },
    };
  };
})();
