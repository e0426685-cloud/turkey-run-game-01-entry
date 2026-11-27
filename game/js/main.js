// main.js — Gobble Dash game loop: states, spawning, collisions, scoring,
// the farmer's pursuit, and the ?shot=title|play|end hooks for screenshots.

import { SoundBank } from "./audio.js";
import { Input } from "./input.js";
import { ESCAPE_DISTANCE, GROUND_Y, stageFor, stageIndex, pickSpawn, nextSpawnGap } from "./levels.js";
import { createTurkey, updateTurkey, turkeyBounds } from "./turkey.js";
import { createFarmer, updateFarmer } from "./farmer.js";
import { drawScene, drawHUD, drawTitleScreen, drawEndScreen, drawPauseScreen } from "./render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
Input.init(canvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

function loadBest() {
  try { return Number(window.localStorage.getItem("gobbleDashBest") || 0); } catch (e) { return 0; }
}

function saveBest(v) {
  try { window.localStorage.setItem("gobbleDashBest", String(v)); } catch (e) { /* private mode */ }
}

function createWorld() {
  return {
    mode: "title", // title | play | paused | caught | escaped
    time: 0,
    score: 0,
    distance: 0,
    lives: 3,
    best: loadBest(),
    speed: 270,
    scroll: 0,
    stageIndex: 0,
    obstacles: [],
    spawnIn: 500,
    turkey: createTurkey(),
    farmer: createFarmer(),
    farmerPush: 0,
    invuln: 0,
    banner: "",
    bannerTimer: 0,
    flashTimer: 0,
    musicTimer: 0,
    cleanTimer: 0,
    cause: "",
  };
}

const world = createWorld();

function resetRun() {
  const best = world.best;
  Object.assign(world, createWorld());
  world.best = best;
  world.mode = "play";
  world.banner = "RUN! The farmer is coming!";
  world.bannerTimer = 2.2;
  SoundBank.ensure();
  SoundBank.gobble();
}

function setBanner(text, secs) {
  world.banner = text;
  world.bannerTimer = secs || 2;
}

function obstacleBounds(o) {
  if (o.kind === "fence") return { x: o.x - 6, y: GROUND_Y - 54, w: 68, h: 54 };
  if (o.kind === "pumpkin") return { x: o.x - 30, y: GROUND_Y - 44, w: 60, h: 44 };
  if (o.kind === "oven") return { x: o.x, y: GROUND_Y - 92, w: 96, h: 92 };
  if (o.kind === "knife") return { x: o.x - 12, y: o.y - 34, w: 24, h: 58 };
  if (o.kind === "corn") return { x: o.x - 16, y: o.y - 24, w: 32, h: 48 };
  if (o.kind === "hay") return { x: o.x - 46, y: GROUND_Y - 48, w: 92, h: 48 };
  return { x: o.x, y: o.y, w: 10, h: 10 };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawnObstacle() {
  const kind = pickSpawn(world.distance);
  const x = 1020;
  if (kind === "knife") {
    world.obstacles.push({ kind, x: x + Math.random() * 120, y: -40, vy: 520 });
  } else if (kind === "corn") {
    world.obstacles.push({ kind, x, y: GROUND_Y - 130 - Math.random() * 60 });
  } else {
    world.obstacles.push({ kind, x, y: GROUND_Y });
  }
  world.spawnIn = nextSpawnGap(world.distance);
}

function hitObstacle(o) {
  if (world.invuln > 0) return;
  world.lives -= 1;
  world.invuln = 1.4;
  world.flashTimer = 0.35;
  world.turkey.stumbleTimer = 0.6;
  world.farmerPush += 45;
  world.cleanTimer = 0;
  SoundBank.thud();
  setBanner(world.lives > 0 ? "OUCH! The farmer gains on you!" : "", 1.4);
  if (world.lives <= 0) endRun("caught", "The farmer caught you by the tail feathers!");
}

function endRun(mode, cause) {
  world.mode = mode;
  world.cause = cause;
  const dist = Math.floor(world.distance);
  if (dist > world.best) {
    world.best = dist;
    saveBest(dist);
  }
  if (mode === "escaped") SoundBank.fanfare();
  else SoundBank.caught();
}

function update(dt) {
  world.time += dt;
  const t = world.turkey;

  if (world.invuln > 0) world.invuln -= dt;
  if (world.flashTimer > 0) world.flashTimer -= dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.mode !== "play") return;

  const stage = stageFor(world.distance);
  const newStageIndex = stageIndex(world.distance);
  if (newStageIndex !== world.stageIndex) {
    world.stageIndex = newStageIndex;
    setBanner(stage.name + " — it gets harder now!", 2.4);
    SoundBank.alarm();
  }
  world.speed = stage.speed;
  world.scroll += world.speed * dt;
  world.distance += (world.speed * dt) / 50;
  world.score += world.speed * dt * 0.12;
  world.cleanTimer += dt;

  // A clean 6-second stretch buys breathing room from the farmer.
  if (world.cleanTimer > 6) {
    world.farmerPush -= 20;
    world.cleanTimer = 0;
  }

  // Spawning and scrolling obstacles.
  world.spawnIn -= world.speed * dt;
  if (world.spawnIn <= 0) spawnObstacle();
  for (const o of world.obstacles) {
    o.x -= world.speed * dt;
    if (o.kind === "knife" && o.y < GROUND_Y - 12) o.y += o.vy * dt;
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -140);

  // Hiding in the hay: hold Down beside a bale and the farmer loses you.
  const nearHay = world.obstacles.some((o) => o.kind === "hay" && Math.abs(o.x - t.x) < 70);
  const duckHeld = Input.down("ArrowDown", "KeyS");
  if (nearHay && duckHeld && t.grounded && !t.hidden) {
    t.hidden = true;
    t.hideTimer = 2.4;
    world.score += 50;
    world.farmerPush -= 55;
    SoundBank.hide();
    setBanner("Hidden in the hay! He lost your trail…", 1.8);
  }
  if (t.hidden && t.hideTimer <= 0) t.hidden = false;

  updateTurkey(t, Input.consumeJump(), duckHeld, dt);
  if (t.hidden) {
    // While hidden the turkey crouches in the bale; the world still scrolls.
    t.y = GROUND_Y;
    t.grounded = true;
  }

  // Collisions.
  const tb = turkeyBounds(t);
  for (const o of world.obstacles) {
    if (o.passed) continue;
    if (o.kind === "corn") {
      if (!t.hidden && overlaps(tb, obstacleBounds(o))) {
        o.passed = true;
        world.score += 100;
        world.farmerPush -= 22;
        SoundBank.corn();
      }
      continue;
    }
    if (o.kind === "hay") continue;
    if (!t.hidden && overlaps(tb, obstacleBounds(o))) {
      o.passed = true;
      hitObstacle(o);
      if (world.mode !== "play") return;
    } else if (o.x + 60 < t.x) {
      o.passed = true;
      world.score += 25; // cleared it cleanly — and it buys a little room
      world.farmerPush -= 8;
    }
  }

  // The farmer's pursuit.
  updateFarmer(world.farmer, world, dt);
  world.farmer.x += world.farmerPush;
  world.farmerPush = 0;
  if (world.farmer.x < -20) world.farmer.x = -20;
  const gap = t.x - world.farmer.x;
  if (gap < 90 && world.farmer.state === "corner" && world.bannerTimer <= 0) {
    setBanner("SPOTTED! He is right behind you!", 1.2);
    SoundBank.alarm();
  }
  if (gap <= 6) {
    endRun("caught", "The farmer grabbed you just short of the trees!");
    return;
  }

  // Freedom!
  if (world.distance >= ESCAPE_DISTANCE) {
    endRun("escaped", "You burst into the forest — no Thanksgiving dinner today!");
    return;
  }

  // Foot-tapping music while running.
  world.musicTimer -= dt;
  if (world.musicTimer <= 0) {
    SoundBank.musicTick();
    world.musicTimer = 0.42;
  }
}

function buttonRect(label) {
  return { x: 360, y: label === "start" ? 380 : 400, w: 240, h: 56 };
}

function handleClicks() {
  const click = Input.consumeClick();
  if (click) {
    SoundBank.ensure();
    if (world.mode === "title") {
      const b = buttonRect("start");
      if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
        SoundBank.click();
        resetRun();
      }
    } else if (world.mode === "caught" || world.mode === "escaped") {
      const b = buttonRect("again");
      if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
        SoundBank.click();
        resetRun();
      }
    } else if (world.mode === "paused") {
      resetRun();
    }
  }
}

