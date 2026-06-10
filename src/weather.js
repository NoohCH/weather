/* ── Weather Code → Emoji + Description ── */
export const WEATHER_MAP = {
  0:  { emoji: '☀️',  label: 'Clear Sky',           bg: 'sunny' },
  1:  { emoji: '🌤️', label: 'Mainly Clear',         bg: 'sunny' },
  2:  { emoji: '⛅',  label: 'Partly Cloudy',        bg: 'cloudy' },
  3:  { emoji: '☁️',  label: 'Overcast',             bg: 'cloudy' },
  45: { emoji: '🌫️', label: 'Foggy',                bg: 'cloudy' },
  48: { emoji: '🌫️', label: 'Icy Fog',              bg: 'cloudy' },
  51: { emoji: '🌦️', label: 'Light Drizzle',        bg: 'rainy'  },
  53: { emoji: '🌧️', label: 'Drizzle',              bg: 'rainy'  },
  55: { emoji: '🌧️', label: 'Heavy Drizzle',        bg: 'rainy'  },
  56: { emoji: '🌨️', label: 'Freezing Drizzle',     bg: 'snowy'  },
  57: { emoji: '🌨️', label: 'Heavy Freezing Drizzle', bg: 'snowy' },
  61: { emoji: '🌧️', label: 'Light Rain',           bg: 'rainy'  },
  63: { emoji: '🌧️', label: 'Rain',                 bg: 'rainy'  },
  65: { emoji: '🌧️', label: 'Heavy Rain',           bg: 'rainy'  },
  66: { emoji: '🌨️', label: 'Freezing Rain',        bg: 'snowy'  },
  67: { emoji: '🌨️', label: 'Heavy Freezing Rain',  bg: 'snowy'  },
  71: { emoji: '❄️',  label: 'Light Snow',           bg: 'snowy'  },
  73: { emoji: '❄️',  label: 'Snow',                 bg: 'snowy'  },
  75: { emoji: '❄️',  label: 'Heavy Snow',           bg: 'snowy'  },
  77: { emoji: '🌨️', label: 'Snow Grains',          bg: 'snowy'  },
  80: { emoji: '🌦️', label: 'Rain Showers',         bg: 'rainy'  },
  81: { emoji: '🌧️', label: 'Heavy Showers',        bg: 'rainy'  },
  82: { emoji: '⛈️',  label: 'Violent Showers',      bg: 'storm'  },
  85: { emoji: '🌨️', label: 'Snow Showers',         bg: 'snowy'  },
  86: { emoji: '🌨️', label: 'Heavy Snow Showers',   bg: 'snowy'  },
  95: { emoji: '⛈️',  label: 'Thunderstorm',         bg: 'storm'  },
  96: { emoji: '⛈️',  label: 'Thunderstorm + Hail',  bg: 'storm'  },
  99: { emoji: '⛈️',  label: 'Violent Thunderstorm', bg: 'storm'  },
};

export const getWeatherInfo = (code) =>
  WEATHER_MAP[code] ?? { emoji: '🌍', label: 'Unknown', bg: 'cloudy' };

/* ── Geocoding ── */
export const geocodeCity = async (city) => {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`
  );
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error('City not found');
  return data.results[0];
};

/* ── Weather Fetch ── */
export const fetchWeather = async (lat, lon) => {
  const url = [
    `https://api.open-meteo.com/v1/forecast`,
    `?latitude=${lat}&longitude=${lon}`,
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,uv_index`,
    `&hourly=temperature_2m,precipitation_probability`,
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max`,
    `&timezone=auto&forecast_days=7`,
  ].join('');
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather fetch failed');
  return res.json();
};

/* ── Wind direction ── */
export const windDir = (deg) => {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
};

/* ── Format time ── */
export const fmtTime = (iso) => {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
};

export const fmtDay = (dateStr) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short' });
};
