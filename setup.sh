#!/bin/bash

# Weather Dashboard + Pi-hole Setup Script
# For Raspberry Pi 4

set -e

echo "================================================"
echo "  Weather Dashboard + Pi-hole Setup"
echo "  For Raspberry Pi 4"
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running on Raspberry Pi
if ! grep -q "Raspberry Pi" /proc/cpuinfo 2>/dev/null; then
    echo -e "${YELLOW}Warning: This script is designed for Raspberry Pi${NC}"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Update system
echo -e "${GREEN}[1/6] Updating system...${NC}"
sudo apt update && sudo apt upgrade -y

# Install Docker
echo -e "${GREEN}[2/6] Installing Docker...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
    echo -e "${YELLOW}Docker installed. You may need to log out and back in for group changes.${NC}"
else
    echo "Docker already installed"
fi

# Install Docker Compose
echo -e "${GREEN}[3/6] Installing Docker Compose...${NC}"
if ! command -v docker-compose &> /dev/null; then
    sudo apt install -y docker-compose
else
    echo "Docker Compose already installed"
fi

# Enable Docker to start on boot
echo -e "${GREEN}[4/6] Enabling Docker on boot...${NC}"
sudo systemctl enable docker

# Create .env file if it doesn't exist
echo -e "${GREEN}[5/6] Setting up configuration...${NC}"
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${YELLOW}Created .env file. Please edit it with your Weather API key:${NC}"
    echo -e "${YELLOW}  nano .env${NC}"
    echo ""
    echo -e "${YELLOW}Get a free API key at: https://www.weatherapi.com/signup.aspx${NC}"
    echo ""
    read -p "Press Enter to edit .env now, or Ctrl+C to edit later..."
    nano .env
else
    echo ".env file already exists"
fi

# Set up display/kiosk mode (optional)
echo -e "${GREEN}[6/6] Display configuration...${NC}"
read -p "Do you want to set up auto-start in kiosk mode? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Installing Chromium and unclutter..."
    sudo apt install -y chromium-browser unclutter
    
    mkdir -p ~/.config/lxsession/LXDE-pi
    
    cat > ~/.config/lxsession/LXDE-pi/autostart << 'EOF'
@lxpanel --profile LXDE-pi
@pcmanfm --desktop --profile LXDE-pi
@xscreensaver -no-splash
@point-rpi
@unclutter -idle 0
@xset s noblank
@xset s off
@xset -dpms
@bash -c 'sleep 30 && chromium-browser --kiosk --noerrdialogs --disable-infobars --disable-session-crashed-bubble http://localhost:3000'
EOF
    
    echo -e "${GREEN}Kiosk mode configured!${NC}"
fi

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  Setup Complete!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo "Next steps:"
echo "1. Edit .env with your Weather API key:"
echo "   nano .env"
echo ""
echo "2. (Optional) Change Pi-hole password in docker-compose.yml:"
echo "   nano docker-compose.yml"
echo ""
echo "3. Start the services:"
echo "   docker-compose up -d"
echo ""
echo "4. Access your services:"
echo "   Weather Dashboard: http://$(hostname -I | awk '{print $1}'):3000"
echo "   Pi-hole Admin: http://$(hostname -I | awk '{print $1}')/admin"
echo ""
echo "5. Configure your network to use Pi-hole as DNS:"
echo "   Set DNS to: $(hostname -I | awk '{print $1}')"
echo ""
echo -e "${YELLOW}Note: If you added your user to the docker group, you may need to:${NC}"
echo -e "${YELLOW}  1. Log out and back in, OR${NC}"
echo -e "${YELLOW}  2. Run: newgrp docker${NC}"
echo ""
