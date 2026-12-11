const express = require('express');
const axios = require('axios');
const NodeCache = require('node-cache');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const cache = new NodeCache({ stdTTL: process.env.CACHE_DURATION || 600 });

// Serve static files
app.use(express.static('public'));

// Weather data processor
class WeatherAnalyzer {
  static analyzeActivities(weather) {
    const temp = weather.temp_f;
    const feelsLike = weather.feelslike_f;
    const humidity = weather.humidity;
    const windSpeed = weather.wind_mph;
    const condition = weather.condition.text.toLowerCase();
    const isRaining = condition.includes('rain') || condition.includes('drizzle') || condition.includes('shower');
    const uvIndex = weather.uv;
    const precipChance = weather.precip_in;

    return {
      umbrella: {
        needed: isRaining || precipChance > 0.1,
        reason: isRaining ? 'Currently raining' : precipChance > 0.1 ? `${(precipChance * 100).toFixed(0)}% chance of rain` : 'Clear skies',
        status: isRaining || precipChance > 0.1 ? 'yes' : 'no'
      },
      gardening: {
        recommended: temp >= 50 && temp <= 85 && !isRaining && windSpeed < 15 && humidity > 30,
        reason: this.getGardeningReason(temp, isRaining, windSpeed, humidity),
        status: temp >= 50 && temp <= 85 && !isRaining && windSpeed < 15 ? 'good' : temp > 85 || temp < 50 ? 'poor' : 'fair'
      },
      walking: {
        recommended: temp >= 40 && temp <= 90 && !isRaining && windSpeed < 20,
        reason: this.getWalkingReason(temp, isRaining, windSpeed, feelsLike),
        status: temp >= 50 && temp <= 80 && !isRaining && windSpeed < 15 ? 'excellent' : temp >= 40 && temp <= 90 && !isRaining ? 'good' : 'poor'
      },
      hiking: {
        recommended: temp >= 45 && temp <= 85 && !isRaining && windSpeed < 25,
        reason: this.getHikingReason(temp, isRaining, windSpeed, condition),
        status: temp >= 55 && temp <= 75 && !isRaining && windSpeed < 15 ? 'excellent' : temp >= 45 && temp <= 85 && !isRaining ? 'good' : 'poor'
      },
      running: {
        recommended: temp >= 35 && temp <= 75 && !isRaining && windSpeed < 20,
        reason: this.getRunningReason(temp, isRaining, humidity),
        status: temp >= 45 && temp <= 65 && !isRaining && humidity < 70 ? 'excellent' : temp >= 35 && temp <= 75 && !isRaining ? 'good' : 'poor'
      },
      biking: {
        recommended: temp >= 45 && temp <= 85 && !isRaining && windSpeed < 25,
        reason: this.getBikingReason(temp, isRaining, windSpeed),
        status: temp >= 55 && temp <= 80 && !isRaining && windSpeed < 15 ? 'excellent' : temp >= 45 && temp <= 85 && !isRaining ? 'good' : 'poor'
      },
      sunProtection: {
        needed: uvIndex >= 6,
        reason: this.getSunProtectionReason(uvIndex),
        status: uvIndex >= 8 ? 'critical' : uvIndex >= 6 ? 'important' : uvIndex >= 3 ? 'moderate' : 'low'
      },
      outdoorDining: {
        recommended: temp >= 60 && temp <= 85 && !isRaining && windSpeed < 15,
        reason: this.getOutdoorDiningReason(temp, isRaining, windSpeed),
        status: temp >= 65 && temp <= 80 && !isRaining && windSpeed < 10 ? 'perfect' : temp >= 60 && temp <= 85 && !isRaining ? 'good' : 'poor'
      }
    };
  }

