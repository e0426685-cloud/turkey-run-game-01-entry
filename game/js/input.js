// input.js — keyboard and mouse/pointer input for Gobble Dash.
// Tracks held keys, edge-triggered jumps, and canvas clicks (used for buttons).

export const Input = {
  held: new Set(),
  jumpQueued: false,
  clickQueued: null,
  canvas: null,

  init(canvas) {
    this.canvas = canvas;
    window.addEventListener("keydown", (e) => {
      if (["Space", "ArrowUp", "ArrowDown", "KeyW", "KeyS"].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat && (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Enter")) {
        this.jumpQueued = true;
      }
      this.held.add(e.code);
    });
    window.addEventListener("keyup", (e) => this.held.delete(e.code));
    window.addEventListener("blur", () => this.held.clear());
    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      this.clickQueued = {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
      this.jumpQueued = true;
    });
  },

  down(...codes) { return codes.some((c) => this.held.has(c)); },

  consumeJump() {
    const j = this.jumpQueued;
    this.jumpQueued = false;
    return j;
  },

  consumeClick() {
    const c = this.clickQueued;
    this.clickQueued = null;
    return c;
  },
};
