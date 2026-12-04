import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('.', import.meta.url));
if (!existsSync(new URL('./dist/api/inquiry.php', import.meta.url))) {
  console.error('Build the website with npm run build before starting the preview.');
  process.exit(1);
}

const port = process.env.PORT || '3000';
const child = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', 'dist', 'scripts/preview.php'], {
  cwd: project,
  stdio: 'inherit',
});
child.on('error', error => {
  console.error('The hosting preview requires the PHP CLI.', error.message);
  process.exitCode = 1;
});
child.on('exit', code => { process.exitCode = code ?? 0; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
