import fs from 'node:fs';
const files=['.env','.env.local','.env.production','.env.production.local'];
const blocked=['bped'+'ttjsbmuvtyqehvnx','oapk'+'gdvsnpakpackmgcs'];
for(const file of files){if(!fs.existsSync(file))continue;const text=fs.readFileSync(file,'utf8');if(blocked.some(ref=>text.includes(ref)))throw new Error('Refusing to build Gifts with an original-store Supabase project.');}
const url=process.env.VITE_SUPABASE_URL||'';if(blocked.some(ref=>url.includes(ref)))throw new Error('Original-store backend is blocked.');
console.log('Gifts backend isolation check passed.');
