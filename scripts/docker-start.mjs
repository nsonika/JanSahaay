import {spawnSync,spawn} from 'node:child_process';
import {readdirSync,mkdirSync,existsSync,writeFileSync} from 'node:fs';
const wrangler=['--import','./scripts/runtime-env.mjs','./node_modules/wrangler/bin/wrangler.js'];
const state=process.env.JANSAHAAY_STATE_DIR||'.wrangler/state';
mkdirSync(`${state}/applied`,{recursive:true});
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort()){
 const marker=`${state}/applied/${file}`;
 if(existsSync(marker))continue;
 const result=spawnSync(process.execPath,[...wrangler,'d1','execute','DB','--local','--config','dist/server/wrangler.json','--persist-to',state,'--file',`drizzle/${file}`],{stdio:'inherit'});
 if(result.status!==0)process.exit(result.status||1);
 writeFileSync(marker,'applied');
}
const child=spawn(process.execPath,[...wrangler,'dev','--config','dist/server/wrangler.json','--local','--persist-to',state,'--ip','0.0.0.0','--port','3000','--inspector-port','0'],{stdio:'inherit'});
process.on('SIGTERM',()=>child.kill('SIGTERM'));process.on('SIGINT',()=>child.kill('SIGINT'));child.on('exit',code=>process.exit(code||0));
