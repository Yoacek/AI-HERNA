"use strict";

(() => {
  const {engines,rect,circ,line,label,pixel,background,scenery,stamp,clamp,random,pick,shuffle,Particles}=Arcade;
  const mint="#69f8d7", pink="#ff80ba", gold="#ffdc72", white="#f7eaff";
  const directions={
    ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],
    ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],
  };
  const cardinal=[[1,0],[-1,0],[0,1],[0,-1]];
  const horizontal=keys=>Number(keys.has("ArrowRight")||keys.has("KeyD"))-Number(keys.has("ArrowLeft")||keys.has("KeyA"));

  function foundry(ctx) {
    rect(ctx,0,0,640,480,"#251c31");
    for(let y=0;y<480;y+=24)for(let x=-24+(y%48);x<640;x+=48) {
      rect(ctx,x,y,46,22,"#302437");rect(ctx,x+1,y+1,43,2,"#473145");
    }
    rect(ctx,62,48,516,406,"#161827");
    for(let y=51;y<454;y+=50)for(let x=64;x<577;x+=64){
      rect(ctx,x,y,61,46,"#1b1c2b");rect(ctx,x+2,y+2,57,1,"#30303d");rect(ctx,x+4,y+4,2,2,"#44374a");
    }
    // Riveted gantries, ceramic power conduits and striped safety plates.
    for(const x of [36,582]) {
      rect(ctx,x,42,22,416,"#654453");rect(ctx,x+2,43,4,413,"#a16b68");rect(ctx,x+8,43,9,413,"#392c40");
      for(let y=50;y<451;y+=35){
        rect(ctx,x-4,y,31,9,"#352b3e");rect(ctx,x-3,y+1,29,2,"#c28b77");rect(ctx,x,y+4,3,3,"#806275");rect(ctx,x+19,y+4,3,3,"#806275");
      }
      for(let y=80;y<442;y+=126) {
        rect(ctx,x-7,y,34,32,"#151827");rect(ctx,x-5,y+2,30,27,"#96705e");
        for(let j=0;j<20;j+=5){rect(ctx,x-2,y+5+j,23,3,"#422e37");rect(ctx,x,y+6+j,19,1,"#e49566");}
      }
    }
    for(const y of [41,455]) {
      rect(ctx,54,y,532,7,"#754757");rect(ctx,55,y,530,2,"#dd9b88");
      for(let x=69;x<573;x+=19)rect(ctx,x,y+3,4,3,"#382b3e");
    }
    rect(ctx,180,8,280,27,"#181726");rect(ctx,183,9,274,2,"#bd7f85");
    label(ctx,"NEONOVÉ CIHLY",320,23,17,"#ffb0ac","center");
  }
  function lunarSurface(ctx) {
    rect(ctx,0,0,640,480,"#111627");
    for(let i=0;i<140;i++)rect(ctx,(i*97+i*i*3)%639,(i*i*31+i*19)%432,i%13?1:3,1,i%4?"#746583":"#b9add4");
    // Shade the planet in bands with a clean pixel limb.
    for(let y=-46;y<=46;y++){
      const w=Math.round(Math.sqrt(46*46-y*y));
      const color=["#a27e95","#896881","#755874","#624b6c","#4e4260","#423754"][Math.min(5,Math.floor((46+y)/16))];
      rect(ctx,505-w,113+y,w*2,1,color);
    }
    for(let i=0;i<155;i++) {
      const y=(i*17)%80-40,half=Math.floor(Math.sqrt(46*46-y*y));
      rect(ctx,505-half+(i*29)%(half+1),113+y,Math.min(half,3+i%11),1,"#d1a5ad30");
    }
    for(let x=0;x<640;x+=3) {
      const rear=355+Math.sin(x*.022)*19+Math.sin(x*.061)*6;
      const front=386+Math.sin(x*.03+.8)*13+Math.sin(x*.11)*4;
      rect(ctx,x,rear,3,480-rear,"#35304a");rect(ctx,x,rear,3,2,"#68516a");
      rect(ctx,x,front,3,480-front,"#222439");rect(ctx,x,front+4,3,2,"#433a50");
    }
    for(let x=0;x<640;x+=26){
      rect(ctx,x,445,24,35,"#434253");rect(ctx,x,446,24,2,"#8d7783");rect(ctx,x+2,452,20,19,"#292c40");
      rect(ctx,x+4,455,14,2,x%3?"#535267":"#ba8b7b");rect(ctx,x+19,467,2,2,"#7e7385");
    }
  }
  function garden(ctx) {
    rect(ctx,0,0,640,480,"#14282b");
    for(let i=0;i<600;i++){
      const x=(i*53+i*i)%640,y=(i*29+i*i*5)%480;
      rect(ctx,x,y,3+i%12,2,"#28403b");
    }
    // Ferns lean in over the stonework around the playfield.
    for(let i=0;i<52;i++){
      const x=i%2?7+(i*19)%44:590+(i*17)%46,y=(i*47)%478;
      for(let j=0;j<9;j++){
        rect(ctx,x+j,y-j*2,2,4,"#527760");rect(ctx,x+j-5,y-j*2-3,6,3,"#366853");
        rect(ctx,x+j+1,y-j*2-5,6,3,"#598361");
      }
    }
    rect(ctx,53,47,534,374,"#101a23");rect(ctx,56,50,528,368,"#677c65");
    for(let y=0;y<18;y++)for(let x=0;x<26;x++){
      const ax=60+x*20,ay=54+y*20;
      rect(ctx,ax,ay,20,20,(x+y)%2?"#1b3337":"#203b3d");rect(ctx,ax+2,ay+2,2,1,"#36504b");
      if((x*13+y*7)%7===2)rect(ctx,ax+12,ay+14,4,1,"#345047");
    }
    for(const x of [53,577])for(const y of [47,411]){
      rect(ctx,x,y,10,10,"#a99a78");rect(ctx,x+2,y+2,6,6,"#536f64");rect(ctx,x+3,y+3,3,3,"#b7dca3");
    }
    label(ctx,"HAD",320,26,21,"#c0f6b6","center");
  }

  engines.maze=api=>{
    const W=25,H=19,T=20,X=70,Y=48;
    const islands=[
      [2,2,4,2],[8,2,3,2],[14,2,3,2],[19,2,4,2],
      [2,5,2,4],[5,5,5,2],[11,2,3,2],[15,5,5,2],[21,5,2,4],
      [5,8,2,3],[8,8,3,1],[14,8,3,1],[18,8,2,3],
      [2,10,2,4],[21,10,2,4],[8,10,3,2],[14,10,3,2],
      [5,12,2,3],[18,12,2,3],[8,13,3,2],[14,13,3,2],
      [2,15,2,2],[5,16,5,1],[11,16,3,1],[15,16,5,1],[21,15,2,2],
    ];
    const wall=(x,y)=>x<=0||x>=W-1||y<=0||y>=H-1||islands.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h);
    const id=(x,y)=>y*W+x;
    const valid=(p,d)=>!wall(p.x+d[0],p.y+d[1]);
    const actors=[
      {x:12,y:9,color:"#ff5679"},{x:11,y:9,color:"#fd9fd3"},
      {x:13,y:9,color:"#68f9fb"},{x:12,y:10,color:"#ffad66"},
    ];
    const p={x:12,y:15,dir:[0,0],want:[0,0]};
    let dots, round=1,lives=3,score=0, power=0, wait=0, move=0, enemyMove=0, immune=0, fruit=0, fruitOffered=false, started=false;
    const slots=[[1,1],[23,1],[1,17],[23,17]];
    const pellets=new Set(slots.map(([x,y])=>id(x,y)));
    function report() { api.score(score);api.status("Skóre "+score,"Životy "+lives,"Úroveň "+round,power>0?"Lov duchů":"Tečky "+dots.size); }
    function resetActors() {
      Object.assign(p,{x:12,y:15,dir:[0,0],want:[0,0]});
      actors.forEach((g,i)=>Object.assign(g,{x:11+i%3,y:9+Math.floor(i/3),dir:[0,-1],sleep:i*.32}));
      move=0;enemyMove=0;power=0;immune=1.5;wait=.35;started=false;
    }
    function reset() {
      dots=new Set();
      for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) {
        if(!wall(x,y)&&!(y===9&&x>=11&&x<=13)) dots.add(id(x,y));
      }
      fruit=0;fruitOffered=false;
      resetActors();report();
    }
    reset();
    function distances(tx,ty) {
      const field=new Int16Array(W*H).fill(999);
      const queue=[id(tx,ty)];
      field[queue[0]]=0;
      for(let i=0;i<queue.length;i++) {
        const pos=queue[i],x=pos%W,y=(pos-x)/W;
        for(const [a,b] of cardinal) {
          const n=id(x+a,y+b);
          if(!wall(x+a,y+b)&&field[n]===999) {field[n]=field[pos]+1;queue.push(n);}
        }
      }
      return field;
    }
    function contact() {
      for(const g of actors) {
        if(g.sleep>0||g.x!==p.x||g.y!==p.y) continue;
        if(power>0) {
          score+=200;g.x=12;g.y=9;g.sleep=3;api.snd.play("point");report();
        } else if(immune<=0) {
          lives--;api.snd.play("miss");
          if(!lives) api.finish(score);
          else resetActors();
          report();
          return true;
        }
      }
      return false;
    }
    function playerStep() {
      if(valid(p,p.want)) p.dir=p.want;
      if(valid(p,p.dir)) {p.x+=p.dir[0];p.y+=p.dir[1];}
      const i=id(p.x,p.y);
      if(dots.delete(i)) {
        const special=pellets.has(i);
        score+=special?55:10;
        if(special) {power=7;api.snd.play("coin");}
        else api.snd.tone(185+(score%4)*19,.05,"square",.019);
        if(dots.size<145&&!fruitOffered) {fruitOffered=true;fruit=12;}
      }
      if(fruit>0&&p.x===12&&p.y===9) {fruit=0;score+=180;api.snd.play("point");}
      if(!dots.size) {round++;score+=350;api.snd.play("win");reset();}
      report();
    }
    function enemyStep() {
      const field=distances(p.x,p.y);
      actors.forEach((g,i)=>{
        if(g.sleep>0) return;
        const paths=cardinal.filter(d=>valid(g,d));
        const forward=paths.filter(d=>d[0]!==-g.dir[0]||d[1]!==-g.dir[1]);
        const choices=forward.length?forward:paths;
        const force=power>0?-1:1;
        const weight=d=>force*field[id(g.x+d[0],g.y+d[1])];
        g.dir=(power<=0&&Math.random()<.14+i*.095)?pick(choices):choices.sort((a,b)=>weight(a)-weight(b))[0];
        g.x+=g.dir[0];g.y+=g.dir[1];
      });
    }
    return {
      key(code){
        if(!directions[code])return;
        p.want=directions[code];started=true;
      },
      update(dt) {
        if(!started)return;
        if(wait>0) {wait-=dt;return;}
        power=Math.max(0,power-dt);immune-=dt;fruit-=dt;
        for(const g of actors)g.sleep-=dt;
        move+=dt;enemyMove+=dt;
        const speed=Math.max(.083,.138-round*.004),ghostSpeed=(power>0?1.56:1)*Math.max(.093,.226-round*.012);
        if(move>=speed) {move-=speed;playerStep();if(contact())return;}
        if(enemyMove>=ghostSpeed) {enemyMove-=ghostSpeed;enemyStep();contact();}
      },
      draw(ctx,t) {
        background(ctx,"#100c20");
        label(ctx,"DUCHOBĚŽEC",320,25,18,gold,"center");
        rect(ctx,X,Y,W*T,H*T,"#070b1a");
        for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
          const ax=X+x*T,ay=Y+y*T;
          if(wall(x,y)) {
            rect(ctx,ax,ay,T,T,"#161a57");
            rect(ctx,ax+2,ay+2,T-4,2,"#333a79");
            rect(ctx,ax+3,ay+5,2,2,"#595f9b");
            const tint="#8396ff";
            if(!wall(x-1,y))rect(ctx,ax+2,ay,1,T,tint);
            if(!wall(x+1,y))rect(ctx,ax+T-3,ay,1,T,tint);
            if(!wall(x,y-1))rect(ctx,ax,ay+2,T,1,tint);
            if(!wall(x,y+1))rect(ctx,ax,ay+T-3,T,1,tint);
          } else if(dots.has(id(x,y))) {
            const big=pellets.has(id(x,y));
            if(!big||Math.sin(t*9)>.0) rect(ctx,ax+(big?6:9),ay+(big?6:9),big?8:3,big?8:3,big?gold:"#ffc1b8");
          }
        }
        if(fruit>0)pixel(ctx,"fruit",X+12*T+2,Y+9*T+2,2,pink);
        for(const g of actors) {
          const ax=X+g.x*T,ay=Y+g.y*T;
          const c=power<=0||g.sleep>0?g.color:power<2&&Math.sin(t*21)>0?white:"#4f66ff";
          if(g.sleep<=0) {
            rect(ctx,ax+5,ay+2,10,3,c);rect(ctx,ax+3,ay+5,14,12,c);
            for(let k=0;k<3;k++)rect(ctx,ax+3+k*5,ay+17,3,2,c);
          }
          for(const ex of [5,11]) {
            rect(ctx,ax+ex,ay+7,4,5,white);
            rect(ctx,ax+ex+1+g.dir[0],ay+9+g.dir[1],2,2,"#222746");
          }
        }
        if(!started||immune<=0||Math.sin(t*16)>-.4) {
          const ax=X+p.x*T+10,ay=Y+p.y*T+10;
          const d=Math.atan2(p.dir[1],p.dir[0]),mouth=.15+Math.abs(Math.sin(t*16))*.57;
          ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(ax,ay);
          ctx.arc(ax,ay,8,d+mouth,d+Math.PI*2-mouth);ctx.fill();
        }
        if(!started) label(ctx,"ŠIPKAMI SE ROZBĚHNEŠ",320,451,13,mint,"center");
        else label(ctx,"ÚROVEŇ "+round,320,451,13,"#b5a3d8","center");
      },
    };
  };

  engines.bricks=api=>{
    const backdrop=scenery(foundry);
    const wall={l:62,r:578,t:48,b:454};
    const palette=["#fe78ac","#ff9773","#fbd46f","#9cec84","#62ebdf","#78a0fa"];
    const bits=new Particles();
    let paddle=320,target=null,width=98,balls=[],bricks=[],drops=[],bolts=[],life=3,score=0,level=1,laser=0,cool=0,serve=true;
    const colors={E:mint,M:"#ac9dff",S:gold,L:pink};
    function stage() {
      bricks=[];
      for(let j=0;j<6;j++)for(let i=0;i<10;i++) {
        if(level>1&&(j*3+i*5+level)%11===0) continue;
        const hp=j===0?3:j<3?2:1;
        bricks.push({x:wall.l+11+i*50,y:76+j*22,w:44,h:16,hp,max:hp,c:palette[j]});
      }
      serve=true; balls=[];bolts=[];drops=[];width=98;laser=0;
    }
    stage();
    function report() {api.score(score);api.status("Skóre "+score,"Životy "+life,"Úroveň "+level,serve?"Mezerník / klik · servis":laser>0?"LASER":"");}
    report();
    function launch() {
      if(serve) {
        serve=false;balls.push({x:paddle,y:410,vx:random(-110,110),vy:-263-level*13});api.snd.play("shoot");report();return;
      }
      if(laser>0&&cool<=0) {
        cool=.22;bolts.push({x:paddle-width/2+7,y:420},{x:paddle+width/2-7,y:420});api.snd.play("shoot");
      }
    }
    function hurt(b) {
      b.hp--;score+=b.hp?12:45;api.snd.play(b.hp?"hit":"point");
      if(!b.hp) {
        bits.burst(b.x+b.w/2,b.y+b.h/2,b.c,9);
        if(Math.random()<.22)drops.push({x:b.x+b.w/2,y:b.y,kind:pick(["E","M","S","L"])});
      }
    }
    function bonus(kind) {
      if(kind==="E")width=Math.min(170,width+31);
      if(kind==="S")for(const ball of balls) {ball.vx*=.73;ball.vy*=.73;}
      if(kind==="M"&&balls.length<6) {
        const b=balls[0];
        if(b)balls.push({...b,vx:b.vx-105},{...b,vx:b.vx+105});
      }
      if(kind==="L")laser=22;
      api.snd.play("coin");
    }
    function advance(b,dt) {
      const oldX=b.x, oldY=b.y, r=5;
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x-r<wall.l){b.x=wall.l+r;b.vx=Math.abs(b.vx);api.snd.play("hit");}
      if(b.x+r>wall.r){b.x=wall.r-r;b.vx=-Math.abs(b.vx);api.snd.play("hit");}
      if(b.y-r<wall.t){b.y=wall.t+r;b.vy=Math.abs(b.vy);api.snd.play("hit");}
      if(b.vy>0&&oldY+r<=424&&b.y+r>=424&&Math.abs(b.x-paddle)<width/2+r) {
        b.y=424-r;
        const speed=clamp(Math.hypot(b.vx,b.vy)*1.034,215,525);
        const angle=clamp((b.x-paddle)/(width/2),-1,1)*1.04;
        b.vx=speed*Math.sin(angle);b.vy=-speed*Math.cos(angle);api.snd.play("hit");
      }
      for(const q of bricks) {
        if(!q.hp||b.x+r<=q.x||b.x-r>=q.x+q.w||b.y+r<=q.y||b.y-r>=q.y+q.h) continue;
        if(oldY+r<=q.y) {b.y=q.y-r;b.vy=-Math.abs(b.vy);}
        else if(oldY-r>=q.y+q.h) {b.y=q.y+q.h+r;b.vy=Math.abs(b.vy);}
        else if(oldX<q.x) {b.x=q.x-r;b.vx=-Math.abs(b.vx);}
        else {b.x=q.x+q.w+r;b.vx=Math.abs(b.vx);}
        hurt(q);break;
      }
    }
    return {
      move(p){target=p.x;},down(p){target=p.x;launch();},
      key(code){if(code==="Space")launch();},
      update(dt) {
        const dx=horizontal(api.keys);
        if(dx) {target=null;paddle+=dx*450*dt;}
        if(target!==null)paddle+=clamp(target-paddle,-980*dt,980*dt);
        paddle=clamp(paddle,wall.l+width/2,wall.r-width/2);
        laser-=dt;cool-=dt;
        for(const b of balls) {
          const count=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vy)*dt/3));
          for(let sub=0;sub<count;sub++)advance(b,dt/count);
        }
        balls=balls.filter(b=>b.y<474);
        for(const bolt of bolts) {
          bolt.y-=570*dt;
          const b=bricks.find(b=>b.hp&&bolt.x>=b.x&&bolt.x<=b.x+b.w&&bolt.y<=b.y+b.h);
          if(b){hurt(b);bolt.y=0;}
        }
        bolts=bolts.filter(b=>b.y>48);
        for(const d of drops) {
          d.y+=112*dt;
          if(d.y>421&&d.y<439&&Math.abs(d.x-paddle)<width/2+9){bonus(d.kind);d.y=500;}
        }
        drops=drops.filter(d=>d.y<454);
        if(bricks.every(b=>!b.hp)) {level++;score+=400;api.snd.play("win");stage();}
        if(!serve&&!balls.length) {
          life--;api.snd.play("miss");
          if(!life){report();api.finish(score);return;}
          serve=true;width=98;laser=0;drops=[];
        }
        bits.tick(dt);report();
      },
      draw(ctx,t) {
        ctx.drawImage(backdrop,0,0);
        for(const b of bricks)if(b.hp) {
          rect(ctx,b.x+2,b.y+3,b.w,b.h,"#0f1020");rect(ctx,b.x,b.y+2,b.w,b.h-4,b.c);
          rect(ctx,b.x+2,b.y,b.w-4,b.h,b.c);rect(ctx,b.x+3,b.y+1,b.w-6,2,"#fff3d4a0");
          rect(ctx,b.x+2,b.y+10,b.w-4,5,"#49203b66");rect(ctx,b.x+6,b.y+5,23,5,"#27213c75");
          for(let i=0;i<b.hp;i++)rect(ctx,b.x+8+i*6,b.y+6,4,2,"#fff2cd");
          rect(ctx,b.x+35,b.y+5,3,3,"#fff1c8b0");rect(ctx,b.x+36,b.y+6,1,1,"#565064");
        }
        const left=paddle-width/2, color=laser>0?pink:mint;
        rect(ctx,left+3,424,width-6,12,"#4d626f");rect(ctx,left,425,width,4,color);
        rect(ctx,left+8,425,width-16,2,"#e2fff0");rect(ctx,left+17,430,width-34,4,"#243346");
        for(const x of [left+6,left+width-13]){
          rect(ctx,x,431,8,6,"#8b7381");rect(ctx,x+1,437,6,3+Math.floor(t*12)%4,"#fa9969");rect(ctx,x+3,437,2,3,"#fff0ab");
        }
        for(const b of balls){rect(ctx,b.x-b.vx*.019-2,b.y-b.vy*.019-2,5,5,"#81ddd199");rect(ctx,b.x-4,b.y-4,8,8,"#9be9e4");rect(ctx,b.x-3,b.y-3,5,5,white);}
        if(serve) {circ(ctx,paddle,418,5,white);label(ctx,"MEZERNÍK / KLIK · SERVIS",320,331,15,white,"center");}
        drops.forEach(d=>{rect(ctx,d.x-9,d.y-7,18,14,colors[d.kind]);label(ctx,d.kind,d.x,d.y,10,"#21152b","center");});
        bolts.forEach(b=>rect(ctx,b.x-1,b.y,3,11,pink));
        bits.draw(ctx);
      },
    };
  };

  engines.invaders=api=>{
    const backdrop=scenery(lunarSurface);
    const shipArt=[
      "........i........",".......ili.......",".......lwl.......","....p..lwl..p....",
      "...pp.lbbbl.pp...","..ppllbwwwbllpp..",".plllbbbabbblllp.","lllssbbaaabssllll",
      "isppssbaabssppsi","....sslllss......",
    ];
    const shipInks={i:"#b3f6eb",l:"#66cbd3",w:"#efe6cb",b:"#55879f",p:"#ee909a",a:"#263d5a",s:"#36506d"};
    const bits=new Particles();
    const skins=[
      ["0011100","0111110","1101011","1111111","0010100"],
      ["0100010","0011100","0111110","1101011","1111111","1010101"],
      ["0011100","0111110","1011101","1111111","0100010"],
    ];
    let ship=320,aim=null,life=3,score=0,wave=1,phase=1,path=0,invul=0,
      shot=0,enemyShot=0,ufoWait=12,ufo=null,projectiles=[],aliens=[],bunkers=[],touch=false;
    const tint=["#fd8cac","#c3a3fb","#70f7d8"];
    function setup() {
      aliens=[];bunkers=[];projectiles=[];path=0;phase=1;enemyShot=1.8;
      for(let j=0;j<5;j++)for(let i=0;i<10;i++)aliens.push({x:95+i*43,y:69+j*30,style:j%3});
      for(let i=0;i<4;i++)for(let r=0;r<5;r++)for(let c=0;c<11;c++) {
        if((r===0&&(c<2||c>8))||(r>=3&&c>=4&&c<=6))continue;
        bunkers.push({x:97+i*129+c*5,y:349+r*5,hp:2});
      }
    }
    setup();
    function show() {api.score(score);api.status("Skóre "+score,"Životy "+life,"Vlna "+wave);}
    function shoot() {
      if(shot<=0) {shot=.23;projectiles.push({x:ship,y:409,v:-455,enemy:false});api.snd.play("shoot");}
    }
    function sprite(ctx,a,t) {
      skins[a.style].forEach((row,j)=>[...row].forEach((v,i)=>{
        if(v!=="1")return;
        const x=a.x-10+i*3+(j===skins[a.style].length-1?Math.floor(t*5)%2:0),y=a.y+j*3;
        rect(ctx,x,y+2,3,3,"#392c51");rect(ctx,x,y,3,3,tint[a.style]);
        if(j===0||skins[a.style][j-1]?.[i]==="0")rect(ctx,x,y,3,1,"#fff2d6");
        if(j===3&&i>=2&&i<=4)rect(ctx,x,y+1,3,1,"#86456f");
      }));
    }
    show();
    return {
      move(p){if(touch)aim=p.x;},
      down(p){if(p.button===0){aim=p.x;touch=true;shoot();}},
      pointerUp(){touch=false;},cancelPointer(){touch=false;},
      update(dt) {
        shot-=dt;enemyShot-=dt;ufoWait-=dt;invul-=dt;
        const dx=horizontal(api.keys);
        if(dx){aim=null;ship+=dx*350*dt;}
        if(aim!==null)ship+=clamp(aim-ship,-480*dt,480*dt);
        ship=clamp(ship,48,592);
        if(api.keys.has("Space")||touch)shoot();
        if(ufoWait<0&&!ufo){ufo={x:-35};ufoWait=random(15,24);}
        if(ufo){ufo.x+=185*dt;if(ufo.x>679)ufo=null;}
        const motion=(27+wave*8+(50-aliens.length)*2+path*.68)*dt*phase;
        if(aliens.some(a=>a.x+motion>593||a.x+motion<47)) {
          phase*=-1;path+=12;
          for(const a of aliens)a.y+=12;
          api.snd.tone(112+path*.7,.09,"triangle",.024);
        } else for(const a of aliens)a.x+=motion;
        if(aliens.some(a=>a.y>=392)){api.finish(score,"Formace prorazila");return;}
        if(enemyShot<=0&&aliens.length) {
          enemyShot=random(.72,1.3)/Math.min(2.4,1+wave*.14+path*.007);
          const shooter=pick(aliens.filter(a=>!aliens.some(b=>Math.abs(a.x-b.x)<6&&b.y>a.y)));
          projectiles.push({x:shooter.x,y:shooter.y+19,v:177+wave*12,enemy:true});
        }
        for(const b of projectiles) {
          const old=b.y;b.y+=b.v*dt;
          const intersects=(top,bottom)=>Math.min(old,b.y)<=bottom&&Math.max(old,b.y)>=top;
          const shield=bunkers.find(q=>q.hp&&b.x>q.x-2&&b.x<q.x+6&&intersects(q.y,q.y+5));
          if(shield){shield.hp--;b.dead=true;continue;}
          if(b.enemy) {
            if(invul<=0&&Math.abs(b.x-ship)<17&&intersects(410,432)) {
              b.dead=true;life--;invul=1.6;bits.burst(ship,420,pink);api.snd.play("miss");
              if(!life){show();api.finish(score);return;}
            }
          } else {
            const index=aliens.findIndex(a=>Math.abs(a.x-b.x)<14&&intersects(a.y,a.y+18));
            if(index>=0) {
              const [a]=aliens.splice(index,1);
              score+=30+(2-a.style)*15;bits.burst(a.x,a.y+9,tint[a.style],10);
              b.dead=true;api.snd.play("explode");
            } else if(ufo&&Math.abs(b.x-ufo.x)<22&&intersects(35,51)) {
              score+=230;bits.burst(ufo.x,43,pink,23);ufo=null;b.dead=true;api.snd.play("coin");
            }
          }
        }
        projectiles=projectiles.filter(b=>!b.dead&&b.y>23&&b.y<460);
        if(!aliens.length){score+=300;wave++;setup();api.snd.play("win");}
        bits.tick(dt);show();
      },
      draw(ctx,t) {
        ctx.drawImage(backdrop,0,0);
        for(let i=0;i<15;i++)rect(ctx,(i*89)%637,Math.floor(t*9+i*i*23)%392,1,2,"#b7b2c5");
        label(ctx,"ORBITÁLNÍ HLÍDKA",320,24,17,"#90dfff","center");
        line(ctx,32,445,608,445,"#75c6f7",1);
        for(const a of aliens)sprite(ctx,a,t);
        if(ufo){rect(ctx,ufo.x-13,35,26,6,pink);rect(ctx,ufo.x-22,41,44,6,"#ff557e");rect(ctx,ufo.x-15,47,30,3,"#c22f6a");}
        for(const q of bunkers)if(q.hp){
          rect(ctx,q.x,q.y,5,5,q.hp===2?"#5d999a":"#475d72");rect(ctx,q.x,q.y,4,1,q.hp===2?"#acdebd":"#848391");
        }
        if(invul<=0||Math.sin(t*21)>0) {
          for(const dx of [-8,5]){
            rect(ctx,ship+dx,426,5,6+Math.floor(t*18)%5,"#f59685");rect(ctx,ship+dx+1,427,3,5,"#ffe5ab");
          }
          stamp(ctx,shipArt,ship-17,409,2,shipInks);
        }
        for(const b of projectiles)rect(ctx,b.x-1,b.y,3,9,b.enemy?pink:mint);
        bits.draw(ctx);
      },
    };
  };

  engines.snake=api=>{
    const backdrop=scenery(garden);
    const fruitArt=["....lg..","...sl...","..rprr..",".phrrrs.","phhrrrss","prrrrrss",".rrrsrs.","..ss.s.."];
    const fruitInks={l:"#a7e790",g:"#549170",s:"#883954",p:"#ff7881",r:"#dd4663",h:"#ffd4a2"};
    const goldenInks={...fruitInks,s:"#a46a45",p:"#ffdd80",r:"#f6b353",h:"#fff3b6"};
    const C=26,R=18,T=20,L=60,U=54;
    const parts=[{x:12,y:9},{x:11,y:9},{x:10,y:9}];
    let dir=[1,0],want=dir,apple,golden=null,clock=0,score=0,eaten=0,started=false,ended=false;
    function empty() {
      const options=[];
      for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(!parts.some(p=>p.x===x&&p.y===y)&&
        (!apple||x!==apple.x||y!==apple.y)&&(!golden||x!==golden.x||y!==golden.y))options.push({x,y});
      return pick(options);
    }
    apple=empty();
    function updateText() {api.score(score);api.status("Skóre "+score,"Délka "+parts.length,golden?"Zlaté ovoce · "+Math.ceil(golden.time)+" s":"");}
    updateText();
    return {
      key(code) {
        const d=directions[code];if(!d)return;
        if(!started){if(d[0]!==-dir[0]||d[1]!==-dir[1])want=d;started=true;}
        else if(d[0]!==-dir[0]||d[1]!==-dir[1])want=d;
      },
      update(dt) {
        if(!started||ended)return;
        clock+=dt;
        if(golden){golden.time-=dt;if(golden.time<=0)golden=null;}
        const pace=Math.max(.056,.179-eaten*.006);
        if(clock<pace){updateText();return;}
        clock-=pace;dir=want;
        const x=parts[0].x+dir[0],y=parts[0].y+dir[1];
        const eat=apple&&x===apple.x&&y===apple.y;
        const jackpot=golden&&x===golden.x&&y===golden.y;
        const growth=!!(eat||jackpot);
        if(x<0||y<0||x>=C||y>=R||parts.slice(0,growth?parts.length:-1).some(p=>p.x===x&&p.y===y)) {
          ended=true;api.finish(score,"Konec hada");return;
        }
        parts.unshift({x,y});
        if(growth) {
          score+=jackpot?260:100;eaten++;
          if(eat){apple=null;apple=empty();}
          if(jackpot)golden=null;
          if(eaten%4===0&&!golden){const place=empty();if(place)golden={...place,time:6};}
          api.snd.play(jackpot?"coin":"point");
          if(!apple&&parts.length===C*R){api.finish(score,"Zaplněná aréna!",true);return;}
        } else parts.pop();
        updateText();
      },
      draw(ctx,t) {
        ctx.drawImage(backdrop,0,0);
        for(const [i,p] of parts.entries()) {
          const x=L+p.x*T,y=U+p.y*T;
          const c=i%2?"#58bc91":"#78d39a";
          rect(ctx,x+2,y+4,16,15,"#123c3d");rect(ctx,x+1,y+4,18,11,c);rect(ctx,x+4,y+1,12,16,c);
          rect(ctx,x+4,y+2,10,2,"#bce3a2");rect(ctx,x+6,y+5,3,3,"#439783");rect(ctx,x+9,y+8,3,3,"#439783");
          if(!i) {
            for(const side of [-1,1]){
              const ex=x+8+dir[0]*4+dir[1]*5*side,ey=y+8+dir[1]*4+dir[0]*5*side;
              rect(ctx,ex,ey,5,5,"#ffdf96");rect(ctx,ex+1+dir[0],ey+1+dir[1],2,3,"#233b3d");
            }
          }
        }
        if(apple)stamp(ctx,fruitArt,L+apple.x*T+2,U+apple.y*T+2,2,fruitInks);
        if(golden&&Math.sin(t*12)>-.5)stamp(ctx,fruitArt,L+golden.x*T+2,U+golden.y*T+2,2,goldenInks);
        label(ctx,started?"JABLKO +100    ZLATÉ OVOCE +260":"STISKNI SMĚROVOU KLÁVESU",320,447,14,white,"center");
      },
    };
  };

  engines.blocks=api=>{
    const types=[
      {c:"#70e9f9",p:[[0,1],[1,1],[2,1],[3,1]]},{c:"#fbe575",p:[[0,0],[1,0],[0,1],[1,1]]},
      {c:"#c29bfc",p:[[1,0],[0,1],[1,1],[2,1]]},{c:"#ff786c",p:[[0,0],[1,0],[1,1],[2,1]]},
      {c:"#8bea89",p:[[1,0],[2,0],[0,1],[1,1]]},{c:"#79a4fb",p:[[0,0],[0,1],[1,1],[2,1]]},
      {c:"#ffaf69",p:[[2,0],[0,1],[1,1],[2,1]]},
    ];
    const rows=Array.from({length:20},()=>Array(10).fill(null));
    const bits=new Particles(),T=20,L=156,U=40;
    let bag=[],falling,next,clock=0,lock=0,lines=0,level=1,score=0,combo="",over=false;
    function drawBag() { if(!bag.length)bag=shuffle([...types]);return bag.pop(); }
    const cells=(p,x,y)=>p.map(([u,v])=>[x+u,y+v]);
    const blocked=(p,x,y)=>cells(p,x,y).some(([a,b])=>a<0||a>=10||b>=20||(b>=0&&rows[b][a]));
    function spawn() {
      const type=next||drawBag();
      falling={type,p:type.p,x:3,y:-1};
      next=drawBag();clock=0;lock=0;
      if(blocked(falling.p,falling.x,falling.y)){over=true;api.finish(score,"Věž dosáhla stropu");}
    }
    function status(){api.score(score);api.status("Skóre "+score,"Úroveň "+level,"Řádky "+lines,combo);}
    spawn();status();
    function shift(x,y) {
      if(!blocked(falling.p,falling.x+x,falling.y+y)) {
        falling.x+=x;falling.y+=y;
        return true;
      }
      return false;
    }
    function rotate(reverse) {
      if(falling.type===types[1])return;
      const n=falling.type===types[0]?3:2;
      const p=falling.p.map(([x,y])=>reverse?[y,n-x]:[n-y,x]);
      for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[0,-2]]) {
        if(!blocked(p,falling.x+dx,falling.y+dy)){falling.p=p;falling.x+=dx;falling.y+=dy;api.snd.play("tick");return;}
      }
    }
    function place() {
      const points=cells(falling.p,falling.x,falling.y);
      if(points.some(([,y])=>y<0)) {over=true;api.finish(score,"Věž dosáhla stropu");return;}
      for(const [x,y] of points)rows[y][x]=falling.type.c;
      let removed=0;
      for(let y=19;y>=0;y--)if(rows[y].every(Boolean)) {
        for(let x=0;x<10;x++)bits.burst(L+x*T+10,U+y*T+10,rows[y][x],3);
        rows.splice(y,1);rows.unshift(Array(10).fill(null));y++;removed++;
      }
      if(removed) {
        score+=[0,100,300,500,800][removed]*level;
        lines+=removed;level=Math.floor(lines/10)+1;
        combo=["","Single","Double","Triple","Tetris"][removed];api.snd.play(removed===4?"win":"point");
      } else {combo="";api.snd.play("hit");}
      spawn();status();
    }
    function cell(ctx,x,y,color,ghost=false) {
      if(y<0)return;
      const ax=L+x*T,ay=U+y*T;
      rect(ctx,ax+1,ay+1,18,18,color+(ghost?"30":""));
      rect(ctx,ax+2,ay+2,16,3,ghost?color+"65":"#ffffff76");
      if(!ghost){
        rect(ctx,ax+2,ay+15,16,3,"#110c2275");rect(ctx,ax+3,ay+5,2,9,"#fff4dc66");
        rect(ctx,ax+6,ay+6,8,8,"#40275144");rect(ctx,ax+7,ay+7,6,2,"#fff3d884");
      }
    }
    return {
      key(code,repeat) {
        if(over)return;
        if(code==="ArrowLeft"||code==="KeyA")shift(-1,0);
        if(code==="ArrowRight"||code==="KeyD")shift(1,0);
        if(!repeat&&(code==="ArrowUp"||code==="KeyX"||code==="KeyW"||code==="KeyZ"))rotate(code==="KeyZ");
        if(!repeat&&code==="Space") {
          while(shift(0,1))score+=2;
          place();
        }
      },
      update(dt) {
        if(over)return;
        clock+=dt;bits.tick(dt);
        const down=api.keys.has("ArrowDown")||api.keys.has("KeyS");
        const pace=down?.052:Math.max(.08,.69*Math.pow(.84,level-1));
        if(clock>=pace){clock=0;if(shift(0,1)&&down){score++;status();}}
        if(blocked(falling.p,falling.x,falling.y+1)) {
          lock+=dt;
          if(lock>=.43)place();
        } else lock=0;
      },
      draw(ctx) {
        background(ctx,"#130e24");
        rect(ctx,L-4,U-4,208,408,"#695585");
        for(let y=0;y<20;y++)for(let x=0;x<10;x++) {
          rect(ctx,L+x*T,U+y*T,T-1,T-1,"#20182c");
          if(rows[y][x])cell(ctx,x,y,rows[y][x]);
        }
        let y=falling.y;
        while(!blocked(falling.p,falling.x,y+1))y++;
        for(const [x,yy] of cells(falling.p,falling.x,y))cell(ctx,x,yy,falling.type.c,true);
        for(const [x,yy] of cells(falling.p,falling.x,falling.y))cell(ctx,x,yy,falling.type.c);
        rect(ctx,380,42,112,112,"#2c2140");
        label(ctx,"DALŠÍ",436,59,15,white,"center");
        for(const [x,y] of next.p){rect(ctx,400+x*18,84+y*18,16,16,next.c);rect(ctx,402+x*18,85+y*18,12,2,"#ffffff76");}
        label(ctx,"ÚROVEŇ "+level,381,184,15,"#d1aef9");
        label(ctx,"ŘÁDKY "+lines,381,213,15,"#9fe7fb");
        label(ctx,combo.toUpperCase(),381,255,16,gold);
        bits.draw(ctx);
      },
    };
  };

  engines.frog=api=>{
    const T=31,L=72,U=22,W=496;
    const homes=[1,4,7,10,13].map(x=>L+(x+.5)*T);
    const filled=new Set(),bits=new Particles();
    let p,life=3,score=0,round=1,t=0,time=32,hop=0,maxRow=12,fly=0,hold=0,flyTime=0;
    const laneSpeeds=[0,54,-75,59,-91,77,0,-94,124,-69,96,-115,0];
    const colors=["#e37f90","#ffd174","#70d9ee","#b6a2ff"];
    const lanes=[];
    for(let i=1;i<=11;i++)if(i!==6) {
      const river=i<6,number=river?4:3+i%2,gap=W/number;
      lanes[i]=Array.from({length:number},(_,j)=>({
        x:j*gap+14+(i*19)%39,w:river?53+i%3*15:33+i%3*15,type:(i+j)%3,
      }));
    }
    function spawn(){p={x:L+8.5*T,r:12,face:0};time=32;hop=0;maxRow=12;hold=.33;}
    function status(){api.score(score);api.status("Skóre "+score,"Životy "+life,"Kolo "+round,"Čas "+Math.ceil(time)+" s");}
    spawn();status();
    const speed=r=>laneSpeeds[r]*(1+(round-1)*.12);
    const wrap=v=>((v%(W+130))+(W+130))%(W+130)-95;
    const position=(item,r)=>L+wrap(item.x+t*speed(r)+95);
    const submerged=(item,r)=>r<6&&item.type===2&&Math.sin(t*1.4+item.x)> .63;
    function fail() {
      life--;api.snd.play("miss");
      if(!life){hold=999;api.finish(score,"Žábě došly životy");}
      else spawn();
      status();
    }
    function step(code) {
      const d=directions[code];
      if(!d||hop>.065||hold>0)return;
      p.x=clamp(p.x+d[0]*T,L+12,L+W-12);
      p.r=clamp(p.r+d[1],0,12);
      p.face=Math.atan2(d[0],-d[1]);
      if(p.r<maxRow){maxRow=p.r;score+=12;}
      hop=.13;api.snd.tone(250,.075,"triangle",.045,0,390);
    }
    return {
      key:step,
      update(dt) {
        t+=dt;bits.tick(dt);hop-=dt;hold-=dt;flyTime-=dt;
        if(hold>0)return;
        if(flyTime<0){fly=(fly+1)%homes.length;flyTime=3.5;}
        const prior=Math.ceil(time);time-=dt;
        if(Math.ceil(time)!==prior&&time<7)api.snd.play("tick");
        if(time<=0){fail();return;}
        if(p.r===0) {
          const i=homes.findIndex(x=>Math.abs(x-p.x)<17);
          if(i<0||filled.has(i)){fail();return;}
          filled.add(i);score+=170+Math.ceil(time)*3+(i===fly?100:0);
          bits.burst(homes[i],U+18,mint);api.snd.play("point");
          if(filled.size===homes.length){round++;filled.clear();score+=400;api.snd.play("win");}
          spawn();status();return;
        }
        const items=lanes[p.r];
        if(items) {
          const hit=items.find(item=>{
            const x=position(item,p.r);
            return p.x+7>x&&p.x-7<x+item.w&&!submerged(item,p.r);
          });
          if(p.r<6) {
            if(!hit){if(hop<.069)fail();}
            else {
              p.x+=speed(p.r)*dt;
              if(p.x<L+4||p.x>L+W-4)fail();
            }
          } else if(hit)fail();
        }
        status();
      },
      draw(ctx,now) {
        background(ctx,"#111525");
        ctx.save();ctx.beginPath();ctx.rect(L,U,W,T*13);ctx.clip();
        for(let r=0;r<=12;r++) {
          const y=U+r*T;
          rect(ctx,L,y,W,T,r<6?(r%2?"#17486a":"#173e64"):r===6||r===12?"#2d5744":r%2?"#292637":"#302a3b");
          for(let x=L+6;x<L+W;x+=37) {
            if(r>6&&r<12)rect(ctx,x,y+T-2,16,1,"#bfb3db72");
            if(r>0&&r<6)rect(ctx,x+(x+Math.round(t*10))%5,y+7,7,1,"#52c9e76e");
          }
        }
        for(const [i,x] of homes.entries()) {
          rect(ctx,x-21,U,42,29,filled.has(i)?"#66ac75":"#101d34");
          rect(ctx,x-19,U+2,38,3,"#8acfa0");
          if(filled.has(i))pixel(ctx,"frog",x-8,U+8,2,mint);
          if(!filled.has(i)&&i===fly&&Math.sin(now*12)>-.3){rect(ctx,x-5,U+12,10,3,white);rect(ctx,x-2,U+8,4,9,gold);}
        }
        for(let r=1;r<12;r++)for(const item of lanes[r]||[]) {
          const x=position(item,r),y=U+r*T+4;
          if(r<6) {
            if(item.type===2) {
              const down=submerged(item,r);
              for(let i=0;i<3;i++){circ(ctx,x+10+i*20,y+10,9,down?"#214c66":"#538e65");rect(ctx,x+7+i*20,y+6,8,7,down?"#2d6078":"#83bd79");}
            } else {
              rect(ctx,x,y+2,item.w,19,"#805246");rect(ctx,x+2,y+2,item.w-4,4,"#ac8059");
              line(ctx,x+3,y+15,x+item.w-3,y+15,"#5b3739",2);rect(ctx,x+3,y+5,5,11,"#c39369");
            }
          } else {
            const c=colors[(r+item.type)%colors.length];
            rect(ctx,x+3,y+1,item.w-6,20,c);rect(ctx,x+8,y+5,item.w-16,12,item.type===2?"#595271":"#393956");
            rect(ctx,x+5,y-1,9,4,"#110e21");rect(ctx,x+item.w-14,y+18,9,4,"#110e21");
            for(const wheel of [x+4,x+item.w-10])for(const edge of [y-1,y+18])rect(ctx,wheel,edge,7,3,"#151526");
            rect(ctx,x+10,y+6,4,9,"#9adddc");rect(ctx,x+item.w-15,y+6,4,9,"#84bbc7");
            rect(ctx,x+15,y+4,item.w-31,2,"#ffe7c980");
            const light=speed(r)>0?x+item.w-5:x+3;
            rect(ctx,light,y+3,3,4,gold);rect(ctx,light,y+14,3,4,gold);
          }
        }
        ctx.save();ctx.translate(p.x,U+p.r*T+T/2-Math.max(0,Math.sin(hop/.13*Math.PI)*7));ctx.rotate(p.face);
        pixel(ctx,"frog",-8,-8,2,"#8af08f");rect(ctx,-6,-6,2,2,"#23302e");rect(ctx,4,-6,2,2,"#23302e");
        ctx.restore();bits.draw(ctx);ctx.restore();
        rect(ctx,L,438,W*Math.max(0,time)/32,4,time<7?pink:mint);
        label(ctx,"ZÁTOKY "+filled.size+"/5",320,459,14,white,"center");
      },
    };
  };
})();
