// farmer.js — the chaser. He runs, he searches the hay, and when he gets
// close he corners the turkey: faster, louder, and impossible to ignore.

import { GROUND_Y } from "./levels.js";

export function createFarmer() {
  return {
    x: 30,
    y: GROUND_Y,
    state: "chase", // chase | search | corner
    runPhase: 0,
    searchTimer: 0,
    shoutTimer: 0,
  };
}

export function updateFarmer(f, world, dt) {
  f.runPhase += dt * 12;
  if (f.shoutTimer > 0) f.shoutTimer -= dt;
  const gap = world.turkey.x - f.x;

  if (world.turkey.hidden) {
    f.state = "search";
    f.searchTimer += dt;
    // Puzzled farmer wanders back and forth while the turkey hides.
    f.x += Math.sin(f.searchTimer * 1.6) * 26 * dt;
  } else if (gap < 120) {
    if (f.state !== "corner") {
      f.state = "corner";
      f.shoutTimer = 0.9;
    }
  } else {
    f.state = "chase";
  }

  // The farmer never stops, but a clean run keeps him at bay: he only creeps
  // forward while the turkey runs well, hustles back into view if he falls
  // too far behind (rubber-band, so the chase stays on screen), speeds up
  // to corner a turkey that lets him close, and loses ground while he
  // searches the hay for a hidden bird.
  let closeRate;
  if (f.state === "search") closeRate = -14;
  else if (f.state === "corner") closeRate = 12;
  else if (gap > 230) closeRate = 16;
  else closeRate = 2;
  f.x += closeRate * dt;
  if (f.x > world.turkey.x) f.x = world.turkey.x;
}

export function drawFarmer(ctx, f, time) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const legSwing = Math.sin(f.runPhase) * 10;
  const bob = Math.abs(Math.sin(f.runPhase)) * 3;

  // Legs in muddy boots.
  ctx.strokeStyle = "#3b2a1a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-6, -42 + bob * 0);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -42);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Blue overalls.
  ctx.fillStyle = "#2f5d8a";
  ctx.fillRect(-14, -86 + bob, 30, 46);
  ctx.fillStyle = "#274b70";
  ctx.fillRect(-14, -86 + bob, 30, 10);

  // Red checked shirt and arms pumping.
  ctx.fillStyle = "#b03a2e";
  ctx.fillRect(-16, -112 + bob, 34, 30);
  ctx.strokeStyle = "#b03a2e";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -104 + bob);
  ctx.lineTo(-26, -88 + bob - legSwing * 0.4);
  ctx.moveTo(16, -104 + bob);
  ctx.lineTo(30, -88 + bob + legSwing * 0.4);
  ctx.stroke();

  // Pitchfork, held high while he hunts.
  ctx.strokeStyle = "#7a5a2b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -88 + bob);
  ctx.lineTo(44, -150 + bob);
  ctx.stroke();
  ctx.strokeStyle = "#c9c9c9";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(40, -150 + bob);
  ctx.lineTo(36, -168 + bob);
  ctx.moveTo(44, -150 + bob);
  ctx.lineTo(44, -170 + bob);
  ctx.moveTo(48, -150 + bob);
  ctx.lineTo(52, -168 + bob);
  ctx.stroke();

  // Head, moustache and straw hat.
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath();
  ctx.arc(2, -126 + bob, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a3a1a";
  ctx.fillRect(-8, -124 + bob, 20, 5);
  ctx.fillStyle = "#d9b13b";
  ctx.beginPath();
  ctx.ellipse(2, -136 + bob, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c9a227";
  ctx.fillRect(-10, -152 + bob, 24, 16);
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(8, -128 + bob, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // "!" when he corners the turkey, "?" while he searches the hay.
  if (f.state === "corner" && f.shoutTimer > 0) {
    drawShout(ctx, "!", "#e74c3c", -4, -178 + bob);
  } else if (f.state === "search") {
    drawShout(ctx, "?", "#f2c14e", -4, -178 + bob);
  }
  ctx.restore();
}

function drawShout(ctx, mark, color, x, y) {
  ctx.font = "bold 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#fff";
  ctx.strokeText(mark, x, y);
  ctx.fillStyle = color;
  ctx.fillText(mark, x, y);
}
