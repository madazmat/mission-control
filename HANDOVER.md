# Mission Control Dashboard — Handover Document
*Created: 2026-06-05 23:02 NZT | Nexus ⚙️*

---

## 1. What Is This?

**Mission Control** is a personal operations dashboard — a web interface that reads live data from the OpenClaw workspace and presents it in a single view. Think of it as a heads-up display for your life: training, weight, projects, calendar, cron jobs, system health.

**Live URL:**
- Local: `http://localhost:3001`
- LAN: `http://192.168.42.58:3001`
- Hostname: `http://nexus.local:3001`

---

## 2. Architecture

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | Next.js 16.2.6 | App Router, React 19 |
| Language | TypeScript | Strict mode |
| Styling | Tailwind CSS v4 + shadcn/ui | Custom components |
| Data Source | Filesystem | Reads markdown/JSON from workspace |
| Runtime | Node.js | `npm run start -p 3001` |
| Process Manager | systemd | Auto-starts on boot, survives crashes |

**Project Location:**
```
/home/matt/.openclaw/workspace/mission-control/
```

**Key Files:**
```
app/page.tsx              → Dashboard home (summary view)
app/tasks/page.tsx        → Task kanban + CRUD
app/projects/page.tsx     → Project deep-dive
app/health/page.tsx       → Health/fitness charts
app/calendar/page.tsx     → Calendar integration
lib/data.ts               → Data parsing layer
lib/calendar.ts           → Calendar logic
lib/tasks.ts              → Task state management
components/sidebar.tsx     → Navigation
mission-control.service   → systemd unit
ecosystem.config.js       → PM2 config (alternative)
```

---

## 3. Data Flow

The dashboard does **not** use a database. It reads directly from your workspace files:

| Dashboard View | Source File | Parser Location |
|----------------|-------------|-----------------|
| Weight chart | `weight-log.md` | `lib/data.ts:getWeightLog()` |
| Training history | `training-history.md` | `lib/data.ts:getTrainingHistory()` |
| Projects | `MEMORY.md` + hardcoded | `lib/data.ts:getProjectsFromMemory()` |
| Daily log | `memory/YYYY-MM-DD.md` | `lib/data.ts:getLatestDailyLog()` |
| Calendar | `calendar-today.sh` + `gog` | `lib/calendar.ts` |
| Cron jobs | `~/.openclaw/cron/jobs.json` | `lib/data.ts:getCronJobs()` |
| System status | `openclaw status --json` | `lib/data.ts:getSystemStatus()` |

**Caching:** System status cached 2 minutes during day (07:00–22:00 NZT). No cache overnight.

---

## 4. Features by Phase

### Phase 1 — Dashboard (Read-Only) ✅ LIVE
- Summary cards: weight trend, latest training, upcoming events
- System status widget (OpenClaw health)
- Quick links sidebar

### Phase 2 — Tasks (CRUD + Kanban) ✅ LIVE
- Create, read, update, delete tasks
- Kanban board (todo / in-progress / done)
- Persists to `mission-control-tasks.json`

### Phase 3 — Calendar + Projects + Health ✅ LIVE
- Calendar view with upcoming events
- Projects deep-dive with metrics
- Health/fitness charts (weight over time, training progress)
- Cron job list

---

## 5. API Routes

All under `/api/*`:

| Route | Method | Returns |
|-------|--------|---------|
| `/api/weights` | GET | `{ weights: [{date, weight}] }` |
| `/api/training` | GET | `{ training: [{date, activity, duration, distance, pace, hr}] }` |
| `/api/projects` | GET | `{ projects: Project[] }` |
| `/api/calendar` | GET | Calendar events |
| `/api/cron` | GET | `{ jobs: [{id, name, expr, enabled}] }` |
| `/api/status` | GET | OpenClaw system status JSON |
| `/api/tasks` | GET/POST | Task list / create |
| `/api/tasks/[id]` | PATCH/DELETE | Update / delete task |

---

## 6. Deployment & Service Management

### systemd (Current Method)
```bash
# Status
sudo systemctl status mission-control

# Restart
sudo systemctl restart mission-control

# Stop
sudo systemctl stop mission-control

# View logs
sudo journalctl -u mission-control -f
tail -f /tmp/mission-control.log
```

### Service File Location
```
/etc/systemd/system/mission-control.service
```

### Manual Start (for debugging)
```bash
cd /home/matt/.openclaw/workspace/mission-control
npm run start
```

---

## 7. GitHub Repository

**URL:** https://github.com/madazmat/mission-control

**Clone:**
```bash
git clone git@github.com:madazmat/mission-control.git
```

**Backup status:** Code pushed 2026-06-05. `.next/` build directory not committed (rebuild with `npm run build`).

---

## 8. Current Issues / Known Limitations

1. **No authentication** — LAN-only access by design. Do not expose to internet without Cloudflare Tunnel + auth.
2. **Build date stale** — `.next/` built May 9, 2026. Rebuild recommended if making changes:
   ```bash
   cd /home/matt/.openclaw/workspace/mission-control
   npm run build
   sudo systemctl restart mission-control
   ```
3. **Data freshness** — Reads files at request time. Large markdown files may slow renders.
4. **No mobile optimization** — Desktop-first layout.

---

## 9. Future Goals / Roadmap

| Priority | Feature | Notes |
|----------|---------|-------|
| High | Rebuild with fresh data | Ensure latest weight/training shows correctly |
| High | Cloudflare Tunnel | Public access without port opening |
| Medium | Add/edit weight entries | Currently read-only |
| Medium | Training plan integration | Pull from `training-plan.md` |
| Medium | Energy/sleep charts | Pull from `energy-sleep-log.md` |
| Low | Bill tracking view | Pull from `bills-payments-log.md` |
| Low | Rubbish schedule widget | Pull from `scheduled-events.md` |
| Low | Real-time updates | WebSocket or polling for live data |

---

## 10. Rebuild / Recovery Procedure

If the dashboard breaks or the server dies:

```bash
# 1. Clone from GitHub
git clone git@github.com:madazmat/mission-control.git
cd mission-control

# 2. Install dependencies
npm install

# 3. Build
npm run build

# 4. Install systemd service
sudo cp mission-control.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable mission-control
sudo systemctl start mission-control

# 5. Verify
curl http://localhost:3001
```

---

## 11. Contact / Context

**Built by:** Nexus (OpenClaw agent)  
**Human owner:** Matt Hudson (@madazmat)  
**Target event:** Dunedin Half Marathon — 13 Sept 2026  
**Current weight goal:** 90 kg (from 121 kg start, currently ~102 kg)  
**Training status:** Week 5+ of baseline build, run/walk intervals with HR cap at 140 bpm

---

*Document version: 1.0 | Last updated: 2026-06-05 23:02 NZT*