let last = performance.now();
let muteKeyLatch = false;
let pauseKeyLatch = false;
let restartKeyLatch = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  // One-shot keys: mute, pause, restart — latched so holding the key fires once.
  if (Input.down("KeyM") && !muteKeyLatch) {
    muteKeyLatch = true;
    SoundBank.setMuted(!SoundBank.muted);
  } else if (!Input.down("KeyM")) {
    muteKeyLatch = false;
  }
  if (Input.down("KeyP") && !pauseKeyLatch) {
    pauseKeyLatch = true;
    if (world.mode === "play") world.mode = "paused";
    else if (world.mode === "paused") world.mode = "play";
  } else if (!Input.down("KeyP")) {
    pauseKeyLatch = false;
  }
  if (Input.down("KeyR") && !restartKeyLatch) {
    restartKeyLatch = true;
    if (world.mode === "caught" || world.mode === "escaped") resetRun();
  } else if (!Input.down("KeyR")) {
    restartKeyLatch = false;
  }
  // Space / Enter / click starts from the title screen (edge-triggered jump).
  if (world.mode === "title" && Input.consumeJump()) {
    SoundBank.ensure();
    resetRun();
  }

  handleClicks();
  if (!shot) update(dt);
  else world.time += dt; // screenshot mode: scenery animates, the run stays frozen

  drawScene(ctx, world, world.time);
  if (world.mode === "play" || world.mode === "paused") drawHUD(ctx, world);
  if (world.mode === "title") drawTitleScreen(ctx, world);
  if (world.mode === "paused") drawPauseScreen(ctx, world);
  if (world.mode === "caught" || world.mode === "escaped") drawEndScreen(ctx, world);
  if (world.flashTimer > 0) {
    ctx.fillStyle = "rgba(200,30,30,0.25)";
    ctx.fillRect(0, 0, 960, 540);
  }
  requestAnimationFrame(frame);
}

