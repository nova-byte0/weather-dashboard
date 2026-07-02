# System Architecture

## Overview Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Your Home Network                          │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │   Router     │  │  Your Phone  │  │  Your Laptop │            │
│  │              │  │              │  │              │            │
│  │  DNS: Pi IP  │  │  DNS: Pi IP  │  │  DNS: Pi IP  │            │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘            │
│         │                 │                  │                     │
│         └─────────────────┼──────────────────┘                     │
│                          │                                         │
│         ┌────────────────▼───────────────────────┐                │
│         │                                         │                │
│         │      Raspberry Pi 4 (4GB)              │                │
│         │                                         │                │
│         │  ┌───────────────────────────────────┐ │                │
│         │  │     Docker Environment            │ │                │
│         │  │                                   │ │                │
│         │  │  ┌─────────────────────────────┐ │ │                │
│         │  │  │  Weather Dashboard          │ │ │                │
│         │  │  │  Container                  │ │ │                │
│         │  │  │                             │ │ │                │
│         │  │  │  ┌─────────────────────┐   │ │ │                │
│         │  │  │  │  Node.js Server     │   │ │ │                │
│         │  │  │  │  • Express API      │   │ │ │                │
│         │  │  │  │  • Weather Analysis │   │ │ │                │
│         │  │  │  │  • Caching         │   │ │ │                │
│         │  │  │  └─────────────────────┘   │ │ │                │
│         │  │  │           ▲                 │ │ │                │
│         │  │  │           │                 │ │ │                │
│         │  │  │  ┌────────▼────────────┐   │ │ │                │
│         │  │  │  │  Static Files       │   │ │ │                │
│         │  │  │  │  • index.html       │   │ │ │                │
│         │  │  │  │  • styles.css       │   │ │ │                │
│         │  │  │  │  • app.js           │   │ │ │                │
│         │  │  │  └─────────────────────┘   │ │ │                │
│         │  │  │                             │ │ │                │
│         │  │  │  Port: 3000                │ │ │                │
│         │  │  └─────────────────────────────┘ │ │                │
│         │  │                                   │ │                │
│         │  │  ┌─────────────────────────────┐ │ │                │
│         │  │  │  Pi-hole Container          │ │ │                │
│         │  │  │                             │ │ │                │
│         │  │  │  • DNS Server (Port 53)     │ │ │                │
│         │  │  │  • Web Admin (Port 80)      │ │ │                │
│         │  │  │  • Ad Blocking              │ │ │                │
│         │  │  │  • Query Logging            │ │ │                │
│         │  │  └─────────────────────────────┘ │ │                │
│         │  │                                   │ │                │
│         │  └───────────────────────────────────┘ │                │
│         │                                         │                │
│         │  ┌───────────────────────────────────┐ │                │
│         │  │  Optional: Monitor                │ │                │
│         │  │  • Chromium Kiosk Mode            │ │                │
│         │  │  • Full Screen Dashboard          │ │                │
│         │  │  • Auto-start on Boot             │ │                │
│         │  └───────────────────────────────────┘ │                │
│         │                                         │                │
│         └─────────────────────────────────────────┘                │
│                          │                                         │
│                          │ Internet Connection                     │
└──────────────────────────┼─────────────────────────────────────────┘
                          │
                          │
            ┌─────────────▼─────────────┐
            │                           │
            │    WeatherAPI.com         │
            │    (External API)         │
            │                           │
            │  • Current Weather        │
            │  • 7-Day Forecast         │
            │  • Weather Alerts         │
            │  • Air Quality            │
            │                           │
            │  Free Tier: 1M calls/mo   │
            │  Your Usage: ~4K/mo       │
            │                           │
            └───────────────────────────┘
```

## Data Flow

### Weather Dashboard Request Flow

```
1. User Opens Browser
   │
   ├─► http://PI_IP:3000
   │
   ▼
2. Raspberry Pi - Weather Container
   │
   ├─► Express Server receives request
   │
   ├─► Serves index.html, styles.css, app.js
   │
   ▼
3. Browser Loads Dashboard
   │
   ├─► JavaScript executes
   │
   ├─► Calls /api/weather endpoint
   │
   ▼
4. Server Checks Cache
   │
   ├─► Cache Hit? → Return cached data (fast!)
   │
   ├─► Cache Miss? → Continue to API
   │
   ▼
5. Server Calls WeatherAPI.com
   │
   ├─► GET https://api.weatherapi.com/v1/forecast.json
   │
   ├─► Includes: API key, zip code, 7-day forecast
   │
   ▼
6. Weather API Responds
   │
   ├─► Returns JSON with weather data
   │
   ▼
7. Server Processes Data
   │
   ├─► WeatherAnalyzer.analyzeActivities()
   │   ├─► Evaluates each activity
   │   ├─► Considers temp, humidity, wind, etc.
   │   └─► Generates recommendations
   │
   ├─► WeatherAnalyzer.analyzeGardening()
   │   ├─► Calculates soil conditions
   │   ├─► Assesses planting readiness
   │   ├─► Evaluates pest/disease risk
   │   ├─► Generates maintenance tasks
   │   └─► Creates weekly outlook
   │
   ├─► Caches result (10 minutes)
   │
   ▼
