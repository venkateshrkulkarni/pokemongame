// Pokémon Aetheris — Lightweight FireRed-style GBA Engine

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const TILE = 16;

// Audio (Retro Web Audio Beeps)
let soundEnabled = true;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function beep(freq = 440, dur = 0.06, type = "square") {
  if (!soundEnabled) return;
  try {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

document.getElementById("btn-sound").onclick = () => {
  soundEnabled = !soundEnabled;
  document.getElementById("btn-sound").textContent = soundEnabled ? "🔊" : "🔇";
};

// Game State
const state = {
  mode: "intro", // intro, overworld, dialog, battle, menu
  mapId: "solace_town",
  px: 4,
  py: 5,
  dir: "down",
  party: [],
  bag: { pokeball: 5, potion: 3 },
  money: 500,
  badges: 0,
  hasMegaRing: false,
  flags: {},
  introIdx: 0,
  starterIdx: 0,
  dialogQueue: [],
  dialogCallback: null,
  battle: null,
  menuIdx: 0,
  tick: 0
};

const STARTERS = [4, 1, 7, 447, 906]; // Charmander, Bulbasaur, Squirtle, Riolu, Sprigatito

function makeMon(id, lv) {
  const base = POKEDEX[id];
  const maxHp = Math.floor((base.hp * 2 * lv) / 100) + lv + 10;
  return {
    id,
    name: base.name,
    lv,
    hp: maxHp,
    maxHp,
    atk: Math.floor((base.atk * 2 * lv) / 100) + 5,
    def: Math.floor((base.def * 2 * lv) / 100) + 5,
    spd: Math.floor((base.spd * 2 * lv) / 100) + 5,
    exp: 0,
    nextExp: lv * lv * 4,
    moves: [...base.moves],
    types: [...base.types],
    color: base.color,
    isMega: false
  };
}

// Save / Load
function saveGame() {
  localStorage.setItem("pokemon_aetheris_save", JSON.stringify(state));
  beep(660, 0.1);
  if (state.mode === "overworld") {
    showDialog(["Game saved!"]);
  }
}

function loadGame() {
  const raw = localStorage.getItem("pokemon_aetheris_save");
  if (!raw) return false;
  try {
    const saved = JSON.parse(raw);
    Object.assign(state, saved);
    state.mode = "overworld";
    return true;
  } catch {
    return false;
  }
}

document.getElementById("btn-save").onclick = saveGame;

// Input Handling
const keys = {};
function pressKey(code) {
  if (state.mode === "intro") handleIntroInput(code);
  else if (state.mode === "dialog") handleDialogInput(code);
  else if (state.mode === "overworld") handleOverworldInput(code);
  else if (state.mode === "battle") handleBattleInput(code);
  else if (state.mode === "menu") handleMenuInput(code);
}

window.addEventListener("keydown", (e) => {
  const map = {
    KeyW: "ArrowUp", KeyS: "ArrowDown", KeyA: "ArrowLeft", KeyD: "ArrowRight",
    Enter: "KeyZ", Space: "KeyZ", ShiftLeft: "KeyX", ShiftRight: "KeyX", Escape: "KeyM"
  };
  const code = map[e.code] || e.code;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyZ", "KeyX", "KeyM"].includes(code)) {
    e.preventDefault();
    pressKey(code);
  }
});

// Touch / Mouse Controls
document.querySelectorAll("[data-key]").forEach((btn) => {
  const code = btn.getAttribute("data-key");
  const trigger = (e) => {
    e.preventDefault();
    btn.classList.add("active");
    pressKey(code);
    setTimeout(() => btn.classList.remove("active"), 100);
  };
  btn.addEventListener("touchstart", trigger, { passive: false });
  btn.addEventListener("mousedown", trigger);
});

// Intro Sequence
const INTRO_LINES = [
  "Welcome to the AETHERIS REGION!",
  "I'm Prof. Cypress. Pokémon from ALL generations live here!",
  "Choose your partner Pokémon to begin your journey:"
];

function handleIntroInput(code) {
  if (state.introIdx < INTRO_LINES.length - 1) {
    if (code === "KeyZ") {
      beep(520, 0.05);
      state.introIdx++;
    }
    return;
  }
  if (code === "ArrowLeft") {
    beep(400, 0.04);
    state.starterIdx = (state.starterIdx + STARTERS.length - 1) % STARTERS.length;
  } else if (code === "ArrowRight") {
    beep(400, 0.04);
    state.starterIdx = (state.starterIdx + 1) % STARTERS.length;
  } else if (code === "KeyZ") {
    beep(700, 0.12);
    const starterId = STARTERS[state.starterIdx];
    state.party = [makeMon(starterId, 5)];
    state.mode = "overworld";
    showDialog([
      `You chose ${POKEDEX[starterId].name}!`,
      "Explore Solace Town, head north to Whispering Woods, and challenge Lumina City Gym!"
    ]);
  }
}

// Dialog System
function showDialog(lines, cb = null) {
  state.dialogQueue = [...lines];
  state.dialogCallback = cb;
  state.mode = "dialog";
}

function handleDialogInput(code) {
  if (code === "KeyZ" || code === "KeyX") {
    beep(520, 0.04);
    state.dialogQueue.shift();
    if (state.dialogQueue.length === 0) {
      state.mode = "overworld";
      if (state.dialogCallback) {
        const cb = state.dialogCallback;
        state.dialogCallback = null;
        cb();
      }
    }
  }
}

// Overworld Movement & Interaction
function handleOverworldInput(code) {
  if (code === "KeyM") {
    beep(600, 0.05);
    state.mode = "menu";
    state.menuIdx = 0;
    return;
  }

  let dx = 0, dy = 0;
  if (code === "ArrowUp") { dy = -1; state.dir = "up"; }
  else if (code === "ArrowDown") { dy = 1; state.dir = "down"; }
  else if (code === "ArrowLeft") { dx = -1; state.dir = "left"; }
  else if (code === "ArrowRight") { dx = 1; state.dir = "right"; }
  else if (code === "KeyZ") {
    interact();
    return;
  } else return;

  const map = MAPS[state.mapId];
  const nx = state.px + dx;
  const ny = state.py + dy;

  // Check warp
  const warp = map.warps.find((w) => w.x === nx && w.y === ny);
  if (warp) {
    beep(350, 0.08);
    state.mapId = warp.to;
    state.px = warp.tx;
    state.py = warp.ty;
    return;
  }

  if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) return;
  const tile = map.tiles[ny][nx];
  if ([1, 4, 5, 6, 9].includes(tile)) return; // Solid
  if (map.npcs.some((n) => n.x === nx && n.y === ny)) return;

  state.px = nx;
  state.py = ny;

  // Tall grass wild encounter
  if (tile === 3 && map.encounters.length > 0 && Math.random() < 0.18) {
    const enc = map.encounters[Math.floor(Math.random() * map.encounters.length)];
    const lv = enc.minLv + Math.floor(Math.random() * (enc.maxLv - enc.minLv + 1));
    startBattle({ isWild: true, enemyParty: [makeMon(enc.id, lv)] });
  }
}

