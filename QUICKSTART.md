# Quick Start Guide

## Testing Locally on Your Computer (Before Deploying to Pi)

You can test the weather dashboard on your Windows PC before setting up your Raspberry Pi!

### Prerequisites
- Node.js installed (download from [nodejs.org](https://nodejs.org/))
- A text editor (VS Code, Notepad++, etc.)
- Weather API key from [WeatherAPI.com](https://www.weatherapi.com/signup.aspx) (free)

### Steps

1. **Get a Weather API Key**
   - Go to https://www.weatherapi.com/signup.aspx
   - Sign up for a free account
   - Copy your API key from the dashboard

2. **Configure the Application**
   ```bash
   # In the weather-dashboard folder, copy .env.example to .env
   copy .env.example .env
   
   # Edit .env with Notepad or your preferred editor
   notepad .env
   ```
   
   Add your API key:
   ```
   WEATHER_API_KEY=your_actual_api_key_here
   ZIP_CODE=your_zip_code
   CITY=Indianapolis
   PORT=3000
   CACHE_DURATION=600
   ```

3. **Install Dependencies**
   ```bash
   # Open Command Prompt or PowerShell in the weather-dashboard folder
   npm install
   ```

4. **Start the Server**
   ```bash
   npm start
   ```

5. **View in Browser**
   - Open your browser to: http://localhost:3000
   - You should see your weather dashboard!

### Development Mode

To automatically restart when you make changes:
```bash
npm run dev
```

## Deploying to Raspberry Pi

### Option 1: Transfer Files Manually

1. **Compress the folder**
   - Right-click the `weather-dashboard` folder
   - Send to → Compressed (zipped) folder

2. **Transfer to Pi via SCP** (if you have SSH access):
   ```bash
   scp weather-dashboard.zip pi@raspberrypi.local:~
   ```

3. **On the Pi, extract and set up**:
   ```bash
   ssh pi@raspberrypi.local
   unzip weather-dashboard.zip
   cd weather-dashboard
   chmod +x setup.sh
   ./setup.sh
   ```

### Option 2: Git (Recommended)

1. **Push to GitHub** (from your PC):
   ```bash
   cd weather-dashboard
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/weather-dashboard.git
   git push -u origin main
   ```

2. **Clone on Pi**:
   ```bash
   ssh pi@raspberrypi.local
   git clone https://github.com/YOUR_USERNAME/weather-dashboard.git
   cd weather-dashboard
   chmod +x setup.sh
   ./setup.sh
   ```

### Option 3: Direct Copy via Network Share

1. **Enable SSH/SFTP on your Pi**
2. **Use WinSCP or FileZilla** to copy the entire folder to `/home/pi/weather-dashboard`
3. **SSH into Pi and run setup**:
   ```bash
   cd ~/weather-dashboard
   chmod +x setup.sh
   ./setup.sh
   ```

## Complete Setup on Raspberry Pi

Once files are on your Pi:

1. **Run the setup script**:
   ```bash
   cd ~/weather-dashboard
   chmod +x setup.sh
   ./setup.sh
   ```
   This will:
   - Update your system
   - Install Docker and Docker Compose
   - Set up auto-start (optional)
   - Configure everything needed

2. **Edit your .env file** (if you haven't already):
   ```bash
   nano .env
   # Add your Weather API key
   # Save: Ctrl+X, then Y, then Enter
   ```

3. **Start the services**:
   ```bash
   docker-compose up -d
   ```

4. **Check if running**:
   ```bash
   docker-compose ps
   ```
   
   You should see both `weather-dashboard` and `pihole` running.

5. **Access your dashboard**:
   - Find your Pi's IP: `hostname -I`
   - Open browser to: `http://YOUR_PI_IP:3000`

## Configuring Your Network to Use Pi-hole

### Router Method (Affects All Devices)

1. Log into your router's admin panel
2. Find DHCP or DNS settings
3. Set Primary DNS to your Pi's IP address
4. Save and reboot router
5. Done! All devices now use Pi-hole

### Per-Device Method

**Windows:**
- Settings → Network & Internet → Ethernet/WiFi
- Change adapter options → Properties
- Select IPv4 → Properties
- Use these DNS servers: `YOUR_PI_IP`

**Mac:**
- System Preferences → Network
- Select connection → Advanced → DNS
- Add your Pi's IP address

**Smartphone:**
- WiFi Settings → Modify Network
- Advanced Options → Static IP
- DNS 1: `YOUR_PI_IP`

## Troubleshooting

### "Cannot connect to Weather API"
- Check your API key in `.env`
- Verify internet connection
- Test API: `curl "http://api.weatherapi.com/v1/current.json?key=YOUR_KEY&q=YOUR_ZIP"`

### "Port 3000 already in use"
- Change PORT in `.env` to 3001 or another port
- Update docker-compose.yml ports section

### "Docker command not found"
- Run: `sudo apt install docker.io docker-compose`
- Or run the setup script: `./setup.sh`

### Dashboard shows but no data
- Check logs: `docker-compose logs weather-dashboard`
- Verify .env has correct API key
- Check API quota at weatherapi.com

### Pi-hole not blocking ads
- Ensure DNS is set to Pi's IP on your device/router
- Update gravity: Pi-hole Admin → Tools → Update Gravity
- Check Pi-hole is running: `docker-compose ps pihole`

## Monitoring

### View Logs
```bash
# All services
docker-compose logs -f

# Just weather dashboard
docker-compose logs -f weather-dashboard

# Just Pi-hole
docker-compose logs -f pihole
```

### Check Status
```bash
# Container status
docker-compose ps

# Resource usage
docker stats
```

### Restart Services
```bash
# Restart everything
docker-compose restart

# Restart just one service
docker-compose restart weather-dashboard
```

## Customization Ideas

### Change Colors/Theme
Edit `public/styles.css` - look for the `:root` section at the top with color variables.

### Add More Cities
Duplicate the project folder and change the ZIP_CODE in each `.env` file.

### Change Refresh Interval
Edit `.env` and change `CACHE_DURATION` (in seconds):
- 300 = 5 minutes
- 600 = 10 minutes (default)
- 900 = 15 minutes

### Modify Activity Thresholds
Edit `server.js` in the `WeatherAnalyzer` class to customize when activities are recommended.

### Add Custom Widgets
Edit `public/index.html` to add new sections, then update `public/app.js` to populate them with data.

## Performance Tips

- **Lower cache duration** = More API calls but fresher data
- **Higher cache duration** = Fewer API calls but older data
- **10 minutes** is a good balance

With 10-minute caching:
- 144 API calls per day
- 4,320 calls per month
- Well within free tier (1 million/month)

## Need Help?

- **Weather Dashboard issues**: Check `docker-compose logs weather-dashboard`
- **Pi-hole issues**: Visit https://discourse.pi-hole.net/
- **Raspberry Pi issues**: Visit https://forums.raspberrypi.com/
- **Weather API issues**: Check https://www.weatherapi.com/docs/

## What's Next?

- Set up automatic backups of Pi-hole configuration
- Add more weather locations
- Create custom Pi-hole blocklists
- Set up remote access via VPN
- Add weather alerts and notifications
- Integrate with Home Assistant or other smart home systems

Enjoy your new weather dashboard and ad-free network! 🎉
