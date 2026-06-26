import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudDrizzle,
  Wind, 
  Droplets, 
  Thermometer,
  RefreshCw
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { GlassCard } from '../base/GlassCard';

interface WeatherData {
  temp: number;
  condition: string;
  code: number;
  isDay: boolean;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
  forecast: {
    day: string;
    tempMax: number;
    tempMin: number;
    code: number;
  }[];
}

const CITY_COORDINATES: Record<string, { lat: number; lon: number }> = {
  cupertino: { lat: 37.3229, lon: -122.0322 },
  'san francisco': { lat: 37.7749, lon: -122.4194 },
  'new york': { lat: 40.7128, lon: -74.0060 },
  london: { lat: 51.5074, lon: -0.1278 },
  tokyo: { lat: 35.6762, lon: 139.6503 },
  paris: { lat: 48.8566, lon: 2.3522 },
  sydney: { lat: -33.8688, lon: 151.2093 },
  berlin: { lat: 52.5200, lon: 13.4050 },
};

// Weather codes map
const getWeatherCondition = (code: number): string => {
  if (code === 0) return 'Clear Sunny';
  if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
  if ([45, 48].includes(code)) return 'Foggy';
  if ([51, 53, 55].includes(code)) return 'Light Drizzle';
  if ([61, 63, 65].includes(code)) return 'Rainy';
  if ([71, 73, 75, 77].includes(code)) return 'Snowy';
  if ([80, 81, 82].includes(code)) return 'Rain Showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Cloudy';
};

