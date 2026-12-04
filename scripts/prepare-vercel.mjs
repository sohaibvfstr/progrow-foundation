// A Vercel frontend uses the Node relay to reach the PHP application.
import { rm, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
await Promise.all(['api/', 'admin/'].map(name => rm(new URL(name, dist), { recursive: true, force: true })));

let adminLink = '';
try {
  const endpoint = new URL(process.env.PROGROW_INQUIRY_ENDPOINT || '');
  if (endpoint.protocol === 'https:' && !endpoint.username && !endpoint.password && !endpoint.search && !endpoint.hash && endpoint.pathname.endsWith('/api/inquiry.php')) {
    const portal = new URL('../admin/', endpoint);
    adminLink = `<p><a href="${portal.href}">Open the Foundation’s administration portal</a></p>`;
  }
} catch {
  // The frontend can be published before the PHP inbox is configured.
}

await writeFile(new URL('hosting-admin.html', dist), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Administration | ProGrow Foundation</title><style>body{margin:0;padding:10vh 8vw;background:#faf7ef;color:#123d43;font:1.05rem/1.6 system-ui,sans-serif}main{max-width:38rem}a{color:#145866;text-underline-offset:.18em}</style></head>
<body><main><h1>Foundation administration</h1><p>The enquiry inbox is hosted on the Foundation’s PHP server.</p>${adminLink}<p><a href="/">Return to ProGrow Foundation</a></p></main></body></html>\n`);