  static getGardeningReason(temp, isRaining, windSpeed, humidity) {
    if (isRaining) return 'Too wet for most gardening';
    if (temp < 50) return 'Too cold for most plants';
    if (temp > 85) return 'Too hot - water stress likely';
    if (windSpeed > 15) return 'Too windy for delicate work';
    if (humidity < 30) return 'Very dry - extra watering needed';
    return 'Great conditions for gardening!';
  }

  static getWalkingReason(temp, isRaining, windSpeed, feelsLike) {
    if (isRaining) return 'Rainy conditions';
    if (temp < 40) return `Too cold (${Math.round(temp)}°F)`;
    if (temp > 90) return `Too hot (${Math.round(temp)}°F)`;
    if (windSpeed > 20) return 'Very windy';
    if (feelsLike >= 50 && feelsLike <= 80) return 'Perfect walking weather!';
    return 'Good conditions for a walk';
  }

  static getHikingReason(temp, isRaining, windSpeed, condition) {
    if (isRaining) return 'Slippery trail conditions';
    if (condition.includes('storm')) return 'Dangerous weather conditions';
    if (temp < 45) return 'Cold - dress warmly';
    if (temp > 85) return 'Hot - bring extra water';
    if (windSpeed > 25) return 'High winds on exposed trails';
    return 'Excellent hiking conditions!';
  }

  static getRunningReason(temp, isRaining, humidity) {
    if (isRaining) return 'Wet conditions';
    if (temp < 35) return 'Very cold for running';
    if (temp > 75) return 'Warm - risk of overheating';
    if (humidity > 80) return 'High humidity - difficult breathing';
    if (temp >= 45 && temp <= 65 && humidity < 70) return 'Ideal running conditions!';
    return 'Acceptable running weather';
  }

  static getBikingReason(temp, isRaining, windSpeed) {
    if (isRaining) return 'Wet roads - reduced visibility';
    if (windSpeed > 25) return 'Strong headwinds';
    if (temp < 45) return 'Cold - wind chill factor';
    if (temp > 85) return 'Hot conditions';
    return 'Great for a bike ride!';
  }

  static getSunProtectionReason(uvIndex) {
    if (uvIndex >= 11) return 'Extreme UV - avoid midday sun';
    if (uvIndex >= 8) return 'Very high UV - protection essential';
    if (uvIndex >= 6) return 'High UV - wear sunscreen';
    if (uvIndex >= 3) return 'Moderate UV - some protection advised';
    return 'Low UV levels';
  }

  static getOutdoorDiningReason(temp, isRaining, windSpeed) {
    if (isRaining) return 'Wet conditions';
    if (temp < 60) return 'Too cool for comfortable dining';
    if (temp > 85) return 'Too hot without shade';
    if (windSpeed > 15) return 'Too windy - napkins flying!';
    return 'Perfect patio weather!';
  }

  static analyzeGardening(weather, forecast) {
    const temp = weather.temp_f;
    const humidity = weather.humidity;
    const condition = weather.condition.text.toLowerCase();
    const uvIndex = weather.uv;
    const soilTemp = this.estimateSoilTemp(temp, forecast);
    
    // Analyze upcoming rain
    const rainInNext3Days = this.analyzeRainForecast(forecast);
    const lastFrost = this.estimateLastFrostDate();
    const firstFrost = this.estimateFirstFrostDate();

    return {
      soilConditions: {
        temperature: soilTemp,
        moisture: this.getSoilMoisture(humidity, condition),
        status: this.getSoilStatus(soilTemp, humidity),
        recommendation: this.getSoilRecommendation(soilTemp, humidity)
      },
      planting: {
        frostStatus: this.getFrostStatus(lastFrost, firstFrost),
        readiness: this.getPlantingReadiness(soilTemp, lastFrost),
        recommendations: this.getPlantingRecommendations(soilTemp, lastFrost),
        warmSeasonCrops: soilTemp >= 60,
        coolSeasonCrops: soilTemp >= 40 && soilTemp <= 75
      },
      maintenance: {
        watering: this.getWateringAdvice(humidity, temp, rainInNext3Days),
        mowing: this.getMowingAdvice(weather, rainInNext3Days),
        weeding: this.getWeedingAdvice(temp, humidity),
        fertilizing: this.getFertilizingAdvice(temp, soilTemp)
      },
      pests: {
        mosquitoActivity: this.getMosquitoActivity(temp, humidity),
        aphidRisk: this.getAphidRisk(temp),
        slugActivity: this.getSlugActivity(humidity, condition),
        generalPestPressure: this.getPestPressure(temp, humidity)
      },
      disease: {
        fungalRisk: this.getFungalRisk(humidity, temp),
        mildewRisk: this.getMildewRisk(humidity, temp),
        blightRisk: this.getBlightRisk(temp, humidity, rainInNext3Days),
        preventionTips: this.getDiseasePreventionTips(humidity, temp)
      },
      forecast: {
        rainInNext3Days: rainInNext3Days,
        growingDegrees: this.calculateGrowingDegreeDays(forecast),
        weekOutlook: this.getWeekOutlook(forecast)
      }
    };
  }

