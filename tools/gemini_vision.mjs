// 用法: node tools/gemini_vision.mjs "問題" 圖1.png 圖2.png ...   (金鑰從 .env 讀,不會印出)
import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
process.loadEnvFile(new URL('../.env', import.meta.url));
const [prompt, ...imgs] = process.argv.slice(2);
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: 'v1beta' });
const parts = [{ text: prompt }, ...imgs.flatMap(f => [{ text: '畫面檔名:' + f.split(/[\/]/).pop() }, { inlineData: { mimeType: 'image/png', data: fs.readFileSync(f).toString('base64') } }])];
const r = await ai.models.generateContent({ model: 'gemini-flash-latest', contents: [{ role: 'user', parts }] });
console.log(r.text);