function interact() {
  const map = MAPS[state.mapId];
  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const [dx, dy] = dirs[state.dir];
  const tx = state.px + dx;
  const ty = state.py + dy;

  const sign = map.signs.find((s) => s.x === tx && s.y === ty);
  if (sign) {
    beep(500, 0.05);
    showDialog([sign.text]);
    return;
  }

  const npc = map.npcs.find((n) => n.x === tx && n.y === ty);
  if (!npc) return;
  beep(550, 0.05);

  if (npc.heal) {
    state.party.forEach((m) => (m.hp = m.maxHp));
    showDialog(npc.dialog);
    return;
  }
  if (npc.giveMegaRing) {
    state.hasMegaRing = true;
    showDialog(npc.dialog);
    return;
  }
  if (npc.giveItems) {
    if (!state.flags.lumina_mart_gift) {
      state.bag.pokeball += 5;
      state.bag.potion += 2;
      state.flags.lumina_mart_gift = true;
      showDialog(npc.dialog);
    } else {
      showDialog(["Clerk: Good luck at the Lumina City Gym!"]);
    }
    return;
  }
  if (npc.trainer) {
    if (state.flags[npc.trainer.defeatedFlag]) {
      showDialog(npc.trainer.afterDialog);
    } else {
      showDialog(npc.dialog, () => {
        startBattle({
          isWild: false,
          trainer: npc.trainer,
          enemyParty: npc.trainer.party.map((p) => makeMon(p.id, p.lv))
        });
      });
    }
    return;
  }
  showDialog(npc.dialog);
}

