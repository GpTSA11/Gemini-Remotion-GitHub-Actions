import fs from 'node:fs';
import {GoogleGenAI} from '@google/genai';
import {PROPS, COLORS, sceneCountFor, normalizeFrames, checkStory} from './story-schema.mjs';

const topic = process.env.VIDEO_TOPIC?.trim();
if (!topic) { console.log('VIDEO_TOPIC absent, rendering the curated Match Tent demo'); process.exit(0); }
if (!process.env.GEMINI_API_KEY) throw Error('GEMINI_API_KEY secret is required when VIDEO_TOPIC is set');
const duration = Number(process.env.VIDEO_DURATION) || 30;
if (![15, 30, 60].includes(duration)) throw Error('VIDEO_DURATION must be 15, 30 or 60');
const style = String(process.env.VIDEO_STYLE || 'auto');
const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.6-flash';
const sceneCount = sceneCountFor(duration);

const prompt = `أنت كاتب ومخرج لقصص فيديو قصيرة بأسلوب كرتوني ثلاثي الأبعاد سعودي ساخر، مطابق تماماً لأسلوب "خيمة المباريات".

الموضوع: ${topic.slice(0, 2500)}
مدة الفيديو: ${duration} ثانية. عدد المشاهد: ${sceneCount} بالضبط. نبرة إضافية اختيارية: ${style}.

أسلوب السرد (إلزامي):
سرد متسلسل ساخر بلهجة سعودية بيضاء، يبدأ بشيء بسيط ثم يحل المشاكل واحدة تلو الأخرى حتى النتيجة الكاملة، بنفس الإيقاع:
"عندك [شيء] و[شيء]، مبروك! صار عندك [شيء]، بس [مشكلة]، فـ[حل]، بس [مشكلة جديدة]، فـ[حل]... وكذا بنيت [النتيجة الكاملة]."
المشهد الأول = البداية البسيطة و"مبروك!". كل مشهد وسط = "بس [مشكلة]" ثم "فـ[حل]". المشهد الأخير = "وكذا بنيت/صار عندك [النتيجة الكاملة]" مع قفلة ساخرة.

الأسلوب البصري (يُكتب في visualPrompt بالإنجليزية، جاهز للنسخ في Kling أو Runway):
- شخصيات كرتونية ثلاثية الأبعاد بسيطة، رؤوس دائرية، شعر أسود قصير.
- ثوب أبيض وشماغ، وبعض الشخصيات بهودي أخضر.
- خلفية صحراء رملية.
- عند اللزوم: خيمة كبيرة بيضاء/تيل، شاشة كبيرة تعرض ملعب كرة قدم، كنبات متدرجة، مراوح رذاذ، طاولات شاي، مولد كهرباء.
كل visualPrompt يصف: الشخصيات وما تفعله، المكان، العناصر الجديدة في هذا المشهد، زاوية الكاميرا وحركتها، الإضاءة، ويختم بـ "3D cartoon style, Pixar-like, vertical 9:16". لا تضع نصوصاً مكتوبة داخل الصورة.

لكل مشهد أعد:
- narration: جملة السرد العربية لهذا المشهد (تُقرأ بصوت عالٍ في الوقت المتاح، حد أقصى 160 حرفاً).
- keyword: الكلمة أو العبارة المفتاحية التي تظهر بخط كبير على الشاشة (1-4 كلمات، حد أقصى 40 حرفاً) مثل "مبروك!" أو "بس… الحر!".
- keywordColor: "yellow" للمشاكل والمفاجآت والمبروك، أو "white" للحلول والسرد العادي.
- seconds: مدة المشهد بالثواني (مجموع المشاهد ≈ ${duration}).
- prop: العنصر الأساسي الذي يضيفه هذا المشهد للبناء، واحد من: ${PROPS.join(', ')}.
- visualPrompt: الوصف البصري بالإنجليزية (حد أقصى 900 حرف).
- sfx: مؤثر صوتي خفيف لهذا المشهد بالعربية (حد أقصى 80 حرفاً).

وأعد أيضاً:
- title: عنوان قصير للفيديو.
- script: السكريبت العربي الكامل متصلاً كفقرة واحدة (هو نفسه جمل narration مجتمعة مع تحسين الربط).
- music: {"style":"...","mood":"...","bpm":رقم,"notes":"..."} اقتراح موسيقى خلفية خفيفة.

تجنّب الإساءة لأشخاص حقيقيين أو جهات حقيقية. السخرية خفيفة وعائلية.
أجب فقط JSON صالحاً بهذا الشكل دون حقول إضافية:
{"title":"...","script":"...","music":{"style":"...","mood":"...","bpm":100,"notes":"..."},"scenes":[{"narration":"...","keyword":"...","keywordColor":"yellow","seconds":4,"prop":"tent","visualPrompt":"...","sfx":"..."}]}`;

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
let response;
try {
  response = await ai.models.generateContent({model, contents: prompt, config: {responseMimeType: 'application/json'}});
} catch (e) {
  throw Error(`Gemini call failed for model "${model}". Set the GEMINI_MODEL repository variable to a model your key can use. ${e.message}`);
}
let data;
try { data = JSON.parse(response.text); } catch { throw Error('Gemini did not return valid JSON'); }
if (!Array.isArray(data.scenes) || data.scenes.length < 3) throw Error('Gemini returned too few scenes');
data.scenes = data.scenes.slice(0, 12);

const frames = normalizeFrames(data.scenes.map(s => Number(s.seconds) || duration / data.scenes.length), duration);
const story = {
  title: String(data.title || topic).slice(0, 100),
  script: String(data.script || data.scenes.map(s => s.narration).join(' ')).slice(0, 2000),
  music: {
    style: String(data.music?.style || '').slice(0, 120),
    mood: String(data.music?.mood || '').slice(0, 120),
    bpm: Number(data.music?.bpm) || 100,
    notes: String(data.music?.notes || '').slice(0, 300),
  },
  scenes: data.scenes.map((s, i) => ({
    heading: String(s.keyword || '').trim().slice(0, 40),
    subheading: String(s.narration || '').trim().slice(0, 160),
    color: COLORS.includes(s.keywordColor) ? s.keywordColor : (i % 2 ? 'white' : 'yellow'),
    prop: PROPS.includes(s.prop) ? s.prop : 'none',
    visualPrompt: String(s.visualPrompt || '').trim().slice(0, 900),
    sfx: String(s.sfx || '').trim().slice(0, 80),
    frames: frames[i],
  })),
};
checkStory(story);
fs.writeFileSync('src/scenes.json', JSON.stringify(story, null, 2));
console.log(`Generated Match Tent story with ${model}: ${story.scenes.length} scenes, ${duration}s`);
