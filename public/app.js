// Weather Dashboard Application
class WeatherDashboard {
    constructor() {
        this.apiUrl = '/api/weather';
        this.refreshInterval = 10 * 60 * 1000; // 10 minutes
        this.autoRefreshTimer = null;
        
        this.init();
    }

    async init() {
        // Set up event listeners
        document.getElementById('refresh-btn').addEventListener('click', () => this.refresh());
        
        // Initial load
        await this.loadWeather();
        
        // Set up auto-refresh
        this.startAutoRefresh();
    }

    async loadWeather() {
        try {
            const response = await fetch(this.apiUrl);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                this.showError(data.error);
                return;
            }
            
            this.updateDashboard(data);
            this.updateLastRefreshTime();
        } catch (error) {
            console.error('Error loading weather:', error);
            this.showError('Failed to load weather data. Please check your configuration.');
        }
    }

    updateDashboard(data) {
        // Update location and time
        this.updateLocation(data.location);
        
        // Update current weather
        this.updateCurrentWeather(data.current);
        
        // Update activities
        this.updateActivities(data.activities);
        
        // Update forecast
        this.updateForecast(data.forecast);
        
        // Update gardening section
        this.updateGardening(data.gardening);
        
        // Update alerts
        this.updateAlerts(data.alerts);
    }

    updateLocation(location) {
        document.getElementById('location-name').textContent = `${location.name}, ${location.region}`;
        document.getElementById('local-time').textContent = new Date(location.localTime).toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    }

    updateCurrentWeather(current) {
        document.getElementById('current-icon').src = `https:${current.icon}`;
        document.getElementById('current-icon').alt = current.condition;
        document.getElementById('current-temp').textContent = Math.round(current.temp_f);
        document.getElementById('current-condition').textContent = current.condition;
        document.getElementById('feels-like').textContent = Math.round(current.feelslike_f);
        document.getElementById('humidity').textContent = `${current.humidity}%`;
        document.getElementById('wind').textContent = `${current.wind_mph} mph ${current.wind_dir}`;
        document.getElementById('pressure').textContent = `${current.pressure_in} in`;
        document.getElementById('uv').textContent = current.uv;
        document.getElementById('visibility').textContent = `${current.visibility_miles} mi`;
        document.getElementById('precip').textContent = `${current.precip_in} in`;
    }

    updateActivities(activities) {
        const grid = document.getElementById('activities-grid');
        grid.innerHTML = '';

        const activityList = [
            { key: 'umbrella', title: '☂️ Umbrella', icon: '☂️' },
            { key: 'gardening', title: '🌱 Gardening', icon: '🌱' },
            { key: 'walking', title: '🚶 Walking', icon: '🚶' },
            { key: 'hiking', title: '🥾 Hiking', icon: '🥾' },
            { key: 'running', title: '🏃 Running', icon: '🏃' },
            { key: 'biking', title: '🚴 Biking', icon: '🚴' },
            { key: 'sunProtection', title: '☀️ Sun Protection', icon: '☀️' },
            { key: 'outdoorDining', title: '🍽️ Outdoor Dining', icon: '🍽️' }
        ];

        activityList.forEach(activity => {
            const data = activities[activity.key];
            const card = this.createActivityCard(activity, data);
            grid.appendChild(card);
        });
    }

    createActivityCard(activity, data) {
        const card = document.createElement('div');
        card.className = `activity-card status-${data.status}`;
        
        const statusText = data.status === 'yes' ? 'YES' : 
                          data.status === 'no' ? 'NO' : 
                          data.status.toUpperCase();
        
        const statusClass = data.status === 'yes' ? 'yes' : 
                           data.status === 'no' ? 'no' : 
                           data.status;

        card.innerHTML = `
            <div class="activity-header">
                <h3 class="activity-title">${activity.title}</h3>
                <span class="activity-icon">${activity.icon}</span>
            </div>
            <div class="activity-status ${statusClass}">${statusText}</div>
            <p class="activity-reason">${data.reason}</p>
        `;
        
        return card;
    }

    updateForecast(forecast) {
        const grid = document.getElementById('forecast-grid');
        grid.innerHTML = '';

        forecast.forEach(day => {
            const card = this.createForecastCard(day);
            grid.appendChild(card);
        });
    }

    createForecastCard(day) {
        const card = document.createElement('div');
        card.className = 'forecast-card';
        
        const date = new Date(day.date);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        card.innerHTML = `
            <div class="forecast-date">${dayName}<br>${monthDay}</div>
            <img src="https:${day.day.icon}" alt="${day.day.condition}" class="forecast-icon">
            <div class="forecast-condition">${day.day.condition}</div>
            <div class="forecast-temps">
                <span class="temp-high">${Math.round(day.day.maxtemp_f)}°</span>
                <span class="temp-low">${Math.round(day.day.mintemp_f)}°</span>
            </div>
            <div class="forecast-details">
                ${day.day.daily_chance_of_rain > 0 ? `💧 ${day.day.daily_chance_of_rain}%` : ''}
                ${day.day.totalprecip_in > 0 ? `<br>🌧️ ${day.day.totalprecip_in}"` : ''}
            </div>
        `;
        
        return card;
    }

    updateGardening(gardening) {
        // Soil Conditions
        document.getElementById('soil-temp').textContent = `${gardening.soilConditions.temperature}°F`;
        document.getElementById('soil-moisture').textContent = gardening.soilConditions.moisture;
        document.getElementById('soil-status').textContent = gardening.soilConditions.status;
        document.getElementById('soil-recommendation').textContent = gardening.soilConditions.recommendation;

        // Planting
        document.getElementById('frost-status').textContent = gardening.planting.frostStatus;
        document.getElementById('planting-readiness').textContent = gardening.planting.readiness;
        document.getElementById('warm-season').textContent = gardening.planting.warmSeasonCrops ? 'Ready ✓' : 'Not Ready ✗';
        document.getElementById('cool-season').textContent = gardening.planting.coolSeasonCrops ? 'Ready ✓' : 'Not Ready ✗';
        
        const recommendations = gardening.planting.recommendations;
        document.getElementById('planting-recommendations').innerHTML = 
            recommendations.map(rec => `<div style="margin-bottom: 4px;">• ${rec}</div>`).join('');

        // Maintenance
        const watering = gardening.maintenance.watering;
        document.getElementById('watering-priority').textContent = watering.priority.toUpperCase();
        document.getElementById('watering-priority').className = `priority-badge ${watering.priority.charAt(0).toUpperCase() + watering.priority.slice(1)}`;
        document.getElementById('watering-frequency').textContent = watering.frequency;
        document.getElementById('watering-reason').textContent = watering.reason;

        const mowing = gardening.maintenance.mowing;
        document.getElementById('mowing-status').textContent = mowing.recommended ? 'RECOMMENDED' : 'NOT RECOMMENDED';
        document.getElementById('mowing-status').className = `status-badge ${mowing.recommended}`;
        document.getElementById('mowing-reason').textContent = mowing.reason;
        document.getElementById('mowing-timing').textContent = mowing.timing;

        const weeding = gardening.maintenance.weeding;
        document.getElementById('weeding-priority').textContent = weeding.priority.toUpperCase();
        document.getElementById('weeding-priority').className = `priority-badge ${weeding.priority}`;
        document.getElementById('weeding-reason').textContent = weeding.reason;
        document.getElementById('weeding-tip').textContent = weeding.tip;

        const fertilizing = gardening.maintenance.fertilizing;
        document.getElementById('fertilizing-status').textContent = fertilizing.recommended ? 'RECOMMENDED' : 'NOT RECOMMENDED';
        document.getElementById('fertilizing-status').className = `status-badge ${fertilizing.recommended}`;
        document.getElementById('fertilizing-reason').textContent = fertilizing.reason;
        document.getElementById('fertilizing-action').textContent = fertilizing.nextAction;

        // Pests
        const mosquito = gardening.pests.mosquitoActivity;
        document.getElementById('mosquito-level').textContent = mosquito.level.toUpperCase();
        document.getElementById('mosquito-level').className = `risk-badge ${mosquito.level}`;
        document.getElementById('mosquito-advice').textContent = mosquito.advice;
        document.getElementById('mosquito-prevention').textContent = mosquito.prevention;

        const aphid = gardening.pests.aphidRisk;
        document.getElementById('aphid-level').textContent = aphid.level.toUpperCase();
        document.getElementById('aphid-level').className = `risk-badge ${aphid.level}`;
        document.getElementById('aphid-warning').textContent = aphid.warning;
        document.getElementById('aphid-action').textContent = aphid.action;

        const slug = gardening.pests.slugActivity;
        document.getElementById('slug-level').textContent = slug.level.toUpperCase();
        document.getElementById('slug-level').className = `risk-badge ${slug.level}`;
        document.getElementById('slug-warning').textContent = slug.warning;
        document.getElementById('slug-action').textContent = slug.action;

        document.getElementById('general-pest-pressure').textContent = gardening.pests.generalPestPressure;

        // Disease
        const fungal = gardening.disease.fungalRisk;
        document.getElementById('fungal-level').textContent = fungal.level.toUpperCase();
        document.getElementById('fungal-level').className = `risk-badge ${fungal.level}`;
        document.getElementById('fungal-types').textContent = fungal.types;
        document.getElementById('fungal-prevention').textContent = fungal.prevention;

        document.getElementById('mildew-risk').textContent = gardening.disease.mildewRisk;

        const blight = gardening.disease.blightRisk;
        document.getElementById('blight-level').textContent = blight.level.toUpperCase();
        document.getElementById('blight-level').className = `risk-badge ${blight.level}`;
        document.getElementById('blight-concern').textContent = blight.concern;
        document.getElementById('blight-action').textContent = blight.action;

        const tipsList = document.getElementById('prevention-tips');
        tipsList.innerHTML = gardening.disease.preventionTips
            .map(tip => `<li>${tip}</li>`)
            .join('');

        // Forecast
        const rain = gardening.forecast.rainInNext3Days;
        document.getElementById('rain-forecast').textContent = 
            `${rain.description} - ${rain.amount}" expected over ${rain.days} day(s)`;
        
        document.getElementById('growing-degrees').textContent = 
            `${gardening.forecast.growingDegrees} GDD (Growing Degree Days)`;
        
        document.getElementById('week-outlook').textContent = gardening.forecast.weekOutlook;
    }

    updateAlerts(alerts) {
        const container = document.getElementById('alerts-container');
        
        if (!alerts || alerts.length === 0) {
            container.style.display = 'none';
            return;
        }

        container.style.display = 'block';
        container.innerHTML = '';

        alerts.forEach(alert => {
            const alertDiv = document.createElement('div');
            const severity = alert.severity.toLowerCase();
            const alertClass = severity.includes('warning') ? 'alert-warning' : 'alert-danger';
            
            alertDiv.className = `alert ${alertClass}`;
            alertDiv.innerHTML = `
                <h3>⚠️ ${alert.headline}</h3>
                <p><strong>${alert.event}</strong></p>
                <p>${alert.description}</p>
            `;
            
            container.appendChild(alertDiv);
        });
    }

    updateLastRefreshTime() {
        const now = new Date();
        document.getElementById('last-updated').textContent = 
            `Updated: ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    }

    async refresh() {
        const btn = document.getElementById('refresh-btn');
        btn.disabled = true;
        btn.style.opacity = '0.6';
        
        await this.loadWeather();
        
        setTimeout(() => {
            btn.disabled = false;
            btn.style.opacity = '1';
        }, 1000);
    }

    startAutoRefresh() {
        this.autoRefreshTimer = setInterval(() => {
            console.log('Auto-refreshing weather data...');
            this.loadWeather();
        }, this.refreshInterval);
    }

    stopAutoRefresh() {
        if (this.autoRefreshTimer) {
            clearInterval(this.autoRefreshTimer);
            this.autoRefreshTimer = null;
        }
    }

    showError(message) {
        const container = document.getElementById('alerts-container');
        container.style.display = 'block';
        container.innerHTML = `
            <div class="alert alert-danger">
                <h3>❌ Error</h3>
                <p>${message}</p>
                <p><small>Please check your .env configuration and ensure you have a valid Weather API key.</small></p>
            </div>
        `;
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new WeatherDashboard();
});

// Handle visibility change to pause/resume auto-refresh
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page hidden, pausing auto-refresh');
        window.dashboard?.stopAutoRefresh();
    } else {
        console.log('Page visible, resuming auto-refresh');
        window.dashboard?.startAutoRefresh();
    }
});
