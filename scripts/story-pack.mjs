// Writes out/story-pack.md: the four Match Tent sections built from src/scenes.json.
import fs from 'node:fs';
import {FPS} from './story-schema.mjs';
const x = JSON.parse(fs.readFileSync('src/scenes.json', 'utf8'));
const t = f => { const s = f / FPS; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };
let at = 0;
const timed = x.scenes.map(s => { const r = {...s, start: at, end: at + s.frames}; at += s.frames; return r; });
const colorAr = {yellow: 'أصفر', white: 'أبيض'};
const md = [
  `# ${x.title}`,
  '',
  '## 1. السكريبت العربي الكامل',
  '',
  x.script,
  '',
  '## 2. الوصف البصري لكل مشهد (Kling / Runway)',
  '',
  ...timed.flatMap((s, i) => [
    `### المشهد ${i + 1} (${t(s.start)} - ${t(s.end)})`,
    '',
    `**السرد:** ${s.subheading}`,
    '',
    '```text',
    s.visualPrompt || '(no prompt)',
    '```',
    '',
  ]),
  '## 3. النصوص على الشاشة',
  '',
  '| التوقيت | النص | اللون |',
  '|---|---|---|',
  ...timed.map(s => `| ${t(s.start)} - ${t(s.end)} | ${s.heading} | ${colorAr[s.color]} |`),
  '',
  '## 4. الموسيقى والمؤثرات الصوتية',
  '',
  `**الموسيقى:** ${x.music.style} · ${x.music.mood} · ${x.music.bpm} BPM`,
  x.music.notes ? `\n${x.music.notes}` : '',
  '',
  ...timed.map((s, i) => `- ${t(s.start)} المشهد ${i + 1}: ${s.sfx || '-'}`),
  '',
].join('\n');
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/story-pack.md', md);
console.log(md);
