import { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';
import {
  geocodeCity,
  fetchWeather,
  getWeatherInfo,
  windDir,
  fmtDay,
} from './weather';

/* ── Custom Cursor Hook ── */
function useCustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const move = (e) => setPosition({ x: e.clientX, y: e.clientY });
    const enter = () => setHidden(false);
    const leave = () => setHidden(true);
    
    // Add hover effect to interactive elements
    const handleMouseOver = (e) => {
      const target = e.target;
      if (target.tagName.toLowerCase() === 'button' || target.tagName.toLowerCase() === 'input' || target.closest('button')) {
        setHovering(true);
      }
    };
    const handleMouseOut = () => setHovering(false);

    const handleMouseMove = (e) => {
      move(e);
      // Fluid tracking
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      document.documentElement.style.setProperty('--mouse-x', x);
      document.documentElement.style.setProperty('--mouse-y', y);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseenter', enter);
    window.addEventListener('mouseleave', leave);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseenter', enter);
      window.removeEventListener('mouseleave', leave);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, []);

  return { position, hovering, hidden };
}

/* ── Scroll Reveal Hook ── */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add('visible'); obs.unobserve(el); } },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useReveal();
  return (
    <div ref={ref} className={`reveal ${delay ? `reveal-delay-${delay}` : ''} ${className}`}>
      {children}
    </div>
  );
}

/* ── Magnetic Button ── */
function MagneticButton({ children, ...props }) {
  const ref = useRef(null);
  
  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { width, height, left, top } = ref.current.getBoundingClientRect();
    const x = clientX - (left + width / 2);
    const y = clientY - (top + height / 2);
    ref.current.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
  };
  
  const handleMouseLeave = () => {
    ref.current.style.transform = `translate(0px, 0px)`;
  };

  return (
    <button 
      ref={ref} 
      className="magnetic-btn" 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {children}
    </button>
  );
}

/* ── Split Text ── */
function SplitText({ text }) {
  const ref = useReveal();
  const words = text.split(' ');
  
  return (
    <div ref={ref} className="split-text">
      {words.map((word, i) => (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', marginRight: '0.25em' }}>
          <span className="char" style={{ transitionDelay: `${i * 0.1}s` }}>
            {word}
          </span>
        </span>
      ))}
    </div>
  );
}

