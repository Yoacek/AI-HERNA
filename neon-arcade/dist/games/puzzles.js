"use strict";

(() => {
  const {engines,rect,circ,line,label,background,clamp,random,randInt,shuffle,Particles}=Arcade;
  const fruit=[
    ["Třešeň",13,"#ee5078","#a62858"],["Jahoda",17,"#ff6a73","#b63769"],
    ["Hrozny",21,"#a584ef","#654ba3"],["Mandarinka",25,"#f8ae55","#cf6845"],
    ["Pomeranč",31,"#ff9850","#cd5d42"],["Jablko",38,"#ed6381","#9e3f67"],
    ["Hruška",46,"#c1e274","#699a49"],["Broskev",55,"#ffabaa","#e1668a"],
    ["Ananas",64,"#f9d46a","#bd8d49"],["Meloun",77,"#76db93","#3f986f"],
  ];
  function fruitArt(ctx,f,x,y,r,angle=0) {
    const [, ,c,d]=fruit[f], s=r/12;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);
    // Stepped silhouette and face rotate together with the body.
    for(let i=-11;i<=11;i++) {
      let w=Math.max(2,Math.floor(Math.sqrt(144-i*i)));
      if(f===6&&i<0)w=Math.floor(w*.76);
      if(f===1&&i>2)w=Math.floor(w*(1-i*.035));
      ctx.fillStyle=d;ctx.fillRect(-w*s,i*s,w*2*s,s+.2);
      ctx.fillStyle=c;ctx.fillRect((-w+1)*s,(i)*s,Math.max(1,w*2-3)*s,s+.2);
    }
    const flecks=f===9?[[8,-5],[6,-8],[9,0],[7,4],[5,7]]:f===2?[[-5,-6],[5,-5],[-8,2],[8,2]]:[[-6,-6],[-8,-3]];
    flecks.forEach(([a,b])=>{ctx.fillStyle=f===9?d:"#fff5d257";ctx.fillRect(a*s,b*s,2*s,2*s);});
    ctx.fillStyle=f===8?"#5cac85":"#508d5b";
    ctx.fillRect(-s,-14*s,2*s,5*s);
    ctx.fillRect(s,-15*s,(f===8?7:4)*s,2*s);
    if(f===8){ctx.fillRect(-5*s,-15*s,3*s,5*s);ctx.fillRect(2*s,-17*s,2*s,5*s);}
    ctx.fillStyle="#321e38";ctx.fillRect(-5*s,-s,2*s,3*s);ctx.fillRect(3*s,-s,2*s,3*s);
    ctx.fillRect(-s,3*s,2*s,s);ctx.fillRect(-2*s,2*s,s,s);ctx.fillRect(s,2*s,s,s);
    ctx.fillStyle="#ffd2b8";ctx.fillRect(-8*s,3*s,3*s,s);ctx.fillRect(5*s,3*s,3*s,s);
    ctx.restore();
  }

  engines.fruit=api=>{
    const L=165,R=455,TOP=121,FLOOR=438, particles=new Particles(), fruits=[];
    let aim=320, score=0, next=randInt(0,3), waiting=randInt(0,3), cooldown=0, overflow=0, time=0;
    function status(){api.score(score);api.status("Skóre "+score,"Teď "+fruit[next][0],"Potom "+fruit[waiting][0]);}
    status();
    function create(f,x,y,vx=0,vy=0) {
      return {f,x,y,r:fruit[f][1],vx,vy,a:0,spin:0,age:0};
    }
    function drop() {
      if(cooldown>0)return;
      const r=fruit[next][1];
      fruits.push(create(next,clamp(aim,L+r,R-r),TOP-14-r));
      next=waiting;waiting=randInt(0,3);cooldown=.47;
      api.snd.play("shoot");status();
    }
    function world(p,dt) {
      p.age+=dt;
      p.vy+=960*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      p.a+=(p.spin+p.vx/p.r*.46)*dt;
      p.spin*=Math.exp(-2.2*dt);p.vx*=Math.exp(-.4*dt);
      if(p.x-p.r<L) {p.x=L+p.r;p.vx=Math.abs(p.vx)*.28;p.spin+=p.vy/p.r*.09;}
      if(p.x+p.r>R) {p.x=R-p.r;p.vx=-Math.abs(p.vx)*.28;p.spin-=p.vy/p.r*.09;}
      if(p.y+p.r>FLOOR) {
        p.y=FLOOR-p.r;p.vy=Math.abs(p.vy)>60?-Math.abs(p.vy)*.18:0;
        p.vx*=Math.exp(-8*dt);
      }
    }
    function merge(a,b) {
      const f=a.f+1,r=fruit[f][1],y=Math.min(FLOOR-r,(a.y+b.y)*.5);
      const x=clamp((a.x+b.x)*.5,L+r,R-r);
      a.dead=true;b.dead=true;
      fruits.push(create(f,x,y,(a.vx+b.vx)*.22,-42));
      score+=(f+1)*50;
      particles.burst(x,y,fruit[f][2],22);
      api.snd.tone(240+f*62,.17,"triangle",.062,0,480+f*65);
      status();
    }
    function contacts(friction,allowMerge) {
      const count=fruits.length;
      for(let i=0;i<count;i++)for(let j=i+1;j<count;j++) {
        const a=fruits[i],b=fruits[j];
        if(a.dead||b.dead)continue;
        const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y),range=a.r+b.r;
        if(d>=range)continue;
        if(allowMerge&&a.f===b.f&&a.f<fruit.length-1) {merge(a,b);continue;}
        const nx=d>.001?x/d:1,ny=d>.001?y/d:0;
        const invA=1/(a.r*a.r),invB=1/(b.r*b.r),sum=invA+invB;
        const penetration=(range-d)*.91/sum;
        a.x-=nx*penetration*invA;a.y-=ny*penetration*invA;
        b.x+=nx*penetration*invB;b.y+=ny*penetration*invB;
        const rvx=b.vx-a.vx,rvy=b.vy-a.vy,approach=rvx*nx+rvy*ny;
        if(approach>=0)continue;
        const force=-approach*(approach<-65?1.18:1)/sum;
        const tangent=clamp((rvx*ny-rvy*nx)*friction/sum,-force*.28,force*.28);
        a.vx-=(force*nx+tangent*-ny)*invA;
        a.vy-=(force*ny+tangent*nx)*invA;
        b.vx+=(force*nx+tangent*-ny)*invB;
        b.vy+=(force*ny+tangent*nx)*invB;
        a.spin+=tangent*invA/a.r;b.spin+=tangent*invB/b.r;
      }
    }
    return {
      move(p){aim=p.x;},down(p){if(p.button===0){aim=p.x;drop();}},
      key(code){if(code==="Space")drop();},
      update(dt) {
        time+=dt;cooldown-=dt;
        const keys=api.keys;
        const dx=Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft"));
        aim=clamp(aim+dx*300*dt,L,R);
        const n=Math.max(1,Math.ceil(dt*120)),step=dt/n;
        for(let i=0;i<n;i++) {
          for(const p of fruits)world(p,step);
          contacts(.27,true);
          for(let iter=0;iter<5;iter++) {
            contacts(.20,false);
            for(const p of fruits) {
              p.x=clamp(p.x,L+p.r,R-p.r);p.y=Math.min(FLOOR-p.r,p.y);
            }
          }
          for(let j=fruits.length-1;j>=0;j--)if(fruits[j].dead)fruits.splice(j,1);
        }
        particles.tick(dt);
        if(fruits.some(p=>p.age>1.3&&p.y-p.r<TOP&&Math.abs(p.vy)<100))overflow+=dt;
        else overflow=Math.max(0,overflow-dt*3);
        if(overflow>1.6)api.finish(score,"Nádoba přetekla");
      },
      draw(ctx) {
        background(ctx,"#141123");
        label(ctx,"FRUIT MERGE",320,25,20,"#ffb28e","center");
        rect(ctx,L-7,TOP-10,R-L+14,337,"#232d44");
        rect(ctx,L,TOP-9,R-L,FLOOR-TOP+9,"#15273b");
        for(const side of [L+5,R-12]){
            rect(ctx,side,TOP+8,5,FLOOR-TOP-12,"#bedcd721");
            for(let y=TOP+19;y<FLOOR-5;y+=21)rect(ctx,side,y,8,2,"#acd8d18c");
          }
          for(let j=TOP;j<FLOOR;j+=13)rect(ctx,L,j,R-L,1,"#5da6a819");
        rect(ctx,L-5,TOP-10,3,333,"#7abfc8");
        rect(ctx,R+2,TOP-10,3,333,"#7abfc8");
        rect(ctx,L-7,FLOOR,R-L+14,6,"#86c7cb");
        for(let x=L+3;x<R;x+=9)rect(ctx,x,TOP,5,1,overflow>0?"#ff657d":"#ee94bf7f");
        const r=fruit[next][1],x=clamp(aim,L+r,R-r);
        for(let y=TOP-7;y<FLOOR;y+=13)rect(ctx,x,y,1,6,"#a8e8d973");
        if(cooldown<=0)fruitArt(ctx,next,x,TOP-14-r,r,Math.sin(time*3)*.10);
        for(const p of fruits)fruitArt(ctx,p.f,p.x,p.y,p.r,p.a);
        particles.draw(ctx);
        label(ctx,"DALŠÍ",539,68,14,"#d4c1ed","center");
        fruitArt(ctx,waiting,539,115,23);
        label(ctx,fruit[waiting][0],539,157,12,"#e8cfea","center");
        fruit.forEach((f,i)=>fruitArt(ctx,i,166+i*34,462,9));
        if(overflow>0)label(ctx,"PŘETEČENÍ",320,136,15,"#ff91b4","center");
      },
    };
  };

  engines.mines=(api,{mode})=>{
    const N=mode===14?14:9, total=N*N, mines=N===9?10:33, S=N===9?34:24,
      L=Math.round(320-N*S/2),U=117,barY=63;
    const digits=["abcdef","bc","abged","abgcd","fgbc","afgcd","afgecd","abc","abcdefg","abfgcd"];
    const segments={a:[3,0,12,2],b:[15,3,2,10],c:[15,16,2,10],d:[3,27,12,2],e:[0,16,2,10],f:[0,3,2,10],g:[3,13,12,2]};
    const palette=["","#244ac2","#247e42","#cb3946","#533082","#8b332c","#1e7775","#423947","#77727b"];
    let grid,first,remain,time,flagMode=false,busted=-1,winner=false,pressed=false,cursor=0;
    function reset(){
      grid=Array.from({length:total},()=>({mine:false,state:0,count:0}));
      first=true;remain=total-mines;time=0;busted=-1;winner=false;pressed=false;cursor=0;status();actions();
    }
    function adjacent(i) {
      const x=i%N,y=Math.floor(i/N),near=[];
      for(let yy=Math.max(0,y-1);yy<=Math.min(N-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(N-1,x+1);xx++) {
        const j=yy*N+xx;
        if(j!==i)near.push(j);
      }
      return near;
    }
    function seed(index) {
      const safe=new Set([index,...adjacent(index)]);
      const candidates=shuffle(grid.map((_,i)=>i).filter(i=>!safe.has(i)));
      candidates.slice(0,mines).forEach(i=>{grid[i].mine=true;});
      for(let i=0;i<total;i++)grid[i].count=adjacent(i).filter(j=>grid[j].mine).length;
      first=false;
    }
    function score(){return (total-mines-remain)*20+(winner?Math.max(250,1100-Math.floor(time)*5):0);}
    function status() {
      api.score(score());api.status("Miny "+(mines-grid.filter(p=>p.state===2).length),"Čas "+Math.floor(time)+" s",
        flagMode?"Režim vlajky":"Odkryto "+(total-mines-remain)+"/"+(total-mines));
    }
    function actions(){api.actions([[flagMode?"Vlajka zapnutá":"Režim vlajky",()=>{flagMode=!flagMode;actions();status();},false,flagMode]]);}
    function fail(i){busted=i;grid[i].state=1;status();api.finish(score(),"Výbuch miny");}
    function reveal(i) {
      if(grid[i].state!==0)return;
      if(first)seed(i);
      if(grid[i].mine){fail(i);return;}
      const queue=[i];
      while(queue.length) {
        const j=queue.pop(),c=grid[j];
        if(c.state!==0||c.mine)continue;
        c.state=1;remain--;
        if(!c.count)queue.push(...adjacent(j));
      }
      api.snd.play("tick");status();
      if(!remain){winner=true;status();api.finish(score(),"Pole je čisté!",true);}
    }
    function flag(i) {
      const c=grid[i];
      if(c.state!==1){c.state=c.state===2?0:2;api.snd.tone(420,.055,"triangle",.05);status();}
    }
    function activate(i,useFlag) {
      if(useFlag){flag(i);return;}
      if(grid[i].state===1) {
        const close=adjacent(i);
        if(!grid[i].count||close.filter(j=>grid[j].state===2).length!==grid[i].count)return;
        const visible=close.filter(j=>grid[j].state===0);
        const mine=visible.find(j=>grid[j].mine);
        if(mine!==undefined){fail(mine);return;}
        for(const j of visible)reveal(j);
      } else reveal(i);
    }
    function point(p) {
      if(p.x<L||p.x>=L+N*S||p.y<U||p.y>=U+N*S)return -1;
      return Math.floor((p.y-U)/S)*N+Math.floor((p.x-L)/S);
    }
    function bevel(ctx,x,y,w,h,body="#bbb6c7",raised=true) {
      rect(ctx,x,y,w,h,body);
      rect(ctx,x,y,w,2,raised?"#f1ebf9":"#777184");rect(ctx,x,y+2,2,h-2,raised?"#f1ebf9":"#777184");
      rect(ctx,x+2,y+h-2,w-2,2,raised?"#777184":"#f1ebf9");rect(ctx,x+w-2,y+2,2,h-2,raised?"#777184":"#f1ebf9");
    }
    function led(ctx,value,x,y) {
      const text=String(clamp(value,-99,999)).padStart(3,value<0?" ":"0");
      rect(ctx,x-4,y-4,69,37,"#261622");
      [...text].forEach((ch,i)=>{
        const enabled=ch==="-"?"g":digits[Number(ch)]||"";
        for(const [key,[a,b,w,h]] of Object.entries(segments))rect(ctx,x+i*21+a,y+b,w,h,enabled.includes(key)?"#ff4964":"#552234");
      });
    }
    reset();
    return {
      down(p) {
        if(Math.abs(p.x-320)<23&&Math.abs(p.y-(barY+18))<22&&p.button===0){reset();return;}
        const index=point(p);
        if(index<0)return;
        pressed=true;cursor=index;
        activate(index,p.button===2||flagMode);
      },
      pointerUp(){pressed=false;},cancelPointer(){pressed=false;},
      key(code,repeat){
        const x=cursor%N,y=Math.floor(cursor/N);
        if(code==="ArrowLeft")cursor=y*N+Math.max(0,x-1);
        if(code==="ArrowRight")cursor=y*N+Math.min(N-1,x+1);
        if(code==="ArrowUp")cursor=Math.max(0,y-1)*N+x;
        if(code==="ArrowDown")cursor=Math.min(N-1,y+1)*N+x;
        if(code==="Space"&&!repeat)activate(cursor,flagMode);
        if(code==="KeyF"&&!repeat)flag(cursor);
      },
      update(dt){if(!first&&!winner&&busted<0){time+=dt;status();}},
      draw(ctx){
        background(ctx,"#17121f");
        label(ctx,"HLEDÁNÍ MIN",320,27,18,"#ddd1ed","center");
        bevel(ctx,L-13,52,N*S+26,N*S+78);
        for(const x of [L-8,L+N*S+7])for(const y of [57,U+N*S+5]){
            circ(ctx,x,y,3,"#6b6675");rect(ctx,x-1,y-1,3,1,"#e0d9df");
          }
          bevel(ctx,L-5,barY-5,N*S+10,46,"#aaa4b5",false);
        led(ctx,mines-grid.filter(c=>c.state===2).length,L+9,barY+1);
        led(ctx,Math.floor(time),L+N*S-70,barY+1);
        bevel(ctx,300,barY-1,40,39);
        circ(ctx,320,barY+18,14,"#5a3c4d");circ(ctx,320,barY+17,12,"#ffd36a");
        rect(ctx,314,barY+12,3,3,"#34273d");rect(ctx,323,barY+12,3,3,"#34273d");
        if(winner)rect(ctx,310,barY+10,20,6,"#34273d");
        if(pressed||busted>=0)circ(ctx,320,barY+21,3,"#5a3c4d");
        else {rect(ctx,316,barY+22,8,2,"#5a3c4d");rect(ctx,314,barY+20,2,2,"#5a3c4d");rect(ctx,324,barY+20,2,2,"#5a3c4d");}
        for(let i=0;i<total;i++){
          const x=L+(i%N)*S,y=U+Math.floor(i/N)*S,c=grid[i];
          if(c.state===1||busted>=0&&c.mine) {
            rect(ctx,x,y,S,S,i===busted?"#e87580":"#9d98aa");
            rect(ctx,x+1,y+1,S-1,S-1,i===busted?"#f9868d":"#b9b3c2");
            if(c.mine) {
              circ(ctx,x+S/2,y+S/2,S*.245,"#30263c");
              for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]])line(ctx,x+S/2-a*S*.34,y+S/2-b*S*.34,x+S/2+a*S*.34,y+S/2+b*S*.34,"#30263c",2);
              rect(ctx,x+S*.37,y+S*.32,3,3,"#fff");
            }
            else if(c.count)label(ctx,String(c.count),x+S/2,y+S/2,S*.61,palette[c.count],"center");
          } else {
            bevel(ctx,x,y,S,S);
            if(c.state===2){
              rect(ctx,x+S*.54,y+S*.27,2,S*.43,"#302539");
              rect(ctx,x+S*.34,y+S*.70,S*.42,2,"#302539");
              rect(ctx,x+S*.31,y+S*.27,S*.27,S*.24,"#e2476e");
            }
          }
          if(i===cursor&&busted<0&&!winner){ctx.strokeStyle="#7957a0";ctx.strokeRect(x+2.5,y+2.5,S-5,S-5);}
        }
      },
    };
  };
})();