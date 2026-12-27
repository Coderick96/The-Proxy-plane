import {build} from 'esbuild';import {mkdir} from 'node:fs/promises';import {spawnSync} from 'node:child_process';
const root=new URL('../',import.meta.url);await mkdir(new URL('node_modules/.cache/',root),{recursive:true});const out=new URL('node_modules/.cache/public-launch.cjs',root);
await build({entryPoints:[new URL('./public-launch-ui.jsx',import.meta.url).pathname],bundle:true,platform:'node',format:'cjs',outfile:out.pathname,loader:{'.css':'empty','.woff':'empty','.woff2':'empty','.ttf':'empty','.eot':'empty','.svg':'empty'},define:{'import.meta.env':'{}'},external:['react','react-dom/client','node:assert/strict']});
const result=spawnSync(process.execPath,['-r','./tests/setup.cjs',out.pathname],{cwd:root,stdio:'inherit'});process.exitCode=result.status??1;
