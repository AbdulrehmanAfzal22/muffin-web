// Vite on developer machines; ready-built preview when dependencies are absent.
import {existsSync} from 'node:fs';
import {spawn} from 'node:child_process';
if(existsSync(new URL('../node_modules/vite/bin/vite.js',import.meta.url))){
  const args=process.argv.slice(2);
  const child=spawn(process.execPath,['node_modules/vite/bin/vite.js',...(args.length?args:['--host','127.0.0.1','--port','4173'])],{stdio:'inherit'});
  child.on('exit',code=>process.exit(code??1));
}else{
  await import('../serve.mjs');
}
