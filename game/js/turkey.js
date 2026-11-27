// turkey.js — the player: a plump Thanksgiving turkey with a running gait,
// a jump, a duck, and a hide-in-the-hay trick. Drawn entirely in canvas shapes.

import { GROUND_Y } from "./levels.js";

export function createTurkey() {
  return {
    x: 190,
    y: GROUND_Y,
    vy: 0,
    grounded: true,
    ducking: false,
    hidden: false,
    hideTimer: 0,
    runPhase: 0,
    stumbleTimer: 0,
    landTimer: 0,
    width: 62,
    height: 66,
  };
}

export function updateTurkey(t, jump, duckHeld, dt) {
  t.runPhase += dt * 11;
  if (t.stumbleTimer > 0) t.stumbleTimer -= dt;
  if (t.hideTimer > 0) t.hideTimer -= dt;
  if (t.landTimer > 0) t.landTimer -= dt;
  t.ducking = duckHeld && t.grounded;
  if (jump && t.grounded && !t.ducking) {
    t.vy = -700; // a floaty, forgiving leap — airtime ~1 s at stage-1 speed
    t.grounded = false;
  }
  if (!t.grounded) {
    t.vy += 1400 * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.grounded = true;
      t.landTimer = 0.14; // squash on landing, for a springy feel
    }
  }
}

export function turkeyBounds(t) {
  const h = t.ducking ? 40 : t.height;
  return { x: t.x - 26, y: t.y - h, w: 56, h };
}

export function drawTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  if (t.landTimer > 0) {
    const squash = 1 - (t.landTimer / 0.14) * 0.12;
    ctx.scale(1 + (1 - squash), squash);
  }
  if (t.stumbleTimer > 0) ctx.rotate(Math.sin(time * 30) * 0.06);
  if (!t.grounded) ctx.rotate(0.08);
  const legSwing = Math.sin(t.runPhase) * 9;
  const bodyH = t.ducking ? 34 : 52;

  // Tail fan — the turkey's proud brown feathers.
  ctx.fillStyle = "#8a5a2b";
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-26, -bodyH + 6, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#c98a3d";
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-26, -bodyH + 6, 5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs, pumping while it runs.
  ctx.strokeStyle = "#e8912d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Plump body.
  ctx.fillStyle = "#a5672e";
  ctx.beginPath();
  ctx.ellipse(0, -bodyH / 2 - 6, 30, bodyH / 2 + 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c98a3d";
  ctx.beginPath();
  ctx.ellipse(2, -bodyH / 2 - 2, 20, bodyH / 2 - 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = "#7a4a21";
  ctx.beginPath();
  ctx.ellipse(-4, -bodyH / 2 - 4, 16, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Head, beak and wattle.
  ctx.fillStyle = "#d9a066";
  ctx.beginPath();
  ctx.arc(24, -bodyH - 12, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2c14e";
  ctx.beginPath();
  ctx.moveTo(34, -bodyH - 14);
  ctx.lineTo(48, -bodyH - 10);
  ctx.lineTo(34, -bodyH - 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.ellipse(30, -bodyH - 2, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(28, -bodyH - 16, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