/* ── Weather Particle Effects ── */
function WeatherEffects({ mood }) {
  if (mood === 'rainy' || mood === 'storm') {
    return (
      <div className="weather-overlay rain">
        {Array.from({ length: 120 }).map((_, i) => (
          <div 
            key={i} 
            className="drop" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              animationDelay: `-${Math.random() * 2}s`,
              animationDuration: `${0.3 + Math.random() * 0.3}s` 
            }} 
          />
        ))}
      </div>
    );
  }
  if (mood === 'snowy') {
    return (
      <div className="weather-overlay snow">
        {Array.from({ length: 150 }).map((_, i) => (
          <div 
            key={i} 
            className="flake" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              animationDelay: `-${Math.random() * 10}s`,
              animationDuration: `${4 + Math.random() * 4}s`,
              width: `${Math.random() * 6 + 4}px`,
              height: `${Math.random() * 6 + 4}px`,
              filter: `blur(${Math.random() * 2}px)`
            }} 
          />
        ))}
      </div>
    );
  }
  if (mood === 'sunny') {
    return (
      <div className="weather-overlay sunny">
        <div className="sun-flare" />
        {Array.from({ length: 40 }).map((_, i) => (
          <div 
            key={i} 
            className="dust" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              animationDelay: `-${Math.random() * 20}s`,
              animationDuration: `${10 + Math.random() * 20}s`,
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`
            }} 
          />
        ))}
      </div>
    );
  }
  if (mood === 'cloudy') {
    return (
      <div className="weather-overlay cloudy">
        {Array.from({ length: 15 }).map((_, i) => (
          <div 
            key={i} 
            className="fog-drift" 
            style={{ 
              top: `${Math.random() * 100}%`,
              animationDelay: `-${Math.random() * 60}s`,
              animationDuration: `${40 + Math.random() * 60}s`,
              transform: `scale(${1 + Math.random() * 2})`
            }} 
          />
        ))}
      </div>
    );
  }
  return null;
}

export default function App() {
  const [query, setQuery]     = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [city, setCity]       = useState(null);
  const [weather, setWeather] = useState(null);
  const [clock, setClock]     = useState(new Date());

  const { position, hovering, hidden } = useCustomCursor();

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const search = useCallback(async (name) => {
    setLoading(true);
    setError(null);
    try {
      const loc = await geocodeCity(name);
      const data = await fetchWeather(loc.latitude, loc.longitude);
      setCity(loc);
      setWeather(data);
    } catch {
      setError('City not found');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { search('Thrissur'); }, [search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) search(query.trim());
  };

  const cur = weather?.current;
  const info = cur ? getWeatherInfo(cur.weather_code) : null;

  /* Daily */
  const daily = weather ? weather.daily.time.map((d, i) => ({
    day: i === 0 ? 'Today' : fmtDay(d),
    emoji: getWeatherInfo(weather.daily.weather_code[i]).emoji,
    hi: Math.round(weather.daily.temperature_2m_max[i]),
    lo: Math.round(weather.daily.temperature_2m_min[i]),
  })) : [];

  /* Marquee items */
  const marqueeItems = cur ? [
    { text: `FEEL THE ATMOSPHERE` },
    { text: `TEMPERATURE ${Math.round(cur.temperature_2m)}°C` },
    { text: `HUMIDITY ${cur.relative_humidity_2m}%` },
    { text: `WIND ${cur.wind_speed_10m} KM/H` },
  ] : [];

  return (
    <>
      <div 
        className={`custom-cursor ${hovering ? 'hovering' : ''} ${hidden ? 'hidden' : ''}`}
        style={{ left: `${position.x}px`, top: `${position.y}px` }}
      />
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <filter id="goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="30" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -15" result="goo" />
          <feBlend in="SourceGraphic" in2="goo" />
        </filter>
      </svg>
      <div className={`weather-bg ${info ? `mood-bg-${info.bg}` : ''}`}>
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
        <div className="cloud cloud-3" />
        <div className="cloud-cursor" />
      </div>

      <WeatherEffects mood={info?.bg} />

      <div className="app">

        {/* ── Top Bar ── */}
        <nav className="topbar">
          <div className="brand">
            <span className="brand-dot" />
            ATMOSPHERE
          </div>
          <div className="topbar-right">
            <span className="nav-date">
              {clock.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </nav>

        {/* ── Hero ── */}
        <section className="hero">
          <Reveal>
            <div className="hero-label"><span className="dot" /> WEATHER INTELLIGENCE</div>
          </Reveal>
          <h1>
            <SplitText text="FEEL BEFORE YOU SEE" />
          </h1>
          <Reveal delay={2}>
            <form className="search-wrap" onSubmit={handleSubmit}>
              <div className="search-box">
                <input
                  id="city-search"
                  type="text"
                  placeholder="Enter a city name..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                />
                <MagneticButton type="submit">Discover</MagneticButton>
              </div>
            </form>
          </Reveal>
        </section>

        {/* ── Loading ── */}
        {loading && (
          <div className="loader-section">
            <div className="loader-ring" />
            <span>Processing data streams</span>
          </div>
        )}

        {/* ── Error ── */}
        {error && !loading && (
          <Reveal>
            <div className="error-box">
              <div className="e-icon">😕</div>
              <h3>Void Signal</h3>
              <p>We couldn't locate that coordinate. Please adjust your input.</p>
            </div>
          </Reveal>
        )}

        {/* ── Weather Content ── */}
        {!loading && !error && cur && (
          <>
            {/* Hero Weather Card */}
            <Reveal>
              <div className={`weather-hero mood-${info.bg}`}>
                <div className="wh-top">
                  <div className="wh-location">
                    <h2>{city.name}</h2>
                    <div className="wh-region">
                      {[city.admin1, city.country].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <div className="wh-temp-block">
                    <div className="wh-temp">{Math.round(cur.temperature_2m)}°</div>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Marquee */}
            <Reveal delay={1}>
              <div className="marquee-wrap">
                <div className="marquee-track">
                  {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((m, i) => (
                    <span className="marquee-item" key={i}>
                      {m.text}
                      <span className="m-sep" />
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Detail Cards */}
            <Reveal>
              <div className="section-head">
                <span className="sh-label">Metrics</span>
                <div className="sh-line" />
              </div>
            </Reveal>

            <div className="detail-grid">
              {[
                { label: 'Humidity',    value: <>{cur.relative_humidity_2m}<small>%</small></> },
                { label: 'Wind Speed',  value: <>{cur.wind_speed_10m} <small>km/h</small></> },
                { label: 'Pressure',    value: <>{Math.round(cur.surface_pressure)} <small>hPa</small></> },
                { label: 'Visibility',  value: <>{(cur.visibility / 1000).toFixed(1)} <small>km</small></> },
                { label: 'UV Index',    value: cur.uv_index },
                { label: 'Condition',   value: info.label },
              ].map((d, i) => (
                <Reveal key={i} delay={Math.min(i, 4)}>
                  <div className="detail-card">
                    <div className="dc-label">{d.label}</div>
                    <div className="dc-value">{d.value}</div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* 7-Day */}
            <Reveal>
              <div className="section-head">
                <span className="sh-label">Forecast</span>
                <div className="sh-line" />
              </div>
            </Reveal>
            <Reveal delay={1}>
              <div className="forecast-list">
                {daily.map((d, i) => (
                  <div className="f-card" key={i}>
                    <span className="fc-day">{d.day}</span>
                    <span className="fc-emoji">{d.emoji}</span>
                    <div className="fc-temps">
                      <span className="fc-hi">{d.hi}°</span>
                      <span className="fc-lo">{d.lo}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </>
        )}
      </div>
    </>
  );
}