// Battle System
function startBattle({ isWild, trainer = null, enemyParty }) {
  beep(280, 0.15);
  const activeIdx = state.party.findIndex((m) => m.hp > 0);
  if (activeIdx === -1) {
    state.party.forEach((m) => (m.hp = m.maxHp));
    state.mapId = "solace_town";
    state.px = 4;
    state.py = 5;
    showDialog(["You scurried back to Solace Town to heal!"]);
    return;
  }
  state.mode = "battle";
  state.battle = {
    isWild,
    trainer,
    enemyParty,
    enemyIdx: 0,
    playerIdx: activeIdx,
    subMenu: "main", // main, fight, bag
    cursor: 0,
    msg: isWild ? `Wild ${enemyParty[0].name} appeared!` : `${trainer.name} wants to battle!`
  };
}

function handleBattleInput(code) {
  const b = state.battle;
  const pMon = state.party[b.playerIdx];
  const eMon = b.enemyParty[b.enemyIdx];

  if (b.subMenu === "main") {
    if (code === "ArrowLeft" || code === "ArrowRight") {
      b.cursor = b.cursor ^ 1;
      beep(420, 0.03);
    } else if (code === "ArrowUp" || code === "ArrowDown") {
      b.cursor = b.cursor ^ 2;
      beep(420, 0.03);
    } else if (code === "KeyZ") {
      beep(550, 0.05);
      if (b.cursor === 0) { b.subMenu = "fight"; b.cursor = 0; }
      else if (b.cursor === 1) { b.subMenu = "bag"; b.cursor = 0; }
      else if (b.cursor === 2) { tryMegaEvolve(); }
      else if (b.cursor === 3) {
        if (b.isWild) {
          b.msg = "Got away safely!";
          setTimeout(() => { state.mode = "overworld"; }, 500);
        } else {
          b.msg = "Can't run from a Trainer battle!";
        }
      }
    }
  } else if (b.subMenu === "fight") {
    if (code === "KeyX") { b.subMenu = "main"; b.cursor = 0; return; }
    if (code === "ArrowLeft" || code === "ArrowRight") b.cursor = (b.cursor ^ 1) % pMon.moves.length;
    if (code === "ArrowUp" || code === "ArrowDown") b.cursor = (b.cursor ^ 2) % pMon.moves.length;
    if (code === "KeyZ") {
      const moveKey = pMon.moves[b.cursor] || pMon.moves[0];
      executeTurn(moveKey);
    }
  } else if (b.subMenu === "bag") {
    if (code === "KeyX") { b.subMenu = "main"; b.cursor = 0; return; }
    if (code === "ArrowUp" || code === "ArrowDown") b.cursor = b.cursor ^ 1;
    if (code === "KeyZ") {
      if (b.cursor === 0) usePotion();
      else usePokeball();
    }
  }
}

