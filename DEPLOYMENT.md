# Deploy ProGrow Foundation to ServerByte

The upload contains the built website, images, fonts, Apache routing rules and a PHP enquiry endpoint. Choose a PHP-enabled hosting plan and enable HTTPS on the domain. The production site requires PHP 8 or newer, with filesystem access to a private directory. Node.js is only needed on the computer used to build the frontend.

## Build the upload

From the project folder, run the following commands.

```sh
npm ci
npm run package
```

This type-checks the site, builds it into `dist/` and creates `serverbyte-upload.zip`. If your computer lacks the `zip` command, run `npm run build` and compress the contents of `dist/`, including the hidden `.htaccess` file.

## Upload to the domain

1. In ServerByte File Manager or SFTP, locate the domain’s document root. DirectAdmin often uses `domains/your-domain/public_html`.
2. Back up the existing website. Extract the ZIP directly into the document root. The root should contain `index.html`, `.htaccess`, `assets/` and `api/inquiry.php`.
3. Select PHP 8 or newer and enable HTTPS in the hosting panel. Remove the uploaded ZIP after extraction.
4. Visit a page directly, such as `/about`, and refresh it. Open `/api/inquiry.php` directly. A working PHP handler returns HTTP 405 and a JSON message directing you to the enquiry form.
5. Submit a test enquiry, note the reference number, and verify both the private record and the notification in the intended mailbox.

The build targets the root of a domain or subdomain. A URL subfolder requires changes to the Vite base, router basename, form endpoint and root-relative asset URLs.

## Receiving enquiries

The server writes each completed form to a private JSON record before showing a receipt. When the document root is `domains/your-domain/public_html`, the default inbox is its sibling `domains/your-domain/progrow-inquiries`. The site creates that folder with owner-only permissions when PHP has access to the parent directory. If the hosting account restricts access, create a private directory outside every web-accessible root, give the domain's PHP process write access, and set the server environment variable `PROGROW_INQUIRY_DIR` to its absolute path. Set it through the hosting configuration or ask hosting support. Keep the private directory outside public website backups or ZIPs intended for sharing.

Partnership enquiries and brief submissions notify `connect@progrowfoundation.com`. Contact submissions addressed to the trustees notify `trustee@progrowfoundation.com`. The endpoint uses the host’s PHP mail transport, with the visitor’s validated email as Reply-To. Confirm the hosting account can send from `connect@progrowfoundation.com` and that both mailboxes receive the domain’s messages. If mail is unavailable, the enquiry remains available in the private inbox. Open the JSON record in the hosting file manager to review the reference, UTC timestamp, contact details and message. Delete records when the Foundation no longer needs them.

The endpoint returns an error and preserves the visitor’s form entries if it cannot save their enquiry. Retrying the same submission reuses its reference.

## Server routing

The included `.htaccess` supports Apache and compatible LiteSpeed configurations with rewrite overrides. If direct page visits return 404, confirm the hidden file was uploaded and rewrite rules are enabled.

On Nginx, enable PHP-FPM for the enquiry endpoint and use SPA routing for page links. Adapt the socket below to the account’s actual PHP-FPM pool.

```nginx
location = /api/inquiry.php {
    include fastcgi_params;
    fastcgi_param SCRIPT_FILENAME $document_root/api/inquiry.php;
    fastcgi_pass unix:/run/php/php-fpm.sock;
}
location /api/ { return 404; }
location /assets/ { try_files $uri =404; }
location / { try_files $uri $uri/ /index.html; }
```

The sample assumes the domain’s HTTPS server block and document root are already configured.

## Local testing

With PHP CLI installed, preview the entire built website and its enquiry endpoint together.

```sh
npm run build
npm run preview:hosting
```

Open `http://127.0.0.1:3000`. To use a different port, set the `PORT` environment variable. Local submissions write to a private folder under the system temporary directory and skip outgoing mail. To inspect the test records in a specific location, set `PROGROW_INQUIRY_DIR` to an absolute path outside the document root before starting the preview.

For frontend development with hot reload, start `npm run dev:inquiries` and `npm run dev` in separate terminals. Vite proxies submissions to the local PHP service on port 5174. The same proxy works with `npm run preview`.