  static estimateSoilTemp(airTemp, forecast) {
    // Soil temp lags air temp and is generally more stable
    // Simple estimation: soil temp is roughly 5-10°F cooler than air temp in summer
    // and closer to air temp in spring/fall
    const avgTemp = forecast ? 
      forecast.forecastday.slice(0, 3).reduce((sum, day) => sum + day.day.avgtemp_f, 0) / 3 :
      airTemp;
    
    if (airTemp > 80) return Math.round(airTemp - 8);
    if (airTemp > 60) return Math.round(airTemp - 5);
    if (airTemp > 40) return Math.round(airTemp - 3);
    return Math.round(airTemp);
  }

  static getSoilMoisture(humidity, condition) {
    if (condition.includes('rain')) return 'Wet';
    if (humidity > 70) return 'Moist';
    if (humidity > 50) return 'Moderate';
    if (humidity > 30) return 'Dry';
    return 'Very Dry';
  }

  static getSoilStatus(soilTemp, humidity) {
    if (soilTemp < 40) return 'Too cold for most planting';
    if (soilTemp >= 40 && soilTemp < 50) return 'Cool - good for cold-season crops';
    if (soilTemp >= 50 && soilTemp < 60) return 'Warming - transition period';
    if (soilTemp >= 60 && soilTemp < 75) return 'Ideal - great for warm-season crops';
    if (soilTemp >= 75) return 'Hot - ensure adequate moisture';
    return 'Unknown';
  }

  static getSoilRecommendation(soilTemp, humidity) {
    if (soilTemp < 40) return 'Wait for warmer weather or use row covers';
    if (soilTemp >= 40 && soilTemp < 50) return 'Plant peas, lettuce, spinach, kale';
    if (soilTemp >= 50 && soilTemp < 60) return 'Good for potatoes, onions, carrots';
    if (soilTemp >= 60 && soilTemp < 70) return 'Perfect for tomatoes, peppers, beans';
    if (soilTemp >= 70) return 'Great for melons, squash, cucumbers';
    return 'Monitor conditions';
  }

  static analyzeRainForecast(forecast) {
    if (!forecast) return { expected: false, days: 0, amount: 0 };
    
    const next3Days = forecast.forecastday.slice(0, 3);
    const totalRain = next3Days.reduce((sum, day) => sum + (day.day.totalprecip_in || 0), 0);
    const rainDays = next3Days.filter(day => (day.day.daily_chance_of_rain || 0) > 50).length;
    
    return {
      expected: totalRain > 0.1,
      days: rainDays,
      amount: totalRain.toFixed(2),
      description: totalRain > 1 ? 'Heavy rain expected' : totalRain > 0.3 ? 'Moderate rain expected' : totalRain > 0.1 ? 'Light rain expected' : 'Little to no rain'
    };
  }