export const Weather: React.FC = () => {
  const { settings } = useSettings();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWeather = async () => {
    setLoading(true);
    try {
      const locationQuery = settings.weatherLocation.toLowerCase().trim();
      let lat = 37.3229;
      let lon = -122.0322;

      // Geocode city using Open-Meteo free geocoder
      if (CITY_COORDINATES[locationQuery]) {
        lat = CITY_COORDINATES[locationQuery].lat;
        lon = CITY_COORDINATES[locationQuery].lon;
      } else {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locationQuery)}&count=1&language=en&format=json`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();
        
        if (geoData.results && geoData.results.length > 0) {
          lat = geoData.results[0].latitude;
          lon = geoData.results[0].longitude;
        } else {
          throw new Error('City not found. Using fallback weather.');
        }
      }

      // Fetch Weather Forecast
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
      const res = await fetch(weatherUrl);
      const data = await res.json();

      if (!data.current) throw new Error('Failed to parse weather feed.');

      // Map upcoming days
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      
      const forecast = data.daily.time.slice(1, 5).map((timeStr: string, idx: number) => {
        const date = new Date(timeStr);
        const dayLabel = days[date.getDay()];
        return {
          day: dayLabel,
          tempMax: Math.round(data.daily.temperature_2m_max[idx + 1]),
          tempMin: Math.round(data.daily.temperature_2m_min[idx + 1]),
          code: data.daily.weather_code[idx + 1]
        };
      });

      setWeather({
        temp: Math.round(data.current.temperature_2m),
        condition: getWeatherCondition(data.current.weather_code),
        code: data.current.weather_code,
        isDay: data.current.is_day === 1,
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        feelsLike: Math.round(data.current.apparent_temperature),
        forecast
      });
    } catch (err: any) {
      console.warn('[Weather] API Failure: ', err.message);
      // Fallback data
      setWeather({
        temp: 68,
        condition: 'Partly Cloudy',
        code: 2,
        isDay: true,
        humidity: 62,
        windSpeed: 10,
        feelsLike: 67,
        forecast: [
          { day: 'Sat', tempMax: 70, tempMin: 55, code: 1 },
          { day: 'Sun', tempMax: 72, tempMin: 57, code: 0 },
          { day: 'Mon', tempMax: 65, tempMin: 54, code: 61 },
          { day: 'Tue', tempMax: 69, tempMin: 53, code: 2 }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, [settings.weatherLocation]);

  // Render animated SVG weather state
  const renderWeatherIcon = (code: number, size = 48, animate = true) => {
    const isThunder = [95, 96, 99].includes(code);
    const isRain = [61, 63, 65, 80, 81, 82].includes(code);
    const isDrizzle = [51, 53, 55].includes(code);
    const isSnow = [71, 73, 75, 77, 85, 86].includes(code);
    const isClear = code === 0;

    const iconClass = "text-white select-none pointer-events-none drop-shadow-[0_8px_16px_var(--accent-glow-strong)]";

    if (isClear) {
      return (
        <motion.div
          animate={animate ? { rotate: 360 } : {}}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        >
          <Sun size={size} className={`${iconClass} text-amber-400`} />
        </motion.div>
      );
    }
    if (isThunder) {
      return (
        <div className="relative">
          <CloudLightning size={size} className={`${iconClass} text-sky-200`} />
        </div>
      );
    }
    if (isRain) {
      return (
        <motion.div
          animate={animate ? { y: [0, -3, 0] } : {}}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <CloudRain size={size} className={`${iconClass} text-blue-300`} />
        </motion.div>
      );
    }
    if (isDrizzle) {
      return <CloudDrizzle size={size} className={`${iconClass} text-blue-200`} />;
    }
    if (isSnow) {
      return (
        <motion.div
          animate={animate ? { y: [0, -2, 0] } : {}}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <CloudSnow size={size} className={`${iconClass} text-white`} />
        </motion.div>
      );
    }
    // Cloudy fallback
    return (
      <motion.div
        animate={animate ? { x: [0, 2, 0] } : {}}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Cloud size={size} className={`${iconClass} text-slate-300`} />
      </motion.div>
    );
  };

  return (
    <GlassCard className="h-full flex flex-col justify-between min-h-[220px]">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-white/40 font-display">
            Weather
          </span>
          <h2 className="text-lg font-bold text-white capitalize leading-tight">
            {settings.weatherLocation}
          </h2>
        </div>
        <button 
          onClick={fetchWeather}
          className="text-white/40 hover:text-white/90 p-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
          title="Refresh weather"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <div className="flex-1 flex items-center justify-center py-6" key="loading">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        ) : weather ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between mt-3"
            key="content"
          >
            {/* Current Conditions Block */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {renderWeatherIcon(weather.code)}
                <div>
                  <div className="text-4xl font-extrabold text-white tracking-tighter leading-none">
                    {weather.temp}°
                  </div>
                  <div className="text-xs font-medium text-white/60 mt-1">
                    {weather.condition}
                  </div>
                </div>
              </div>

              {/* Auxiliary Stats */}
              <div className="text-xs text-white/50 space-y-1 bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/5">
                <div className="flex items-center gap-1.5">
                  <Thermometer size={12} />
                  <span>Feels: {weather.feelsLike}°</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Wind size={12} />
                  <span>Wind: {weather.windSpeed} mph</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Droplets size={12} />
                  <span>Hum: {weather.humidity}%</span>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="h-[1px] bg-white/10 my-3" />

            {/* 4-Day Forecast Row */}
            <div className="grid grid-cols-4 gap-1">
              {weather.forecast.map((f, i) => (
                <div key={i} className="flex flex-col items-center py-1 rounded-xl hover:bg-white/5 transition-colors duration-200">
                  <span className="text-[10px] font-semibold text-white/40 uppercase mb-1">
                    {f.day}
                  </span>
                  <div className="mb-1 select-none">
                    {renderWeatherIcon(f.code, 20, false)}
                  </div>
                  <span className="text-xs font-bold text-white leading-none">
                    {f.tempMax}°
                  </span>
                  <span className="text-[9px] font-medium text-white/40 leading-tight">
                    {f.tempMin}°
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GlassCard>
  );
};

export default Weather;
