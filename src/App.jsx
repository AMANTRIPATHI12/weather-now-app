import React, { useState } from "react";
import { motion } from "framer-motion";

// Map Open-Meteo weather codes to icons & descriptions
const weatherIcons = {
  0: { icon: "☀️", desc: "Clear Sky" },
  1: { icon: "🌤️", desc: "Mainly Clear" },
  2: { icon: "⛅", desc: "Partly Cloudy" },
  3: { icon: "☁️", desc: "Overcast" },
  45: { icon: "🌫️", desc: "Fog" },
  48: { icon: "🌫️", desc: "Depositing Rime Fog" },
  51: { icon: "🌦️", desc: "Light Drizzle" },
  61: { icon: "🌧️", desc: "Rain Showers" },
  71: { icon: "❄️", desc: "Snowfall" },
  80: { icon: "🌦️", desc: "Rain Showers" },
  95: { icon: "⛈️", desc: "Thunderstorm" },
};

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      setError(null);
      setWeather(null);

      // Step 1: Get city coordinates
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found. Try another one.");
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2: Fetch weather data
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      setWeather({
        city: name,
        country: country,
        temperature: weatherData.current_weather.temperature,
        windspeed: weatherData.current_weather.windspeed,
        weathercode: weatherData.current_weather.weathercode,
      });

      setLoading(false);
    } catch (err) {
      setError("Failed to fetch weather.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 via-black to-indigo-900 text-white px-4">
      <motion.h1
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-4xl font-extrabold mb-6 drop-shadow-lg"
      >
        🌤️ Weather Now
      </motion.h1>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="flex gap-2 mb-6 w-full max-w-md"
      >
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="flex-grow px-4 py-2 rounded-xl bg-white/80 text-black placeholder-gray-600 shadow-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <button
          onClick={fetchWeather}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 px-5 py-2 rounded-xl font-semibold shadow-lg text-white transition-transform transform hover:scale-105 hover:shadow-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          Search
        </button>

      </motion.div>

      {loading && <p className="text-lg animate-pulse">Fetching weather...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {weather && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="backdrop-blur-lg bg-white/10 border border-white/20 text-white rounded-2xl shadow-2xl p-8 mt-4 w-full max-w-sm text-center"
        >
          <div className="text-6xl mb-3">
            {weatherIcons[weather.weathercode]?.icon || "❓"}
          </div>
          <h2 className="text-2xl font-bold mb-1">
            {weather.city}, {weather.country}
          </h2>
          <p className="text-xl font-semibold mb-2">
            {weather.temperature}°C
          </p>
          <p className="text-gray-200 mb-1">
            {weatherIcons[weather.weathercode]?.desc || "Unknown"}
          </p>
          <p className="text-gray-400">💨 Wind: {weather.windspeed} km/h</p>
        </motion.div>
      )}
    </div>
  );
}

export default App;