  static estimateLastFrostDate() {
    // Indianapolis area: typically around April 20
    const currentYear = new Date().getFullYear();
    return new Date(currentYear, 3, 20); // April 20
  }

  static estimateFirstFrostDate() {
    // Indianapolis area: typically around October 15
    const currentYear = new Date().getFullYear();
    return new Date(currentYear, 9, 15); // October 15
  }

  static getFrostStatus(lastFrost, firstFrost) {
    const now = new Date();
    const daysUntilLast = Math.ceil((lastFrost - now) / (1000 * 60 * 60 * 24));
    const daysUntilFirst = Math.ceil((firstFrost - now) / (1000 * 60 * 60 * 24));
    
    if (daysUntilLast > 0) {
      return `Last frost expected in ${daysUntilLast} days (${lastFrost.toLocaleDateString()})`;
    } else if (daysUntilFirst > 0) {
      return `${Math.abs(daysUntilLast)} days since last frost. First frost in ${daysUntilFirst} days`;
    } else {
      return `Frost season - protect tender plants`;
    }
  }

  static getPlantingReadiness(soilTemp, lastFrost) {
    const now = new Date();
    const daysSinceFrost = Math.ceil((now - lastFrost) / (1000 * 60 * 60 * 24));
    
    if (soilTemp >= 60 && daysSinceFrost > 0) return 'Excellent - plant anything';
    if (soilTemp >= 50 && daysSinceFrost > 0) return 'Good - most vegetables OK';
    if (soilTemp >= 40) return 'Fair - cool-season crops only';
    return 'Poor - wait for warmer weather';
  }

  static getPlantingRecommendations(soilTemp, lastFrost) {
    const now = new Date();
    const daysSinceFrost = Math.ceil((now - lastFrost) / (1000 * 60 * 60 * 24));
    const recommendations = [];
    
    if (soilTemp >= 40) {
      recommendations.push('Peas, lettuce, spinach, kale, radishes');
    }
    if (soilTemp >= 50) {
      recommendations.push('Potatoes, onions, carrots, beets, chard');
    }
    if (soilTemp >= 60 && daysSinceFrost > 0) {
      recommendations.push('Tomatoes, peppers, beans, squash, cucumbers');
    }
    if (soilTemp >= 70) {
      recommendations.push('Melons, eggplant, sweet potatoes');
    }
    
    return recommendations.length > 0 ? recommendations : ['Wait for better conditions'];
  }

  static getWateringAdvice(humidity, temp, rainForecast) {
    if (rainForecast.expected && rainForecast.amount > 0.5) {
      return { 
        frequency: 'Skip watering', 
        reason: `${rainForecast.amount}" rain expected in next 3 days`,
        priority: 'low'
      };
    }
    
    if (temp > 85 && humidity < 40) {
      return { 
        frequency: 'Water daily, deeply', 
        reason: 'Hot and dry conditions',
        priority: 'high'
      };
    }
    
    if (temp > 75 && humidity < 50) {
      return { 
        frequency: 'Water every other day', 
        reason: 'Warm with moderate evaporation',
        priority: 'medium'
      };
    }
    
    if (humidity > 70) {
      return { 
        frequency: 'Water as needed', 
        reason: 'Humid conditions reduce water loss',
        priority: 'low'
      };
    }
    
    return { 
      frequency: 'Water 2-3 times per week', 
      reason: 'Normal conditions',
      priority: 'medium'
    };
  }

  static getMowingAdvice(weather, rainForecast) {
    const condition = weather.condition.text.toLowerCase();
    
    if (condition.includes('rain')) {
      return { 
        recommended: false, 
        reason: 'Too wet - wait for grass to dry',
        timing: 'Wait 24 hours after rain'
      };
    }
    
    if (rainForecast.expected && rainForecast.days > 0) {
      return { 
        recommended: true, 
        reason: 'Mow before the rain arrives',
        timing: 'Best time: morning or early evening'
      };
    }
    
    if (weather.temp_f > 85) {
      return { 
        recommended: true, 
        reason: 'Mow early morning or evening to avoid heat stress',
        timing: 'Before 10am or after 6pm'
      };
    }
    
    return { 
      recommended: true, 
      reason: 'Good conditions for mowing',
      timing: 'Mid-morning after dew dries'
    };
  }