function tryMegaEvolve() {
  const b = state.battle;
  const pMon = state.party[b.playerIdx];
  const base = POKEDEX[pMon.id];
  if (!state.hasMegaRing) {
    b.msg = "You need a Mega Ring (from Whispering Woods)!";
    return;
  }
  if (!base.mega || pMon.isMega) {
    b.msg = `${pMon.name} cannot Mega Evolve!`;
    return;
  }
  pMon.isMega = true;
  pMon.name = base.mega.name;
  pMon.types = [...base.mega.types];
  pMon.color = base.mega.color;
  pMon.atk = Math.floor(pMon.atk * 1.3);
  pMon.def = Math.floor(pMon.def * 1.2);
  pMon.spd = Math.floor(pMon.spd * 1.15);
  beep(880, 0.2);
  b.msg = `${base.name} Mega Evolved into ${pMon.name}!`;
}

function calcDamage(atkMon, defMon, move) {
  const mult = getTypeEffectiveness(move.type, defMon.types);
  const stab = atkMon.types.includes(move.type) ? 1.5 : 1;
  const base = (((2 * atkMon.lv) / 5 + 2) * move.power * (atkMon.atk / Math.max(1, defMon.def))) / 50 + 2;
  return { dmg: Math.max(1, Math.floor(base * stab * mult)), mult };
}

function executeTurn(moveKey) {
  const b = state.battle;
  const pMon = state.party[b.playerIdx];
  const eMon = b.enemyParty[b.enemyIdx];
  const move = MOVES[moveKey];

  const { dmg, mult } = calcDamage(pMon, eMon, move);
  eMon.hp = Math.max(0, eMon.hp - dmg);
  beep(300, 0.08);
  b.msg = `${pMon.name} used ${move.name}!` + (mult > 1 ? " Super effective!" : mult < 1 ? " Not very effective..." : "");
  b.subMenu = "main";
  b.cursor = 0;

  if (eMon.hp <= 0) {
    handleEnemyFaint();
    return;
  }

  // Enemy counterattack
  const eMoveKey = eMon.moves[Math.floor(Math.random() * eMon.moves.length)];
  const eMove = MOVES[eMoveKey];
  const eRes = calcDamage(eMon, pMon, eMove);
  pMon.hp = Math.max(0, pMon.hp - eRes.dmg);
  if (pMon.hp <= 0) {
    const nextIdx = state.party.findIndex((m) => m.hp > 0);
    if (nextIdx === -1) {
      b.msg = `${pMon.name} fainted! Returning to Solace Town...`;
      setTimeout(() => {
        state.party.forEach((m) => (m.hp = m.maxHp));
        state.mapId = "solace_town";
        state.px = 4;
        state.py = 5;
        state.mode = "overworld";
      }, 900);
    } else {
      b.playerIdx = nextIdx;
      b.msg = `${pMon.name} fainted! Go, ${state.party[nextIdx].name}!`;
    }
  }
}

function handleEnemyFaint() {
  const b = state.battle;
  const pMon = state.party[b.playerIdx];
  const eMon = b.enemyParty[b.enemyIdx];
  const gained = eMon.lv * 18;
  pMon.exp += gained;
  if (pMon.exp >= pMon.nextExp) {
    pMon.lv++;
    pMon.exp -= pMon.nextExp;
    pMon.nextExp = pMon.lv * pMon.lv * 4;
    pMon.maxHp += 3;
    pMon.hp = pMon.maxHp;
    pMon.atk += 2;
    pMon.def += 2;
    beep(740, 0.15);
    const base = POKEDEX[pMon.id];
    if (base.evolveTo && pMon.lv >= base.evolveLv) {
      const evo = POKEDEX[base.evolveTo];
      pMon.id = evo.id;
      pMon.name = evo.name;
      pMon.types = [...evo.types];
      pMon.color = evo.color;
      pMon.moves = [...evo.moves];
    }
  }

  if (b.enemyIdx + 1 < b.enemyParty.length) {
    b.enemyIdx++;
    b.msg = `${eMon.name} fainted! ${b.trainer.name} sent out ${b.enemyParty[b.enemyIdx].name}!`;
  } else {
    if (b.trainer) {
      state.money += b.trainer.reward;
      state.flags[b.trainer.defeatedFlag] = true;
      if (b.trainer.defeatedFlag === "beat_lyra") state.badges = 1;
    }
    b.msg = `You won! (+${gained} EXP)`;
    setTimeout(() => { state.mode = "overworld"; }, 700);
  }
}

