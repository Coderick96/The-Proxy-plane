import {spawnSync} from 'node:child_process';
// Active free-product release checks. Retired paid/AI integration suites remain
// available through test:legacy for a future reintroduction of those services.
const names=['free-product','free-product-db','print-grid','commander-combos','commander-engine','print-packet','commander-deck','print-svg','print-memory','print-quality','account-config','app-origin','card-search','library-filters','uuid','card-backs','deck-import','print-output','privacy','workspace-state','run-free-print-browser','run-landscape-print-browser','run-library-exports-browser'];
const failures=[];for(const name of names){const result=spawnSync(process.execPath,[`tests/${name}.mjs`],{cwd:new URL('../',import.meta.url),stdio:'inherit',timeout:120000});if(result.status!==0)failures.push(name);}console.log(failures.length?'FAIL '+failures.join(', '):`PASS free product release (${names.length} groups)`);process.exitCode=failures.length?1:0;
