// 把全书诗卷（主线加外传）写成 poems.json，给 poem_check.py 逐字比。node tools/poem_dump.mjs [poems.json]
import fs from 'node:fs'; import { load, close } from './test/lib/load.mjs';
const poems = (await load('/src/books/tang/index.js')).default.poems;
fs.writeFileSync(process.argv[2] || 'poems.json', JSON.stringify(poems)); console.log(Object.keys(poems).length + ' 首'); await close(); process.exit(0);