function usePotion() {
  const b = state.battle;
  if (state.bag.potion <= 0) { b.msg = "No Potions left!"; return; }
  state.bag.potion--;
  const pMon = state.party[b.playerIdx];
  pMon.hp = Math.min(pMon.maxHp, pMon.hp + 20);
  b.msg = `Used Potion on ${pMon.name}!`;
  b.subMenu = "main";
  b.cursor = 0;
}

function usePokeball() {
  const b = state.battle;
  if (!b.isWild) { b.msg = "Can't catch a Trainer's Pokémon!"; return; }
  if (state.bag.pokeball <= 0) { b.msg = "No Poké Balls left!"; return; }
  state.bag.pokeball--;
  const eMon = b.enemyParty[b.enemyIdx];
  const chance = 0.45 + (1 - eMon.hp / eMon.maxHp) * 0.5;
  if (Math.random() < chance) {
    beep(800, 0.2);
    if (state.party.length < 6) state.party.push(eMon);
    b.msg = `Gotcha! ${eMon.name} was caught!`;
    b.subMenu = "main";
    setTimeout(() => { state.mode = "overworld"; }, 800);
  } else {
    b.msg = `Oh no! ${eMon.name} broke free!`;
    b.subMenu = "main";
  }
}

// Menu
function handleMenuInput(code) {
  if (code === "KeyM" || code === "KeyX") {
    state.mode = "overworld";
  } else if (code === "KeyZ") {
    saveGame();
  }
}

// Rendering (240x160 FireRed Style)
function drawTile(type, sx, sy) {
  if (type === 0) {
    ctx.fillStyle = "#68b858";
    ctx.fillRect(sx, sy, TILE, TILE);
  } else if (type === 1) {
    ctx.fillStyle = "#3a7d38";
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = "#265924";
    ctx.fillRect(sx + 2, sy + 2, 12, 10);
    ctx.fillStyle = "#6e4726";
    ctx.fillRect(sx + 6, sy + 12, 4, 4);
  } else if (type === 2) {
    ctx.fillStyle = "#d8c088";
    ctx.fillRect(sx, sy, TILE, TILE);
  } else if (type === 3) {
    ctx.fillStyle = "#68b858";
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = "#2f8536";
    ctx.fillRect(sx + 2, sy + 3, 4, 10);
    ctx.fillRect(sx + 8, sy + 5, 4, 8);
  } else if (type === 4) {
    ctx.fillStyle = (Math.floor(state.tick / 20) % 2 === 0) ? "#3b8beb" : "#4da0ff";
    ctx.fillRect(sx, sy, TILE, TILE);
  } else if (type === 5) {
    ctx.fillStyle = "#d9d2c5";
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = "#5c85d6";
    ctx.fillRect(sx + 4, sy + 4, 8, 6);
  } else if (type === 6) {
    ctx.fillStyle = "#c94444";
    ctx.fillRect(sx, sy, TILE, TILE);
  } else if (type === 7) {
    ctx.fillStyle = "#6e4726";
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = "#f2c94c";
    ctx.fillRect(sx + 10, sy + 8, 2, 2);
  } else if (type === 8) {
    ctx.fillStyle = "#68b858";
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = "#ff5e7e";
    ctx.fillRect(sx + 5, sy + 5, 5, 5);
  } else if (type === 9) {
    ctx.fillStyle = "#68b858";
    ctx.fillRect(sx, sy, TILE, TILE);
    ctx.fillStyle = "#8c5a2b";
    ctx.fillRect(sx + 3, sy + 3, 10, 8);
    ctx.fillRect(sx + 7, sy + 11, 2, 5);
  }
}

