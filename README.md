# Indianapolis Weather Dashboard & Pi-hole Setup

A comprehensive weather dashboard for Indianapolis (46268) with rich activity recommendations and detailed gardening information, designed to run on a Raspberry Pi 4 alongside Pi-hole.

## Features

### Weather Dashboard
- **Current Weather**: Real-time temperature, conditions, humidity, wind, UV index, and more
- **Activity Recommendations**: Color-coded widgets for:
  - Umbrella needed?
  - Gardening conditions
  - Walking/Hiking suitability
  - Running/Biking conditions
  - Sun protection needs
  - Outdoor dining viability
- **7-Day Forecast**: Detailed week-ahead weather predictions
- **Comprehensive Gardening Section**:
  - Soil conditions and temperature
  - Planting readiness and recommendations
  - Maintenance tasks (watering, mowing, weeding, fertilizing)
  - Pest activity monitoring (mosquitoes, aphids, slugs)
  - Disease risk assessment (fungal, mildew, blight)
  - Growing degree days and weekly outlook

### Pi-hole
- Network-wide ad blocking
- DNS-level protection
- Custom blocklists
- Detailed analytics

## Prerequisites

- Raspberry Pi 4 (4GB) - CanaKit
- MicroSD card (32GB+ recommended)
- Power supply
- Network connection (WiFi or Ethernet)
- Monitor for weather dashboard display (optional)
- Weather API key from [WeatherAPI.com](https://www.weatherapi.com/signup.aspx) (free tier available)

## Quick Start

### 1. Set Up Raspberry Pi

1. **Flash Raspberry Pi OS**:
   - Download [Raspberry Pi Imager](https://www.raspberrypi.com/software/)
   - Insert microSD card into your computer
   - Open Raspberry Pi Imager
   - Choose OS: "Raspberry Pi OS (64-bit)"
   - Choose Storage: Your SD card
   - Click the gear icon ⚙️ for advanced options:
     - ✅ Enable SSH
     - ✅ Set username: `pi` and password
     - ✅ Configure WiFi (if using wireless)
     - ✅ Set locale settings (America/Indianapolis)
   - Click "Write" and wait for completion

2. **Boot Your Pi**:
   - Insert the microSD card into your Raspberry Pi
   - Connect power, network, and monitor (if using)
   - Wait for boot (first boot takes a few minutes)

3. **Connect via SSH** (if headless):
   ```bash
   # Find your Pi's IP address from your router or use:
   ping raspberrypi.local
   
   # SSH into your Pi
   ssh pi@raspberrypi.local
   # or
   ssh pi@<IP_ADDRESS>
   ```

### 2. Install Docker

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add your user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install -y docker-compose

# Log out and back in for group changes to take effect
exit
# SSH back in
```

### 3. Set Up the Weather Dashboard

```bash
# Clone or download this project to your Pi
cd ~
mkdir weather-dashboard
cd weather-dashboard

# Copy all project files here (server.js, package.json, Dockerfile, etc.)

# Create your .env file
cp .env.example .env
nano .env
```

**Edit `.env` file**:
```bash
# Get your FREE API key from: https://www.weatherapi.com/signup.aspx
WEATHER_API_KEY=your_actual_api_key_here
ZIP_CODE=46268
CITY=Indianapolis
PORT=3000
CACHE_DURATION=600
```

Save and exit (Ctrl+X, Y, Enter)

### 4. Configure Pi-hole

Edit `docker-compose.yml` and change the Pi-hole password:
```bash
nano docker-compose.yml
# Find WEBPASSWORD and change 'changeme' to your desired password
```

### 5. Start the Services

```bash
# Build and start all containers
docker-compose up -d

# Check if containers are running
docker-compose ps

# View logs
docker-compose logs -f weather-dashboard
docker-compose logs -f pihole
```

### 6. Access Your Services

- **Weather Dashboard**: `http://<your-pi-ip>:3000`
- **Pi-hole Admin**: `http://<your-pi-ip>/admin`

## Configure Pi-hole as Your DNS

### Method 1: Router-Wide (Recommended)
1. Access your router's admin panel
2. Find DHCP/DNS settings
3. Set primary DNS to your Raspberry Pi's IP address
4. Save and restart router
5. All devices on your network will now use Pi-hole

### Method 2: Per-Device
Configure each device's network settings to use your Raspberry Pi's IP as the DNS server.

**Windows**:
- Settings → Network & Internet → Change adapter options
- Right-click your connection → Properties
- Select "Internet Protocol Version 4 (TCP/IPv4)"
- Use custom DNS: Enter your Pi's IP

**Mac**:
- System Preferences → Network
- Select your connection → Advanced
- DNS tab → Add your Pi's IP

**iPhone/Android**:
- WiFi Settings → Modify Network
- Advanced Options → DNS
- Enter your Pi's IP

## Display Weather Dashboard on Monitor

### Auto-Start Dashboard in Kiosk Mode

If you have a monitor connected to your Pi:

```bash
# Install Chromium
sudo apt install -y chromium-browser unclutter

# Create autostart script
mkdir -p ~/.config/lxsession/LXDE-pi
nano ~/.config/lxsession/LXDE-pi/autostart
```

Add these lines:
```bash
@lxpanel --profile LXDE-pi
@pcmanfm --desktop --profile LXDE-pi
@xscreensaver -no-splash
@point-rpi

# Hide mouse cursor
@unclutter -idle 0

# Wait for network and Docker
@bash -c 'sleep 30 && chromium-browser --kiosk --noerrdialogs --disable-infobars --disable-session-crashed-bubble http://localhost:3000'
```

Save and reboot:
```bash
sudo reboot
```

### Disable Screen Blanking

```bash
# Edit lightdm config
sudo nano /etc/lightdm/lightdm.conf
```

Find `[Seat:*]` section and add/modify:
```ini
[Seat:*]
xserver-command=X -s 0 -dpms
```

Edit LXDE autostart:
```bash
nano ~/.config/lxsession/LXDE-pi/autostart
```

Add:
```bash
@xset s noblank
@xset s off
@xset -dpms
```

## Customization

### Change Location

Edit `.env`:
```bash
ZIP_CODE=your_zip_code
CITY=Your City
```

Restart:
```bash
docker-compose restart weather-dashboard
```

### Adjust Refresh Rate

Edit `.env`:
```bash
CACHE_DURATION=300  # 5 minutes (in seconds)
```

### Modify Activity Thresholds

Edit `server.js` in the `WeatherAnalyzer` class to customize temperature ranges, humidity levels, and recommendations for each activity.

### Styling

Edit `public/styles.css` to customize colors, fonts, and layout.

## Maintenance

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f weather-dashboard
docker-compose logs -f pihole
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart weather-dashboard
```

### Update Services
```bash
# Pull latest images
docker-compose pull

# Rebuild and restart
docker-compose up -d --build
```

### Backup Pi-hole Configuration
```bash
# Create backup
docker exec pihole pihole -a -t

# Backups are stored in the Docker volume
# To access them:
docker run --rm -v weather-dashboard_pihole-config:/pihole alpine tar czf - /pihole > pihole-backup.tar.gz
```

### Stop Services
```bash
docker-compose down

# Stop and remove volumes (WARNING: deletes Pi-hole config)
docker-compose down -v
```

## Auto-Start on Boot

Docker Compose services are configured with `restart: unless-stopped`, so they'll automatically start when your Pi boots.

To ensure Docker starts on boot:
```bash
sudo systemctl enable docker
```

## Troubleshooting

### Weather Dashboard Not Loading

1. **Check if container is running**:
   ```bash
   docker-compose ps
   ```

2. **Check logs**:
   ```bash
   docker-compose logs weather-dashboard
   ```

3. **Verify API key**:
   ```bash
   cat .env | grep WEATHER_API_KEY
   ```
   Make sure it's a valid key from WeatherAPI.com

4. **Test API manually**:
   ```bash
   curl "http://api.weatherapi.com/v1/current.json?key=YOUR_KEY&q=46268"
   ```

### Pi-hole Not Blocking Ads

1. **Check if Pi-hole is running**:
   ```bash
   docker-compose ps pihole
   ```

2. **Verify DNS settings**:
   - On your device, check DNS is set to Pi's IP
   - Test: `nslookup google.com <pi-ip-address>`

3. **Update blocklists**:
   - Access Pi-hole admin
   - Tools → Update Gravity

### Port Conflicts

If port 80 is already in use (for Pi-hole):
```bash
# Check what's using port 80
sudo lsof -i :80

# Stop conflicting service (example: apache)
sudo systemctl stop apache2
sudo systemctl disable apache2
```

### Out of Memory

Monitor memory usage:
```bash
free -h
docker stats
```

If running low on memory, you can:
- Reduce cache duration in `.env`
- Limit Docker memory:
  ```yaml
  # In docker-compose.yml, add under each service:
  mem_limit: 512m
  ```

## Performance Optimization

### Raspberry Pi 4 Optimization

1. **Increase GPU memory** (if using display):
   ```bash
   sudo raspi-config
   # Advanced Options → Memory Split → Set to 256
   ```

2. **Overclock** (optional, at your own risk):
   ```bash
   sudo raspi-config
   # Performance Options → Overclock
   ```

3. **Disable unnecessary services**:
   ```bash
   sudo systemctl disable bluetooth
   sudo systemctl disable hciuart
   ```

## Weather API Limits

The free WeatherAPI.com tier includes:
- 1 million calls/month
- Current weather + 3-day forecast
- Updates every 10 minutes

With our default settings (10-minute cache), you'll use approximately:
- 144 calls/day
- 4,320 calls/month
- Well within free tier limits!

## Project Structure

```
weather-dashboard/
├── server.js              # Node.js backend with weather analysis
├── package.json           # Node.js dependencies
├── Dockerfile            # Container definition
├── docker-compose.yml    # Multi-container orchestration
├── .env                  # Configuration (create from .env.example)
├── .env.example          # Configuration template
├── .gitignore           # Git ignore file
├── README.md            # This file
└── public/              # Frontend files
    ├── index.html       # Dashboard HTML
    ├── styles.css       # Comprehensive styling
    └── app.js          # Frontend JavaScript
```

## API Attribution

Weather data provided by [WeatherAPI.com](https://www.weatherapi.com/)

## License

MIT License - Feel free to modify and use as you wish!

## Support

For issues with:
- **Weather Dashboard**: Check logs with `docker-compose logs weather-dashboard`
- **Pi-hole**: Visit [Pi-hole Discourse](https://discourse.pi-hole.net/)
- **Raspberry Pi**: Visit [Raspberry Pi Forums](https://forums.raspberrypi.com/)

## Credits

Built for Indianapolis (46268) weather monitoring and gardening insights. Designed to run 24/7 on a Raspberry Pi 4 with a wall-mounted display.
