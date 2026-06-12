const form = document.getElementById('weather-form');
const input = document.getElementById('city-input');
const weatherCard = document.getElementById('weather-card');
const statusMessage = document.getElementById('status-message');

const cityName = document.getElementById('city-name');
const dateLabel = document.getElementById('date-label');
const weatherIcon = document.getElementById('weather-icon');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const feelsLike = document.getElementById('feels-like');

function getWeatherIcon(code) {
  if (code === 0) return '☀️';
  if (code <= 3) return '🌤️';
  if (code <= 48) return '☁️';
  if (code <= 67) return '🌧️';
  if (code <= 77) return '🌨️';
  if (code <= 86) return '🌦️';
  return '⛈️';
}

function getWeatherDescription(code) {
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    80: 'Rain showers',
    81: 'Heavy rain showers',
    82: 'Violent rain showers',
    85: 'Snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Thunderstorm with heavy hail',
  };

  return map[code] || 'Current conditions';
}

async function fetchWeather(city) {
  statusMessage.textContent = 'Fetching live weather…';

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error('City not found. Please try another name.');
    }

    const place = geoData.results[0];
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`
    );
    const weatherData = await weatherRes.json();
    const current = weatherData.current;

    cityName.textContent = `${place.name}${place.admin1 ? `, ${place.admin1}` : ''}`;
    dateLabel.textContent = new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    weatherIcon.textContent = getWeatherIcon(current.weather_code);
    temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
    description.textContent = getWeatherDescription(current.weather_code);
    humidity.textContent = `${current.relative_humidity_2m}%`;
    wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;

    weatherCard.classList.remove('hidden');
    statusMessage.textContent = 'Weather updated successfully.';
  } catch (error) {
    weatherCard.classList.add('hidden');
    statusMessage.textContent = error.message || 'Unable to load weather right now.';
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const city = input.value.trim();
  if (!city) return;
  fetchWeather(city);
});

window.addEventListener('DOMContentLoaded', () => {
  statusMessage.textContent = 'Enter a city to see the latest weather.';
});