  static getWeedingAdvice(temp, humidity) {
    if (temp < 50) {
      return { 
        priority: 'Low', 
        reason: 'Weeds growing slowly in cool weather',
        tip: 'Good time to mulch to prevent spring weeds'
      };
    }
    
    if (temp > 85) {
      return { 
        priority: 'Medium', 
        reason: 'Weeds active but work in morning to avoid heat',
        tip: 'Pull weeds before they set seed'
      };
    }
    
    if (temp >= 60 && temp <= 80 && humidity > 50) {
      return { 
        priority: 'High', 
        reason: 'Prime weed growing conditions',
        tip: 'Pull after watering when soil is moist'
      };
    }
    
    return { 
      priority: 'Medium', 
      reason: 'Regular weed maintenance recommended',
      tip: 'Keep ahead of weeds before they spread'
    };
  }

  static getFertilizingAdvice(temp, soilTemp) {
    const month = new Date().getMonth(); // 0-11
    
    if (soilTemp < 50) {
      return { 
        recommended: false, 
        reason: 'Soil too cold for nutrient uptake',
        nextAction: 'Wait until soil warms to 50°F+'
      };
    }
    
    // Spring feeding (March-May)
    if (month >= 2 && month <= 4 && soilTemp >= 50) {
      return { 
        recommended: true, 
        reason: 'Spring growth season - fertilize new plantings',
        nextAction: 'Use balanced fertilizer (10-10-10)'
      };
    }
    
    // Summer feeding (June-August)
    if (month >= 5 && month <= 7) {
      return { 
        recommended: true, 
        reason: 'Peak growing season',
        nextAction: 'Feed vegetables every 2-3 weeks'
      };
    }
    
    // Fall feeding (September-October)
    if (month >= 8 && month <= 9) {
      return { 
        recommended: true, 
        reason: 'Fall feeding for root development',
        nextAction: 'Use low-nitrogen, high-potassium fertilizer'
      };
    }
    
    // Winter (November-February)
    return { 
      recommended: false, 
      reason: 'Dormant season - plants not actively growing',
      nextAction: 'Resume fertilizing in spring'
    };
  }

  static getMosquitoActivity(temp, humidity) {
    if (temp >= 60 && temp <= 90 && humidity > 60) {
      return { 
        level: 'High', 
        advice: 'Peak mosquito conditions - use repellent',
        prevention: 'Empty standing water, use fans outdoors'
      };
    }
    
    if (temp >= 50 && temp <= 95 && humidity > 50) {
      return { 
        level: 'Moderate', 
        advice: 'Mosquitoes active - take precautions',
        prevention: 'Check for standing water in containers'
      };
    }
    
    if (temp < 50 || temp > 95) {
      return { 
        level: 'Low', 
        advice: 'Too cold/hot for significant mosquito activity',
        prevention: 'Maintain prevention measures'
      };
    }
    
    return { 
      level: 'Low to Moderate', 
      advice: 'Some mosquito activity possible',
      prevention: 'Keep grass trimmed, eliminate breeding sites'
    };
  }

  static getAphidRisk(temp) {
    if (temp >= 65 && temp <= 80) {
      return { 
        level: 'High', 
        warning: 'Prime aphid season - check plants regularly',
        action: 'Spray with water or insecticidal soap if found'
      };
    }
    
    if (temp >= 55 && temp <= 85) {
      return { 
        level: 'Moderate', 
        warning: 'Aphids may be active',
        action: 'Monitor tender new growth'
      };
    }
    
    return { 
      level: 'Low', 
      warning: 'Conditions not ideal for aphids',
      action: 'Routine monitoring'
    };
  }

