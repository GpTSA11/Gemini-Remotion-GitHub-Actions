import fs from 'node:fs';
import {checkStory, FPS} from './story-schema.mjs';
const x = JSON.parse(fs.readFileSync('src/scenes.json', 'utf8'));
const frames = checkStory(x);
console.log('Valid project:', x.scenes.length, 'scenes', frames / FPS, 'seconds');
