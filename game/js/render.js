// render.js — everything the player sees: the autumn scenery for each stage,
// the obstacles, the HUD, and the title / pause / end screens. Canvas shapes only.

import { GROUND_Y, stageFor } from "./levels.js";
import { drawTurkey } from "./turkey.js";
import { drawFarmer } from "./farmer.js";

export function drawScene(ctx, world, time) {
  const stage = stageFor(world.distance);
  const W = 960, H = 540;

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y + 4);

  // Sun and drifting clouds.
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath();
  ctx.arc(830, 70, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 12 + i * 340) % 1100) - 70;
    const cy = 56 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBackdrop(ctx, world, stage, time);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, W, 10);
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 18);
    ctx.lineTo(x + 12, GROUND_Y + 34);
    ctx.stroke();
  }

  drawObstacles(ctx, world, time);
  drawFarmer(ctx, world.farmer, time);
  if (!world.turkey.hidden) drawTurkey(ctx, world.turkey, time);
  else drawHayRustle(ctx, world, time);
}

// Hills, fences, barns, kitchen windows and forest trees, by stage.
function drawBackdrop(ctx, world, stage, time) {
  const W = 960;
  const idx = world.stageIndex;
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  for (let i = 0; i < 3; i++) {
    const hx = ((i * 420 - world.scroll * 0.2) % 1200 + 1200) % 1200 - 120;
    ctx.beginPath();
    ctx.ellipse(hx, GROUND_Y + 4, 260, 70, 0, Math.PI, 0);
    ctx.fill();
  }
  if (idx === 0) {
    // Farmyard: white picket fence and a red barn in the distance.
    drawBarn(ctx, 640 - (world.scroll * 0.25 % 1100), 300);
    drawPicket(ctx, world);
  } else if (idx === 1) {
    // Barn interior: big beams and corn cobs hanging from them to dry.
    ctx.fillStyle = "#6e3b26";
    ctx.fillRect(0, 0, W, 26);
    ctx.fillRect(0, 120, W, 14);
    for (let i = 0; i < 5; i++) {
      const cx = 90 + i * 190 - (world.scroll * 0.3 % 190);
      ctx.strokeStyle = "#d9c9a0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, 134);
      ctx.lineTo(cx, 168);
      ctx.stroke();
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath();
      ctx.ellipse(cx, 192, 11, 22, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2e7d32";
      ctx.beginPath();
      ctx.ellipse(cx - 8, 176, 6, 12, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + 8, 176, 6, 12, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (idx === 2) {
    // Kitchen: chequered wall, a window, a table with a pie.
    ctx.fillStyle = "#f3e2c7";
    ctx.fillRect(0, 0, W, 200);
    ctx.fillStyle = "#c0392b";
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
      if ((r + c) % 2 === 0) ctx.fillRect(c * 80, r * 50, 80, 50);
    }
    ctx.fillStyle = "#7fb2d9";
    ctx.fillRect(700, 40, 180, 120);
    ctx.fillStyle = "#fff";
    ctx.fillRect(780, 40, 8, 120);
    ctx.fillRect(700, 95, 180, 8);
  } else {
    // Forest: pine trees marching past.
    for (let i = 0; i < 6; i++) {
      const tx = ((i * 190 - world.scroll * 0.5) % 1150 + 1150) % 1150 - 80;
      drawPine(ctx, tx, GROUND_Y);
    }
  }
}

function drawBarn(ctx, x, y) {
  ctx.fillStyle = "#a93226";
  ctx.fillRect(x, y, 170, 150);
  ctx.fillStyle = "#7b241c";
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x + 85, y - 70);
  ctx.lineTo(x + 180, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f7e8c9";
  ctx.fillRect(x + 60, y + 70, 50, 80);
}

function drawPicket(ctx, world) {
  ctx.fillStyle = "#f7ead0";
  for (let x = -((world.scroll * 0.6) % 60); x < 960; x += 60) {
    ctx.fillRect(x, GROUND_Y - 52, 10, 52);
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 62);
    ctx.lineTo(x + 5, GROUND_Y - 52);
    ctx.lineTo(x + 10, GROUND_Y - 62);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, GROUND_Y - 40, 960, 6);
}

function drawPine(ctx, x, baseY) {
  ctx.fillStyle = "#5d3a1a";
  ctx.fillRect(x - 5, baseY - 60, 10, 60);
  ctx.fillStyle = "#2e5d23";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 34 + i * 6, baseY - 50 - i * 34);
    ctx.lineTo(x, baseY - 110 - i * 34);
    ctx.lineTo(x + 34 - i * 6, baseY - 50 - i * 34);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHayRustle(ctx, world, time) {
  // The turkey is tucked inside the hay: show a wiggling bale instead.
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#5d3a1a";
  ctx.fillText("rustle… rustle…", world.turkey.x, world.turkey.y - 96 + Math.sin(time * 6) * 3);
}

// ---------------------------------------------------------------------------
// HUD and screens
// ---------------------------------------------------------------------------

export function drawHUD(ctx, world) {
  const stage = stageFor(world.distance);
  ctx.save();
  // Top bar.
  ctx.fillStyle = "rgba(43,26,16,0.82)";
  ctx.fillRect(0, 0, 960, 64);
  ctx.fillStyle = "#ffb347";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("SCORE " + Math.floor(world.score), 16, 28);
  ctx.fillStyle = "#f7e8c9";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText("DISTANCE " + Math.floor(world.distance) + " m", 16, 52);
  ctx.fillStyle = "#e8c98f";
  ctx.font = "16px Georgia, serif";
  ctx.fillText(stage.name, 330, 28);
  ctx.fillText("BEST " + world.best + " m", 330, 52);

  // Lives as hearts.
  ctx.font = "24px Georgia, serif";
  ctx.textAlign = "left";
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < world.lives ? "#e74c3c" : "rgba(255,255,255,0.25)";
    ctx.fillText("♥", 560 + i * 30, 30);
  }

  // Farmer proximity meter: how close is the chase?
  const gap = Math.max(0, world.turkey.x - world.farmer.x);
  const danger = 1 - Math.min(1, gap / 200);
  ctx.fillStyle = "#2b1a10";
  ctx.fillRect(660, 16, 180, 16);
  ctx.fillStyle = danger > 0.66 ? "#e74c3c" : danger > 0.33 ? "#f2c14e" : "#7fae4c";
  ctx.fillRect(660, 16, 180 * danger, 16);
  ctx.strokeStyle = "#f7e8c9";
  ctx.lineWidth = 2;
  ctx.strokeRect(660, 16, 180, 16);
  ctx.fillStyle = "#f7e8c9";
  ctx.font = "bold 14px Georgia, serif";
  ctx.fillText("FARMER", 660, 48);

  // Progress to the forest (escape at 1100 m).
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(660, 54, 180, 6);
  ctx.fillStyle = "#7fae4c";
  ctx.fillRect(660, 54, 180 * Math.min(1, world.distance / 1100), 6);

  // Stage banner.
  if (world.bannerTimer > 0) {
    ctx.textAlign = "center";
    ctx.font = "bold 30px Georgia, serif";
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#fff";
    ctx.strokeText(world.banner, 480, 120);
    ctx.fillStyle = "#c0392b";
    ctx.fillText(world.banner, 480, 120);
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(43,26,16,0.88)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#ffb347";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function menuButton(ctx, x, y, w, h, label) {
  ctx.fillStyle = "#e67e22";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#f7e8c9";
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + 37);
}

export function drawTitleScreen(ctx, world) {
  ctx.save();
  ctx.fillStyle = "rgba(43,26,16,0.45)";
  ctx.fillRect(0, 0, 960, 540);
  panel(ctx, 180, 70, 600, 330);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffb347";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText("GOBBLE DASH", 480, 150);
  ctx.fillStyle = "#f7e8c9";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText("A turkey's great escape from Thanksgiving dinner", 480, 188);
  ctx.font = "17px Georgia, serif";
  ctx.fillStyle = "#e8c98f";
  ctx.fillText("The farmer has the oven preheated and the carving knife sharpened.", 480, 232);
  ctx.fillText("Jump the fences, dodge the knives, grab the corn,", 480, 258);
  ctx.fillText("hide in the hay — and reach the forest 1100 m away!", 480, 284);
  ctx.fillStyle = "#f7e8c9";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("SPACE / ↑ / CLICK to jump · ↓ to hide · P pause · M mute", 480, 322);
  ctx.fillText("Best escape so far: " + world.best + " m", 480, 350);
  menuButton(ctx, 360, 380, 240, 56, "▶  START RUN");
  ctx.restore();
}

export function drawEndScreen(ctx, world) {
  const escaped = world.mode === "escaped";
  ctx.save();
  ctx.fillStyle = escaped ? "rgba(46,93,35,0.55)" : "rgba(120,20,10,0.55)";
  ctx.fillRect(0, 0, 960, 540);
  panel(ctx, 180, 80, 600, 320);
  ctx.textAlign = "center";
  ctx.fillStyle = escaped ? "#a8e063" : "#ff8a7a";
  ctx.font = "bold 52px Georgia, serif";
  ctx.fillText(escaped ? "ESCAPED!" : "CAUGHT!", 480, 160);
  ctx.fillStyle = "#f7e8c9";
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText(world.cause, 480, 198);
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("SCORE  " + Math.floor(world.score), 480, 248);
  ctx.font = "20px Georgia, serif";
  ctx.fillText("Distance: " + Math.floor(world.distance) + " m   ·   Best: " + world.best + " m", 480, 282);
  ctx.fillText("Lives left: " + "♥".repeat(Math.max(0, world.lives)) + "☆".repeat(Math.max(0, 3 - world.lives)), 480, 312);
  ctx.fillStyle = "#e8c98f";
  ctx.font = "17px Georgia, serif";
  ctx.fillText(
    escaped ? "No Thanksgiving dinner today — gobble gobble, free bird!"
            : "The oven was preheated… but every great escape deserves a rematch.",
    480, 348);
  menuButton(ctx, 360, 400, 240, 56, "↻  RUN AGAIN");
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#d9b98a";
  ctx.fillText("Press R or click RUN AGAIN", 480, 478);
  ctx.restore();
}

export function drawPauseScreen(ctx, world) {
  ctx.save();
  ctx.fillStyle = "rgba(43,26,16,0.6)";
  ctx.fillRect(0, 0, 960, 540);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffb347";
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText("PAUSED", 480, 250);
  ctx.fillStyle = "#f7e8c9";
  ctx.font = "20px Georgia, serif";
  ctx.fillText("Press P to keep running — the farmer waits for no turkey.", 480, 292);
  ctx.restore();
}

// Obstacles and pickups: fences, pumpkins, falling knives, ovens, corn, hay.
function drawObstacles(ctx, world, time) {
  for (const o of world.obstacles) {
    if (o.kind === "fence") {
      ctx.fillStyle = "#7a4a21";
      ctx.fillRect(o.x, GROUND_Y - 54, 12, 54);
      ctx.fillRect(o.x + 44, GROUND_Y - 54, 12, 54);
      ctx.fillRect(o.x - 6, GROUND_Y - 48, 68, 8);
      ctx.fillRect(o.x - 6, GROUND_Y - 26, 68, 8);
    } else if (o.kind === "pumpkin") {
      ctx.fillStyle = "#e67e22";
      ctx.beginPath();
      ctx.ellipse(o.x, GROUND_Y - 20, 30, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2e7d32";
      ctx.fillRect(o.x - 4, GROUND_Y - 50, 8, 12);
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc(o.x - 10, GROUND_Y - 24, 3, 0, Math.PI * 2);
      ctx.arc(o.x + 10, GROUND_Y - 24, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === "knife") {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(0.35);
      ctx.fillStyle = "#dfe6e9";
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(10, 6);
      ctx.lineTo(-10, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#5d3a1a";
      ctx.fillRect(-6, 6, 12, 18);
      ctx.restore();
    } else if (o.kind === "oven") {
      ctx.fillStyle = "#4a4a4a";
      ctx.fillRect(o.x, GROUND_Y - 92, 96, 92);
      ctx.fillStyle = "#e67e22";
      ctx.fillRect(o.x + 12, GROUND_Y - 76, 72, 46);
      ctx.fillStyle = "#2c2c2c";
      ctx.fillRect(o.x + 12, GROUND_Y - 76, 72, 10);
      ctx.fillStyle = "#f2c14e";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("HOT! 450°F", o.x + 48, GROUND_Y - 58);
      ctx.fillStyle = "#c0392b";
      ctx.font = "bold 15px Georgia, serif";
      ctx.fillText("OVEN", o.x + 48, GROUND_Y - 12);
    } else if (o.kind === "corn") {
      const bobY = Math.sin(time * 4 + o.x * 0.05) * 5;
      ctx.fillStyle = "#f2c14e";
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + bobY, 14, 22, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2e7d32";
      ctx.beginPath();
      ctx.ellipse(o.x - 10, o.y + 14 + bobY, 8, 14, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === "hay") {
      ctx.fillStyle = "#d9a441";
      ctx.beginPath();
      ctx.ellipse(o.x, GROUND_Y - 22, 46, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a87b1f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(o.x, GROUND_Y - 22, 34, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#5d3a1a";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("HIDE! ↓", o.x, GROUND_Y - 56);
    }
  }
}
