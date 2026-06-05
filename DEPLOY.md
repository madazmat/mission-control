# Mission Control — Deployment Guide

## LAN Access (Ready Now)

Dashboard is accessible from any device on your network:

```
http://192.168.42.58:3001
```

Or use hostname if your router resolves it:
```
http://nexus.local:3001
```

## systemd Service (Auto-start on boot)

```bash
# Copy service file to systemd
sudo cp mission-control.service /etc/systemd/system/

# Enable and start
sudo systemctl daemon-reload
sudo systemctl enable mission-control
sudo systemctl start mission-control

# Check status
sudo systemctl status mission-control
```

## Cloudflare Tunnel (Optional — Public Access)

When you're ready for public access without opening ports:

```bash
# Install cloudflared if not present
# Follow LEDGER_SETUP.md pattern from workspace

# Create tunnel
cd ~/.openclaw/workspace/mission-control
cloudflared tunnel create mission-control

# Add DNS record (example: mission-control.matthudson.co.nz)
cloudflared tunnel route dns mission-control mission-control.matthudson.co.nz

# Create config.yml
cat > ~/.cloudflared/mission-control.yml <<EOF
url: http://localhost:3001
tunnel: <TUNNEL_ID>
credentials-file: /home/matt/.cloudflared/<TUNNEL_ID>.json
EOF

# Run as service
cloudflared service install
# Edit /etc/systemd/system/cloudflared.service to use --config ~/.cloudflared/mission-control.yml
```

**Current status:** LAN access live. Cloudflare tunnel config ready when you want it.