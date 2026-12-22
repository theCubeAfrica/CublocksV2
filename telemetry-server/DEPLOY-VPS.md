# Moving the telemetry server to a VPS

This moves `https://cublockstelemetry.thecubeafrica.com` from DirectAdmin to your own VPS, keeping the address the same, so desktop apps already installed in schools keep working without an update.

Written for **Ubuntu 22.04 or 24.04**. Commands marked `(VPS)` run on the VPS over SSH; `(laptop)` on your computer.

Overview:

```
Desktop app ──HTTPS──> nginx (VPS, port 443, Let's Encrypt certificate)
                          └──> telemetry server (Node, 127.0.0.1:3000, run by pm2)
                                  └──> telemetry-events.jsonl (the data)
```

---

## 1. Prepare the VPS (VPS)

Log in (replace with your VPS address):

```bash
ssh root@YOUR_VPS_IP
```

Install Node.js 20, nginx, certbot and the firewall:

```bash
apt update && apt upgrade -y
apt install -y curl git nginx certbot python3-certbot-nginx ufw
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
npm install -g pm2
node -v    # v20.x
```

Firewall: allow SSH and web traffic only (port 3000 stays closed):

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable
ufw status
```

Create a normal user to run the server (safer than root):

```bash
adduser --disabled-password --gecos "" telemetry
```

## 2. Get the server code (VPS)

Only the `telemetry-server` folder is downloaded (the full repository is large):

```bash
su - telemetry
git clone --depth 1 --filter=blob:none --sparse -b cublocksDesktop https://github.com/theCubeAfrica/CublocksV2.git
cd CublocksV2
git sparse-checkout set telemetry-server
cd telemetry-server
npm ci --omit=dev
```

## 3. Set the dashboard password (VPS)

```bash
cp env.example .env
nano .env
```

Set `DASHBOARD_PASS` to a long secret (not the old `cublocks2025`, which was public). Keep `HOST=127.0.0.1`. Save with Ctrl+O, Enter, Ctrl+X. Then:

```bash
chmod 600 .env
```

## 4. Copy the existing data (laptop → VPS)

1. In DirectAdmin's File Manager, open the folder of the current telemetry app and download `telemetry-events.jsonl` to your laptop.
2. Upload it to the VPS:

```bash
# (laptop)
scp ~/Downloads/telemetry-events.jsonl root@YOUR_VPS_IP:/home/telemetry/CublocksV2/telemetry-server/
# (VPS, as root)
chown telemetry:telemetry /home/telemetry/CublocksV2/telemetry-server/telemetry-events.jsonl
```

(No data yet? Skip this: the file is created with the first event.)

## 5. Start the server with pm2 (VPS, as user telemetry)

```bash
su - telemetry
cd ~/CublocksV2/telemetry-server
pm2 start ecosystem.config.js
pm2 save
curl -s http://127.0.0.1:3000/      # → Telemetry server is online
pm2 logs cublocks-telemetry --lines 20
```

Make pm2 start again after a VPS reboot. Run `pm2 startup` as user telemetry; it prints a `sudo env PATH=...` command. Run that printed command **as root**.

## 6. nginx (VPS, as root)

```bash
cp /home/telemetry/CublocksV2/telemetry-server/deploy/nginx-cublockstelemetry.conf /etc/nginx/sites-available/cublockstelemetry
ln -s /etc/nginx/sites-available/cublockstelemetry /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

## 7. Point the address to the VPS (DNS)

Where the DNS of `thecubeafrica.com` is managed (DirectAdmin → DNS Management, or your domain registrar):

1. Find the record `cublockstelemetry` (type **A**).
2. Change its value to the **VPS IP address**. If there is also an **AAAA** record (IPv6) pointing to the old server, change or delete it.
3. Wait until it has spread (usually minutes, up to a few hours):

```bash
# (laptop) must print the VPS IP
dig +short cublockstelemetry.thecubeafrica.com
```

## 8. HTTPS certificate (VPS, as root)

Only after step 7 shows the VPS IP:

```bash
certbot --nginx -d cublockstelemetry.thecubeafrica.com --redirect -m YOUR_EMAIL --agree-tos -n
systemctl reload nginx
```

certbot renews the certificate by itself (check: `certbot renew --dry-run`).

## 9. Check everything

```bash
# (laptop)
curl -i https://cublockstelemetry.thecubeafrica.com/
```

- Must answer `HTTP/2 200` (or `HTTP/1.1 200`) and `Telemetry server is online`, with **no certificate error**.
- Open `https://cublockstelemetry.thecubeafrica.com/dashboard`, log in with `admin` and your new password.
- In the desktop app (`npm start`), say yes to sharing usage data and open a project. The terminal shows `Telemetry: Sent event "app::open"`, and the event appears on the dashboard.
- On the VPS: `pm2 logs cublocks-telemetry` shows `EVENT: app::open | Client: ...`.

## 10. Pick up the last events from DirectAdmin, then switch it off

While the DNS was changing, some apps may still have sent events to the old server. About a day after step 7:

1. Download `telemetry-events.jsonl` from DirectAdmin again, and upload it to the VPS as `old.jsonl` (as in step 4).
2. Merge it into the VPS data (VPS, as user telemetry):

```bash
cd ~/CublocksV2/telemetry-server
pm2 stop cublocks-telemetry
cp telemetry-events.jsonl backup-$(date +%F).jsonl
node deploy/merge-events.js old.jsonl telemetry-events.jsonl > merged.jsonl && mv merged.jsonl telemetry-events.jsonl
pm2 start cublocks-telemetry
```

3. Stop the Node.js app in DirectAdmin.

## Later: updating the server

```bash
# (VPS, as user telemetry)
cd ~/CublocksV2 && git pull
cd telemetry-server && npm ci --omit=dev
pm2 restart cublocks-telemetry --update-env
```

The data file and `.env` are not in git, so `git pull` never touches them.

## Backups

The data is one file. A daily copy (as user telemetry: `crontab -e`, add):

```
15 2 * * * cp ~/CublocksV2/telemetry-server/telemetry-events.jsonl ~/telemetry-backup-$(date +\%a).jsonl
```

This keeps one copy per weekday (7 copies).

## If something does not work

| What you see | Check |
|--------------|-------|
| `curl` certificate error | Step 8 not done, or DNS (step 7) still points to DirectAdmin |
| `502 Bad Gateway` | The Node server is not running: `pm2 status`, `pm2 logs cublocks-telemetry` |
| Dashboard says "Dashboard disabled" | `DASHBOARD_PASS` missing in `.env`; then `pm2 restart cublocks-telemetry --update-env` |
| App terminal: `Failed to send` | Run the `curl` check from that computer; the error message says why |
| Nothing at all from the app | The user has not said yes to sharing usage data (the app only sends after "yes") |