function renderIntro() {
  ctx.fillStyle = "#1d2436";
  ctx.fillRect(0, 0, 240, 160);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 10px monospace";
  ctx.fillText("POKéMON AETHERIS", 65, 24);

  const line = INTRO_LINES[state.introIdx];
  ctx.fillStyle = "#2b354f";
  ctx.fillRect(10, 108, 220, 44);
  ctx.strokeStyle = "#fff";
  ctx.strokeRect(10, 108, 220, 44);
  ctx.fillStyle = "#fff";
  ctx.font = "8px monospace";
  wrapText(line, 16, 122, 208, 10);

  if (state.introIdx === INTRO_LINES.length - 1) {
    const id = STARTERS[state.starterIdx];
    const mon = POKEDEX[id];
    ctx.fillStyle = mon.color;
    ctx.beginPath();
    ctx.arc(120, 66, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 9px monospace";
    ctx.fillText(`< ${mon.name} (Gen ${mon.gen}) >`, 68, 98);
  }
}

function renderOverworld() {
  const map = MAPS[state.mapId];
  const camX = state.px * TILE - 112;
  const camY = state.py * TILE - 72;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 240, 160);

  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const sx = x * TILE - camX;
      const sy = y * TILE - camY;
      if (sx > -TILE && sy > -TILE && sx < 240 && sy < 160) {
        drawTile(map.tiles[y][x], sx, sy);
      }
    }
  }

  // NPCs
  for (const npc of map.npcs) {
    const sx = npc.x * TILE - camX;
    const sy = npc.y * TILE - camY;
    ctx.fillStyle = npc.color;
    ctx.fillRect(sx + 3, sy + 2, 10, 12);
    ctx.fillStyle = "#ffe0bd";
    ctx.fillRect(sx + 4, sy + 2, 8, 5);
  }

  // Player
  const px = state.px * TILE - camX;
  const py = state.py * TILE - camY;
  ctx.fillStyle = "#d93838";
  ctx.fillRect(px + 3, py + 2, 10, 12);
  ctx.fillStyle = "#ffe0bd";
  ctx.fillRect(px + 4, py + 3, 8, 5);

  // Location Banner
  ctx.fillStyle = "rgba(0,0,0,0.65)";
  ctx.fillRect(4, 4, 104, 14);
  ctx.fillStyle = "#fff";
  ctx.font = "8px monospace";
  ctx.fillText(map.name, 8, 13);
}

function renderDialog() {
  renderOverworld();
  ctx.fillStyle = "#f8f8f8";
  ctx.fillRect(6, 112, 228, 42);
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 112, 228, 42);
  ctx.fillStyle = "#111";
  ctx.font = "8px monospace";
  wrapText(state.dialogQueue[0] || "", 12, 124, 214, 10);
}

