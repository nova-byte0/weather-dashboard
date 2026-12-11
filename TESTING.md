# Testing Checklist

Use this checklist to verify everything is working correctly before deploying to your Raspberry Pi.

## Pre-Deployment Testing (On Your PC)

### ✅ Environment Setup

```bash
cd weather-dashboard
```

- [ ] All files present (check with `dir` or `ls`)
- [ ] `.env` file created from `.env.example`
- [ ] Weather API key added to `.env`
- [ ] Node.js installed (check: `node --version`)
- [ ] npm installed (check: `npm --version`)

### ✅ Dependency Installation

```bash
npm install
```

Expected output:
- [ ] No errors during installation
- [ ] `node_modules` folder created
- [ ] `package-lock.json` created

### ✅ API Key Validation

Test your API key directly:
```bash
# Replace YOUR_KEY_HERE with your actual API key
curl "http://api.weatherapi.com/v1/current.json?key=YOUR_KEY_HERE&q=YOUR_ZIP"
```

- [ ] Returns JSON data (not an error)
- [ ] Shows current weather for Indianapolis
- [ ] No "Invalid API key" error

### ✅ Server Startup

```bash
npm start
```

Expected output:
```
Weather Dashboard running on http://localhost:3000
API available at http://localhost:3000/api/weather
```

- [ ] Server starts without errors
- [ ] Shows correct port (3000)
- [ ] No "API key not configured" error

### ✅ API Endpoint Test

Open a new terminal/command prompt:
```bash
curl http://localhost:3000/api/weather
```

Or visit in browser: `http://localhost:3000/api/weather`

- [ ] Returns JSON weather data
- [ ] Includes `location` object
- [ ] Includes `current` weather
- [ ] Includes `activities` object
- [ ] Includes `gardening` object
- [ ] Includes `forecast` array
- [ ] No errors in JSON

### ✅ Frontend Display

Open browser to: `http://localhost:3000`

**Header Section:**
- [ ] "Indianapolis, Indiana" displays
- [ ] Current date and time shows
- [ ] Refresh button visible

**Current Weather:**
- [ ] Large temperature number displays
- [ ] Weather icon shows
- [ ] Current condition text displays
- [ ] "Feels like" temperature shows
- [ ] All 6 stat boxes show data:
  - [ ] Humidity
  - [ ] Wind
  - [ ] Pressure
  - [ ] UV Index
  - [ ] Visibility
  - [ ] Precipitation

**Activity Recommendations:**
- [ ] 8 activity cards display
- [ ] Each has colored border (status indicator)
- [ ] Each shows status badge (EXCELLENT/GOOD/FAIR/POOR/YES/NO)
- [ ] Each has reasoning text
- [ ] Cards animate on hover

Activities to verify:
- [ ] ☂️ Umbrella
- [ ] 🌱 Gardening
- [ ] 🚶 Walking
- [ ] 🥾 Hiking
- [ ] 🏃 Running
- [ ] 🚴 Biking
- [ ] ☀️ Sun Protection
- [ ] 🍽️ Outdoor Dining

**7-Day Forecast:**
- [ ] 7 forecast cards display
- [ ] Each shows date
- [ ] Each has weather icon
- [ ] Each shows high/low temps
- [ ] Rain chances display if applicable

**Gardening Section:**

*Soil Conditions:*
- [ ] Soil temperature shows
- [ ] Moisture level displays
- [ ] Status text shows
- [ ] Recommendation displays

*Planting Conditions:*
- [ ] Frost status shows
- [ ] Planting readiness displays
- [ ] Warm/cool season crop status shows
- [ ] Plant recommendations list displays

*Maintenance Tasks:*
- [ ] Watering card shows priority and frequency
- [ ] Mowing card shows recommendation
- [ ] Weeding card shows priority
- [ ] Fertilizing card shows status

*Pest Activity:*
- [ ] Mosquito activity level shows
- [ ] Aphid risk displays
- [ ] Slug activity shows
- [ ] General pest pressure displays

*Disease Risk:*
- [ ] Fungal risk level shows
- [ ] Mildew risk displays
- [ ] Blight risk shows
- [ ] Prevention tips list displays

*Growing Forecast:*
- [ ] Rain forecast shows
- [ ] Growing degree days displays
- [ ] Week outlook shows

### ✅ Browser Console

Open browser developer tools (F12):

Console tab:
- [ ] No red errors
- [ ] "Auto-refreshing weather data..." appears after 10 minutes
- [ ] No failed network requests

Network tab:
- [ ] `/api/weather` request succeeds (200 status)
- [ ] Response contains valid JSON
- [ ] No 404 or 500 errors

