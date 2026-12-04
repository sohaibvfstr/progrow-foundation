// Remove PHP-only files from dist before publishing to Vercel, keeping admin/dashboard.css for /api/admin.
import { rm } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
await Promise.all([
  rm(new URL('api/', dist), { recursive: true, force: true }),
  rm(new URL('admin/index.php', dist), { force: true }),
  rm(new URL('admin/auth.php', dist), { force: true }),
  rm(new URL('admin/config.php', dist), { force: true }),
  rm(new URL('admin/.htaccess', dist), { force: true }),
]);
