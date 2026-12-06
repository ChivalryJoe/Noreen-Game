// 用法: node tools/gemini.mjs "問題" [模型] [--search]   金鑰從專案根目錄的 .env 讀取(GEMINI_API_KEY)
import { GoogleGenAI } from '@google/genai';
process.loadEnvFile(new URL('../.env', import.meta.url));
const [prompt, model = 'gemini-flash-latest'] = process.argv.slice(2).filter(a => a !== '--search');
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: 'v1beta' });
const r = await ai.models.generateContent({ model, contents: prompt, config: process.argv.includes('--search') ? { tools: [{ googleSearch: {} }] } : {} });
console.log(r.text);
