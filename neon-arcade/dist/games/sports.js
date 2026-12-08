"use strict";

(() => {
  const {engines,rect,circ,line,label,background,scenery,stamp,clamp,random,randInt,pick,Particles}=Arcade;
  const mint="#69facf",pink="#ff83bf",gold="#ffdb78",white="#f4ecff",tau=Math.PI*2;
  const keyAxis=(keys,a,b)=>Number(keys.has(a))-Number(keys.has(b));

  engines.hockey=(api,{difficulty=4})=>{
    const L=211,R=429,T=22,B=458,mid=240,GL=286,GR=354, radius=7, mallet=15;
    const points=[0,0],particle=new Particles();
    const p={x:320,y:366,vx:0,vy:0},bot={x:320,y:112,vx:0,vy:0};
    const mouse={...p},desired={...bot};
    let puck,delay=.7,reaction=0,stuck=0,flash=0, message="PŘIPRAV SE";
    function serve(direction) {
      puck={x:320,y:mid,vx:random(-85,85),vy:direction*156};
      delay=.78;stuck=0;
    }
    serve(1);
    function status(){api.score(points[0]*300);api.status("Ty "+points[0],"AI "+points[1],"Obtížnost "+difficulty,"Do 7 gólů");}
    status();
    function moveMallet(m,aim,limit,low,high,dt) {
      const tx=clamp(aim.x,L+mallet,R-mallet),ty=clamp(aim.y,low,high);
      const dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy),k=d>0?Math.min(limit*dt/d,1):0;
      m.vx=dx*k/dt;m.vy=dy*k/dt;m.x+=dx*k;m.y+=dy*k;
    }
    function strike(m) {
      const d=Math.hypot(puck.x-m.x,puck.y-m.y),sum=mallet+radius;
      if(d>=sum)return;
      const nx=d>.001?(puck.x-m.x)/d:0,ny=d>.001?(puck.y-m.y)/d:(m===p?-1:1);
      puck.x=m.x+nx*(sum+.3);puck.y=m.y+ny*(sum+.3);
      const velocity=(puck.vx-m.vx)*nx+(puck.vy-m.vy)*ny;
      if(velocity<0) {
        const kick=Math.max(-velocity*1.78,90);
        puck.vx+=nx*kick+m.vx*.12;puck.vy+=ny*kick+m.vy*.12;
        api.snd.play("hit");
      }
    }
    function post(x,y) {
      const d=Math.hypot(puck.x-x,puck.y-y),r=radius+4;
      if(d>=r||d<1e-4)return;
      const nx=(puck.x-x)/d,ny=(puck.y-y)/d;
      const towards=puck.vx*nx+puck.vy*ny;
      puck.x=x+nx*(r+.3);puck.y=y+ny*(r+.3);
      if(towards<0){puck.vx-=2*towards*nx;puck.vy-=2*towards*ny;api.snd.play("hit");}
    }
    function goal(player) {
      points[player]++;status();
      flash=.8;message=player===0?"GÓL!":"BOD PRO AI";
      particle.burst(puck.x,player===0?T:B,player===0?mint:pink,28);
      api.snd.play(player===0?"coin":"miss");
      if(points[player]===7){api.finish(points[0]*300,player===0?"Vítězství!":"Vyhrál soupeř",player===0);return true;}
      serve(player===0?1:-1);return true;
    }
    function physics(dt) {
      puck.x+=puck.vx*dt;puck.y+=puck.vy*dt;
      strike(p);strike(bot);
      for(const x of [GL,GR])for(const y of [T,B])post(x,y);
      const inside=puck.x>GL+radius&&puck.x<GR-radius;
      if(puck.x<L+radius) {puck.x=L+radius;puck.vx=Math.max(70,Math.abs(puck.vx));api.snd.play("hit");}
      else if(puck.x>R-radius){puck.x=R-radius;puck.vx=-Math.max(70,Math.abs(puck.vx));api.snd.play("hit");}
      if(!inside&&puck.y<T+radius){puck.y=T+radius;puck.vy=Math.max(75,Math.abs(puck.vy));api.snd.play("hit");}
      else if(!inside&&puck.y>B-radius){puck.y=B-radius;puck.vy=-Math.max(75,Math.abs(puck.vy));api.snd.play("hit");}
      if(inside&&puck.y<T-radius*.3)return goal(0);
      if(inside&&puck.y>B+radius*.3)return goal(1);
      const v=Math.hypot(puck.vx,puck.vy),drag=Math.exp(-.205*dt),k=Math.min(1,780/Math.max(1,v))*drag;
      puck.vx*=k;puck.vy*=k;
      if(v<45) {
        stuck+=dt;
        if(stuck>1.3){puck.vx=(320-puck.x)*.64;puck.vy=(puck.y<mid?1:-1)*145;stuck=0;}
      } else stuck=0;
      return false;
    }
    function aimBot(dt) {
      reaction-=dt;
      if(reaction>0)return;
      reaction=.32-(difficulty-1)*.025;
      const pursuing=puck.y<mid-8&&puck.vy<250;
      const t=clamp((104-puck.y)/Math.min(-1,puck.vy),0,1.8);
      let prediction=puck.x+puck.vx*t*difficulty*.11;
      const width=R-L-2*radius;
      const swing=((prediction-L-radius)%(width*2)+width*2)%(width*2);
      prediction=L+radius+(swing>width?width*2-swing:swing);
      desired.x=(pursuing?puck.x:prediction)+random(-1,1)*(11-difficulty)*5.2;
      if(!pursuing&&puck.vy>=0)desired.x=320+clamp((puck.x-320)*.28,-63,63);
      desired.y=pursuing?Math.min(211,puck.y-19):113;
    }
    const scale=1.32;
    function pointMallet(pos) {
      mouse.x=320+(pos.y-240)/scale;
      mouse.y=240-(pos.x-320)/scale;
    }
    const rink=scenery(ctx=>{
      rect(ctx,L-7,T-7,R-L+14,B-T+14,"#7c909c");
      rect(ctx,L-5,T-5,R-L+10,B-T+10,"#293949");
      rect(ctx,L,T,R-L,B-T,"#c5dcd9");
      for(let y=T+3;y<B;y+=6)for(let x=L+3;x<R;x+=6)rect(ctx,x,y,1,1,"#86aaa9");
      for(const end of [T,B]){
        ctx.strokeStyle="#b56679";ctx.lineWidth=2;ctx.beginPath();
        ctx.arc(320,end,46,end===T?0:Math.PI,end===T?Math.PI:tau);ctx.stroke();
        rect(ctx,GL,end-5,GR-GL,10,"#172936");
        for(let x=GL+3;x<GR;x+=5)rect(ctx,x,end-3,1,6,"#536676");
      }
      for(const y of [mid-80,mid+80])rect(ctx,L,y,R-L,2,"#6095ac");
      rect(ctx,L,mid,R-L,2,"#b56175");
      ctx.strokeStyle="#b56175";ctx.beginPath();ctx.arc(320,mid,32,0,tau);ctx.stroke();
      circ(ctx,320,mid,3,"#a95873");
      for(const x of [L-4,R+2])for(let y=T+10;y<B;y+=28)rect(ctx,x,y,2,18,y<mid?"#ff98ba":"#82ebd9");
    });
    return {
      move:pointMallet,down:pointMallet,
      update(dt) {
        const dx=keyAxis(api.keys,"ArrowRight","ArrowLeft"),dy=keyAxis(api.keys,"ArrowDown","ArrowUp");
        if(dx||dy){mouse.x=p.x+dy*600*dt;mouse.y=p.y-dx*600*dt;}
        aimBot(dt);
        const n=Math.max(1,Math.ceil(dt*180)),step=dt/n;
        for(let i=0;i<n;i++) {
          moveMallet(p,mouse,690,mid+mallet,B-mallet,step);
          moveMallet(bot,desired,118+difficulty*42,T+mallet,mid-mallet,step);
          delay-=step;
          if(delay<=0&&physics(step))break;
        }
        particle.tick(dt);flash-=dt;
      },
      draw(ctx) {
        background(ctx,"#0f1427");
        label(ctx,"TY   "+points[0],110,45,24,mint,"center");
        label(ctx,"DO 7 GÓLŮ",320,45,14,"#d1d8dd","center");
        label(ctx,points[1]+"   AI",530,45,24,pink,"center");
        ctx.save();ctx.translate(320,240);ctx.rotate(Math.PI/2);ctx.scale(scale,scale);ctx.translate(-320,-240);
        ctx.drawImage(rink,0,0);
        for(const [m,c] of [[p,mint],[bot,pink]]) {
          circ(ctx,m.x+2,m.y+5,mallet+3,"#100e239f");circ(ctx,m.x,m.y,mallet,c);
          circ(ctx,m.x,m.y,mallet-4,"#25405a");circ(ctx,m.x,m.y,mallet-9,c);circ(ctx,m.x-3,m.y-4,5,white+"90");
        }
        circ(ctx,puck.x+2,puck.y+3,radius+1,"#0b1020b7");circ(ctx,puck.x,puck.y,radius,"#202034");circ(ctx,puck.x-1,puck.y-2,radius-2,"#453c52");
        particle.draw(ctx);ctx.restore();
        if(delay>0)label(ctx,flash>0?message:"PŘIPRAV SE",320,435,17,white,"center");
      },
    };
  };

  engines.darts=(api,{difficulty=4,mode=301})=>{
    const CX=293,CY=238,R=174, seq=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
    const totals=[mode,mode],turnDarts=[];
    let who=0,phase=0,time=0,wait=0,shots=0,base=mode,baseScore=0,score=0,lockedY=CY,
      crossX=CX,crossY=CY,target=null, message="Zastav svislé míření",ending=false;
    const section=tau/20;
    function evaluate(x,y) {
      const r=Math.hypot(x-CX,y-CY);
      if(r>R)return {points:0,title:"Mimo"};
      if(r<=6.5)return {points:50,title:"Střed"};
      if(r<=16)return {points:25,title:"Vnější střed"};
      const angle=Math.atan2(y-CY,x-CX)+Math.PI/2+section/2;
      const index=Math.floor(((angle%tau)+tau)%tau/section);
      const multi=r>=R-8?2:r>=R*.58&&r<=R*.63?3:1;
      return {points:seq[index]*multi,title:(multi===3?"T":multi===2?"D":"")+seq[index]};
    }
    function aiTarget() {
      const candidates=[{x:CX,y:CY,v:50},{x:CX,y:CY+15,v:25}];
      seq.forEach((v,i)=>{
        const angle=i*section-Math.PI/2;
        for(const [r,m] of [[79,1],[R*.595,3],[R-4,2]])candidates.push({x:CX+Math.cos(angle)*r,y:CY+Math.sin(angle)*r,v:v*m});
      });
      const viable=candidates.filter(t=>t.v<=totals[1]);
      viable.sort((a,b)=>b.v-a.v);
      const item=viable[0]||candidates[0],error=(11-difficulty)*4.1+3;
      return {x:item.x+random(-error,error),y:item.y+random(-error,error)};
    }
    function status(){api.score(score);api.status("Ty "+totals[0],"AI "+totals[1],"Obtížnost "+difficulty,message);}
    function advance() {
      if(ending)return;
      if(shots>=3||totals[who]===base&&message.startsWith("Bust")) {
        who=1-who;shots=0;base=totals[who];baseScore=score;turnDarts.length=0;
      }
      phase=0;time=0;target=who===1?aiTarget():null;
      message=who===0?"Zastav svislé míření":"AI míří po ose Y";
      status();
    }
    function throwDart(x,y) {
      const result=evaluate(x,y);
      turnDarts.push({x,y,age:0});shots++;
      const after=totals[who]-result.points;
      if(after<0) {
        if(who===0)score=baseScore;
        totals[who]=base;message="Bust · kolo se vrací";shots=3;api.snd.play("miss");
      } else {
        totals[who]=after;
        message=result.title+" · "+result.points+" bodů";
        if(who===0)score+=result.points*3;
        api.snd.play(result.points?"point":"miss");
      }
      if(totals[who]===0)ending=true;
      wait=ending?.65:.65;
      status();
    }
    function activate() {
      if(who!==0||wait>0||ending)return;
      if(phase===0) {lockedY=crossY;phase=1;time=0;message="Zastav vodorovné míření";api.snd.play("tick");status();}
      else throwDart(crossX,lockedY);
    }
    function ring(ctx,start,end,inside,outside,color) {
      ctx.fillStyle=color;ctx.beginPath();
      ctx.arc(CX,CY,outside,start,end);
      ctx.arc(CX,CY,inside,end,start,true);
      ctx.closePath();ctx.fill();
    }
    const board=scenery(ctx=>{
        background(ctx,"#29212a");
        for(let x=0;x<640;x+=40){
          rect(ctx,x,0,38,480,x%80?"#543843":"#49333c");
          for(let j=0;j<20;j++)rect(ctx,x+3+(j*13)%31,(j*83+x)%480,1,24+j%17,"#79554f55");
        }
        circ(ctx,CX,CY,R+26,"#41313d");circ(ctx,CX,CY,R+22,"#211b29");circ(ctx,CX,CY,R+2,"#b8a689");
        seq.forEach((v,i)=>{
          const a=(i-.5)*section-Math.PI/2,b=a+section,outer=i%2?"#689274":"#cd6072";
          ring(ctx,a,b,16,R,i%2?"#d9c2a8":"#331f2f");
          ring(ctx,a,b,R*.58,R*.63,outer);ring(ctx,a,b,R-8,R,outer);
          line(ctx,CX+Math.cos(a)*16,CY+Math.sin(a)*16,CX+Math.cos(a)*R,CY+Math.sin(a)*R,"#57435396");
          const c=(i)*section-Math.PI/2;
          label(ctx,String(v),CX+Math.cos(c)*(R+13),CY+Math.sin(c)*(R+13),13,white,"center");
        });
        circ(ctx,CX,CY,16,"#5da687");circ(ctx,CX,CY,6.5,"#ea6b80");
        for(const r of [6.5,16,R*.58,R*.63,R-8,R]){
          ctx.strokeStyle="#cebea899";ctx.lineWidth=1;ctx.beginPath();ctx.arc(CX,CY,r,0,tau);ctx.stroke();
        }
    });
    status();
    return {
      key(code,repeat){if(code==="Space"&&!repeat)activate();},down(p){if(p.button===0)activate();},
      update(dt) {
        for(const dart of turnDarts)dart.age+=dt;
        if(wait>0) {
          wait-=dt;
          if(wait<=0) {
            if(ending){api.finish(score+(who===0?650:0),who===0?"Přesně na nule!":"Soupeř dohrál",who===0);return;}
            advance();
          }
          return;
        }
        time+=dt;
        if(who===0) {
          crossY=CY+Math.sin(time*2.85)*R*1.11;
          crossX=CX+Math.sin(time*3.23)*R*1.11;
        } else {
          const duration=phase===0?.85:.78;
          const frac=clamp(time/duration,0,1);
          if(phase===0)crossY=CY+Math.sin(time*9.5)*R*(1-frac)+(target.y-CY)*frac;
          else crossX=CX+Math.sin(time*10.4)*R*(1-frac)+(target.x-CX)*frac;
          if(frac===1&&phase===0){lockedY=target.y;phase=1;time=0;message="AI míří po ose X";status();}
          else if(frac===1)throwDart(target.x,lockedY);
        }
      },
      draw(ctx) {
        ctx.drawImage(board,0,0);
        rect(ctx,503,92,111,118,"#2b2239");rect(ctx,503,231,111,118,"#2b2239");
        label(ctx,"TY",558,115,14,mint,"center");label(ctx,String(totals[0]),558,151,35,mint,"center");
        label(ctx,"AI "+difficulty,558,254,14,pink,"center");label(ctx,String(totals[1]),558,291,35,pink,"center");
        for(let i=0;i<3;i++)rect(ctx,531+i*21,who===0?181:321,13,7,i<shots?"#55445f":who===0?mint:pink);
        if(wait<=0&&!ending) {
          const color=who===0?mint:pink,y=phase===0?crossY:lockedY;
          line(ctx,CX-R-17,y,CX+R+17,y,color+"cc",1);
          if(phase===1){
            line(ctx,crossX,CY-R-17,crossX,CY+R+17,color+"cc");
            ctx.strokeStyle=color;ctx.strokeRect(crossX-6,y-6,12,12);
          }
        }
        for(const dart of turnDarts) {
          const flight=1-clamp(dart.age/.18,0,1),x=dart.x+flight*50,y=dart.y+flight*75;
          const color=who===0?mint:pink;
          line(ctx,x+2,y+3,x+21,y-11,"#241c2780",3);
          line(ctx,x,y,x+8,y-6,"#ded2ba",1);
          line(ctx,x+8,y-6,x+18,y-13,"#bda786",4);
          line(ctx,x+18,y-13,x+27,y-20,"#ededda",2);
          ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x+21,y-15);ctx.lineTo(x+25,y-27);ctx.lineTo(x+33,y-27);ctx.lineTo(x+29,y-17);ctx.closePath();ctx.fill();
        }
        label(ctx,message,320,460,14,white,"center");
      },
    };
  };

  engines.hoops=api=>{
    const bits=new Particles(), hoopY=144;
    let elapsed=0,score=0,streak=0,hoop=320,aim=320,charge=-1,flight=null,net=0, message="Zaměř a drž pro nastavení síly";
    function power() {return charge<0?0: .18+.78*Math.abs(Math.sin(charge*2.25));}
    function status(){api.score(score);api.status("Skóre "+score,"Čas "+Math.ceil(Math.max(0,45-elapsed))+" s","Série "+streak,message);}
    function hold(){if(!flight&&elapsed<45&&charge<0){charge=0;message="Pusť v zeleném pásmu";status();}}
    function release() {
      if(charge<0)return;
      const powerValue=power();charge=-1;
      if(elapsed>=45)return;
      flight={t:0,x:320,aim,y:382,previousY:382,power:powerValue,fire:streak>=3,scored:false};
      message="Míč letí";api.snd.play("shoot");status();
    }
    function netArt(ctx,x,y) {
      const wobble=Math.sin(net*34)*net*9;
      for(let i=-3;i<=3;i++)line(ctx,x+i*11,y+2,x+i*6+wobble,y+43,"#edd9ebc8",1.3);
      for(let j=1;j<=4;j++)line(ctx,x-39+j*4+wobble*j*.15,y+j*10,x+39-j*4+wobble*j*.15,y+j*10,"#e7d4e4b7");
    }
    status();
    return {
      move(p){aim=clamp(p.x,126,514);},
      down(p){if(p.button===0){aim=clamp(p.x,126,514);hold();}},
      pointerUp:release,cancelPointer(){charge=-1;},
      key(code,repeat){if(code==="Space"&&!repeat)hold();},
      up(code){if(code==="Space")release();},
      update(dt) {
        const before=Math.ceil(45-elapsed);
        elapsed+=dt;net=Math.max(0,net-dt);
        if(Math.ceil(45-elapsed)!==before&&elapsed>35&&elapsed<45)api.snd.play("tick");
        hoop=elapsed<30?320:320+Math.sin((elapsed-30)*1.58)*102;
        aim=clamp(aim+keyAxis(api.keys,"ArrowRight","ArrowLeft")*260*dt,126,514);
        if(charge>=0)charge+=dt;
        if(flight) {
          const f=flight;f.t+=dt;
          const time=clamp(f.t/.91,0,1.3),lift=265+(f.power-.61)*365;
          f.previousY=f.y;
          f.x=320+(f.aim-320)*clamp(time/.72,0,1);
          f.y=382-4*lift*time*(1-time);
          const crosses=time>.50&&f.previousY<=hoopY&&f.y>=hoopY;
          if(!f.scored&&(crosses||time>=1)) {
            f.scored=true;
            const onTarget=crosses&&Math.abs(f.x-hoop)<37&&f.power<.78;
            if(onTarget) {
              score+=f.fire?280:150;streak++;net=.78;message=f.fire?"Ohnivá trefa!":"Koš!";
              api.snd.play("coin");bits.burst(f.x,hoopY,f.fire?gold:"#ff9360",22);
            } else {streak=0;message="Mimo";api.snd.play("hit");}
          }
          if(f.t>.95)flight=null;
        }
        bits.tick(dt);status();
        if(elapsed>=45&&!flight)api.finish(score,"Čas vypršel",score>=1000);
      },
      draw(ctx) {
        background(ctx,"#1b1427");
        const x=hoop;
        for(let i=0;i<9;i++) {
          line(ctx,24+i*12,56,76+i*8,432,"#695376");
          line(ctx,616-i*12,56,564-i*8,432,"#695376");
        }
        for(let y=70;y<437;y+=23){line(ctx,28,y,118,y,"#6b577e");line(ctx,522,y,613,y,"#6b577e");}
        ctx.fillStyle="#4a2d4b";ctx.beginPath();ctx.moveTo(117,428);ctx.lineTo(522,428);ctx.lineTo(454,155);ctx.lineTo(186,155);ctx.closePath();ctx.fill();
        for(let y=161;y<427;y+=9){
          const left=186-(y-155)*.25,right=454+(y-155)*.25;
          rect(ctx,left,y,right-left,8,y%2?"#925949":"#a16a51");
          for(let seam=left+((y*7)%41);seam<right;seam+=46)rect(ctx,seam,y,1,8,"#69433c");
        }
        ctx.strokeStyle="#f1c99e";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(320,278,67,16,0,0,tau);ctx.stroke();
        rect(ctx,x-84,55,168,77,"#38536d88");
        ctx.strokeStyle="#a5cbda";ctx.lineWidth=3;ctx.strokeRect(x-84,55,168,77);
        ctx.strokeStyle=white;ctx.strokeRect(x-31,89,62,40);
        line(ctx,x,128,x,146,"#f1a383",7);
        netArt(ctx,x,hoopY+2);
        ctx.strokeStyle="#ff8b57";ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(x,hoopY,41,9,0,0,tau);ctx.stroke();
        rect(ctx,270,15,100,34,"#180d1c");label(ctx,String(Math.ceil(Math.max(0,45-elapsed))).padStart(2,"0"),320,32,25,"#ff6a8a","center");
        const f=flight,ballX=f?f.x:320,ballY=f?f.y:382;
        if(!f) {
          line(ctx,320,394,aim,199,"#ffc39b72");
          rect(ctx,aim-6,198,12,2,"#fbd99d");
        }
        const radius=f?clamp(18+f.y*.026,16,29):29;
        if(f?.fire||!f&&streak>=3){circ(ctx,ballX,ballY+5,radius+8,"#ff743a");circ(ctx,ballX+3,ballY-4,radius+3,gold);}
        circ(ctx,ballX,ballY,radius,"#f7a168");
        line(ctx,ballX-radius+2,ballY,ballX+radius-2,ballY,"#884c52",2);
        line(ctx,ballX,ballY-radius+2,ballX,ballY+radius-2,"#884c52",2);
        ctx.strokeStyle="#884c52";ctx.beginPath();ctx.ellipse(ballX,ballY,radius*.48,radius,0,0,tau);ctx.stroke();
        bits.draw(ctx);
        rect(ctx,193,451,254,12,"#34273d");rect(ctx,193+254*.49,451,254*.28,12,"#357859");
        if(charge>=0)rect(ctx,193+254*power()-2,448,4,18,white);
      },
    };
  };

  engines.penalty=(api,{difficulty=4})=>{
    const goal={l:149,r:491,t:97,b:257}, center=320, outcomes=[[],[]],points=[0,0],bits=new Particles();
    let turn=0,aim={x:320,y:181},held=-1,flight=null,wait=0,msg="Zvol místo a sílu střely",time=0,finished=false;
    function status() {
      const kick=Math.floor(turn/2)+1;
      api.score(points[0]*230+outcomes[1].filter(s=>!s).length*100);
      api.status("Ty "+points[0],"AI "+points[1],kick>5?"Náhlá smrt":"Kop "+kick+"/5",msg);
    }
    function power(){return held<0?0:.28+.69*Math.abs(Math.sin(held*3.0));}
    function hold(p) {
      if(wait>0||flight||finished||p.button!==0)return;
      point(p);
      if(turn%2===1){begin(.65);return;}
      held=0;msg="Pusť v zeleném pásmu";status();
    }
    function point(p) {if(!flight)aim={x:clamp(p.x,goal.l-30,goal.r+30),y:clamp(p.y,goal.t-27,goal.b+20)};}
    function begin(strength) {
      if(flight||wait>0||finished)return;
      const player=turn%2===0;
      let targetX,targetY,keeperX,keeperY;
      if(player) {
        const excess=Math.max(0,Math.abs(strength-.69)-.15);
        const error=excess*229;
        targetX=aim.x+random(-error,error);targetY=aim.y-excess*94+random(-error*.48,error*.48);
        const guess=Math.random()<.25+difficulty*.063;
        keeperX=guess?targetX+random(-1,1)*(75-difficulty*5):pick([205,320,435])+random(-27,27);
        keeperY=guess?targetY+random(-1,1)*(60-difficulty*4):random(136,226);
      } else {
        targetX=pick([183,246,320,394,457])+random(-1,1)*(53-difficulty*4.3);
        targetY=pick([126,167,210])+random(-1,1)*(52-difficulty*4.1);
        keeperX=aim.x;keeperY=aim.y;
      }
      const onFrame=targetX>=goal.l+5&&targetX<=goal.r-5&&targetY>=goal.t+5&&targetY<=goal.b;
      const saveX=player?31+difficulty*2.4:57, saveY=player?24+difficulty*.95:43;
      const saved=Math.hypot((keeperX-targetX)/saveX,(keeperY-targetY)/saveY)<1;
      flight={targetX,targetY,keeperX:clamp(keeperX,goal.l,goal.r),keeperY:clamp(keeperY,goal.t,goal.b),age:0,player,onFrame,saved,settled:false};
      held=-1;msg=player?"Střela letí":"AI střílí";api.snd.play("shoot");status();
    }
    function release() {if(held>=0)begin(power());}
    function decide() {
      const a=outcomes[0].length,b=outcomes[1].length;
      return a===b&&a>=5&&points[0]!==points[1];
    }
    function keeper(ctx,x,y,diving) {
      ctx.save();ctx.translate(x,y);
      ctx.rotate(diving?clamp((x-center)/170,-1.2,1.2):0);
      rect(ctx,-17,0,34,32,"#52dabc");rect(ctx,-14,0,28,5,"#acfff0");
      rect(ctx,-12,-23,24,23,"#eec8aa");rect(ctx,-12,-27,24,7,"#502e53");
      rect(ctx,-15,29,30,12,"#302b4d");rect(ctx,-15,41,11,20,"#ac9ddd");rect(ctx,4,41,11,20,"#ac9ddd");
      rect(ctx,-35,7,18,8,"#54cfae");rect(ctx,17,7,18,8,"#54cfae");
      rect(ctx,-41,5,10,11,white);rect(ctx,31,5,10,11,white);ctx.restore();
    }
    status();
    return {
      move:point,down:hold,pointerUp:release,cancelPointer(){held=-1;},
      key(code,repeat) {
        if(code==="Space"&&!repeat)hold({...aim,button:0});
      },
      up(code){if(code==="Space")release();},
      update(dt) {
        time+=dt;
        if(!flight) {
          aim.x=clamp(aim.x+keyAxis(api.keys,"ArrowRight","ArrowLeft")*210*dt,goal.l-30,goal.r+30);
          aim.y=clamp(aim.y+keyAxis(api.keys,"ArrowDown","ArrowUp")*180*dt,goal.t-27,goal.b+20);
        }
        if(held>=0)held+=dt;
        if(wait>0) {
          wait-=dt;
          if(wait<=0) {
            flight=null;
            if(decide()) {
              finished=true;
              const won=points[0]>points[1];
              api.finish(points[0]*230+outcomes[1].filter(s=>!s).length*100+(won?500:0),won?"Rozstřel vyhrán!":"Vyhrál soupeř",won);
              return;
            }
            msg=turn%2===0?"Zvol místo a sílu střely":"Zvol směr skoku brankáře";
            status();
          }
        } else if(flight) {
          flight.age+=dt;
          if(flight.age>=.72&&!flight.settled) {
            const f=flight, index=f.player?0:1, scored=f.onFrame&&!f.saved;
            f.settled=true;
            outcomes[index].push(scored);turn++;
            if(scored){points[index]++;bits.burst(f.targetX,f.targetY,index===0?mint:pink,24);}
            msg=!f.onFrame?"Mimo branku":f.saved?"Chyceno!":"Gól!";
            api.snd.play(scored?"coin":f.saved?"point":"miss");wait=1.03;status();
          }
        }
        bits.tick(dt);
      },
      draw(ctx) {
        background(ctx,"#162037");
        for(let i=0;i<13;i++) {rect(ctx,45+i*45,47-(i%3)*8,36,68,"#23304a");for(let j=0;j<4;j++)rect(ctx,51+i*45,53+j*12,22,2,"#a67e9f59");}
        rect(ctx,0,200,640,280,"#28574d");
        for(let y=212;y<480;y+=42)rect(ctx,0,y,640,20,"#316655");
        for(let i=0;i<250;i++)rect(ctx,(i*151)%638,206+(i*79)%269,2+i%4,1,"#a6c79829");
        for(const x of [37,581]){
          rect(ctx,x,30,3,69,"#746b83");rect(ctx,x-14,27,32,8,"#474359");
          for(let k=0;k<5;k++)rect(ctx,x-12+k*6,28,4,4,"#fff2c2");
        }
        line(ctx,0,339,640,339,"#c1d9a569",2);
        line(ctx,goal.l+38,goal.b,goal.l-76,341,"#d1ebd496",2);
        line(ctx,goal.r-38,goal.b,goal.r+76,341,"#d1ebd496",2);
        rect(ctx,goal.l+2,goal.t,goal.r-goal.l,goal.b-goal.t,"#192d3e");
        for(let x=goal.l;x<=goal.r;x+=19)line(ctx,x,goal.t,x,goal.b,"#a6c2c765");
        for(let y=goal.t;y<=goal.b;y+=14)line(ctx,goal.l,y,goal.r,y,"#a6c2c765");
        line(ctx,goal.l,goal.b,goal.l,goal.t,white,6);line(ctx,goal.l,goal.t,goal.r,goal.t,white,6);line(ctx,goal.r,goal.t,goal.r,goal.b,white,6);
        const f=flight,travel=f?clamp(f.age/.72,0,1):0,dive=f?clamp((travel-.23)*1.8,0,1):0;
        keeper(ctx,f?center+(f.keeperX-center)*dive:center+Math.sin(time*2)*16,f?184+(f.keeperY-184)*dive:184,dive>0);
        const x=f?center+(f.targetX-center)*travel:center;
        const y=f?398+(f.targetY-398)*travel-57*Math.sin(travel*Math.PI):398,r=17-travel*10;
        circ(ctx,x,y,r,white);circ(ctx,x,y,r*.33,"#31293d");
        if(!f) {
          line(ctx,aim.x-11,aim.y,aim.x+11,aim.y,turn%2===0?gold:mint,2);
          line(ctx,aim.x,aim.y-11,aim.x,aim.y+11,turn%2===0?gold:mint,2);
        }
        for(const i of [0,1]){
          const x=i===0?33:502,c=i===0?mint:pink;
          label(ctx,i===0?"TY "+points[0]:"AI "+points[1],x,25,17,c);
          const recent=outcomes[i].slice(-5);
          for(let j=0;j<5;j++)circ(ctx,x+7+j*19,46,5,recent[j]===undefined?"#514461":recent[j]?c:"#ff6b85");
        }
        if(held>=0) {
          rect(ctx,205,446,230,12,"#192136");rect(ctx,205+230*.54,446,230*.29,12,"#56b886");
          rect(ctx,205+230*power()-2,443,4,18,white);
        } else label(ctx,msg,320,453,14,white,"center");
        bits.draw(ctx);
      },
    };
  };

  engines.mole=api=>{
    const holes=Array.from({length:9},(_,i)=>({x:160+i%3*160,y:126+Math.floor(i/3)*130,kind:null,ttl:0,age:0}));
    const miner=[
      ".....ssssss.....","...sshhhhhass...","..shhhhhhaaass..","..shhaaaahhaas..",
      ".shhwkaaaakwhas.",".shaakkaaakkahs.",".saapppnnpppaas.",".saapppnnpppaas.",
      "..spppppppppps..","..saaawwwwaaas..","..saaaawwaaaas..",".saaaahhhhaaaas.",
      "spppahhhhhhappps","ppwpahhhhhhapwpp","ssssaahhhhaassss",
    ];
    const fur={s:"#452e40",h:"#b68e87",a:"#907078",p:"#e9b399",n:"#c87781",w:"#fff2d6",k:"#302337"};
    const shinyFur={...fur,h:"#ecc477",a:"#bb8d58",s:"#734858"};
    const yard=scenery(ctx=>{
      rect(ctx,0,0,640,480,"#342735");
      for(let y=0;y<480;y+=24){
        rect(ctx,0,y,640,22,y%48?"#59404a":"#61444c");rect(ctx,0,y,640,2,"#805957");
        for(let i=0;i<12;i++)rect(ctx,(i*79+y*7)%640,y+7+i%8,8+i*2,2,"#4c3541");
      }
      rect(ctx,41,52,558,407,"#332532");rect(ctx,46,57,548,395,"#925f53");rect(ctx,52,64,536,383,"#715048");
      for(let i=0;i<800;i++){
        const x=54+(i*47+i*i)%530,y=66+(i*63+i*i*3)%376;
        rect(ctx,x,y,2+i%4,2,i%3?"#8b6250":"#5d4141");
      }
      for(let i=0;i<115;i++){
        const x=51+i*47%535,y=i%2?63:440;
        rect(ctx,x,y-4-i%5,3,7+i%5,"#7f9567");rect(ctx,x-3,y-5,3,5,"#a4a76e");
      }
      for(const {x,y} of holes) {
        for(const [w,h,dy,color] of [[55,23,6,"#50373b"],[54,22,2,"#a17459"],[49,18,0,"#664341"],[45,15,2,"#322a33"]]){
          for(let j=-h;j<=h;j+=2){
            const span=Math.round(w*Math.sqrt(1-j*j/(h*h))/2)*2;
            rect(ctx,x-span,y+dy+j,span*2,2,color);
          }
        }
        for(let i=0;i<9;i++){
          const dx=i*10-40,dy=Math.round(Math.sqrt(1-(dx/48)**2)*20);
          rect(ctx,x+dx,y+dy,6,3,i%2?"#c09368":"#8d604e");
        }
      }
      rect(ctx,60,8,521,39,"#302630");rect(ctx,61,9,519,2,"#bd8770");
    });
    const particles=new Particles();
    let time=30,elapsed=0,spawnTimer=.16,score=0,hitCount=0,shake=0,hammer=null,cursor=null;
    function status(){api.score(score);api.status("Skóre "+Math.max(0,score),"Čas "+Math.ceil(time)+" s","Zásahy "+hitCount);}
    function hit(index,p) {
      const h=holes[index];if(!h)return;
      hammer={x:p?.x??h.x,y:p?.y??h.y-13,age:0};
      if(!h.kind||h.age<.09){api.snd.play("hit");return;}
      const kind=h.kind;h.kind=null;
      if(kind==="bomb"){score=Math.max(0,score-150);shake=.35;api.snd.play("explode");}
      else {hitCount++;score+=kind==="gold"?300:100;if(kind==="gold")time+=2;api.snd.play(kind==="gold"?"coin":"point");}
      particles.burst(h.x,h.y-19,kind==="gold"?gold:kind==="bomb"?pink:"#ffbb83",16);
      status();
    }
    status();
    return {
      move(p){cursor=p;},
      pointerLeave(){cursor=null;},
      down(p) {
        const i=holes.findIndex(h=>Math.abs(p.x-h.x)<54&&Math.abs(p.y-h.y+12)<48);
        if(p.button===0)hit(i,p);
      },
      key(code,repeat) {
        if(!repeat&&/^(Digit|Numpad)[1-9]$/.test(code))hit(Number(code.at(-1))-1);
      },
      update(dt) {
        elapsed+=dt;shake-=dt;spawnTimer-=dt;
        const old=Math.ceil(time);time=Math.max(0,time-dt);
        if(Math.ceil(time)!==old&&time<7)api.snd.play("tick");
        for(const h of holes)if(h.kind){h.ttl-=dt;h.age+=dt;if(h.ttl<=0)h.kind=null;}
        if(spawnTimer<=0) {
          const free=holes.filter(h=>!h.kind),hole=pick(free);
          const pace=clamp(1.05-elapsed*.017,.36,1.05);
          spawnTimer=pace*random(.68,1.03);
          if(hole) {
            const draw=Math.random();hole.kind=draw<.14?"gold":draw<.30?"bomb":"mole";
            hole.age=0;hole.ttl=pace+.12;
          }
        }
        if(hammer) {hammer.age+=dt;if(hammer.age>.23)hammer=null;}
        particles.tick(dt);status();
        if(time<=0)api.finish(score,"Konec směny",score>=1400);
      },
      draw(ctx) {
        rect(ctx,0,0,640,480,"#332532");
        ctx.save();
        if(shake>0)ctx.translate(Math.sin(shake*110)*shake*18,Math.cos(shake*118)*shake*13);
        ctx.drawImage(yard,0,0);
        label(ctx,"KRTCI",96,30,20,"#ffb088","center");
        label(ctx,String(Math.ceil(time)).padStart(2,"0"),320,30,25,time<7?"#ff607f":gold,"center");
        label(ctx,String(score).padStart(4,"0"),535,30,22,mint,"center");
        holes.forEach((h,i)=>{
          if(h.kind) {
            const y=h.y+4-35*Math.min(1,h.age*9,h.ttl*7);
            ctx.save();ctx.beginPath();ctx.rect(h.x-48,h.y-68,96,79);ctx.clip();
            if(h.kind==="bomb") {
              circ(ctx,h.x,y+6,25,"#2d273b");circ(ctx,h.x-7,y-4,8,"#63526e");
              line(ctx,h.x+8,y-17,h.x+18,y-32,"#dec787",3);rect(ctx,h.x+14,y-34,9,5,"#ff9b66");
              label(ctx,"!",h.x,y+8,21,"#ff8b9b","center");
            } else {
              const shiny=h.kind==="gold";
              stamp(ctx,miner,h.x-32,y-23,4,shiny?shinyFur:fur);
              if(shiny){rect(ctx,h.x-23,y-20,46,8,gold);rect(ctx,h.x-13,y-25,26,8,gold);rect(ctx,h.x-27,y-13,54,4,"#e18f61");}
            }
            ctx.restore();
          }
          label(ctx,String(i+1),h.x,h.y+31,12,"#ecc5bd","center");
        });
        const mark=hammer||cursor;
        if(mark) {
          const angle=hammer?-.25+Math.sin(Math.min(1,hammer.age/.23)*Math.PI)*1.12:-.47;
          ctx.save();ctx.translate(mark.x,mark.y);ctx.rotate(angle);
          rect(ctx,9,-3,31,7,"#ffbb86");rect(ctx,32,-3,8,7,"#8d5968");
          rect(ctx,-8,-16,19,30,"#e1c8e7");rect(ctx,-10,-14,6,26,"#fff0f8");
          rect(ctx,7,-14,7,26,"#977baf");ctx.restore();
        }
        particles.draw(ctx);ctx.restore();
      },
    };
  };
})();
