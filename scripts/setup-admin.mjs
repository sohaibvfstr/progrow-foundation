import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const configPath = path.join(root, 'public/admin/config.php');
const accessPath = path.join(root, 'serverbyte-admin-access.txt');
const args = process.argv.slice(2);
if (args.length > 1 || (args[0] && args[0] !== '--rotate')) {
  throw new Error('Usage: node scripts/setup-admin.mjs [--rotate]');
}
if (!args.length && (existsSync(accessPath) || existsSync(configPath))) {
  throw new Error('Admin access is already configured. To replace it explicitly, use --rotate.');
}

const username = 'progrow.admin';
const password = randomBytes(24).toString('base64url');
const hashResult = spawnSync('php', ['-r', "echo password_hash(stream_get_contents(STDIN), PASSWORD_DEFAULT);"], { input: password, encoding: 'utf8' });
if (hashResult.status !== 0 || !hashResult.stdout.startsWith('$')) {
  throw new Error('Install PHP CLI to generate an admin password hash.');
}

const handoff = [
  'ProGrow Foundation administrator access',
  '',
  'Dashboard: /admin/ on the Foundation website',
  'Username: ' + username,
  'Password: ' + password,
  '',
  'Store this password in your password manager. Keep this file private.',
  ''
].join('\n');
const config = "<?php\ndeclare(strict_types=1);\nreturn " +
  "['username' => '" + username + "', 'hash' => '" + hashResult.stdout + "'];\n";
await mkdir(path.dirname(configPath), { recursive: true });
const staging = await mkdtemp(path.join(root, '.progrow-admin-'));
try {
  await writeFile(path.join(staging, 'config.php'), config, { mode: 0o644 });
  await writeFile(path.join(staging, 'access.txt'), handoff, { mode: 0o600 });
  // Keep the replacement login in the owner's hand before activating its hash.
  await rename(path.join(staging, 'access.txt'), accessPath);
  await rename(path.join(staging, 'config.php'), configPath);
  console.log('Admin access saved in serverbyte-admin-access.txt. Rebuild the upload package after configuration changes.');
} finally {
  await rm(staging, { recursive: true, force: true });
}
