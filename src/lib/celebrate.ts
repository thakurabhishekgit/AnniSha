const COLORS = ["#f2a7bd", "#e9c46a", "#f7e1a8", "#ffffff", "#c4627f", "#b39ddb"];
const HEART_PATH =
  "M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z";

async function lib() {
  const confetti = (await import("canvas-confetti")).default;
  const heart = confetti.shapeFromPath({ path: HEART_PATH });
  return { confetti, heart };
}

export async function burst() {
  const { confetti, heart } = await lib();
  const base = { colors: COLORS, zIndex: 100, disableForReducedMotion: true };
  confetti({ ...base, particleCount: 90, spread: 100, startVelocity: 45, origin: { y: 0.6 } });
  confetti({ ...base, particleCount: 40, spread: 120, scalar: 2, shapes: [heart], origin: { y: 0.55 } });
}

export async function fireworks(durationMs = 3500) {
  const { confetti, heart } = await lib();
  const end = Date.now() + durationMs;
  const base = { colors: COLORS, zIndex: 100, disableForReducedMotion: true };
  (function frame() {
    confetti({ ...base, particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } });
    confetti({ ...base, particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } });
    if (Math.random() < 0.08) {
      confetti({ ...base, particleCount: 30, spread: 360, startVelocity: 25, scalar: 1.6, shapes: [heart], origin: { x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.3 } });
    }
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}
