"use strict";

(() => {
  const {engines,rect,circ,line,label,background,clamp,random,randInt,pick,shuffle,Particles}=Arcade;
  const gold="#ffda76",mint="#6ef5c9",pink="#ff83bf",white="#f5ebff",tau=Math.PI*2;
  const fmt=v=>new Intl.NumberFormat("cs-CZ",{maximumFractionDigits:2}).format(v);
  const betList=[1,5,10,25];
  const wheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const red=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  const ease=t=>1-Math.pow(1-t,3);
  const norm=a=>((a%tau)+tau)%tau;

  engines.roulette=api=>{
    const numbers=[],outside=[];
    const CX=145,CY=170,R=115,units=tau/37, start=-Math.PI/2;
    const chips=new Map(),particle=new Particles();
    let bet=1,spin=null,angle=0,ballAngle=start,result=null,blink=0,score=0,message="Polož žetony na sázkové plátno";
    const cell=(x,y,w,h,key,title,payout,match,color)=>({x,y,w,h,key,title,payout,match,color});
    numbers.push(cell(276,214,24,83,"0","0",36,n=>n===0,"#287764"));
    for(let i=1;i<=36;i++){
      const col=Math.floor((i-1)/3),row=(36-i)%3;
      numbers.push(cell(301+col*25,214+row*28,24,27,String(i),String(i),36,n=>n===i,red.has(i)?"#aa3b54":"#322a42"));
    }
    const matchers=[n=>n>=1&&n<=12,n=>n>=13&&n<=24,n=>n>=25];
    for(let i=0;i<3;i++)outside.push(cell(301+i*100,300,99,26,"d"+i,(i+1)+". tucet",3,matchers[i],"#225c55"));
    [
      ["Sudá",n=>n>0&&n%2===0,"#225c55"],["Červená",n=>red.has(n),"#aa3b54"],
      ["Černá",n=>n>0&&!red.has(n),"#322a42"],["Lichá",n=>n%2===1,"#225c55"],
    ].forEach(([name,check,c],i)=>outside.push(cell(301+i*75,328,74,26,name,name,2,check,c)));
    const fields=[...numbers,...outside];
    const total=()=>Array.from(chips.values()).reduce((a,b)=>a+b,0);
    function status(){api.status("Žetony "+fmt(api.tokens()),"Sázky "+fmt(total()),"Žeton "+bet,message);api.score(score);}
    function controls(){
      api.actions([
        ...betList.map(value=>["◈ "+value,()=>{bet=value;controls();status();},!!spin,value===bet]),
        ["Vymazat sázky",()=>{chips.clear();message="Polož nové sázky";controls();status();},!!spin||!chips.size],
        ["Roztočit",roll,!!spin||total()===0,true],
      ]);
    }
    function roll() {
      if(spin||!total())return;
      const stake=total();
      if(!api.spend(stake)){message="Na tuto sázku nemáš žetony";status();return;}
      result=null;
      const target=randInt(0,36),final=angle+tau*1.72+random(.1,tau);
      const targetBall=norm(start+final+target*units);
      const diff=norm(ballAngle-targetBall)+tau*4;
      spin={target,final,from:angle,fromBall:ballAngle,diff,duration:4.15,t:0,mark:-1};
      message="Kolo se točí";api.snd.play("shoot");controls();status();
    }
    function complete(quiet=false) {
      const current=spin;
      result=wheel[current.target];
      angle=norm(current.final);ballAngle=norm(start+angle+current.target*units);
      let paid=0;
      for(const field of fields)if(field.match(result)&&chips.has(field.key))paid+=chips.get(field.key)*field.payout;
      if(paid) {
        api.earn(paid);score+=Math.round(paid*30);
        if(!quiet){api.snd.play("win");particle.burst(CX,CY,gold,37);}
      } else if(!quiet)api.snd.play("miss");
      message=result+" · "+(paid?"Výplata "+fmt(paid)+" ž.":"Bez výhry");
      chips.clear();blink=2.8;spin=null;status();controls();
    }
    status();controls();
    return {
      close(){if(spin)complete(true);},
      down(p){
        if(p.button!==0||spin)return;
        const field=fields.find(f=>p.x>=f.x&&p.x<f.x+f.w&&p.y>=f.y&&p.y<f.y+f.h);
        if(!field)return;
        if(total()+bet>api.tokens()){message="Na tento žeton nemáš dost žetonů";status();return;}
        chips.set(field.key,(chips.get(field.key)||0)+bet);
        result=null;message="Sázka přijata";api.snd.play("tick");status();controls();
      },
      update(dt) {
        particle.tick(dt);blink-=dt;
        if(!spin)return;
        spin.t+=dt;
        const progress=clamp(spin.t/spin.duration,0,1);
        angle=spin.from+(spin.final-spin.from)*ease(progress);
        ballAngle=spin.fromBall-spin.diff*ease(progress);
        const mark=Math.floor(norm(ballAngle-angle)/units);
        if(mark!==spin.mark&&Math.floor(spin.t*21)!==Math.floor((spin.t-dt)*21)) {spin.mark=mark;api.snd.tone(140+mark*11,.038,"triangle",.024);}
        if(progress===1)complete();
      },
      draw(ctx,t) {
        background(ctx,"#142923");
        rect(ctx,260,32,354,380,"#1d3d37");rect(ctx,264,36,346,372,"#274f43");
        label(ctx,"EVROPSKÁ RULETA",435,68,22,gold,"center");
        label(ctx,result===null?"Příští výsledek":String(result),435,116,result===null?14:34,white,"center");
        label(ctx,"ČÍSLO 35:1   ·   TUCET 2:1",435,170,13,"#b7dfc3","center");
        for(const [radius,color] of [[131,"#352032"],[129,"#bc9169"],[127,"#694437"],[125,"#e7c68e"],[123,"#49343b"],[116,"#bb976d"]])circ(ctx,CX,CY,radius,color);
        wheel.forEach((v,i)=>{
          const a=start+angle+i*units,r1=a-units*.5,r2=a+units*.5;
          const winner=result===v&&blink>0&&Math.sin(t*17)>0;
          ctx.beginPath();ctx.moveTo(CX,CY);ctx.arc(CX,CY,R,r1,r2);ctx.closePath();
          ctx.fillStyle=winner?gold:v===0?"#328474":red.has(v)?"#b54860":"#342840";ctx.fill();
          line(ctx,CX+Math.cos(r1)*76,CY+Math.sin(r1)*76,CX+Math.cos(r1)*R,CY+Math.sin(r1)*R,"#fbd99d64");
          label(ctx,String(v),CX+Math.cos(a)*101,CY+Math.sin(a)*101,9,winner?"#211728":white,"center");
        });
        circ(ctx,CX,CY,76,"#3a273a");circ(ctx,CX,CY,58,"#79514d");circ(ctx,CX,CY,47,"#41303c");
        for(let i=0;i<4;i++){
          const a=angle+i*tau/4,x=CX+Math.cos(a)*38,y=CY+Math.sin(a)*38;
          line(ctx,CX,CY,x,y,"#dbaf71",4);circ(ctx,x,y,5,"#f1cb8d");circ(ctx,x-1,y-2,2,"#fff4c9");
        }
        circ(ctx,CX,CY,18,"#b1815b");circ(ctx,CX,CY,9,gold);
        if(spin||result!==null) {
          const drop=spin?clamp((spin.t/spin.duration-.54)/.38,0,1):1;
          const radius=120-33*drop*drop*(3-2*drop);
          const x=CX+Math.cos(ballAngle)*radius,y=CY+Math.sin(ballAngle)*radius;
          circ(ctx,x+1,y+1,4,"#362734");circ(ctx,x,y,3.8,"#ebd9b8");circ(ctx,x-1,y-1,1.8,"#fffbed");
        }
        for(const f of fields) {
          const winner=result!==null&&f.match(result)&&blink>0&&Math.sin(t*17)>0;
          rect(ctx,f.x,f.y,f.w,f.h,winner?gold:f.color);
          label(ctx,f.title,f.x+f.w*.5,f.y+f.h*.5,12,winner?"#282033":white,"center");
          if(chips.has(f.key)) {
            const x=f.x+f.w-8,y=f.y+f.h-7;
            circ(ctx,x,y,8,gold);circ(ctx,x,y,6,"#3b2b39");
            label(ctx,String(chips.get(f.key)),x,y,8,gold,"center");
          }
        }
        particle.draw(ctx);
        label(ctx,message,320,449,15,white,"center");
      },
    };
  };

  engines.plinko=api=>{
    const C=320,U=89,DY=43,DX=46, steps=8, bins=[10,3,1.5,.5,.2,.5,1.5,3,10];
    const colors=["#ff9b72","#e59bf0","#b1a3fd","#75ddda","#5a949e","#75ddda","#b1a3fd","#e59bf0","#ff9b72"];
    const particle=new Particles(), flashes=new Map(), balls=[];
    let bet=1,aim=C,score=0,cool=0,result=-1,message="Pusť žeton do pyramidy";
    const pegX=(row,index)=>C+(index-row/2)*DX;
    const pegY=row=>U+row*DY;
    function status(){api.score(score);api.status("Žetony "+fmt(api.tokens()),"Sázka "+bet+" ž.",message);}
    function controls(){api.actions(betList.map((v)=>["◈ "+v,()=>{bet=v;controls();status();},false,v===bet]));}
    function drop() {
      if(cool>0||balls.length>=8)return;
      if(!api.spend(bet)){message="Na tuto sázku nemáš žetony";status();return;}
      const startX=clamp(aim,C-20,C+20);
      const bias=clamp((startX-C)/105,-.18,.18);
      const route=Array.from({length:steps},(_,i)=>Number(Math.random()<.5+(i===0?bias:0)));
      balls.push({row:-1,index:0,t:0,duration:.19,fx:startX,fy:48,tx:C,ty:pegY(0)-7,x:startX,y:48,bet,route});
      cool=.24;message="Žeton padá";api.snd.play("shoot");status();
    }
    function land(b,col,quiet=false) {
      const paid=b.bet*bins[col];
      api.earn(paid);score+=Math.round(paid*50);result=col;
      message=bins[col]+"× · Výplata "+fmt(paid)+" ž.";
      if(!quiet) {
        particle.burst(b.x,443,colors[col],Math.max(14,bins[col]*5));
        api.snd.play(bins[col]>=3?"win":"coin");
      }
      b.dead=true;status();
    }
    function hit(b) {
      if(b.row===steps-1){land(b,b.index);return;}
      b.row++;
      flashes.set(b.row+":"+b.index,.24);
      api.snd.tone([262,294,330,392,440,523,587,659][(b.row+b.index)%8],.135,"triangle",.046);
      b.index+=b.route[b.row];
      b.fx=b.x;b.fy=b.y;b.tx=pegX(b.row+1,b.index);b.ty=b.row===steps-1?442:pegY(b.row+1)-7;
      b.duration=random(.19,.28);b.t=0;
    }
    controls();status();
    return {
      close(){for(const b of balls)land(b,b.route.reduce((sum,dir)=>sum+dir,0),true);},
      move(p){aim=p.x;},down(p){if(p.button===0){aim=p.x;drop();}},
      key(code,repeat){if(code==="Space"&&!repeat)drop();},
      update(dt) {
        cool-=dt;particle.tick(dt);
        aim=clamp(aim+(Number(api.keys.has("ArrowRight"))-Number(api.keys.has("ArrowLeft")))*75*dt,C-20,C+20);
        for(const [key,value] of flashes){if(value<=dt)flashes.delete(key);else flashes.set(key,value-dt);}
        for(const b of balls) {
          b.t+=dt;
          const t=clamp(b.t/b.duration,0,1);
          b.x=b.fx+(b.tx-b.fx)*t;
          b.y=b.fy+(b.ty-b.fy)*t- (b.row<0?0:Math.sin(Math.PI*t)*12);
          if(t===1)hit(b);
        }
        for(let i=balls.length-1;i>=0;i--)if(balls[i].dead)balls.splice(i,1);
      },
      draw(ctx,t) {
        background(ctx,"#151323");
        label(ctx,"PLINKO",320,25,22,"#c6a9ff","center");
        line(ctx,298,70,115,421,"#8e72bb80",2);line(ctx,342,70,525,421,"#8e72bb80",2);
        for(let r=0;r<steps;r++)for(let i=0;i<=r;i++){
          const x=pegX(r,i),y=pegY(r),f=flashes.has(r+":"+i);
          circ(ctx,x,y,f?12:7,f?"#cfb0ff64":"#4d366a");
          circ(ctx,x,y+2,5,"#302340");circ(ctx,x,y,4,f?white:"#b7a3cc");rect(ctx,x-2,y-2,2,2,"#fff3da");
        }
        bins.forEach((v,i)=>{
          const x=pegX(steps,i);
          rect(ctx,x-DX/2,418,DX-1,39,"#29253d");
          rect(ctx,x-DX/2,417,2,41,colors[i]);
          if(result===i&&Math.sin(t*12)>0)rect(ctx,x-DX/2+2,432,DX-4,23,colors[i]+"74");
          label(ctx,fmt(v)+"×",x,448,12,colors[i],"center");
        });
        rect(ctx,297,46,46,8,"#46345e");circ(ctx,clamp(aim,C-20,C+20),46,6,gold);
        for(const b of balls){circ(ctx,b.x,b.y,10,"#f9b95863");circ(ctx,b.x,b.y,6,gold);circ(ctx,b.x-1,b.y-2,2,white);}
        particle.draw(ctx);
      },
    };
  };

  engines.blackjack=api=>{
    const ranks=["A","2","3","4","5","6","7","8","9","10","J","Q","K"],suits=["♠","♥","♦","♣"];
    let deck=[],hands=[],dealer=[],active=0,stake=1,stage="idle",dealerHidden=true,queue=[],delay=0,
      score=0,message="Nastav sázku a rozdej karty", totalPaid=0;
    const value=(cards)=>{
      let sum=0,aces=0;
      for(const c of cards) {
        if(c.rank==="A"){sum+=11;aces++;}
        else sum+=Math.min(Number(c.rank)||10,10);
      }
      while(sum>21&&aces>0){sum-=10;aces--;}
      return sum;
    };
    const natural=hand=>!hand.split&&hand.cards.length===2&&value(hand.cards)===21;
    function freshDeck() {
      return shuffle(Array.from({length:6},()=>suits.flatMap(suit=>ranks.map(rank=>({rank,suit})))).flat());
    }
    const card=()=>({...deck.pop(),animation:0});
    const current=()=>hands[active];
    function status(){api.score(score);api.status("Žetony "+fmt(api.tokens()),"Sázka "+stake,"Ruka "+(hands.length?active+1+"/"+hands.length:"–"),message);}
    function controls(){
      const player=stage==="player",h=current();
      const available=api.tokens();
      const canSplit=player&&h.cards.length===2&&h.cards[0].rank===h.cards[1].rank&&hands.length<4&&available>=h.bet;
      const canDouble=player&&h.cards.length===2&&available>=h.bet;
      api.actions([...betList.map(v=>["◈ "+v,()=>{stake=v;controls();status();},!(stage==="idle"||stage==="result"),v===stake]),
        ["Rozdat",deal,!(stage==="idle"||stage==="result"),true],["Dobrat",hit,!player],
        ["Stát",advance,!player],["Dvojnásobek",double,!canDouble],["Rozdělit",split,!canSplit]]);
    }
    function deal() {
      if(stage!=="idle"&&stage!=="result")return;
      if(!api.spend(stake)){message="Na tuto sázku nemáš žetony";status();return;}
      if(deck.length<55)deck=freshDeck();
      dealer=[];hands=[{cards:[],bet:stake,split:false,outcome:""}];active=0;totalPaid=0;
      stage="dealing";dealerHidden=true;delay=.1;
      queue=[current().cards,dealer,current().cards,dealer];message="Krupiér rozdává";
      controls();status();
    }
    function finishHand(quiet=false) {
      dealerHidden=false;
      const dealerValue=value(dealer),dealerBlack=dealer.length===2&&dealerValue===21;
      totalPaid=0;
      for(const h of hands) {
        const v=value(h.cards);
        if(v>21){h.outcome="Přetaženo";continue;}
        if(natural(h)) {
          totalPaid+=h.bet*(dealerBlack?1:2.5);
          h.outcome=dealerBlack?"Remíza":"Blackjack";
        } else if(!dealerBlack&&(dealerValue>21||v>dealerValue)) {totalPaid+=h.bet*2;h.outcome="Výhra";}
        else if(!dealerBlack&&v===dealerValue){totalPaid+=h.bet;h.outcome="Remíza";}
        else h.outcome="Prohra";
      }
      stage="result";
      const paidIn=hands.reduce((a,h)=>a+h.bet,0);
      if(totalPaid)api.earn(totalPaid);
      score+=Math.round(Math.max(0,totalPaid-paidIn)*50);
      message=totalPaid>paidIn?"Výplata "+fmt(totalPaid)+" ž.":totalPaid===paidIn?"Remíza · sázka se vrací":totalPaid?"Výplata "+fmt(totalPaid)+" ž.":"Krupiér vyhrál";
      if(!quiet)api.snd.play(totalPaid>paidIn?"win":totalPaid===paidIn?"tick":"miss");
      controls();status();
    }
    function dealerTurn(){
      stage="dealer";dealerHidden=false;delay=.55;message="Krupiér hraje";controls();status();
    }
    function advance() {
      if(stage!=="player")return;
      if(active+1<hands.length) {
        active++;
        if(value(current().cards)>=21){advance();return;}
        message="Hraješ ruku "+(active+1);controls();status();
      } else dealerTurn();
    }
    function hit() {
      if(stage!=="player")return;
      current().cards.push(card());api.snd.play("tick");
      if(value(current().cards)>=21)advance();else {controls();status();}
    }
    function double() {
      const h=current();
      if(!h||stage!=="player"||h.cards.length!==2||!api.spend(h.bet))return;
      h.bet*=2;h.cards.push(card());api.snd.play("coin");advance();
    }
    function split() {
      const h=current();
      if(!h||stage!=="player"||h.cards.length!==2||h.cards[0].rank!==h.cards[1].rank||hands.length>=4||!api.spend(h.bet))return;
      const ace=h.cards[0].rank==="A";
      const other={cards:[h.cards.pop(),card()],bet:h.bet,split:true,outcome:""};
      h.split=true;h.cards.push(card());
      hands.splice(active+1,0,other);msgHand();
      if(ace) {
        active++;
        advance();
      } else if(value(h.cards)===21)advance();
    }
    function msgHand(){message="Rozdělený pár · ruka "+(active+1);api.snd.play("coin");controls();status();}
    function drawCard(ctx,c,x,y,w,hidden=false) {
      const h=w*1.43;
      const t=1-ease(clamp(c.animation/.32,0,1));
      x+=(572-x)*t;y+=(46-y)*t;
      rect(ctx,x+3,y+4,w,h,"#0d191d8f");
      rect(ctx,x,y,w,h,hidden?"#74465d":"#f5e5db");
      rect(ctx,x+1,y+1,w-2,h-2,hidden?"#8b5970":"#fff4e8");
      if(hidden){
        for(let yy=y+5;yy<y+h-4;yy+=7)for(let xx=x+5;xx<x+w-4;xx+=7)rect(ctx,xx,yy,2,2,"#e198a5");
        return;
      }
      const cName=c.suit==="♥"||c.suit==="♦"?"#b73055":"#292036";
      label(ctx,c.rank,x+5,y+9,w*.25,cName);
      const count=Number(c.rank);
      if(count>=2&&count<=10){
        const pairs=Math.floor(count/2);
        for(let i=0;i<pairs;i++)for(const side of [.32,.68])
          label(ctx,c.suit,x+w*side,y+h*(pairs===1?.5:.23+.54*i/(pairs-1)),w*.24,cName,"center");
        if(count%2)label(ctx,c.suit,x+w*.5,y+h*.5,w*.22,cName,"center");
      } else {
        ctx.strokeStyle="#caae87";ctx.strokeRect(x+w*.16,y+h*.2,w*.68,h*.6);
        label(ctx,c.suit,x+w*.5,y+h*.5,w*.65,cName,"center");
      }
      label(ctx,c.rank,x+w-5,y+h-9,w*.22,cName,"right");
    }
    status();controls();
    return {
      close(){
        if(stage==="idle"||stage==="result")return;
        if(stage==="dealing")for(const list of queue)list.push(card());
        if(!natural(hands[0])&&hands.some(h=>value(h.cards)<=21)) {
          while(value(dealer)<17)dealer.push(card());
        }
        finishHand(true);
      },
      update(dt) {
        for(const c of [...dealer,...hands.flatMap(h=>h.cards)])c.animation+=dt;
        delay-=dt;
        if(stage==="dealing"&&delay<=0) {
          if(queue.length){
            queue.shift().push(card());delay=.21;api.snd.tone(310,.09,"triangle",.032);
          } else if(natural(current())||value(dealer)===21)finishHand();
          else{stage="player";message="Tvůj tah";controls();status();}
        }
        if(stage==="dealer"&&delay<=0) {
          if(value(dealer)<17&&hands.some(h=>value(h.cards)<=21)){
            dealer.push(card());delay=.43;api.snd.play("tick");
          } else finishHand();
        }
      },
      draw(ctx) {
        background(ctx,"#17372f");
        ctx.strokeStyle="#95a884";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(320,193,338,228,0,0,tau);ctx.stroke();
        for(let y=22;y<461;y+=10)rect(ctx,0,y,640,1,"#d1e4b40b");
        label(ctx,"BLACKJACK",320,29,24,gold,"center");
        label(ctx,"BLACKJACK 3:2   ·   KRUPIÉR STOJÍ NA 17",320,60,12,"#c1d9b8","center");
        for(let i=4;i>=0;i--)rect(ctx,550+i*2,53-i*2,37,53,i%2?"#9c6579":"#805471");
        label(ctx,"KRUPIÉR"+(dealer.length?(dealerHidden?" · "+value(dealer.slice(0,1))+" + ?":" · "+value(dealer)):""),320,103,15,"#d6eecc","center");
        const dealerGap=Math.min(62,420/Math.max(1,dealer.length));
        dealer.forEach((c,i)=>drawCard(ctx,c,320-dealerGap*dealer.length/2+i*dealerGap,122,53,i===1&&dealerHidden));
        line(ctx,55,225,585,225,"#81ad8f",1);
        const count=Math.max(1,hands.length);
        for(const [i,h] of hands.entries()) {
          const gap=560/count,x0=40+i*gap,activeNow=stage==="player"&&i===active;
          if(activeNow)rect(ctx,x0,247,gap-5,173,"#4c8066a1");
          label(ctx,"RUKA "+(i+1)+"  ·  "+value(h.cards),x0+gap/2,268,13,activeNow?mint:white,"center");
          const w=count>2?42:55,step=Math.min(w+7,(gap-w-12)/Math.max(1,h.cards.length-1));
          const begin=x0+gap/2-(w+(h.cards.length-1)*step)/2;
          h.cards.forEach((c,j)=>drawCard(ctx,c,begin+j*step,295,w));
          label(ctx,h.outcome||fmt(h.bet)+" ž.",x0+gap/2,393,13,gold,"center");
        }
        label(ctx,message,320,450,15,white,"center");
      },
    };
  };

  engines.slots=api=>{
    const colors=["#ff759e","#ffe182","#ffb456","#a8eac0","#9ee8ff","#ff8cbe"];
    const symbols=["Třešeň","Citron","Zvonek","Podkova","Diamant","Sedmička"];
    const rates=[4,5,8,10,15,35];
    const bits=new Particles();
    const sprites=[
      ["00001100","00011000","00101000","01001000","11100110","11101111","01101111","00000110"],
      ["00011000","00111100","01111110","11111111","11111111","01111110","00111100","00011000"],
      ["00011000","00111100","01111110","01111110","01111110","11111111","00011000","00011000"],
      ["01100110","01100110","01000010","01000010","01000010","01100110","00111100","00011000"],
      ["00111100","01111110","11111111","01111110","00111100","00011000","00011000","00000000"],
      ["11111111","11111111","00000110","00001100","00011000","00110000","01100000","01100000"],
    ];
    let bet=1, reels=[0,3,5], round=null,score=0,blink=0,lever=0,message="Nastav sázku a zatáhni za páku";
    function status(){api.score(score);api.status("Žetony "+fmt(api.tokens()),"Sázka "+bet+" ž.",message);}
    function controls(){api.actions([
      ...[1,2,3,4,5].map(v=>["◈ "+v,()=>{bet=v;controls();status();},!!round,v===bet]),
      ["Zatáhnout za páku",spin,!!round,true],
    ]);}
    function spin() {
      if(round)return;
      if(!api.spend(bet)){message="Na tuto sázku nemáš žetony";status();return;}
      const weighted=[0,0,0,0,0,1,1,1,1,2,2,2,3,3,3,4,4,5,5];
      const result=reels.map(()=>pick(weighted));
      const from=reels.slice();
      const target=result.map((symbol,i)=>from[i]+6*(4+i)+((symbol-from[i]+12)%6));
      round={result,from,target,time:0,bet,stopped:[false,false,false]};
      lever=.30;blink=0;message="Válce se točí";api.snd.play("shoot");status();controls();
    }
    function settle(quiet=false) {
      const [a,b,c]=round.result;
      const triple=a===b&&b===c;
      const cherries=round.result.filter(v=>v===0).length;
      const paid=round.bet*(triple?rates[a]:cherries===2?2:0);
      if(paid){
        api.earn(paid);score+=paid*45;blink=3;
        message=(triple&&a===5?"JACKPOT · ":"Výplata ")+fmt(paid)+" ž.";
        if(!quiet){bits.burst(320,280,triple&&a===5?gold:colors[a],triple&&a===5?64:30);api.snd.play("win");}
      } else {message="Bez výhry";if(!quiet)api.snd.play("tick");}
      round=null;status();controls();
    }
    function symbol(ctx,i,x,y,s) {
      sprites[i].forEach((row,yy)=>[...row].forEach((v,xx)=>{
        if(v==="1")rect(ctx,x+(xx-4)*s,y+(yy-4)*s,s,s,colors[i]);
      }));
      rect(ctx,x-2*s,y-1*s,2*s,s,"#fff4e1b5");
    }
    function duration(i){return 1.15+i*.55;}
    status();controls();
    return {
      close(){if(round)settle(true);},
      down(p){if(p.button===0&&p.x>=525&&p.y>129&&p.y<373)spin();},
      key(code,repeat){if(code==="Space"&&!repeat)spin();},
      update(dt) {
        lever-=dt;blink-=dt;bits.tick(dt);
        if(!round)return;
        round.time+=dt;
        for(let i=0;i<3;i++)if(round.time>=duration(i)&&!round.stopped[i]) {
          round.stopped[i]=true;reels[i]=round.result[i];api.snd.tone(170+i*85,.12,"square",.032);
        }
        if(round.stopped.every(Boolean))settle();
      },
      draw(ctx,t) {
        background(ctx,"#21132c");
        const lit=blink>0&&Math.sin(t*15)>0;
        rect(ctx,95,29,435,390,"#3d294f");
        rect(ctx,101,35,423,376,"#674371");
        rect(ctx,109,42,407,362,"#2e203c");
        for(let j=0;j<21;j++){
            const x=116+j*19,litBulb=(j+Math.floor(t*5))%5<2;
            for(const y of [46,396]){circ(ctx,x,y,3,"#a57470");circ(ctx,x,y-1,2,litBulb?"#fff1b1":"#d99e69");}
          }
          rect(ctx,120,56,384,116,"#1a1428");
        label(ctx,"VÝHERNÍ AUTOMAT",312,75,18,gold,"center");
        for(let i=0;i<6;i++) {
          const x=151+i*64;
          symbol(ctx,i,x,106,2);
          label(ctx,rates[i]+"×",x,130,13,colors[i],"center");
          label(ctx,i===5?"777":symbols[i],x,149,10,white,"center");
        }
        rect(ctx,120,192,384,160,"#1c142a");
        for(let i=0;i<3;i++){
          const x=128+i*125,w=117;
          const pos=round?round.from[i]+(round.target[i]-round.from[i])*ease(clamp(round.time/duration(i),0,1)):reels[i];
          const whole=Math.floor(pos),shift=(pos-whole)*94;
          ctx.save();ctx.beginPath();ctx.rect(x,198,w,148);ctx.clip();
          rect(ctx,x,198,w,148,"#40304d");
          for(let offset=-1;offset<=2;offset++){
            const mid=272+offset*94-shift;
            rect(ctx,x+4,mid-42,w-8,84,"#2a213b");
            symbol(ctx,(whole+offset+600)%6,x+w/2,mid,7);
          }
          rect(ctx,x,198,w,23,"#160c234f");rect(ctx,x,323,w,23,"#160c234f");
          ctx.restore();
        }
        rect(ctx,121,268,382,3,lit?gold:"#ffb37560");
        rect(ctx,103,263,18,13,lit?gold:pink);rect(ctx,503,263,18,13,lit?gold:pink);
        rect(ctx,528,254,31,71,"#3e2e4c");
        const y=lever>0?187+(1-lever/.3)*100:185;
        line(ctx,550,292,565,y,"#dcbbd5",9);circ(ctx,565,y,18,lit?gold:"#f77b9d");circ(ctx,560,y-6,5,"#ffd1d5");
        label(ctx,"2 TŘEŠNĚ  ·  2×",312,380,14,"#d9b2dc","center");
        for(let i=0;i<25;i++){
          const x=107+i*17;
          if(x<518){rect(ctx,x,43,3,3,i%3===0?gold:pink);rect(ctx,x,400,3,3,i%3===0?pink:gold);}
        }
        bits.draw(ctx);label(ctx,message,320,450,16,white,"center");
      },
    };
  };
})();
