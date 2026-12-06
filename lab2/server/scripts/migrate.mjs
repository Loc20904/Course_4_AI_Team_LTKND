import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(import.meta.resolve('prisma/build/index.js'));
const result = spawnSync(process.execPath, [cli, 'migrate', 'deploy'], {
  // Prisma's Windows schema engine needs info-level logging during startup.
  env: { ...process.env, RUST_LOG: process.env.RUST_LOG || 'info' },
  stdio: 'inherit',
});

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