### ✅ Responsive Design

Test different screen sizes:

Desktop (1920x1080):
- [ ] Layout uses full width
- [ ] Multiple columns visible
- [ ] No horizontal scrolling

Tablet (768px):
- [ ] Layout adjusts to screen
- [ ] Cards stack appropriately
- [ ] Text remains readable

Mobile (375px):
- [ ] Single column layout
- [ ] All content accessible
- [ ] No text overflow
- [ ] Touch targets adequate size

### ✅ Auto-Refresh

Wait 10 minutes (or modify code temporarily to test):
- [ ] Dashboard auto-refreshes
- [ ] "Updated" time changes
- [ ] Data updates (if weather changed)
- [ ] No errors during refresh

### ✅ Manual Refresh

Click the refresh button:
- [ ] Button rotates during click
- [ ] Data refreshes
- [ ] "Updated" time changes
- [ ] No errors

## Post-Deployment Testing (On Raspberry Pi)

### ✅ File Transfer

On Pi:
```bash
ls -la ~/weather-dashboard
```

- [ ] All files transferred
- [ ] `.env` file present with API key
- [ ] `setup.sh` present
- [ ] `docker-compose.yml` present

### ✅ Setup Script

```bash
cd ~/weather-dashboard
chmod +x setup.sh
./setup.sh
```

- [ ] Docker installed
- [ ] Docker Compose installed
- [ ] No errors during setup
- [ ] `.env` file configured

### ✅ Docker Environment

```bash
docker --version
docker-compose --version
```

- [ ] Docker version displays (20.10+)
- [ ] Docker Compose version displays (1.29+)

### ✅ Container Build

```bash
docker-compose build
```

- [ ] Weather dashboard image builds
- [ ] No build errors
- [ ] Image created successfully

### ✅ Container Startup

```bash
docker-compose up -d
```

- [ ] Containers start
- [ ] No startup errors
- [ ] Both containers created:
  - [ ] weather-dashboard
  - [ ] pihole

### ✅ Container Status

```bash
docker-compose ps
```

Expected output shows both containers "Up":
- [ ] weather-dashboard: Up (healthy)
- [ ] pihole: Up (healthy)

### ✅ Container Logs

```bash
docker-compose logs weather-dashboard
```

- [ ] "Weather Dashboard running on http://localhost:3000" shows
- [ ] No errors in logs
- [ ] No API key errors

```bash
docker-compose logs pihole
```

- [ ] Pi-hole starts successfully
- [ ] DNS service running
- [ ] No critical errors

### ✅ Network Access

From another computer on your network:
```bash
# Replace PI_IP with your Pi's IP address
curl http://PI_IP:3000/api/weather
```

- [ ] Returns weather JSON data
- [ ] No connection refused errors

### ✅ Web Interface Access

**Weather Dashboard:**
Open browser to: `http://PI_IP:3000`

- [ ] Dashboard loads
- [ ] All sections display
- [ ] Data is current
- [ ] No errors

**Pi-hole Admin:**
Open browser to: `http://PI_IP/admin`

- [ ] Pi-hole admin loads
- [ ] Login works (use password from docker-compose.yml)
- [ ] Dashboard shows statistics
- [ ] Query log accessible

### ✅ Auto-Start on Boot

```bash
sudo reboot
```

Wait for Pi to restart, then:
```bash
docker-compose ps
```

- [ ] Containers automatically started
- [ ] Both show "Up" status
- [ ] Dashboard accessible after boot

### ✅ Health Checks

```bash
docker ps
```

Check "STATUS" column:
- [ ] weather-dashboard shows "Up (healthy)"
- [ ] pihole shows "Up (healthy)"

Test health endpoint:
```bash
curl http://localhost:3000/health
```

- [ ] Returns: `{"status":"ok","timestamp":"..."}`

### ✅ Resource Usage

```bash
docker stats
```

- [ ] weather-dashboard: <300 MB RAM, <10% CPU
- [ ] pihole: <200 MB RAM, <5% CPU
- [ ] Combined: <500 MB RAM

On Pi:
```bash
free -h
htop
```

- [ ] Enough free RAM (>1 GB free recommended)
- [ ] CPU not constantly high
- [ ] System responsive

### ✅ DNS Configuration

**Test Pi-hole DNS:**
```bash
# On Pi or another device
nslookup google.com PI_IP
```

- [ ] Returns IP address
- [ ] No errors

**Test ad blocking:**
```bash
nslookup ads.google.com PI_IP
```

- [ ] Should return 0.0.0.0 or Pi-hole IP (blocked)

