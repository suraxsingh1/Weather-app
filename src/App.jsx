import React, { useState, useEffect } from 'react';
import './App.css';

// Helper function to get a weather icon based on the weather code from the API
const getWeatherIcon = (code) => {
  switch (code) {
    case 0: return '☀️'; // Clear sky
    case 1: case 2: case 3: return '⛅️'; // Mainly clear, partly cloudy, and overcast
    case 45: case 48: return '🌫️'; // Fog
    case 51: case 53: case 55: return '💧'; // Drizzle
    case 61: case 63: case 65: return '🌧️'; // Rain
    case 66: case 67: return '🥶'; // Freezing Rain
    case 71: case 73: case 75: return '🌨️'; // Snowfall
    case 80: case 81: case 82: return '🌦️'; // Rain showers
    case 95: case 96: case 99: return '⛈️'; // Thunderstorm
    default: return '🌡️';
  }
};

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // The main function to fetch weather, now accepts latitude and longitude
  const fetchWeather = async (latitude, longitude, nameOverride = null) => {
    setLoading(true);
    setError('');
    setWeather(null);
    try {
      const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relativehumidity_2m,apparent_temperature,weathercode,windspeed_10m`;
      const response = await fetch(apiUrl);
      const data = await response.json();

      const weatherData = {
        name: nameOverride || 'Current Location',
        temperature: data.current.temperature_2m,
        feelsLike: data.current.apparent_temperature,
        humidity: data.current.relativehumidity_2m,
        windspeed: data.current.windspeed_10m,
        icon: getWeatherIcon(data.current.weathercode),
      };
      setWeather(weatherData);

    } catch (err) {
      setError('Failed to fetch weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Function to handle search by city name
  const handleSearch = async () => {
    if (!city) {
      setError('Please enter a city name.');
      return;
    }
    setLoading(true);
    setError('');
    setWeather(null);
    try {
      const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
      const geoData = await geoResponse.json();
      if (!geoData.results) throw new Error('City not found.');

      const { latitude, longitude, name } = geoData.results[0];
      fetchWeather(latitude, longitude, name); // Use the main fetch function

    } catch (err) {
      setError('City not found. Please check the spelling.');
      setLoading(false);
    }
  };

  // Function to handle search when "Enter" is pressed
  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  // Function to get weather for user's current location
  const handleGeoLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        fetchWeather(latitude, longitude);
      }, () => {
        setError('Unable to retrieve your location. Please grant permission.');
      });
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Weather Now 🌦️</h1>
      </header>
      <main>
        <div className="search-container">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter city name..."
          />
          <button onClick={handleSearch} disabled={loading}>
            {loading ? '...' : 'Search'}
          </button>
        </div>
        <div className="separator">or</div>
        <button onClick={handleGeoLocation} className="location-btn">
          Use My Location 📍
        </button>

        <div className="weather-display">
          {loading && <p>Loading...</p>}
          {error && <p className="error-message">{error}</p>}
          {weather && (
            <div className="weather-info">
              <h2>{weather.name}</h2>
              <div className="weather-icon">{weather.icon}</div>
              <p><strong>Temperature:</strong> {weather.temperature}°C</p>
              <p><strong>Feels Like:</strong> {weather.feelsLike}°C</p>
              <p><strong>Humidity:</strong> {weather.humidity}%</p>
              <p><strong>Wind Speed:</strong> {weather.windspeed} km/h</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;