function renderBattle() {
  const b = state.battle;
  const pMon = state.party[b.playerIdx];
  const eMon = b.enemyParty[b.enemyIdx];

  // Background
  ctx.fillStyle = "#d8f0d8";
  ctx.fillRect(0, 0, 240, 112);

  // Enemy Box
  ctx.fillStyle = "#f8f8f0";
  ctx.fillRect(8, 8, 106, 32);
  ctx.strokeStyle = "#333";
  ctx.strokeRect(8, 8, 106, 32);
  ctx.fillStyle = "#111";
  ctx.font = "bold 8px monospace";
  ctx.fillText(`${eMon.name} Lv${eMon.lv}`, 12, 18);
  drawHpBar(12, 24, 96, eMon.hp, eMon.maxHp);

  // Enemy Sprite
  ctx.fillStyle = eMon.color;
  ctx.beginPath();
  ctx.arc(178, 42, 18, 0, Math.PI * 2);
  ctx.fill();

  // Player Sprite
  ctx.fillStyle = pMon.color;
  ctx.beginPath();
  ctx.arc(58, 86, 20, 0, Math.PI * 2);
  ctx.fill();

  // Player Box
  ctx.fillStyle = "#f8f8f0";
  ctx.fillRect(124, 68, 108, 36);
  ctx.strokeRect(124, 68, 108, 36);
  ctx.fillStyle = "#111";
  ctx.fillText(`${pMon.name} Lv${pMon.lv}`, 128, 78);
  drawHpBar(128, 84, 98, pMon.hp, pMon.maxHp);
  ctx.font = "7px monospace";
  ctx.fillText(`${pMon.hp}/${pMon.maxHp}`, 128, 99);

  // Bottom Menu
  ctx.fillStyle = "#222";
  ctx.fillRect(0, 112, 240, 48);
  ctx.fillStyle = "#fff";
  ctx.font = "8px monospace";
  wrapText(b.msg, 6, 123, 122, 10);

  ctx.fillStyle = "#f8f8f8";
  ctx.fillRect(132, 114, 104, 44);
  ctx.fillStyle = "#111";

  if (b.subMenu === "main") {
    const opts = ["FIGHT", "BAG", "MEGA", "RUN"];
    opts.forEach((o, i) => {
      const ox = 140 + (i % 2) * 50;
      const oy = 128 + Math.floor(i / 2) * 18;
      ctx.fillText((b.cursor === i ? ">" : " ") + o, ox, oy);
    });
  } else if (b.subMenu === "fight") {
    pMon.moves.slice(0, 4).forEach((m, i) => {
      const ox = 136 + (i % 2) * 50;
      const oy = 128 + Math.floor(i / 2) * 18;
      ctx.fillText((b.cursor === i ? ">" : " ") + MOVES[m].name.slice(0, 7), ox, oy);
    });
  } else if (b.subMenu === "bag") {
    ctx.fillText((b.cursor === 0 ? ">" : " ") + `Potion x${state.bag.potion}`, 138, 128);
    ctx.fillText((b.cursor === 1 ? ">" : " ") + `Ball x${state.bag.pokeball}`, 138, 146);
  }
}

function renderMenu() {
  renderOverworld();
  ctx.fillStyle = "#f8f8f8";
  ctx.fillRect(120, 8, 114, 144);
  ctx.strokeStyle = "#333";
  ctx.strokeRect(120, 8, 114, 144);
  ctx.fillStyle = "#111";
  ctx.font = "bold 8px monospace";
  ctx.fillText("TRAINER MENU", 130, 20);
  ctx.font = "8px monospace";
  ctx.fillText(`Badges: ${state.badges}`, 128, 34);
  ctx.fillText(`Money: $${state.money}`, 128, 44);
  ctx.fillText(`Mega Ring: ${state.hasMegaRing ? "YES" : "NO"}`, 128, 54);
  ctx.fillText("PARTY:", 128, 68);
  state.party.forEach((m, i) => {
    ctx.fillText(`${m.name.slice(0, 9)} Lv${m.lv}`, 128, 80 + i * 11);
  });
  ctx.fillText("[Z] Save  [X] Close", 126, 144);
}

function drawHpBar(x, y, w, hp, max) {
  const pct = Math.max(0, hp / max);
  ctx.fillStyle = "#555";
  ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = pct > 0.5 ? "#38c958" : pct > 0.2 ? "#f2c94c" : "#e84a4a";
  ctx.fillRect(x, y, Math.floor(w * pct), 5);
}

function wrapText(text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "";
  for (const w of words) {
    const test = line + w + " ";
    if (ctx.measureText(test).width > maxW && line !== "") {
      ctx.fillText(line, x, y);
      line = w + " ";
      y += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, y);
}

function loop() {
  state.tick++;
  if (state.mode === "intro") renderIntro();
  else if (state.mode === "overworld") renderOverworld();
  else if (state.mode === "dialog") renderDialog();
  else if (state.mode === "battle") renderBattle();
  else if (state.mode === "menu") renderMenu();
  requestAnimationFrame(loop);
}

// Start
loadGame();
loop();
