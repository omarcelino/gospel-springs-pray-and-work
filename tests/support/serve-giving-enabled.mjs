// Copies the site to a temporary folder, switches giving on there, then builds and serves it
// on port 3100. The switch in this repository is never changed.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';


const root = path.resolve(import.meta.dirname, '../..');
const TEST_ENV = JSON.parse(readFileSync(path.join(root, 'tests/support/giving-env.json'), 'utf8'));
const copy = mkdtempSync(path.join(tmpdir(), 'giving-enabled-'));
for (const item of ['app', 'components', 'lib', 'public', 'middleware.ts', 'next.config.ts', 'package.json', 'tsconfig.json']) {
  cpSync(path.join(root, item), path.join(copy, item), { recursive: true });
}
symlinkSync(path.join(root, 'node_modules'), path.join(copy, 'node_modules'), 'junction');

const switchFile = path.join(copy, 'lib/giving.ts');
const source = readFileSync(switchFile, 'utf8');
const enabled = source.replace('GIVING_READY = false', 'GIVING_READY = true');
if (enabled === source) throw new Error('Could not find GIVING_READY = false in lib/giving.ts');
writeFileSync(switchFile, enabled);

const next = path.join(root, 'node_modules/next/dist/bin/next');
const options = { cwd: copy, stdio: 'inherit', env: { ...process.env, ...TEST_ENV, NEXT_PUBLIC_SITE_URL: 'https://church.example' } };
const build = spawnSync(process.execPath, [next, 'build'], options);
if (build.status !== 0) process.exit(build.status ?? 1);

const server = spawn(process.execPath, [next, 'start', '-p', '3100'], options);
const stop = () => server.kill();
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
server.on('exit', code => {
  rmSync(copy, { recursive: true, force: true });
  process.exit(code ?? 0);
});
