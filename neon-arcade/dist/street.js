"use strict";

// All scenery is painted once at cartridge resolution, including the lettering.
(() => {
  const {rect, pixel} = Arcade;
  const alphabet = {
    A:["01110","11011","11011","11111","11011","11011","11011"],
    C:["01111","11000","11000","11000","11000","11000","01111"],
    D:["11110","11011","11011","11011","11011","11011","11110"],
    E:["11111","11000","11000","11110","11000","11000","11111"],
    N:["11001","11101","11101","11011","11011","11001","11001"],
    O:["01110","11011","11011","11011","11011","11011","01110"],
    R:["11110","11011","11011","11110","11100","11010","11011"],
  };
  function letters(ctx, text, x, y, sx, sy, color, italic=false) {
    for (const [index, ch] of [...text].entries()) {
      alphabet[ch].forEach((row, r) => [...row].forEach((bit, col) => {
        if (bit === "1") for(let k=0;k<sy;k++) {
          const shift=italic?Math.floor((7*sy-r*sy-k)/4):0;
          rect(ctx,x+(index*6+col)*sx+shift,y+r*sy+k,sx,1,typeof color==="string"?color:color[r]);
        }
      }));
    }
  }
  Arcade.titleArt = canvas => {
    canvas.width=217; canvas.height=93;
    const c=canvas.getContext("2d");
    function word(text,x,y,sx,sy,ramp,edge) {
      for(let d=7;d>=0;d--) letters(c,text,x+d,y+d,sx,sy,d===7?"#160d29":edge,true);
      letters(c,text,x,y-1,sx,sy,"#fff1c1",true);
      letters(c,text,x,y+1,sx,sy,ramp,true);
      letters(c,text,x,y,sx,sy,ramp,true);
    }
    word("NEON",7,1,8,5,["#fff4c4","#ffe88c","#ffd769","#ffba5d","#ff9958","#ff785a","#f25a64"],"#ab315a");
    word("ARCADE",0,42,5,6,["#ffd6db","#ffa9b3","#ff869c","#ff648a","#fb477d","#ef3379","#df2877"],"#781f61");
    for(let i=0;i<3;i++)rect(c,178+i*8,23-i*4,18-i*3,2,i===0?"#ee577f":"#ffba80");
  };
  function artist(ctx) {
    let seed=77129;
    const rand = n => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
    const r=(x,y,w,h,c)=>rect(ctx,x,y,w,h,c);
    function line(x,y,xx,yy,c,width=1) {
      const n=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);
      for(let k=0;k<=n;k++)r(x+(xx-x)*k/n,y+(yy-y)*k/n,width,width,c);
    }
    function poly(points,c) {
      // Scanline fill keeps diagonal silhouettes on the pixel grid.
      const ys=points.map(p=>p[1]), lo=Math.ceil(Math.min(...ys)),hi=Math.max(...ys);
      for(let y=lo;y<hi;y++){
        const cuts=[];
        points.forEach(([x1,y1],i)=>{
          const [x2,y2]=points[(i+1)%points.length];
          if((y1<=y&&y2>y)||(y2<=y&&y1>y))cuts.push(x1+(x2-x1)*(y-y1)/(y2-y1));
        });
        cuts.sort((a,b)=>a-b);
        for(let i=0;i<cuts.length;i+=2)r(Math.ceil(cuts[i]),y,Math.ceil(cuts[i+1])-Math.ceil(cuts[i]),1,c);
      }
    }
    function disk(x,y,a,b,c) {
      for(let j=-b;j<=b;j++){const w=Math.round(a*Math.sqrt(1-j*j/(b*b)));r(x-w,y+j,2*w+1,1,c);}
    }
    function tower(x,base,w,h,near) {
      const top=base-h, side=Math.floor(w*.19);
      r(x,top,w,h,near?"#22203e":"#4d355c");r(x+w-side,top,side,h,near?"#17192e":"#392b4b");
      r(x+2,top-3,w-7,3,near?"#42304b":"#654363");
      if(w>16){r(x+3,top-7,w*.48,5,near?"#272037":"#503650");line(x+w*.39,top-6,x+w*.39,top-14-rand(18),"#403047");}
      for(let yy=top+5;yy<base-3;yy+=5)for(let xx=x+3;xx<x+w-side-2;xx+=5){
        const k=rand(10);if(k<6)r(xx,yy,near?2:1,near?2:1,["#9f607d","#815576","#846989","#b07b84","#5d597c","#69506b"][k]);
      }
    }
    const sky=ctx.createLinearGradient(0,0,0,240);
    sky.addColorStop(0,"#15152f");sky.addColorStop(.42,"#352754");sky.addColorStop(.78,"#82527a");sky.addColorStop(1,"#d78387");
    ctx.fillStyle=sky;ctx.fillRect(0,0,720,405);
    for(let i=0;i<155;i++){const x=rand(720),y=rand(140);r(x,y,1,1,i%4?"#847c9b":"#e6c6d6");if(i%31===0){r(x-2,y,5,1,"#9f89af");r(x,y-2,1,5,"#beabc9");}}
    for(let y=-32;y<=32;y++) {
      if(y>3&&(y+33)%7<Math.floor((y+4)/9))continue;
      const w=Math.round(Math.sqrt(32*32-y*y));
      r(461-w,78+y,w*2,1,y<0?"#ffd39a":y<12?"#ffb48b":"#f59388");
    }
    for(let i=0;i<45;i++){const x=rand(720),y=98+rand(77);r(x,y,rand(32)+3,1,"#a2748a66");}
    for(let x=-5;x<720;){const w=10+rand(19);tower(x,222,w,25+rand(75),false);x+=w-2;}
    for(let x=-10;x<720;){const w=16+rand(28);tower(x,238,w,20+rand(91),true);x+=w-2;}
    // Street and reflected windows, widening towards the foreground.
    r(0,237,720,168,"#161a32");
    for(let y=237;y<405;y++){
      const n=(y-237)/168;
      for(let k=0;k<18;k++){
        const x=rand(720);
        r(x,y,1+rand(3+Math.floor(n*18)),1,["#29253f","#302841","#212239","#383048"][rand(4)]);
      }
    }
    for(const [x,w,c] of [[439,16,"#28bca7"],[488,8,"#ff946d"],[526,19,"#e1657f"],[561,22,"#d45985"],[604,11,"#efab80"],[646,26,"#4489aa"],[697,8,"#ff86a7"]]){
      for(let j=0;j<125;j++){const y=287+rand(118),d=(y-287)*.19;r(x+rand(w+Math.floor(d*2))-d,y,2+rand(w),1,c+(y%5===0?"79":"38"));}
    }
    for(let j=0;j<3;j++)line(0,289+j*32,362,239+j*4,"#655365");
    line(309,405,717,322,"#7e6974",2);line(322,405,717,325,"#473c53");
    // Receding apartment wing and the arcade's brick shell.
    poly([[332,154],[411,132],[411,285],[332,251]],"#25223a");
    for(let i=0;i<5;i++){
      const x=338+i*14,top=157-i*3;
      for(let j=0;j<3;j++){r(x,top+j*24,9,13,"#171729");r(x+1,top+2+j*24,6,8,(i+j)%3?"#65445a":"#d29583");r(x+4,top+j*24,1,12,"#29233b");}
    }
    poly([[381,140],[447,108],[447,296],[381,260]],"#33253f");
    for(let x=385;x<444;x+=7)line(x,145-(x-385)*.47,x,259+(x-385)*.5,"#4c344c");
    poly([[381,138],[447,105],[447,111],[381,144]],"#9f6176");
    poly([[438,110],[659,91],[659,299],[438,295]],"#52374b");
    poly([[659,91],[708,120],[708,276],[659,299]],"#31273e");
    for(let y=119;y<291;y+=6){
      line(441,y,657,y-(294-y)*.074,"#3d2e42");
      for(let x=443+(y%12?8:0);x<657;x+=17)r(x,y-5-(294-y)*.074*(x-441)/216,1,4,"#463246");
    }
    // Rooftop cornices, water tank, aerials and air conditioning.
    poly([[433,105],[660,85],[713,115],[710,121],[659,95],[434,115]],"#261e32");
    line(434,105,660,85,"#e59b9c",2);line(660,85,712,115,"#805879",2);
    r(581,64,28,25,"#413348");disk(595,64,14,4,"#70536a");r(580,70,30,2,"#8d6372");r(581,82,28,2,"#936875");
    for(const x of [584,604])r(x,86,2,6,"#392b41");
    for(const x of [470,484,632]){r(x,63,2,36,"#30263c");line(x-8,68,x+10,65,"#65536a");line(x-7,73,x+9,70,"#796074");}
    r(503,85,40,13,"#373042");r(504,84,38,2,"#977189");
    for(let x=506;x<540;x+=4)r(x,89,2,6,"#716073");
    // Forward-lit marquee. Banded chrome sides and dimensional letter shadows.
    r(433,131,232,51,"#18172b");r(430,126,235,49,"#824360");r(428,123,236,47,"#dd7088");
    r(430,124,232,3,"#ffe5b6");r(432,129,228,37,"#48273e");r(435,132,222,31,"#77384e");
    for(let y=132;y<163;y+=3)r(435,y,222,1,"#8c4056");
    letters(ctx,"ARCADE",463,137,5,3,"#451e3a");letters(ctx,"ARCADE",461,135,5,3,["#fffada","#fff1be","#ffe5ae","#ffdb9d","#ffc492","#ffad86","#ff997e"]);
    for(let i=0;i<5;i++){r(440+i*2,137+i*3,3,2,"#ff9da0");r(645-i*2,137+i*3,3,2,"#ff9da0");}
    r(429,168,235,2,"#ffc5b0");r(437,175,219,3,"#291c35");
    // Recessed windows with individual arcade cabinets behind the glass.
    r(445,184,199,89,"#251e32");r(447,185,194,81,"#96556b");
    for(let i=0;i<5;i++){const x=449+i*38;r(x,188,35,76,"#49334e");r(x,189,34,2,"#ffaf95");
      const c=["#6bdfc9","#ec86a1","#9e9aee","#ffa984","#62d0d0"][i];
      poly([[x+2,246],[x+5,224],[x+8,218],[x+6,203],[x+27,203],[x+27,219],[x+31,227],[x+28,254],[x+3,254]],"#231d35");
      r(x+7,204,19,4,c);r(x+9,211,15,12,"#1b2438");r(x+10,212,13,9,c+"92");pixel(ctx,["snake","frog","invaders","bricks","maze"][i],x+12,212,1,c);
      r(x+4,225,25,3,c);r(x+7,228,19,12,"#4b344d");r(x+21,232,2,4,c);
      for(let j=0;j<3;j++)line(x+1+j*4,205,x+12+j*4,191,"#ffd4c92c");
      r(x+34,186,3,80,"#1f2033");r(x+34,186,1,78,"#e19d99");
    }
    r(445,265,195,5,"#d1868e");r(444,271,197,10,"#563548");r(444,283,202,3,"#ae6980");
    // Glass double doors, canopy, entry steps, pavement.
    r(530,182,52,103,"#232035");r(532,184,48,98,"#9f6879");
    for(let i=0;i<2;i++){const x=534+i*24;r(x,188,20,89,"#483a50");r(x+1,190,17,60,"#81556b");r(x+2,193,15,2,"#ffc49a");r(x+1,220,17,22,"#51455c");line(x+2,241,x+16,226,"#ad7f8a");r(x+(i?3:15),249,2,10,"#ffd4aa");}
    for(let i=0;i<3;i++){r(526-i*3,283+i*3,60+i*6,3,"#8b6975");r(526-i*3,285+i*3,60+i*6,1,"#362839");}
    poly([[379,259],[441,288],[659,292],[713,269],[720,275],[660,305],[436,301],[375,270]],"#756071");
    line(436,302,660,306,"#b4838c",2);line(660,306,718,280,"#7b677e",2);
    // Turquoise vending machine, separate cans behind the lit glass.
    const vx=407,vy=210;
    r(vx+2,vy+3,26,65,"#171b2c");r(vx,vy,25,65,"#39737d");r(vx,vy,22,63,"#558f99");r(vx+1,vy+1,20,4,"#b3f4db");
    r(vx+2,vy+7,16,31,"#193245");r(vx+3,vy+8,14,28,"#83c8bd");
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){r(vx+4+i*4,vy+10+j*9,3,6,["#e9b282","#ce8589","#4c799a"][(i+j)%3]);r(vx+4+i*4,vy+10+j*9,2,1,"#f8deb4");}
    r(vx+19,vy+20,3,8,"#2b4759");r(vx+3,vy+43,14,2,"#b5e3d2");r(vx+4,vy+52,14,6,"#26394a");
    // Vertical projecting sign with a pixel alien and running lights.
    r(664,126,15,3,"#30253c");r(664,174,15,3,"#30253c");r(675,117,20,72,"#241c34");r(674,116,19,69,"#e06b9e");r(676,118,15,64,"#493151");
    for(let i=0;i<3;i++){pixel(ctx,["invaders","bricks","invaders"][i],679,126+i*18,1,i%2?"#f8b5a2":"#ff9eba");}
    r(674,118,1,64,"#ffd1ba");r(695,122,2,61,"#764666");
    // External conduits and air vents.
    for(let i=0;i<2;i++){const y=204+i*23;r(672,y,25,17,"#201f31");r(671,y-1,24,16,"#655469");for(let j=0;j<4;j++)r(674,y+2+j*3,16,1,"#312b40");}
    line(705,147,705,269,"#71546a",2);
    // Foreground scooter silhouette, kickstand and mirrored chrome.
    for(const x of [620,647]){disk(x,292,8,8,"#15172a");disk(x,292,5,5,"#786777");disk(x,292,3,3,"#242b3a");r(x-4,286,7,1,"#d49c9e");}
    poly([[617,282],[631,281],[636,286],[640,284],[642,273],[647,273],[651,284],[646,288],[641,289],[626,290],[622,286],[616,286]],"#a84b6a");
    r(618,279,13,3,"#272036");r(620,282,11,2,"#fa9699");line(644,275,640,268,"#b2969f",2);r(637,267,7,2,"#292438");r(645,275,4,3,"#ffdcac");line(631,290,628,296,"#302b3b",2);
    // Overhead cables with slack and transformer pole.
    function wire(x1,y1,x2,y2,sag,c){let last=[x1,y1];for(let i=1;i<=35;i++){const t=i/35,n=[Math.round(x1+(x2-x1)*t),Math.round(y1+(y2-y1)*t+4*sag*t*(1-t))];line(...last,...n,c);last=n;}}
    for(let i=0;i<3;i++)wire(282,-8+i*5,717,91+i*3,29+i*2,"#252139");
    r(714,49,6,235,"#242135");r(714,49,1,231,"#78566b");r(701,62,20,3,"#31273b");
    for(let i=0;i<2;i++)wire(-10,22+i*6,354,111+i*2,29,"#242339");
    // Dim near-left foreground makes the menu part of the silhouette.
    const shade=ctx.createLinearGradient(0,0,430,0);shade.addColorStop(0,"#101021ec");shade.addColorStop(.66,"#151329b5");shade.addColorStop(1,"#15132900");ctx.fillStyle=shade;ctx.fillRect(0,0,430,405);
  }
  Arcade.paintStreet=canvas=>{
    const backdrop=document.createElement("canvas");
    backdrop.width=canvas.width;backdrop.height=canvas.height;
    artist(backdrop.getContext("2d"));
    const ctx=canvas.getContext("2d");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let last=-1;
    return time=>{
      const tick=reduced.matches?0:Math.floor(time*8);
      if(tick===last)return;
      last=tick;ctx.drawImage(backdrop,0,0);
      for(let i=0;i<24;i++){
        const cycle=(tick+i*23)%40, x=370+(i*83)%346, y=302+(i*33)%98;
        if(cycle<4){
          rect(ctx,x-cycle,y,cycle*2+1,1,"#eaa3ad59");
          rect(ctx,x-1,y-1,2,1,"#805e81");
        }
      }
      for(let i=0;i<14;i++){
        const x=437+i*16;
        rect(ctx,x,164,2,1,(i+tick)%7<2?"#ffe6b4":"#ac6b76");
      }
    };
  };
})();
