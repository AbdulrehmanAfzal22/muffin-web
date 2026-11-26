import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const run=url=>spawnSync(process.execPath,['scripts/check-project.mjs'],{encoding:'utf8',env:{...process.env,VITE_SUPABASE_URL:url}});
test('Cosmetics refuses both existing store backends at build time',()=>{
 for(const ref of ['bped'+'ttjsbmuvtyqehvnx','oapk'+'gdvsnpakpackmgcs']){const result=run(`https://${ref}.supabase.co`);assert.notEqual(result.status,0);assert.match(result.stderr,/Original-store backend is blocked/);}
});
test('Cosmetics permits a separate backend and offline catalog preview',()=>{assert.equal(run('https://new-cosmetics-project.supabase.co').status,0);assert.equal(run('').status,0);});