8. Server Returns JSON
   │
   ├─► Sends to browser
   │
   ▼
9. Browser Updates Display
   │
   ├─► Updates all sections
   │
   ├─► Applies color coding
   │
   ├─► Sets up auto-refresh timer
   │
   └─► User sees beautiful dashboard! ✨
```

### Pi-hole DNS Request Flow

```
1. Device Makes Request
   │
   ├─► Example: Browse to google.com
   │
   ▼
2. DNS Query to Pi-hole
   │
   ├─► Device DNS set to Pi IP
   │
   ├─► Query: "What's the IP for google.com?"
   │
   ▼
3. Pi-hole Checks Blocklists
   │
   ├─► Is google.com blocked? → No
   │
   ├─► Is ads.google.com blocked? → Yes!
   │
   ▼
4. Pi-hole Response
   │
   ├─► Allowed: Forward to upstream DNS (Cloudflare)
   │   └─► Return real IP address
   │
   ├─► Blocked: Return 0.0.0.0
   │   └─► Ad won't load! 🎉
   │
   ▼
5. Device Uses Response
   │
   ├─► Allowed sites load normally
   │
   └─► Blocked ads don't load
```

## Component Details

### Weather Dashboard Container

**Technology Stack:**
- **Base**: Node.js 18 on Alpine Linux
- **Framework**: Express.js
- **Caching**: node-cache (in-memory)
- **HTTP Client**: Axios
- **Config**: dotenv

**Key Functions:**

1. **Weather Analysis Engine** (`WeatherAnalyzer` class):
   - 25+ analysis methods
   - Activity recommendation logic
   - Gardening condition assessment
   - Pest and disease risk calculation

2. **API Endpoint** (`/api/weather`):
   - Cache-first strategy
   - Error handling
   - Data transformation
   - JSON response

3. **Static Server**:
   - Serves HTML/CSS/JS files
   - No build step required
   - Direct file serving

**Resource Usage:**
- RAM: ~200-300 MB
- CPU: <5% idle, ~10% during refresh
- Storage: ~100 MB
- Network: Minimal (API calls only)

### Pi-hole Container

**Technology Stack:**
- **Base**: Debian Linux
- **DNS Server**: dnsmasq
- **Web Server**: lighttpd
- **Database**: SQLite
- **Admin Panel**: PHP

**Key Functions:**

1. **DNS Server** (Port 53):
   - Receives all DNS queries
   - Checks against blocklists
   - Forwards legitimate requests
   - Logs all queries

2. **Web Admin** (Port 80):
   - Statistics dashboard
   - Query log viewer
   - Blocklist management
   - Settings configuration

3. **Blocklist Manager**:
   - Updates from multiple sources
   - ~1M+ domains blocked
   - Custom whitelist/blacklist
   - Regex filtering

**Resource Usage:**
- RAM: ~100-200 MB
- CPU: <5% normally
- Storage: ~200 MB
- Network: Moderate (all DNS)

## File Structure Details

```
weather-dashboard/
│
├─── server.js                 # Backend application
│    ├─── Express server setup
│    ├─── WeatherAnalyzer class
│    │    ├─── analyzeActivities()
│    │    ├─── analyzeGardening()
│    │    └─── 20+ helper methods
│    ├─── API endpoint /api/weather
│    └─── Cache management
│
├─── public/                   # Frontend files
│    ├─── index.html          # Dashboard structure
│    │    ├─── Header section
│    │    ├─── Current weather
│    │    ├─── Activity widgets (8)
│    │    ├─── 7-day forecast
│    │    ├─── Gardening section (6 panels)
│    │    └─── Footer
│    │
│    ├─── styles.css          # Complete styling
│    │    ├─── CSS Variables (colors, spacing)
│    │    ├─── Layout (grid, flexbox)
│    │    ├─── Components (cards, badges)
│    │    ├─── Responsive design
│    │    └─── Animations
│    │
│    └─── app.js              # Frontend logic
│         ├─── WeatherDashboard class
│         ├─── API communication
│         ├─── DOM manipulation
│         ├─── Auto-refresh timer
│         └─── Error handling
│
├─── Dockerfile               # Container definition
│    ├─── Base: node:18-alpine
│    ├─── Install dependencies
│    ├─── Copy application files
│    ├─── Health check
│    └─── Start command
│
├─── docker-compose.yml       # Multi-container orchestration
│    ├─── Weather service
│    │    ├─── Build configuration
│    │    ├─── Port mapping (3000)
│    │    ├─── Environment variables
│    │    └─── Health check
│    │
│    ├─── Pi-hole service
│    │    ├─── Official image
│    │    ├─── Port mapping (53, 80)
│    │    ├─── Environment variables
│    │    ├─── Volume mounts
│    │    └─── Network capabilities
│    │
│    ├─── Network definition
│    └─── Volume definitions
│
└─── Configuration & Docs
     ├─── .env.example        # Config template
     ├─── package.json        # Dependencies
     ├─── README.md           # Complete guide
     ├─── QUICKSTART.md       # Quick start
     ├─── TESTING.md          # Test checklist
     ├─── PROJECT_SUMMARY.md  # Overview
     ├─── START_HERE.md       # First steps
     ├─── setup.sh            # Auto setup script
     └─── .gitignore          # Git ignore rules
