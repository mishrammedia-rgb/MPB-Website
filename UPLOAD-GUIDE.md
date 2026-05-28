# Uploading to your hosting (mpbimer.in) — read this first

If your site isn't loading, **99% of the time it's one of these three things**. Walk through them in order before doing anything else.

---

## Problem 1: Files extracted into a subfolder (most common)

When you upload `MPB-Website.zip` to cPanel and click **Extract**, cPanel often extracts everything into a folder *named after the zip*, like:

```
public_html/
  └── MPB-Website/        ← files ended up here
        ├── index.html
        ├── about.html
        ├── assets/
        └── img/
```

Your site would then only load at `mpbimer.in/MPB-Website/index.html` — NOT at `mpbimer.in/`.

**Fix:** open File Manager in cPanel, go into `public_html/MPB-Website/`, select **all files including the hidden `.htaccess`** (View → "Show Hidden Files" must be on), and **Move** them up one level to `public_html/`. Then delete the empty `MPB-Website/` folder.

Or, easier next time: in cPanel File Manager, navigate INTO `public_html/` first, then upload+extract from there. Tick "Extract files into" → `/public_html` (no subfolder).

After moving, `public_html/` should look like:

```
public_html/
  ├── index.html         ← must be directly here, NOT in a subfolder
  ├── about.html
  ├── courses.html
  ├── ... (other html files)
  ├── .htaccess          ← hidden file, may not be visible by default
  ├── assets/
  │   ├── style.css
  │   └── script.js
  ├── img/
  ├── site.webmanifest
  └── SETUP-FORM.md
```

## Problem 2: Old `index.html` or `index.php` was already in `public_html`

Hosting providers sometimes drop a default "Welcome to cPanel" page in `public_html`. If that file is still there, it might be loading instead of your new `index.html`. Common names:

- `index.php`
- `default.html`
- `welcome.html`
- `cgi-bin/` (leave that one — don't delete it)

**Fix:** in File Manager, sort `public_html/` by name. Delete any `index.php`, `default.*`, or `welcome.*` files. Don't touch your new `index.html` or the `cgi-bin/` folder.

## Problem 3: Permissions wrong after upload

cPanel sometimes uploads files with wrong permissions. The standard for shared hosting is:

- **Files**: 644 (`rw-r--r--`)
- **Folders**: 755 (`rwxr-xr-x`)

**Fix:** in File Manager, select all uploaded files, click **Permissions**, set to **644**. Then select all folders (assets, img, etc.) and set to **755**.

---

## After fixing, test these URLs in this order:

1. **`mpbimer.in/index.html`** — works? You have a path problem. The `.htaccess` should make `mpbimer.in/` also work; if it doesn't, see Problem 4 below.
2. **`mpbimer.in/`** — works? You're live. Test the menu links next.
3. Click "About" in the menu. URL becomes `mpbimer.in/about` (without `.html`). If you get a 404, see Problem 4.

## Problem 4: `.htaccess` not being read

Some hosts ship Apache configured to ignore `.htaccess` by default. Symptoms: `mpbimer.in/index.html` works fine, but `mpbimer.in/` shows a directory listing or "Forbidden" error.

**Fix:** Contact Hioxindia support and ask them to enable **AllowOverride All** in the Apache config for your account. If that's not possible, edit each menu link in all 9 HTML files to include `.html` (find-and-replace `href="about"` → `href="about.html"`, etc.) — though they're already with `.html` so this should be a non-issue.

---

## What the hosting person told you ("redirect to mpbimer.in")

That advice is probably about the **www vs non-www** issue. By default, if someone types `www.mpbimer.in`, it should redirect to `mpbimer.in` (or the other way around — pick one). My `.htaccess` already handles this — it redirects `www.mpbimer.in` → `mpbimer.in`. If you'd rather have www as the canonical version, open `.htaccess`, find these lines:

```apache
RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
```

And replace with:

```apache
RewriteCond %{HTTP_HOST} !^www\. [NC]
RewriteRule ^(.*)$ https://www.%{HTTP_HOST}/$1 [R=301,L]
```

---

## SSL / HTTPS

Right after the site loads at `http://mpbimer.in`, install a free SSL certificate via cPanel:

1. cPanel → **SSL/TLS Status** (or **AutoSSL**)
2. Select `mpbimer.in` and `www.mpbimer.in`
3. Click **Run AutoSSL** → wait 5-10 minutes
4. Once issued, open `.htaccess` and **un-comment** these two lines (remove the `#`):
   ```
   # RewriteCond %{HTTPS} off
   # RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
   ```

Now all `http://` traffic auto-redirects to `https://`.

---

## Still stuck? Send me these 3 things:

1. A screenshot of `public_html/` in cPanel File Manager (so I can see what's actually there)
2. The exact error message when you visit `mpbimer.in/` (forbidden? 500? blank page? "It works!"?)
3. What you see at `mpbimer.in/index.html` directly

With those three I can pinpoint the issue in one round-trip instead of guessing.