// Preset states for screenshots (?shot=title|play|end), all real renders.
function applyShotPreset() {
  if (shot === "title") {
    world.mode = "title";
  } else if (shot === "play") {
    world.mode = "play";
    world.distance = 418;
    world.score = 1250;
    world.lives = 2;
    world.best = 418;
    world.stageIndex = 1;
    world.scroll = 900;
    world.farmer.x = 108;
    world.farmer.state = "corner";
    world.farmer.shoutTimer = 5;
    world.obstacles = [
      { kind: "fence", x: 560, y: GROUND_Y },
      { kind: "corn", x: 700, y: GROUND_Y - 150 },
      { kind: "corn", x: 760, y: GROUND_Y - 150 },
      { kind: "knife", x: 880, y: 240, vy: 520 },
      { kind: "hay", x: 380, y: GROUND_Y },
    ];
    world.banner = "SPOTTED! He is right behind you!";
    world.bannerTimer = 60;
  } else if (shot === "end") {
    world.mode = "escaped";
    world.distance = 1100;
    world.score = 3420;
    world.lives = 2;
    world.best = 1100;
    world.stageIndex = 3;
    world.cause = "You burst into the forest — no Thanksgiving dinner today!";
  }
}

applyShotPreset();
requestAnimationFrame(frame);

// A debug hook for automated play-testing: exposes the live world object.
export function debugWorld() {
  return world;
}