```

## Network Architecture

### Ports in Use

| Port | Service | Protocol | Purpose |
|------|---------|----------|---------|
| 3000 | Weather Dashboard | HTTP | Web interface |
| 80 | Pi-hole Admin | HTTP | Admin panel |
| 53 | Pi-hole DNS | UDP/TCP | DNS queries |
| 67 | Pi-hole DHCP | UDP | Optional DHCP |

### Network Security

**Internal Network:**
- All services listen on Pi's IP
- No external exposure (unless port forwarded)
- Local network access only

**External API:**
- HTTPS to WeatherAPI.com
- API key authentication
- Rate limited (free tier)

**Recommendations:**
- Don't expose Pi-hole to internet
- Use strong Pi-hole admin password
- Keep API key secret (.env not in git)
- Regular system updates

## Scaling Considerations

### Current Setup (Single Pi)
- **Capacity**: 
  - ~50 concurrent dashboard users
  - Entire home network DNS (10-50 devices)
  - 24/7 operation
  
- **Limitations**:
  - Single point of failure
  - No redundancy
  - Limited by Pi hardware

### If You Need More:

**Multiple Locations:**
1. Clone project to new folder
2. Change ZIP_CODE in .env
3. Change PORT to 3001, 3002, etc.
4. Run multiple instances

**High Availability:**
1. Add second Pi-hole (secondary DNS)
2. Load balance dashboard (nginx)
3. Shared cache (Redis)
4. Database for persistence

**Cloud Deployment:**
1. Deploy to AWS/Azure/GCP
2. Use managed Docker (ECS/AKS/GKE)
3. Add CDN for static files
4. Scale horizontally

## Monitoring & Logging

### Built-in Monitoring

**Docker Health Checks:**
```bash
docker ps
# Shows "healthy" status

docker-compose ps
# Shows container state
```

**Container Logs:**
```bash
docker-compose logs -f
# Live log streaming

docker-compose logs --tail=100 weather-dashboard
# Last 100 lines
```

**Resource Monitoring:**
```bash
docker stats
# Real-time CPU, RAM, network usage
```

### Log Locations

**Weather Dashboard:**
- Container logs: `docker-compose logs weather-dashboard`
- Application logs: Console output
- No persistent log files (stateless)

**Pi-hole:**
- Container logs: `docker-compose logs pihole`
- Query logs: Pi-hole Admin → Query Log
- Database: Docker volume (persisted)

### External Monitoring (Optional)

Add services like:
- **Prometheus + Grafana**: Metrics and graphs
- **Uptime Kuma**: Uptime monitoring
- **Portainer**: Docker management UI
- **Glances**: System monitoring

## Backup Strategy

### What to Backup

**Essential:**
- `.env` file (has your API key)
- `docker-compose.yml` (your configuration)
- Pi-hole settings (automatic in Docker volume)

**Optional:**
- Entire project folder
- Pi system image (SD card backup)

### Backup Commands

**Manual Backup:**
```bash
# Backup Pi-hole config
docker exec pihole pihole -a -t

# Save to file
docker run --rm -v weather-dashboard_pihole-config:/backup \
  alpine tar czf /backup/pihole-backup.tar.gz /etc/pihole
```

**Restore:**
```bash
# Restore Pi-hole settings
docker exec pihole pihole -a -r pihole-backup.tar.gz
```

### Disaster Recovery

**If Pi fails:**
1. Get new SD card
2. Flash Raspberry Pi OS
3. Transfer project folder
4. Run `./setup.sh`
5. Copy `.env` file
6. Run `docker-compose up -d`
7. Restore Pi-hole backup if available

**Recovery time**: ~30 minutes

## Performance Optimization

### Already Optimized:

✅ **Caching**: 10-minute cache reduces API calls by ~98%
✅ **Alpine Linux**: Minimal base image (~50 MB vs 1+ GB)
✅ **In-Memory Cache**: Fast access, no disk I/O
✅ **Static Files**: No server-side rendering
✅ **Health Checks**: Automatic restart on failure
✅ **Resource Limits**: Prevents memory leaks

### Further Optimizations:

**If needed:**
- Add Redis for shared cache
- Implement service worker for offline support
- Compress images with WebP
- Enable gzip compression
- Add CDN for static assets
- Implement HTTP/2

**Not recommended unless you have issues** - current setup is well-optimized for a single Pi!

---

## Questions?

Refer to other documentation:
- **Setup**: README.md or START_HERE.md
- **Testing**: TESTING.md
- **Overview**: PROJECT_SUMMARY.md
- **Quick Start**: QUICKSTART.md
