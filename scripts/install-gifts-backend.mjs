/** Explicit opt-in backend installer for the separate Gifts project only. */
import fs from 'node:fs';
import path from 'node:path';
const ref='tmikmbelwbwxujlmtzsg';
const token=process.env.SUPABASE_ACCESS_TOKEN;
const confirmed=process.argv.includes('--apply');
const root=process.cwd();
const migrationDir=path.join(root,'supabase/migrations');
const all=fs.readdirSync(migrationDir).filter(x=>x.endsWith('.sql')).sort();
// Original source schema captures all source changes through October 3.
const followOns=all.filter(x=>x>='20261012000000');
const files=['supabase/bellabyrt-source-schema.sql',...followOns.map(x=>'supabase/migrations/'+x)];
console.log(`Gifts target: ${ref}\nSQL stages: ${files.length}\n`+files.join('\n'));
if(!confirmed){console.log('\nDry run only. Run with --apply and SUPABASE_ACCESS_TOKEN after inspecting SQL.');process.exit(0)}
if(!token)throw Error('SUPABASE_ACCESS_TOKEN environment variable is required; never put tokens in the source or send them in a chat.');
async function query(sql){const response=await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({query:sql})});const body=await response.text();if(!response.ok)throw Error(`${response.status} ${body.slice(0,1500)}`);return JSON.parse(body||'null')}
const tables=await query("select count(*)::integer as total from information_schema.tables where table_schema='public'");
if(Number(tables?.[0]?.total??-1)!==0)throw Error('Refusing to import into a nonempty public schema. No SQL executed.');
for(const file of files){console.log('Applying:',file);try {await query(fs.readFileSync(path.join(root,file),'utf8'))}catch(err){console.error('Stopped at',file,'— review the SQL error before rerunning. Partial changes may have been committed.');throw err}}
const result=await query("select table_name from information_schema.tables where table_schema='public' and table_name in ('products','categories','orders','cart_custom_gifts') order by table_name");
console.log('Verified tables:',result);
