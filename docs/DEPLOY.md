# Going live: VPS + your first domain

A step-by-step guide for putting this site on the internet, written for a first-timer.
Follow it top to bottom. Each part says what you are doing and why.
It takes about two hours, not counting waiting for DNS (minutes to a few hours).

**What you will end up with:**

```
visitor → yourdomain.com (DNS) → your server's IP → Caddy (HTTPS, port 443) → Next.js (port 3000)
```

- **VPS** (virtual private server): a small Linux computer you rent by the month. The site runs on it.
- **Domain**: the name (`yourname.com`) you rent by the year. It points at the VPS.
- **DNS**: the internet's phone book. You add records that say "this name → that IP".
- **Caddy**: a web server that sits in front of the site and handles HTTPS certificates for you, for free, automatically.
- **systemd**: Linux's service manager. It keeps the site running and restarts it after crashes or reboots.

**Order:** server first (Parts 1–6, reachable by IP), domain last (Parts 7–9). Nothing is wasted if you pause in between.

---

## Part 0 — Before you start

You need:
- A debit/credit card that works for international payments (most providers bill in USD).
- The GitHub repo pushed (`https://github.com/AwwwRyan/PortfolioWebsite`, public, so the server can clone it without logging in).
- Your local `.env.local` values (`RESEND_API_KEY`, `CONTACT_TO`). You will copy them to the server by hand. Never commit them.
- Windows Terminal or PowerShell. Windows 11 already has `ssh` built in.

---

## Part 1 — Choose and buy a VPS

### What to look for

| | Pick |
|---|---|
| OS | **Ubuntu 24.04 LTS** (this guide assumes it) |
| Size | 1 vCPU, **1–2 GB RAM**, 20+ GB SSD. 2 GB makes builds smoother. |
| Region | **Mumbai or Bangalore**: closest to you and your Indian visitors. Fine for global visitors too. |
| Billing | Monthly, cancel anytime. Avoid long prepaid plans for your first server. |

### Good options (check current prices on their sites, they change)

| Provider | Why | Region near you |
|---|---|---|
| **DigitalOcean** (Droplet) | Simplest dashboard, great docs, predictable price | Bangalore (BLR1) |
| **AWS Lightsail** | Flat monthly price, AWS reliability | Mumbai (ap-south-1) |
| **Hetzner Cloud** | Cheapest for the specs | No India region (Singapore is closest) |

**Recommendation:** DigitalOcean, Bangalore, the cheapest plan with 1 GB RAM (upgrade to 2 GB later with one click if builds are slow).
Avoid "shared hosting" or "WordPress hosting" plans: they cannot run Node.js.

### While creating the server

1. Choose **Ubuntu 24.04 LTS**.
2. Choose **SSH key** authentication, not a password. Make the key first (below), then paste the **public** key in.
3. Give it a name like `portfolio`.
4. Write down the **public IPv4 address** it shows, e.g. `203.0.113.10`. This guide calls it `SERVER_IP`.

### Make an SSH key on your Windows PC (once)

An SSH key is a pair of files: a private key that stays on your PC (never share it) and a public key you give to servers.

```powershell
ssh-keygen -t ed25519 -C "laptop"
# press Enter to accept the default path, then set a passphrase you will remember
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub
```

Copy the single line it prints (starts with `ssh-ed25519`) into the provider's "SSH key" box.

---

## Part 2 — First login and basic safety

```powershell
ssh root@SERVER_IP
```

Type `yes` the first time. You are now on the server. Everything in grey boxes from here runs **on the server** unless it says otherwise.

### Update everything

```bash
apt update && apt upgrade -y
```

### Make your own user (don't run the site as root)

```bash
adduser aryan                       # pick a password; the other questions can be left blank
usermod -aG sudo aryan              # let it run admin commands with sudo
rsync --archive --chown=aryan:aryan ~/.ssh /home/aryan   # copy your SSH key to the new user
```

Open a **new** PowerShell window and check you can log in as the new user before going further:

```powershell
ssh aryan@SERVER_IP
```