  static getSlugActivity(humidity, condition) {
    const isWet = condition.includes('rain') || humidity > 80;
    
    if (isWet) {
      return { 
        level: 'High', 
        warning: 'Wet conditions favor slugs',
        action: 'Check under leaves and mulch, set traps'
      };
    }
    
    if (humidity > 60) {
      return { 
        level: 'Moderate', 
        warning: 'Humid conditions - slugs may be active',
        action: 'Monitor seedlings and tender plants'
      };
    }
    
    return { 
      level: 'Low', 
      warning: 'Dry conditions limit slug activity',
      action: 'Routine monitoring'
    };
  }

  static getPestPressure(temp, humidity) {
    if (temp >= 70 && temp <= 85 && humidity > 50) {
      return 'High - ideal conditions for many pests';
    }
    if (temp >= 60 && temp <= 90) {
      return 'Moderate - monitor plants regularly';
    }
    if (temp < 50 || temp > 95) {
      return 'Low - extreme temperatures limit pest activity';
    }
    return 'Moderate - routine garden monitoring advised';
  }

  static getFungalRisk(humidity, temp) {
    if (humidity > 80 && temp >= 60 && temp <= 80) {
      return { 
        level: 'High', 
        types: 'Powdery mildew, downy mildew, rust',
        prevention: 'Avoid overhead watering, ensure good air circulation'
      };
    }
    
    if (humidity > 70 && temp >= 50) {
      return { 
        level: 'Moderate', 
        types: 'Various fungal diseases possible',
        prevention: 'Water at base of plants, remove infected leaves'
      };
    }
    
    return { 
      level: 'Low', 
      types: 'Minimal fungal disease risk',
      prevention: 'Maintain good garden hygiene'
    };
  }

  static getMildewRisk(humidity, temp) {
    if (humidity > 75 && temp >= 60 && temp <= 75) {
      return 'High - prime conditions for powdery mildew';
    }
    if (humidity > 65 && temp >= 50) {
      return 'Moderate - monitor susceptible plants';
    }
    return 'Low - conditions not favorable';
  }

  static getBlightRisk(temp, humidity, rainForecast) {
    const wetConditions = rainForecast.expected || humidity > 80;
    
    if (wetConditions && temp >= 60 && temp <= 80) {
      return { 
        level: 'High', 
        concern: 'Late blight and early blight risk elevated',
        action: 'Avoid wetting foliage, apply preventive fungicide'
      };
    }
    
    if (wetConditions || (humidity > 70 && temp >= 50)) {
      return { 
        level: 'Moderate', 
        concern: 'Some blight risk present',
        action: 'Monitor tomatoes and potatoes closely'
      };
    }
    
    return { 
      level: 'Low', 
      concern: 'Conditions not favorable for blight',
      action: 'Routine monitoring'
    };
  }

  static getDiseasePreventionTips(humidity, temp) {
    const tips = [];
    
    if (humidity > 70) {
      tips.push('Water early in the day so foliage dries quickly');
      tips.push('Space plants for good air circulation');
    }
    
    if (temp >= 70) {
      tips.push('Mulch to prevent soil splash onto leaves');
      tips.push('Remove and dispose of diseased plant material');
    }
    
    tips.push('Rotate crops annually to reduce disease pressure');
    tips.push('Choose disease-resistant varieties when possible');
    
    return tips;
  }

  static calculateGrowingDegreeDays(forecast) {
    if (!forecast) return 0;
    
    // Growing degree days (base 50°F for most vegetables)
    const base = 50;
    let gdd = 0;
    
    forecast.forecastday.forEach(day => {
      const avgTemp = day.day.avgtemp_f;
      if (avgTemp > base) {
        gdd += avgTemp - base;
      }
    });
    
    return Math.round(gdd);
  }

