import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, lstatSync} from 'node:fs';
import assert from 'node:assert/strict';

// No private-repository access. Accept only the public build's exact set of
// existing source and test paths. Never install or run downloaded modules here.
const response = await fetch('https://afflatus-core-export.vercel.app/modules.json', {
  redirect:'error',signal:AbortSignal.timeout(30000)
});
assert.equal(response.status,200);
const raw = await response.text();
assert.ok(Buffer.byteLength(raw)<2_000_000);
const files=JSON.parse(raw);
const paths=execFileSync('git',['ls-files','-z','--','src','tests'],{encoding:'utf8'}).split('\0').filter(Boolean);
assert.ok(paths.length>0);
assert.deepEqual(Object.keys(files).sort(), [...paths].sort());
for (const path of paths) {
  assert.ok(/^(?:src|tests)\/(?:[\w-]+\/)*[\w-]+(?:\.test|\.d)?\.(?:js|ts)$/.test(path));
  assert.ok(lstatSync(path).isFile());
  const text=files[path];
  assert.ok(typeof text==='string' && text.length>0 && text.length<200000);
  assert.ok(!/\0|roadmap|urgent\.md|rfcs\/|-----BEGIN .*PRIVATE KEY|github_pat_|ghp_[a-zA-Z0-9]{30}|\/Users\//i.test(text));
  files[path]=text.replace(/[ \t]+$/gm,'');
}
const changes=paths.filter(p=>files[p]!==readFileSync(p,'utf8'));
if(process.argv.includes('--apply')){
  for(const path of changes) writeFileSync(path,files[path]);
} else assert.equal(changes.length,0);
console.log('Validated',paths.length,'modules. Changes:',changes.length);