### ✅ Display Configuration (If Using Monitor)

**Kiosk Mode:**
Reboot Pi with monitor attached:

- [ ] Desktop loads automatically
- [ ] Chromium starts in fullscreen
- [ ] Dashboard loads automatically
- [ ] No mouse cursor visible
- [ ] Screen doesn't blank

**Screen Resolution:**
- [ ] Dashboard fits screen properly
- [ ] Text is readable from distance
- [ ] No horizontal scrolling
- [ ] All sections visible

### ✅ Long-Term Stability

After 24 hours:

```bash
docker-compose ps
docker-compose logs --tail=50
```

- [ ] Containers still running
- [ ] No restart loops
- [ ] No memory leaks (check `docker stats`)
- [ ] Dashboard still accessible
- [ ] Data still updating

### ✅ Network Integration

**Router DNS (if configured):**

On any device connected to WiFi:
```bash
# Windows:
ipconfig /all
# Mac/Linux:
cat /etc/resolv.conf
```

- [ ] DNS server shows Pi's IP
- [ ] Internet still works
- [ ] Ads are blocked

**Pi-hole Statistics:**

Check Pi-hole admin:
- [ ] Queries being logged
- [ ] Percentage blocked > 0%
- [ ] Clients showing up in list

## Performance Tests

### ✅ Load Test

Open dashboard on multiple devices simultaneously:
- [ ] All load successfully
- [ ] No slowdown
- [ ] API responses fast (<1s)

### ✅ API Rate Limiting

Check daily API usage:
- Visit: https://www.weatherapi.com/my-account
- [ ] Calls per day: ~144 (10-minute refresh)
- [ ] Well under free tier limit

### ✅ Cache Verification

Make two requests within 10 minutes:
```bash
time curl http://PI_IP:3000/api/weather
# Wait 5 seconds
time curl http://PI_IP:3000/api/weather
```

- [ ] Second request faster (cached)
- [ ] Both return same data

## Troubleshooting Tests

### ✅ Container Restart

```bash
docker-compose restart weather-dashboard
```

- [ ] Restarts successfully
- [ ] Comes back online quickly
- [ ] Data still loads

### ✅ Container Failure Recovery

```bash
docker stop weather-dashboard
# Wait 30 seconds
docker-compose ps
```

- [ ] Container automatically restarts
- [ ] Returns to healthy state

### ✅ Network Interruption

Disconnect Pi from network briefly, then reconnect:
- [ ] Services recover automatically
- [ ] Dashboard reconnects
- [ ] API calls resume

### ✅ Invalid API Key

Temporarily change API key in `.env` to invalid value:
```bash
docker-compose restart weather-dashboard
```

Visit dashboard:
- [ ] Shows error message
- [ ] Error is clear and helpful
- [ ] Doesn't crash

Restore correct API key and restart.

## Final Checklist

Before considering deployment complete:

**Functionality:**
- [ ] Dashboard displays current weather
- [ ] All 8 activity recommendations show
- [ ] Gardening section fully populated
- [ ] 7-day forecast displays
- [ ] Auto-refresh works (10 minutes)
- [ ] Manual refresh works

**Reliability:**
- [ ] Containers auto-start on boot
- [ ] Services recover from failures
- [ ] No memory leaks after 24 hours
- [ ] Logs show no errors

**Network:**
- [ ] Dashboard accessible from network
- [ ] Pi-hole accessible from network
- [ ] DNS resolving correctly
- [ ] Ads being blocked

**Display (if applicable):**
- [ ] Kiosk mode working
- [ ] Screen doesn't blank
- [ ] Dashboard visible and readable
- [ ] No UI issues

**Documentation:**
- [ ] README.md reviewed
- [ ] QUICKSTART.md checked
- [ ] API key secured
- [ ] Backup plan in place

## Success!

If all checks pass: 🎉 **Your weather dashboard and Pi-hole are fully operational!**

Enjoy your new setup:
- Check your dashboard daily for weather and gardening insights
- Browse ad-free on your entire network
- Let it run 24/7 - it's designed for it!

## Maintenance Schedule

**Weekly:**
- Glance at Pi-hole admin to see blocking stats

**Monthly:**
- Update blocklists in Pi-hole (Tools → Update Gravity)
- Check container logs for any issues

**Quarterly:**
- Update system: `sudo apt update && sudo apt upgrade`
- Update containers: `docker-compose pull && docker-compose up -d`

**Yearly:**
- Backup configuration files
- Review and update customizations
- Check for new features or improvements

---

**Need help?** Refer to README.md troubleshooting section or check logs: `docker-compose logs -f`