### Firewall: only allow SSH and web traffic

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable                     # type y
sudo ufw status
```

### Turn off root and password logins

```bash
sudo nano /etc/ssh/sshd_config.d/99-hardening.conf
```

Paste:

```
PermitRootLogin no
PasswordAuthentication no
```

Save (`Ctrl+O`, `Enter`, `Ctrl+X`), then `sudo systemctl restart ssh`.
Keep your current session open and test `ssh aryan@SERVER_IP` in another window first. If that works, you are safe.

### Automatic security updates

```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades   # choose Yes
```

### Swap (only on 1 GB servers)

`next build` can run out of memory on 1 GB. Swap lets Linux borrow disk space as extra memory.

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## Part 3 — Install Node.js and git

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs git
node -v     # should print v24.x
```

---

## Part 4 — Get the site onto the server and build it

```bash
cd ~
git clone https://github.com/AwwwRyan/PortfolioWebsite.git portfolio
cd portfolio
npm ci
nano .env.production.local
```

Paste your values (same as your local `.env.local`), one per line, `NAME=value`, no spaces around `=`, no quotes needed:

```
RESEND_API_KEY=re_xxxxxxxx
CONTACT_TO=the-email-you-signed-up-to-resend-with@example.com
SITE_URL=http://SERVER_IP
```

Save, then lock the file so only you can read it, and build:

```bash
chmod 600 .env.production.local
npm run build
PORT=3000 npm start
```

You should see `Ready`. Press `Ctrl+C` to stop it; the next part keeps it running for you.

---

## Part 5 — Keep it running with systemd

```bash
sudo nano /etc/systemd/system/portfolio.service
```

Paste:

```ini
[Unit]
Description=Portfolio
After=network.target

[Service]
User=aryan
WorkingDirectory=/home/aryan/portfolio
ExecStart=/usr/bin/npm start
Environment=PORT=3000 NODE_ENV=production
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now portfolio
systemctl status portfolio          # should say "active (running)"; press q to exit
```

---

## Part 6 — Caddy in front (reachable by IP)

Install Caddy from its official repository:

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install -y caddy
```

For now (no domain yet), serve on plain HTTP by IP:

```bash
sudo nano /etc/caddy/Caddyfile
```

Replace everything with:

```
:80 {
    reverse_proxy localhost:3000
}
```

```bash
sudo systemctl reload caddy
```

Open `http://SERVER_IP` in your browser. **The site is live.** Test the terminal, a project page, and the contact form.

---

## Part 7 — Buy the domain

### Which name

- Short, easy to spell aloud, your name if possible: `aryansrivastava.com`, `aryan.dev`, `aryans.in`.
- **`.com`** is the safe default. **`.dev`** looks good for engineers (it forces HTTPS, which Caddy does anyway). **`.in`** is fine for India.
- Avoid hyphens and numbers.

### Where to buy (a "registrar")

| Registrar | Notes |
|---|---|
| **Cloudflare Registrar** | Sells at cost, no markup on renewals, free privacy. Does not sell every ending (check `.in`). |
| **Porkbun** | Cheap, honest renewals, free privacy, simple DNS. |
| **Namecheap** | Popular, free privacy, easy DNS. |

**Recommendation:** Cloudflare if it sells your ending, otherwise Porkbun.

### Traps to avoid

- **Look at the renewal price, not just the first-year price.** Some registrars charge ₹99 the first year and ₹1,500+ after.
- **WHOIS privacy** must be on (free at all three above). It hides your home address and phone from the public record.
- **Skip the upsells**: email hosting, "SSL certificates" (Caddy gives you free ones), site builders, "domain protection" bundles.
- Turn on **auto-renew** and **two-factor login** on the registrar account. Losing a domain to an expired card is the most common way people lose them.
- Use an email you will keep for years as the account email.

---

## Part 8 — Point the domain at the server (DNS)

In your registrar's DNS settings, add:

| Type | Name / Host | Value | TTL |
|---|---|---|---|
| `A` | `@` (means the bare domain) | `SERVER_IP` | Auto / 300 |
| `A` | `www` | `SERVER_IP` | Auto / 300 |

