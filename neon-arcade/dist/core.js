"use strict";

window.Arcade = (() => {
  const zones = [
    { id: "classic", name: "Klasiky", full: "Klasické arkády", color: "#bca2ff", floor: "#302451", edge: "#644a9a" },
    { id: "puzzle", name: "Logika", full: "Logika a fyzika", color: "#51f8d7", floor: "#123a3c", edge: "#25746d" },
    { id: "sport", name: "Sport", full: "Sport a dovednost", color: "#a7ed72", floor: "#253b32", edge: "#577e4a" },
    { id: "casino", name: "Kasino", full: "Kasinová zóna", color: "#fbd66b", floor: "#412938", edge: "#8c5e56" },
  ];
  const catalog = [
    ["maze", "Duchoběžec", "Bludiště", 2, "#fcd76e", "Sesbírej všechny tečky. Velká světla na chvíli převrátí role a lovit duchy můžeš ty.", "Šipky nebo WASD · pohyb", 0, 76, 57, "DUCH"],
    ["bricks", "Neonové cihly", "Pálka a míček", 2, "#ff80b9", "Odraz míček, rozbij cihly a sbírej kapsle s vylepšeními. Na dokončení máš tři životy.", "Myš nebo ← → · pálka   |   Mezerník / klik · servis a laser", 0, 156, 57, "BRICKS"],
    ["invaders", "Orbitální hlídka", "Vesmírná střílečka", 2, "#77dbff", "Rozstřílej útočnou formaci a kryj se za bunkry. Zásah červené sondy přidá bonus.", "← → nebo A/D · pohyb   |   Mezerník / dotyk · střelba", 0, 236, 57, "ORBIT"],
    ["snake", "Had", "Postřeh", 2, "#8af58b", "Sbírej jablka a hlídej vlastní ocas. Zlaté ovoce po chvíli zmizí a stojí za odbočku.", "Šipky nebo WASD · změna směru", 0, 76, 122, "SNAKE"],
    ["blocks", "Věž bloků", "Padající bloky", 2, "#bd94ff", "Skládej celé vodorovné řady. Za více řad najednou získáš větší bonus.", "← → · pohyb   |   ↑ / X / Z · otočení   |   ↓ · měkký pád   |   Mezerník · tvrdý pád", 0, 156, 122, "BLOCK"],
    ["frog", "Žabí skok", "Přechod přes řeku", 2, "#65eabe", "Přeskákej silnici a využij plovoucí klády nebo želvy. Obsaď všech pět zátok dřív, než vyprší čas.", "Šipky nebo WASD · skok", 0, 236, 122, "FROG"],
    ["fruit", "Fruit Merge", "Spojování ovoce", 2, "#ff987b", "Pouštěj ovoce do nádoby. Dva stejné kusy se spojí do většího. Udrž hromadu pod čárou.", "Myš nebo ← → · míření   |   Klik / mezerník · pustit", 1, 108, 296, "FRUIT"],
    ["mines", "Hledání min", "Logická hra", 1, "#53e9df", "Odkryj všechna bezpečná pole. Číslo říká, kolik min je v sousedství. První tah je bezpečný.", "Klik · odkrýt   |   Pravý klik / režim vlajky · označit   |   Klik na číslo · odkrýt okolí", 1, 220, 296, "MINES"],
    ["hockey", "Air Hockey", "Souboj s AI", 3, "#56e9fa", "Odpaluj puk pálkou na své polovině. Vyhrává první hráč se sedmi góly.", "Myš / dotyk nebo šipky · pohyb pálky", 2, 423, 98, "HOCKEY", true],
    ["darts", "Šipky", "301 / 501 proti AI", 3, "#ffbb69", "Odečítej body po třech šipkách a dostaň se přesně na nulu. Při přestřelení se vrátí skóre z počátku kola.", "Klik / mezerník · zastavit svislé a potom vodorovné míření", 2, 537, 53, "DARTS", true],
    ["hoops", "Basketbal", "45 sekund na střelbu", 2, "#ff865a", "Zaměř směr, nastav sílu a trefuj koš v časovém limitu. Tři trefy v řadě zapálí další míč.", "Myš / ← → · směr   |   Drž klik / mezerník · síla   |   Pusť · hod", 2, 565, 98, "HOOPS"],
    ["penalty", "Penaltový rozstřel", "Střídavý souboj s AI", 3, "#9bed69", "Pětkrát střílíš a pětkrát chytáš. Pokud je skóre vyrovnané, pokračuje náhlá smrt.", "Klik na branku · směr i výška   |   Stisk a puštění · síla střely / zákrok", 2, 461, 151, "GÓL", true],
    ["mole", "Krtci", "Zkouška reflexů", 2, "#ff9dc3", "Zasahuj krtky, zlatí přidají body i čas. Bombám se vyhni.", "Klik / dotyk nebo 1–9 · udeřit do díry", 2, 532, 151, "MOLE"],
    ["roulette", "Ruleta", "Evropské kolo", 0, "#ff6d8d", "Vyber hodnotu žetonu a klikáním sázej na čísla, barvy, paritu nebo tucty. Pak roztoč evropské kolo.", "Klik na plátno · sázka   |   Roztočit · spustit kolo", 3, 414, 299, "RULETA"],
    ["plinko", "Plinko", "Kolíčky a násobiče", 0, "#ffbe72", "Pusť žeton do pyramidy. Přihrádka na dně určí násobek sázky.", "Myš / ← → · zvol pozici   |   Klik / mezerník · pustit", 3, 478, 299, "PLINKO"],
    ["blackjack", "Blackjack", "Karty proti krupiérovi", 0, "#83f3ab", "Přibliž se k 21 bez přetažení. Eso má hodnotu 1 nebo 11. Krupiér dobírá do 17.", "Rozdat · sázka   |   Dobrat / Stát / Dvojnásobek / Rozdělit", 3, 542, 299, "21"],
    ["slots", "Výherní automat", "Tři válce", 0, "#fa8be1", "Nastav sázku a zatáhni za páku. Tři stejné symboly vyplácí podle tabulky.", "Klik na páku / mezerník · zatočit", 3, 606, 299, "SLOTS"],
  ];
  const games = catalog.map(([id, name, genre, cost, color, about, hint, zone, x, y, label, ai]) =>
    ({ id, name, genre, cost, color, about, hint, zone: zones[zone], x, y, label, ai }));

  const sprites = {
    maze: ["00111100","01111110","11101100","11111000","11111000","11111100","01111110","00111100"],
    bricks: ["11101110","11101110","00000000","01110111","01110111","00010000","00000000","00111100"],
    invaders: ["00100100","00011000","00111100","01111110","11011011","11111111","10100101","00100100"],
    snake: ["00111100","00100100","11100100","10100111","10100101","10000101","00000101","00000001"],
    blocks: ["00110000","00110000","11110000","11110000","00001100","00111111","00111111","00001100"],
    frog: ["01000010","11100111","11111111","01111110","01111110","10111101","10000001","11000011"],
    fruit: ["00001100","00011000","00010000","01111110","11111111","11011011","11111111","01111110"],
    mines: ["00010000","01010010","00111100","11111111","00111100","01011110","01010010","00010000"],
    hockey: ["00111100","01000010","10100101","10011001","10011001","10100101","01000010","00111100"],
    darts: ["00111100","01000010","10111101","10100101","10100101","10111101","01000010","00111100"],
    hoops: ["00111100","01010110","10100101","11111111","10010101","10100101","01101010","00111100"],
    penalty: ["00111100","01100110","11011011","10111101","10111101","11011011","01100110","00111100"],
    mole: ["00011000","01111110","01111110","11111111","01101110","01111110","00111100","11111111"],
    roulette: ["00111100","01011010","10111101","11011011","11011011","10111101","01011010","00111100"],
    plinko: ["00010000","00000000","00101000","00000000","01010100","00000000","10101010","11111111"],
    blackjack: ["01111000","01001111","01001001","01011001","01111101","00001101","00001001","00001111"],
    slots: ["11111110","10000010","10101010","10101011","10101011","10000010","11111110","11111110"],
  };
  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(ctx, x, y, xx, yy, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(xx, yy);
    ctx.stroke();
  }
  function circ(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function pixel(ctx, id, x, y, scale, color) {
    const rows = sprites[id] || sprites.invaders;
    rows.forEach((row, yy) => [...row].forEach((v, xx) => {
      if (v === "1") rect(ctx, x + xx * scale, y + yy * scale, scale, scale, color);
    }));
  }
  function label(ctx, content, x, y, size = 14, color = "#f4eaff", align = "left") {
    ctx.fillStyle = color;
    ctx.font = "bold " + size + "px Consolas, monospace";
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(content, x, y);
  }
  function background(ctx, color = "#110e21") {
    rect(ctx, 0, 0, 640, 480, color);
    for (let y = 16; y < 480; y += 24) {
      for (let x = 16; x < 640; x += 24) rect(ctx, x, y, 1, 1, "#ffffff12");
    }
  }
  const glyphs = {
    N:["11001","11001","10101","10101","10011","10011","10001"],
    E:["11111","10000","10000","11110","10000","10000","11111"],
    O:["01110","11011","10001","10001","10001","11011","01110"],
    A:["01110","11011","10001","11111","10001","10001","10001"],
    R:["11110","10011","10001","11110","10100","10010","10001"],
    C:["01111","11000","10000","10000","10000","11000","01111"],
    D:["11110","10011","10001","10001","10001","10011","11110"],
  };
  function titleArt(canvas) {
    canvas.width = 191;
    canvas.height = 25;
    const ctx = canvas.getContext("2d");
    ["#6847a6", "#cf559f", "#fff1ff"].forEach((color, layer) => {
      let x = 0;
      for (const char of "NEON ARCADE") {
        const glyph = glyphs[char];
        if (glyph) glyph.forEach((row, y) => [...row].forEach((v, i) => {
          if (v === "1") rect(ctx, x + i * 3 + 2 - layer, y * 3 + (2 - layer) * 2, 3, 3, color);
        }));
        x += char === " " ? 10 : 18;
      }
    });
  }
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const random = (min, max) => min + Math.random() * (max - min);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const randInt = (min, max) => Math.floor(random(min, max + 1));
  const shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  class Particles {
    constructor() { this.items = []; }
    burst(x, y, color, count = 15) {
      for (let i = 0; i < count; i++) this.items.push({ x, y, color, vx: random(-120, 120), vy: random(-170, 45), life: random(.25, .65) });
    }
    tick(dt) {
      for (const p of this.items) {
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt;
      }
      this.items = this.items.filter(p => p.life > 0);
    }
    draw(ctx) { for (const p of this.items) rect(ctx, p.x, p.y, 3, 3, p.color); }
  }
  class Sound {
    constructor(enabled) { this.enabled = enabled; }
    unlock() {
      if (!this.enabled || !window.AudioContext) return;
      this.audio ||= new AudioContext();
      if (this.audio.state === "suspended") this.audio.resume().catch(() => {});
    }
    tone(hz, seconds = .08, type = "square", volume = .033, delay = 0, end = hz) {
      if (!this.enabled || this.audio?.state !== "running") return;
      const start = this.audio.currentTime + delay;
      const osc = this.audio.createOscillator(), gain = this.audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(hz, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), start + seconds);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(.001, start + seconds);
      osc.connect(gain); gain.connect(this.audio.destination);
      osc.start(start); osc.stop(start + seconds);
    }
    play(event) {
      const score = {
        step: [[96, .05, "triangle", .025, 0, 56]],
        coin: [[450,.08,"square",.03],[760,.16,"triangle",.047,.07]],
        hit: [[310,.08,"square",.03,0,180]],
        shoot: [[490,.10,"square",.024,0,105]],
        miss: [[105,.22,"sawtooth",.044,0,42]],
        explode: [[130,.19,"sawtooth",.042,0,35],[830,.072,"square",.018,.006,160]],
        point: [[500,.12,"triangle",.05,0,830]],
        tick: [[780,.05,"square",.017]],
        win: [392,494,587,784].map((n,i) => [n,.22,"triangle",.07,i*.09]),
        start: [262,330,392].map((n,i) => [n,.16,"square",.025,i*.07]),
      };
      for (const note of score[event] || []) this.tone(...note);
    }
  }
  return { games, zones, engines: {}, rect, line, circ, pixel, label, background, titleArt, clamp, random, pick, randInt, shuffle, Sound, Particles };
})();
