// levels.js — the four stages of the escape and what spawns in each one.
// The turkey runs farmyard -> barn -> kitchen -> forest; speed and danger rise.

export const ESCAPE_DISTANCE = 1100; // metres to freedom
export const GROUND_Y = 470;
export const KNIFE_FALL_SPEED = 520; // px/s, the carving knife dropping

export const STAGES = [
  {
    name: "1 · THE FARMYARD",
    until: 300,
    skyTop: "#f7b733",
    skyBottom: "#fceabb",
    ground: "#b07a3a",
    grass: "#7fae4c",
    speed: 270,
    spawnGap: [520, 760],
  },
  {
    name: "2 · THE BARN",
    until: 650,
    skyTop: "#c96f2e",
    skyBottom: "#f2c078",
    ground: "#8a5a2b",
    grass: "#a8873c",
    speed: 320,
    spawnGap: [460, 680],
  },
  {
    name: "3 · THE KITCHEN",
    until: 950,
    skyTop: "#8e3b2f",
    skyBottom: "#e8905a",
    ground: "#6e3b26",
    grass: "#c97b4a",
    speed: 370,
    spawnGap: [400, 600],
  },
  {
    name: "4 · THE FOREST",
    until: Infinity,
    skyTop: "#3e6b34",
    skyBottom: "#a8d08a",
    ground: "#5d7a3a",
    grass: "#4e7d32",
    speed: 410,
    spawnGap: [420, 620],
  },
];

export function stageFor(distance) {
  for (const s of STAGES) if (distance < s.until) return s;
  return STAGES[STAGES.length - 1];
}

export function stageIndex(distance) {
  return STAGES.indexOf(stageFor(distance));
}

// Pick the next thing the turkey must deal with, weighted by stage.
export function pickSpawn(distance) {
  const stage = stageIndex(distance);
  const roll = Math.random();
  if (stage >= 2 && roll < 0.22) return "oven";
  if (roll < 0.30) return "knife";
  if (roll < 0.52) return "fence";
  if (roll < 0.64) return "pumpkin";
  if (roll < 0.82) return "corn";
  return "hay";
}

// How far apart spawns sit, in pixels, for the current stage.
export function nextSpawnGap(distance) {
  const s = stageFor(distance);
  const [lo, hi] = s.spawnGap;
  return lo + Math.random() * (hi - lo);
}
