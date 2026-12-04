# Deploy ProGrow Foundation on HostKicker

The full application fits a domain or subdomain on HostKicker’s cPanel shared hosting. HostKicker lists LiteSpeed and SSL certificates with its shared plans. The site requires PHP 8.2 or later, native PHP sessions and a private folder writable by PHP. Node.js is used on the build computer. [HostKicker shared hosting](https://hostkicker.com/shared-hosting/)

## Upload with cPanel

1. Open **Domains**, find the Foundation’s domain and note its **Document Root**. The main domain commonly uses `public_html`. An addon domain can use a different folder. Use the exact location shown in cPanel. [cPanel Domains](https://docs.cpanel.net/cpanel/domains/domains/)
2. Check the domain’s selected PHP version. Choose PHP 8.2 or later with the account’s PHP selector, such as **MultiPHP Manager**. Confirm the domain has a valid SSL certificate, then enable **Force HTTPS Redirect**. HostKicker support can confirm the available versions and settings for this account. [cPanel MultiPHP Manager](https://docs.cpanel.net/cpanel/software/multiphp-manager-for-cpanel/) · [cPanel Domains](https://docs.cpanel.net/cpanel/domains/domains/)
3. Back up the existing site and its hidden files privately. If migrating an existing inbox, follow **Private enquiry storage** below before switching over. In **File Manager**, turn on **Settings → Show Hidden Files (dotfiles)**. Upload `hostkicker-upload.zip` into a temporary private folder under the cPanel home directory and extract it there. [cPanel File Manager](https://docs.cpanel.net/cpanel/files/file-manager/)
4. If the domain already has a root `.htaccess`, merge the packaged routing and cache rules into it. Preserve cPanel-generated PHP handler blocks verbatim and retain the domain’s existing settings. If this is an empty document root, use the packaged `.htaccess` as supplied. Copy the extracted site contents and merged configuration directly into the domain’s document root. Confirm `index.html`, `assets/`, `api/inquiry.php`, `admin/index.php` and `admin/.htaccess` are in place. The build serves from the root URL of the domain.
5. Open the HTTPS site, then open and refresh `/about`. A direct GET to `/api/inquiry.php` should return HTTP 405 with a JSON message. Submit an enquiry from the website, note its reference and locate that reference in `/admin/`. Check the destination mailbox separately to confirm mail delivery on this account.

## Private enquiry storage

The enquiry endpoint saves each submission before returning a reference. The admin portal reads the same records. For both `/home/ACCOUNT/public_html` and a domain nested under it, the default inbox is `/home/ACCOUNT/progrow-inquiries`. Replace `ACCOUNT` with the cPanel username. Keep records outside **every** public document root on the account.

If PHP cannot create the folder, create it under the account’s home directory with owner-only permissions and allow the domain’s PHP process to read and write it. To use a different private location, set `PROGROW_INQUIRY_DIR` to its absolute path for both the enquiry endpoint and admin portal. Ask HostKicker to set it if the hosting panel does not offer PHP environment settings.

**Migrating existing records:** Pause submissions during the move, take a private backup, then transfer the existing records directly from the old inbox to the new private folder before activating the new path. This also applies to an older installation that placed its inbox beside a nested domain root. Keep records and backups out of `public_html`, other domain roots and website upload archives. Verify a historical reference in the portal after switching.

Partnership and general enquiries notify `connect@progrowfoundation.com`. Trustee enquiries notify `trustee@progrowfoundation.com`. PHP uses the host’s mail service, with the visitor’s validated address as Reply-To. Verify that the account can send from `connect@progrowfoundation.com`. Saved enquiries remain in the admin inbox if an email notification fails. An unsuccessful save leaves the form available for retry with the same submission reference.

## Admin access

Open `https://your-domain.example/admin/` with the Foundation’s real domain. The existing owner-only file `serverbyte-admin-access.txt` in the local project root contains the login for the same Foundation admin account on HostKicker. Keep it on the build computer and share credentials privately. The upload includes the username and password hash in `admin/config.php`. The plaintext credential file stays outside Git and the upload package.

To replace the password, run `node scripts/setup-admin.mjs --rotate` on the build computer with PHP CLI installed, then run `npm run package`. The script updates the local credential file. Upload the rebuilt `dist/admin/config.php` to the domain’s `admin/config.php` to activate the new login and invalidate existing sessions.

## Build and preview locally

From the project folder:

```sh
npm ci
npm run package
```

This type-checks the frontend, builds `dist/` and creates `hostkicker-upload.zip`. If the local `zip` utility is unavailable, run `npm run build` and archive the contents of `dist/` with the root and admin `.htaccess` files included.

With PHP CLI 8.2 or newer installed, run `npm run preview:hosting` after the build. Open `http://127.0.0.1:3000` for the site and `http://127.0.0.1:3000/admin/` for the inbox. The local preview uses private temporary storage and suppresses outgoing mail. Override the preview port with `PORT` or its inbox path with `PROGROW_INQUIRY_DIR`. For hot reload, run `npm run dev:inquiries` and `npm run dev` in separate terminals.

## Optional Vercel frontend

The Vercel build uses a relay for submissions. To connect it to the HostKicker inbox, set `PROGROW_INQUIRY_ENDPOINT` in Vercel to the full HTTPS address ending in `/api/inquiry.php`, then rebuild and deploy. The relay returns the HostKicker submission reference, and the Vercel `/admin/` page links to the PHP portal. Until an endpoint is configured, visitors see a retry message.
