// Shared rules for src/scenes.json (used by generate, validate and story-pack).
export const FPS = 30;
export const PROPS = ['none', 'chairs', 'tent', 'screen', 'sofas', 'mist_fans', 'tea', 'generator', 'crowd'];
export const COLORS = ['yellow', 'white'];

export const sceneCountFor = duration => (duration === 15 ? 5 : duration === 30 ? 7 : 10);

// Scale Gemini's per-scene seconds so the total hits the requested duration exactly.
export function normalizeFrames(seconds, duration) {
  const total = duration * FPS;
  const sum = seconds.reduce((a, b) => a + Math.max(b, 0.1), 0);
  const frames = seconds.map(s => Math.min(720, Math.max(45, Math.round((Math.max(s, 0.1) / sum) * total))));
  frames[frames.length - 1] += total - frames.reduce((a, b) => a + b, 0);
  frames[frames.length - 1] = Math.min(720, Math.max(45, frames[frames.length - 1]));
  return frames;
}

export function checkStory(x) {
  if (!Array.isArray(x.scenes) || !x.scenes.length || x.scenes.length > 12) throw Error('Invalid scenes count');
  for (const [i, s] of x.scenes.entries()) {
    const where = `scene ${i + 1}`;
    if (typeof s.heading !== 'string' || !s.heading.trim() || s.heading.length > 40) throw Error(`${where}: keyword missing or longer than 40 chars`);
    if (typeof s.subheading !== 'string' || !s.subheading.trim() || s.subheading.length > 160) throw Error(`${where}: narration missing or longer than 160 chars`);
    if (!COLORS.includes(s.color)) throw Error(`${where}: color must be yellow or white`);
    if (!PROPS.includes(s.prop)) throw Error(`${where}: unknown prop ${s.prop}`);
    if (!Number.isInteger(s.frames) || s.frames < 30 || s.frames > 720) throw Error(`${where}: invalid frames`);
  }
  const frames = x.scenes.reduce((t, s) => t + s.frames, 0);
  if (frames > 60 * FPS) throw Error('Video duration exceeds 60s limit');
  return frames;
}
