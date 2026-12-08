"use strict";

(() => {
  const { games, zones, engines, Sound, pixel, titleArt, clamp } = Arcade;
  const by = id => document.getElementById(id);
  const number = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 2 });
  const saveKey = "neon-arcade-save-1";
  const initial = {tokens:50, score:0, records:{}, plays:0, sound:true, crt:true, difficulty:4};
  let saved;
  try { saved=JSON.parse(localStorage.getItem(saveKey)); } catch {}
  const wallet={...initial,...saved};
  const snd=new Sound(wallet.sound), keys=new Set();
  const hallCanvas=by("hall"), gameCanvas=by("game"), ctx=gameCanvas.getContext("2d");
  const panel=by("panel"), play=by("play"), catalog=by("catalog");
  const menuButtons=[...document.querySelectorAll(".menu button")];
  const portrait=matchMedia("(orientation: portrait)");
  let fullscreenTried=false;
  ctx.imageSmoothingEnabled=false;
  let session=null, filter="all", highlighted=null, toastTimer, lastTime=performance.now(), hallFrame=0;

  function persist() {
    try { localStorage.setItem(saveKey,JSON.stringify(wallet)); } catch {}
  }
  function updateWallet() {
    by("tokens").textContent=number.format(wallet.tokens);
    by("total-score").textContent=String(wallet.score).padStart(6,"0");
    persist();
  }
  function spend(amount) {
    if(wallet.tokens+1e-8<amount) return false;
    earn(-amount);
    return true;
  }
  function earn(amount) {
    wallet.tokens=Math.round((wallet.tokens+amount)*100)/100;
    updateWallet();
  }
  function node(tag,className,content) {
    const el=document.createElement(tag);
    if(className) el.className=className;
    if(content!==undefined) el.textContent=content;
    return el;
  }
  function art(g) {
    const span=node("span","machine-art"), canvas=node("canvas");
    canvas.width=24;canvas.height=24;
    canvas.setAttribute("aria-hidden","true");
    pixel(canvas.getContext("2d"),g.id,4,4,2,g.color);
    span.append(canvas);
    return span;
  }
  function button(content,fn,className="secondary") {
    const el=node("button",className,content);
    el.type="button";el.addEventListener("click",fn);
    return el;
  }
  function notify(s) {
    const toast=by("toast");
    toast.textContent=s;toast.hidden=false;
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>{toast.hidden=true;},2800);
  }
  function refill() {
    earn(30);snd.play("coin");notify("Směnárna připsala 30 žetonů.");
  }
  function showPanel(caption) {
    keys.clear();
    delete panel.dataset.machine;
    by("panel-caption").textContent=caption;
    const body=by("panel-body");
    body.replaceChildren();
    if(!panel.open) panel.showModal();
    return body;
  }
  function exchange() {
    const body=showPanel("SMĚNÁRNA");
    body.append(node("h2",null,"Směnárna žetonů"),node("p",null,wallet.tokens<3?
      "Doplň si 30 herních žetonů zdarma.":"Až ti zůstanou méně než 3 žetony, můžeš si tu zdarma vyzvednout dalších 30."));
    const row=node("div","panel-actions");
    if(wallet.tokens<3) row.append(button("Přidat 30 žetonů",()=>{refill();panel.close();},"primary"));
    row.append(button("Zpět do herny",()=>panel.close()));
    body.append(row);
  }
  function setSound() {
    snd.enabled=wallet.sound;
    for(const id of ["sound","game-sound"]) {
      const el=by(id);
      el.setAttribute("aria-pressed",wallet.sound);
      el.setAttribute("aria-label",wallet.sound?"Zvuk zapnutý":"Zvuk vypnutý");
      by(id+"-indicator").textContent=wallet.sound?"◖))":"◖×";
    }
    persist();
  }
  function setCrt() {
    for(const s of [by("console"),by("game-screen")]) s.classList.toggle("crt",wallet.crt);
    for(const el of [by("crt"),by("game-crt")]) {
      el.setAttribute("aria-pressed",wallet.crt);
      el.setAttribute("aria-label",wallet.crt?"Vypnout CRT efekt":"Zapnout CRT efekt");
    }
    persist();
  }
  function syncFullscreen() {
    for(const el of document.querySelectorAll("[data-fullscreen]")) {
      el.hidden=!document.fullscreenEnabled;
      el.setAttribute("aria-pressed",!!document.fullscreenElement);
      el.title=document.fullscreenElement?"Ukončit celou obrazovku":"Celá obrazovka";
      el.setAttribute("aria-label",el.title);
    }
  }
  function enterFullscreen() {
    if(!fullscreenTried&&document.fullscreenEnabled&&!document.fullscreenElement) {
      fullscreenTried=true;
      document.documentElement.requestFullscreen().catch(()=>{});
    }
  }
  function setView(view) {
    keys.clear();
    document.body.dataset.view=view;
    by("title-screen").hidden=view!=="title";
    by("hall-screen").hidden=by("hall-foot").hidden=view!=="hall";
    if(view==="hall") hallCanvas.focus({preventScroll:true});
    else menuButtons[0].focus({preventScroll:true});
  }
  function chooseMenu(el) {
    menuButtons.forEach(b=>b.classList.toggle("chosen",b===el));
  }
  function renderCatalog() {
    const filters=by("filters"),list=by("machine-list");
    filters.replaceChildren();
    for(const z of [{id:"all",name:"Vše"},...zones]) {
      const f=button(z.name,()=>{
        filter=z.id;renderCatalog();filters.querySelector('[aria-pressed="true"]').focus();
      },"filter");
      f.setAttribute("aria-pressed",z.id===filter);
      if(z.color) {
        const color=node("i");
        color.style.setProperty("--zone",z.color);
        f.prepend(color);
      }
      filters.append(f);
    }
    const items=games.filter(g=>filter==="all"||g.zone.id===filter);
    by("catalog-count").textContent=filter==="all"?"17 automatů ve 4 zónách":
      items.length+" "+(items.length>4?"automatů":"automaty");
    list.replaceChildren();
    list.scrollTop=0;
    for(const g of items) {
      const row=button("",()=>selectGame(g),"machine");
      row.style.setProperty("--accent",g.color);
      row.dataset.machine=g.id;
      row.classList.toggle("is-near",highlighted===g);
      const text=node("span");
      text.append(node("strong",null,g.name),node("small",null,g.genre));
      row.append(art(g),text,node("span",g.cost?"price":"price free",g.cost?"◈ "+g.cost:"Sázka"));
      list.append(row);
    }
  }
  const hall=Arcade.createHall(hallCanvas,(near,zone)=>{
    const text=near?near.name.toUpperCase():zone?zone.full.toUpperCase():"HLAVNÍ CHODBA";
    if(by("location").textContent!==text) by("location").textContent=text;
    if(near===highlighted) return;
    if(highlighted) document.querySelector('[data-machine="'+highlighted.id+'"]')?.classList.remove("is-near");
    if(near) document.querySelector('[data-machine="'+near.id+'"]')?.classList.add("is-near");
    highlighted=near;
  },snd);
  function showHelp() {
    const body=showPanel("OVLÁDÁNÍ");
    body.append(node("h2",null,"Jak hrát"));
    const dl=node("dl","help-list");
    for(const [command,detail] of [
      ["WASD / šipky","Pohyb po herně"],["E / mezerník","Otevřít automat v dosahu"],
      ["Esc","Zpět do herny"],["Myš / dotyk","Vybrat automat na mapě nebo v katalogu"],
      ["◈ Žetony","Vstupné, sázky a výhry ze hry"],
    ]) {
      const row=node("div");
      row.append(node("dt",null,command),node("dd",null,detail));
      dl.append(row);
    }
    body.append(dl);
  }
  function records() {
    const body=showPanel("REKORDY");
    body.append(node("h2",null,"Moje rekordy"),node("p",null,
      "Celkové skóre "+number.format(wallet.score)+" · Odehrané hry "+wallet.plays));
    const list=node("ul","record-list");
    for(const g of games.filter(g=>wallet.records[g.id]).sort((a,b)=>wallet.records[b.id]-wallet.records[a.id])) {
      const li=node("li");
      li.append(node("span",null,g.name),node("strong",null,number.format(wallet.records[g.id])));
      list.append(li);
    }
    body.append(list.childElementCount?list:node("p",null,"První body se tu objeví po dohrání hry."));
  }
  function selectOption(container,label,choices,value) {
    const row=node("label",null,label),select=node("select");
    for(const [id,title] of choices) {
      const option=node("option",null,title);
      option.value=id;
      select.append(option);
    }
    select.value=value;
    row.append(select);
    container.append(row);
    return select;
  }
  function selectGame(g) {
    if(!g) return;
    if(g.id==="exchange") { exchange();return; }
    snd.unlock();snd.play("tick");
    const body=showPanel(g.zone.full.toUpperCase());
    panel.dataset.machine=g.id;
    const title=node("div","panel-title");title.style.setProperty("--accent",g.color);
    const info=node("div");
    info.append(node("small",null,g.genre),node("h2",null,g.name));
    title.append(art(g),info);
    body.append(title,node("p",null,g.about),node("p",null,g.hint));
    if(wallet.records[g.id]) body.append(node("p",null,"Tvůj rekord · "+number.format(wallet.records[g.id])));
    const options=node("div","options");
    const ai=g.ai?selectOption(options,"Obtížnost AI",Array.from({length:10},(_,i)=>
      [i+1,i===0?"1 · Začátečník":i===9?"10 · Mistr":String(i+1)]),wallet.difficulty):null;
    const mode=g.id==="darts"?selectOption(options,"Dohrávka",[[301,"301"],[501,"501"]],301):
      g.id==="mines"?selectOption(options,"Velikost",[[9,"9 × 9 · Začátečník"],[14,"14 × 14 · Pokročilý"]],9):null;
    if(options.childElementCount) body.append(options);
    const row=node("div","panel-actions");
    row.append(button(g.cost?"Vhodit "+g.cost+" ž. a hrát":"Otevřít automat",()=>{
      const config={difficulty:ai?Number(ai.value):wallet.difficulty,mode:mode?Number(mode.value):null};
      if(ai) wallet.difficulty=config.difficulty;
      start(g,config);
    },"primary"),button("Zpět",()=>panel.close()));
    body.append(row);
    (ai||mode||row.firstChild).focus();
  }
  function makeControls(g) {
    play.querySelector(".touch-game")?.remove();
    const arrows={ArrowUp:"▲",ArrowLeft:"◀",ArrowDown:"▼",ArrowRight:"▶",Space:"Akce"};
    const dpad=["ArrowLeft","ArrowUp","ArrowDown","ArrowRight"];
    const controls={
      maze:dpad,snake:dpad,frog:dpad,blocks:[...dpad,"Space"],
      invaders:["ArrowLeft","ArrowRight","Space"],bricks:["ArrowLeft","ArrowRight","Space"],
    }[g.id];
    if(!controls) return;
    const row=node("div","touch-game");
    for(const code of controls) {
      const el=button(arrows[code],()=>{});
      el.addEventListener("pointerdown",e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(code,false);});
      for(const type of ["pointerup","pointercancel","lostpointercapture"]) el.addEventListener(type,()=>release(code));
      row.append(el);
    }
    by("game-hint").before(row);
  }
  function sizeGame() {
    const narrow=session?.g.id==="blocks"&&portrait.matches;
    const width=narrow?400:640;
    if(gameCanvas.width!==width) gameCanvas.width=width;
    ctx.setTransform(1,0,0,1,narrow?-133:0,0);
    ctx.imageSmoothingEnabled=false;
    gameCanvas.style.setProperty("--ratio",width/480);
  }
  portrait.addEventListener("change",sizeGame);
  function start(g,config) {
    if(!engines[g.id]) return;
    snd.unlock();
    if(!spend(g.cost)) { refill();spend(g.cost); }
    if(!g.cost&&wallet.tokens<1) refill();
    enterFullscreen();
    if(panel.open) panel.close();
    if(catalog.open) catalog.close();
    setView("hall");
    snd.play(g.cost?"coin":"start");
    keys.clear();
    const round={g,done:false,score:0,engine:null,status:""};
    session=round;
    sizeGame();
    play.style.setProperty("--cabinet",g.color);
    const badge=by("cabinet-icon").getContext("2d");
    badge.clearRect(0,0,24,24);pixel(badge,g.id,4,4,2,g.color);
    const status=by("game-status");
    status.replaceChildren();
    by("game-actions").replaceChildren();
    by("game-hint").textContent=g.hint;
    by("game-title").textContent=g.name;
    by("game-overlay").hidden=true;
    gameCanvas.dataset.machine=g.id;
    gameCanvas.setAttribute("aria-label",g.name+". "+g.hint);
    makeControls(g);
    const api={
      keys,snd,tokens:()=>wallet.tokens,spend,earn,notify,
      score(value) { round.score=Math.max(0,Math.floor(value)); },
      finish(score,title="Konec hry",win=false) {
        if(round.done||session!==round) return;
        api.score(score||0);round.done=true;
        const earned=settle(round);
        snd.play(win?"win":"miss");
        const box=node("div","result");
        box.append(node("h2",null,title),node("p",null,"Skóre "+number.format(round.score)+(earned?" · +"+earned+" ž.":"")));
        const row=node("div","panel-actions");
        row.append(button("Hrát znovu",()=>start(g,config),"primary"),button("Do herny",leave));
        box.append(row);
        const overlay=by("game-overlay");
        overlay.replaceChildren(box);overlay.hidden=false;
        for(const b of by("game-actions").querySelectorAll("button")) b.disabled=true;
        row.firstChild.focus();
      },
      status(...parts) {
        const value=parts.filter(Boolean).join("   ·   ");
        if(round.status===value) return;
        round.status=value;status.replaceChildren(...parts.filter(Boolean).map(part=>node("span",null,part)));
      },
      actions(all) {
        const container=by("game-actions");
        const focused=container.contains(document.activeElement)?document.activeElement.textContent:null;
        container.replaceChildren(...all.map(([name,fn,disabled,primary])=>{
          const el=button(name,()=>{if(!round.done){snd.unlock();fn();}},primary?"primary":"secondary");
          el.disabled=!!disabled||round.done;
          return el;
        }));
        if(focused) {
          const next=[...container.children].find(el=>!el.disabled&&el.textContent===focused);
          (next||gameCanvas).focus({preventScroll:true});
        }
      },
    };
    round.engine=engines[g.id](api,config);
    if(!play.open) play.showModal();
    gameCanvas.focus({preventScroll:true});
  }
  function settle(round) {
    if(round.settled) return 0;
    round.settled=true;
    const {g,score}=round;
    wallet.plays+=1;
    wallet.score+=score;
    if(score>0) wallet.records[g.id]=Math.max(wallet.records[g.id]||0,score);
    const pointsPerToken=g.id==="snake"?100:250;
    const reward=g.cost&&round.done?Math.min(25,Math.floor(score/pointsPerToken)):0;
    if(reward) earn(reward);else updateWallet();
    return reward;
  }
  function leave() {
    if(session) {
      session.engine?.close?.();
      settle(session);
    }
    session=null;keys.clear();
    if(play.open) play.close();
    hallCanvas.focus({preventScroll:true});
  }
  function press(code,repeat,target) {
    keys.add(code);
    if(session?.engine) {
      if(!session.done) session.engine.key?.(code,repeat);
    } else if(document.body.dataset.view==="hall"&&!catalog.open&&!panel.open&&!repeat&&(code==="KeyE"||code==="Space")&&(!target||target===hallCanvas||target===document.body)) {
      selectGame(hall.near());
    }
  }
  function release(code) {
    const wasDown=keys.delete(code);
    if(wasDown&&!session?.done) session?.engine?.up?.(code);
  }
  const nav=new Set(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","KeyW","KeyA","KeyS","KeyD","KeyE","KeyX","KeyZ"]);
  document.addEventListener("keydown",e=>{
    if(e.code==="Escape"&&play.open) { e.preventDefault();leave();return; }
    if(e.code==="Escape"&&(panel.open||catalog.open)) {
      e.preventDefault();(panel.open?panel:catalog).close();return;
    }
    if(panel.open&&e.code==="KeyE"&&!e.repeat&&panel.dataset.machine) {
      e.preventDefault();
      panel.querySelector(".primary")?.click();
      return;
    }
    if(panel.open||catalog.open||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLSelectElement) return;
    if(document.body.dataset.view==="title") {
      if(["ArrowDown","ArrowUp","KeyW","KeyS"].includes(e.code)) {
        e.preventDefault();
        const index=menuButtons.findIndex(b=>b.classList.contains("chosen"));
        menuButtons[(index+(["ArrowUp","KeyW"].includes(e.code)?-1:1)+menuButtons.length)%menuButtons.length].focus();
      } else if(e.code==="Enter"&&!(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();menuButtons.find(b=>b.classList.contains("chosen")).click();
      }
      return;
    }
    if(!session&&e.code==="Escape"){e.preventDefault();setView("title");return;}
    if(e.target instanceof HTMLButtonElement&&(e.code==="Space"||e.code==="Enter")) return;
    if(nav.has(e.code)) e.preventDefault();
    snd.unlock();
    press(e.code,e.repeat,e.target);
  });
  document.addEventListener("keyup",e=>release(e.code));
  window.addEventListener("blur",()=>{Array.from(keys).forEach(release);session?.engine?.cancelPointer?.();});
  play.addEventListener("cancel",e=>{e.preventDefault();leave();});
  function restoreHallFocus() {
    keys.clear();
    if(!play.open&&!panel.open&&!catalog.open&&document.body.dataset.view==="hall") hallCanvas.focus({preventScroll:true});
  }
  panel.addEventListener("close",restoreHallFocus);
  catalog.addEventListener("close",restoreHallFocus);
  function position(canvas,e) {
    const b=canvas.getBoundingClientRect();
    return {x:clamp((e.clientX-b.left)*canvas.width/b.width,0,canvas.width),y:clamp((e.clientY-b.top)*canvas.height/b.height,0,canvas.height),button:e.button};
  }
  hallCanvas.addEventListener("pointerdown",e=>{
    if(e.button!==0) return;
    snd.unlock();
    const p=position(hallCanvas,e),hit=hall.hit(p.x,p.y);
    if(hit) selectGame(hit); else hallCanvas.focus();
  });
  for(const [type,action] of [["pointerdown","down"],["pointermove","move"],["pointerup","pointerUp"],["pointercancel","cancelPointer"],["pointerleave","pointerLeave"]]) {
    gameCanvas.addEventListener(type,e=>{
      if(!session||session.done) return;
      if(type==="pointerdown") {
        snd.unlock();gameCanvas.focus({preventScroll:true});gameCanvas.setPointerCapture(e.pointerId);
      }
      session.engine[action]?.(position(gameCanvas,e));
    });
  }
  gameCanvas.addEventListener("contextmenu",e=>e.preventDefault());
  for(const el of document.querySelectorAll("[data-control]")) {
    el.addEventListener("pointerdown",e=>{e.preventDefault();snd.unlock();el.setPointerCapture(e.pointerId);keys.add(el.dataset.control);});
    for(const type of ["pointerup","pointercancel","lostpointercapture"]) el.addEventListener(type,()=>release(el.dataset.control));
  }
  by("touch-action").addEventListener("click",()=>selectGame(hall.near()));
  for(const id of ["sound","game-sound"]) by(id).addEventListener("click",()=>{
    wallet.sound=!wallet.sound;setSound();snd.unlock();snd.play("tick");
    if(session)gameCanvas.focus({preventScroll:true});
    else if(document.body.dataset.view==="hall")hallCanvas.focus({preventScroll:true});
  });
  for(const id of ["crt","game-crt"]) by(id).addEventListener("click",()=>{
    wallet.crt=!wallet.crt;setCrt();
    if(session)gameCanvas.focus();else if(document.body.dataset.view==="hall")hallCanvas.focus();
  });
  for(const el of document.querySelectorAll("[data-fullscreen]")) el.addEventListener("click",async()=>{
    fullscreenTried=true;
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {notify("Prohlížeč nepovolil přechod na celou obrazovku.");}
    if(session)gameCanvas.focus();else if(document.body.dataset.view==="hall")hallCanvas.focus();
  });
  document.addEventListener("fullscreenchange",syncFullscreen);
  syncFullscreen();
  menuButtons.forEach(b=>{
    b.addEventListener("focus",()=>chooseMenu(b));
    b.addEventListener("pointerenter",()=>chooseMenu(b));
  });
  by("enter-hall").addEventListener("click",()=>{snd.unlock();snd.play("start");enterFullscreen();setView("hall");});
  by("to-title").addEventListener("click",()=>setView("title"));
  for(const el of document.querySelectorAll("[data-catalog]")) el.addEventListener("click",()=>{
    keys.clear();catalog.showModal();
  });
  by("help").addEventListener("click",showHelp);
  by("records").addEventListener("click",records);
  by("exchange").addEventListener("click",()=>{snd.unlock();exchange();});
  by("back-game").addEventListener("click",leave);
  for(const dlg of [panel,catalog]) dlg.querySelector("[data-close]").addEventListener("click",()=>dlg.close());
  for(const canvas of document.querySelectorAll("[data-icon]")) pixel(canvas.getContext("2d"),canvas.dataset.icon,4,4,2,"#ff90b1");
  const drawStreet=Arcade.paintStreet(by("street"));
  drawStreet(0);
  titleArt(by("title-art"));
  renderCatalog();updateWallet();setSound();setCrt();
  function frame(now) {
    const dt=Math.min(.05,(now-lastTime)/1000);
    lastTime=now;
    if(session?.engine) {
      if(!session.done) session.engine.update?.(dt,now/1000);
      session.engine.draw(ctx,now/1000);
    } else if(document.body.dataset.view==="hall") {
      if(!panel.open&&!catalog.open) hall.step(dt,keys);
      if(now-hallFrame>=30) {hall.draw(now/1000);hallFrame=now;}
    } else drawStreet(now/1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