Delete any default "parking" `A` or `CNAME` records the registrar added for `@` or `www`.
**If you use Cloudflare:** set these records to **DNS only** (grey cloud), at least until HTTPS works.

Check it has spread (from PowerShell on your PC):

```powershell
nslookup yourdomain.com
```

When it shows `SERVER_IP`, continue. This takes a few minutes, sometimes a few hours.

### Switch Caddy to the domain (HTTPS)

```bash
sudo nano /etc/caddy/Caddyfile
```

```
yourdomain.com {
    reverse_proxy localhost:3000
}

www.yourdomain.com {
    redir https://yourdomain.com{uri} permanent
}
```

```bash
sudo systemctl reload caddy
```

Open `https://yourdomain.com`. Caddy fetched the certificate by itself; you will see the padlock. `http://` and `www.` both redirect to it.

---

## Part 9 — Make the site and email use the domain

### 1. Tell the site its domain (on your PC)

In `src/content.ts`, set `site.domain` to `"yourdomain.com"` (no `https://`). This fixes the sitemap, Open Graph links and canonical URLs.
Commit and push.

### 2. Verify the domain in Resend (fixes "went to spam")

Right now mail comes from Resend's shared test address, which is why it landed in spam.

1. resend.com → **Domains → Add domain** → enter `yourdomain.com`, region closest to you.
2. Resend shows 3–4 DNS records (`MX` and `TXT` records for SPF/DKIM, usually on a `send` subdomain, plus an optional DMARC `TXT`).
   Add each one **exactly** in your registrar's DNS, same type, name and value.
3. Click **Verify** in Resend. Wait until it says Verified (minutes to an hour).

### 3. Update the server env and redeploy

```bash
cd ~/portfolio
nano .env.production.local
```

```
RESEND_API_KEY=re_xxxxxxxx
CONTACT_TO=any-inbox-you-like@example.com
CONTACT_FROM=Portfolio <hello@yourdomain.com>
```

Remove the `SITE_URL` line (the domain in `content.ts` replaces it). Then:

```bash
git pull && npm ci && npm run build && sudo systemctl restart portfolio
```

Send yourself a test message from the live form. It should arrive in the inbox, not spam.

---

## Updating the site later

Every time you push changes to GitHub:

```bash
ssh aryan@SERVER_IP
cd ~/portfolio && git pull && npm ci && npm run build && sudo systemctl restart portfolio
```

The site is down for a few seconds during the restart. That's fine for a portfolio.

---

## Final checklist

- [ ] `https://yourdomain.com` loads with a padlock; `http://` and `www.` redirect to it
- [ ] A project page loads; `/work/does-not-exist` shows the 404 terminal
- [ ] `/?cd=projects/games&open=merge-blast` opens the preview
- [ ] Contact form message arrives in the inbox, reply goes to the visitor
- [ ] `https://yourdomain.com/sitemap.xml` and `/robots.txt` show your domain
- [ ] Registrar: auto-renew on, two-factor on, WHOIS privacy on
- [ ] VPS: firewall on, root login off, automatic updates on
- [ ] Optional: submit the sitemap at Google Search Console (proves you own the domain with one more DNS `TXT` record)

---

## When something breaks

| Symptom | Check |
|---|---|
| Site down | `systemctl status portfolio`, then `journalctl -u portfolio -n 50` for the error |
| "502 Bad Gateway" | Caddy works but the site doesn't: same two commands as above |
| No padlock / certificate error | DNS not pointing at the server yet (`nslookup`), or ports 80/443 closed (`sudo ufw status`). Caddy logs: `journalctl -u caddy -n 50` |
| Contact form says "couldn't send" | `journalctl -u portfolio | grep contact` shows the Resend error. Usually a typo in `.env.production.local`; restart after editing it |
| Build killed / "JavaScript heap out of memory" | Add swap (Part 2) or resize the VPS to 2 GB |
| Locked out of SSH | Use the provider's web "Console" button to log in and fix `sshd_config` |