  static getWeekOutlook(forecast) {
    if (!forecast) return 'No forecast data available';
    
    const days = forecast.forecastday;
    const avgTemp = days.reduce((sum, day) => sum + day.day.avgtemp_f, 0) / days.length;
    const maxTemp = Math.max(...days.map(day => day.day.maxtemp_f));
    const minTemp = Math.min(...days.map(day => day.day.mintemp_f));
    const totalRain = days.reduce((sum, day) => sum + (day.day.totalprecip_in || 0), 0);
    
    let outlook = `Average ${Math.round(avgTemp)}°F (${Math.round(minTemp)}-${Math.round(maxTemp)}°F). `;
    
    if (totalRain > 2) {
      outlook += 'Very wet - delay planting and ensure drainage. ';
    } else if (totalRain > 0.5) {
      outlook += 'Adequate moisture expected. ';
    } else if (totalRain < 0.25) {
      outlook += 'Dry week - plan for irrigation. ';
    }
    
    if (avgTemp >= 60 && avgTemp <= 75) {
      outlook += 'Excellent growing conditions.';
    } else if (avgTemp > 85) {
      outlook += 'Hot conditions - protect plants and water deeply.';
    } else if (avgTemp < 50) {
      outlook += 'Cool conditions - focus on cold-hardy crops.';
    }
    
    return outlook;
  }
}

// API Endpoints
app.get('/api/weather', async (req, res) => {
  try {
    // Check cache first
    const cachedData = cache.get('weather');
    if (cachedData) {
      return res.json(cachedData);
    }

    // Fetch from Weather API
    const apiKey = process.env.WEATHER_API_KEY;
    const zipCode = process.env.ZIP_CODE;
    
    if (!apiKey || !zipCode) {
      return res.status(500).json({ 
        error: 'Weather API not configured. Please add WEATHER_API_KEY and ZIP_CODE to .env file' 
      });
    }

    // Get current weather and 7-day forecast
    const response = await axios.get(
      `http://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${zipCode}&days=7&aqi=yes&alerts=yes`
    );

    const current = response.data.current;
    const forecast = response.data.forecast;
    const location = response.data.location;
    const alerts = response.data.alerts?.alert || [];

    // Analyze activities and gardening
    const activities = WeatherAnalyzer.analyzeActivities(current);
    const gardening = WeatherAnalyzer.analyzeGardening(current, forecast);

    const weatherData = {
      location: {
        name: location.name,
        region: location.region,
        zipCode: zipCode,
        localTime: location.localtime
      },
      current: {
        temp_f: current.temp_f,
        temp_c: current.temp_c,
        feelslike_f: current.feelslike_f,
        condition: current.condition.text,
        icon: current.condition.icon,
        humidity: current.humidity,
        wind_mph: current.wind_mph,
        wind_dir: current.wind_dir,
        pressure_in: current.pressure_in,
        precip_in: current.precip_in,
        uv: current.uv,
        visibility_miles: current.vis_miles,
        air_quality: current.air_quality
      },
      activities,
      gardening,
      forecast: forecast.forecastday.map(day => ({
        date: day.date,
        day: {
          maxtemp_f: day.day.maxtemp_f,
          mintemp_f: day.day.mintemp_f,
          avgtemp_f: day.day.avgtemp_f,
          condition: day.day.condition.text,
          icon: day.day.condition.icon,
          maxwind_mph: day.day.maxwind_mph,
          totalprecip_in: day.day.totalprecip_in,
          avghumidity: day.day.avghumidity,
          daily_chance_of_rain: day.day.daily_chance_of_rain,
          uv: day.day.uv
        },
        astro: day.astro
      })),
      alerts: alerts.map(alert => ({
        headline: alert.headline,
        severity: alert.severity,
        event: alert.event,
        description: alert.desc
      }))
    };

    // Cache the data
    cache.set('weather', weatherData);

    res.json(weatherData);
  } catch (error) {
    console.error('Error fetching weather:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch weather data', 
      details: error.message 
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Weather Dashboard running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api/weather`);
});
