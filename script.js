const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const REFRESH_TIME = 15 * 60 * 1000; // Open-Meteo updates the current weather every 15 minutes
const DEFAULT_PLACE = {
  id: 1277333,
  name: "Bengaluru",
  admin1: "Karnataka",
  country: "India",
  latitude: 12.97194,
  longitude: 77.59369,
};

// Open-Meteo sends the conditions as a number (weather_code).
// Each one maps to a label, a picture from animations.js and a sky theme from style.css.
const CONDITIONS = {
  0: { label: "Clear sky", icon: "sun", sky: "clear" },
  1: { label: "Mostly clear", icon: "sun-cloud", sky: "clear" },
  2: { label: "Partly cloudy", icon: "sun-cloud", sky: "clear" },
  3: { label: "Overcast", icon: "cloud", sky: "cloudy" },
  45: { label: "Fog", icon: "fog", sky: "fog" },
  48: { label: "Freezing fog", icon: "fog", sky: "fog" },
  51: { label: "Light drizzle", icon: "showers", sky: "rain" },
  53: { label: "Drizzle", icon: "showers", sky: "rain" },
  55: { label: "Heavy drizzle", icon: "rain", sky: "rain" },
  56: { label: "Light freezing drizzle", icon: "rain", sky: "rain" },
  57: { label: "Freezing drizzle", icon: "rain", sky: "rain" },
  61: { label: "Light rain", icon: "rain", sky: "rain" },
  63: { label: "Rain", icon: "rain", sky: "rain" },
  65: { label: "Heavy rain", icon: "rain", sky: "rain" },
  66: { label: "Light freezing rain", icon: "rain", sky: "rain" },
  67: { label: "Freezing rain", icon: "rain", sky: "rain" },
  71: { label: "Light snow", icon: "snow", sky: "snow" },
  73: { label: "Snow", icon: "snow", sky: "snow" },
  75: { label: "Heavy snow", icon: "snow", sky: "snow" },
  77: { label: "Snow grains", icon: "snow", sky: "snow" },
  80: { label: "Light showers", icon: "showers", sky: "rain" },
  81: { label: "Showers", icon: "rain", sky: "rain" },
  82: { label: "Heavy showers", icon: "rain", sky: "rain" },
  85: { label: "Snow showers", icon: "snow", sky: "snow" },
  86: { label: "Heavy snow showers", icon: "snow", sky: "snow" },
  95: { label: "Thunderstorm", icon: "storm", sky: "storm" },
  96: { label: "Thunderstorm with hail", icon: "storm", sky: "storm" },
  99: { label: "Thunderstorm with heavy hail", icon: "storm", sky: "storm" },
};
const UNKNOWN_CONDITION = { label: "Conditions unavailable", icon: "unknown", sky: "cloudy" };

const searchMessage = document.querySelector("#search-message");
const weatherSection = document.querySelector("#weather");
const saveButton = document.querySelector("#save-button");
const savedCitiesNav = document.querySelector("#saved-cities");
const unitButtons = document.querySelectorAll(".unit-button");

// ---------- Settings kept in this browser ----------

function readSetting(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`weathernow-${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeSetting(key, value) {
  try {
    localStorage.setItem(`weathernow-${key}`, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked. The page still works, it just won't remember.
  }
}

let unit = readSetting("unit", "C");
let savedCities = readSetting("cities", []);

// The place and weather on screen now.
let shownPlace = null;
let shownWeather = null;

// Goes up with every search, so a slow old reply can't replace a newer one.
let latestSearch = 0;
let lastLoaded = 0;

// ---------- Open-Meteo requests ----------

async function fetchJson(url, params) {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

// Turns a city name into a list of matching places with coordinates.
async function findPlaces(name, count) {
  const data = await fetchJson(GEOCODING_URL, { name, count, language: "en" });
  return data.results || [];
}

// Gets the weather for a place's coordinates. "past_days" adds yesterday, to compare with today.
function fetchForecast({ latitude, longitude }) {
  return fetchJson(FORECAST_URL, {
    latitude,
    longitude,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,visibility,dew_point_2m",
    hourly:
      "temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,is_day,wind_gusts_10m",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",
    past_days: 1,
    forecast_days: 7,
    timezone: "auto",
  });
}

// Air quality is an extra. If it fails, the rest of the page still works.
async function fetchAirQuality({ latitude, longitude }) {
  try {
    const data = await fetchJson(AIR_QUALITY_URL, { latitude, longitude, current: "us_aqi,pm2_5" });
    return data.current;
  } catch {
    return null;
  }
}

async function fetchWeather(place) {
  const [forecast, air] = await Promise.all([fetchForecast(place), fetchAirQuality(place)]);
  return { ...forecast, air };
}

// ---------- Saved cities ----------

function isSaved(place) {
  return savedCities.some((city) => city.id === place.id);
}

function showSavedCities() {
  const buttons = savedCities.map((city) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "saved-city";
    button.textContent = city.name;
    button.title = getRegion(city);
    if (city.id === shownPlace?.id) button.setAttribute("aria-current", "true");
    button.addEventListener("click", () => loadPlace(city));
    return button;
  });
  savedCitiesNav.replaceChildren(...buttons);
  savedCitiesNav.hidden = savedCities.length === 0;

  // "Your location" has no id, so it can't be saved.
  saveButton.hidden = !shownPlace?.id;
  if (shownPlace?.id) {
    const saved = isSaved(shownPlace);
    saveButton.setAttribute("aria-pressed", saved);
    saveButton.setAttribute("aria-label", `Save ${shownPlace.name}`);
    setText(".save-text", saved ? "Saved" : "Save");
  }
}

function toggleSaved() {
  if (isSaved(shownPlace)) {
    savedCities = savedCities.filter((city) => city.id !== shownPlace.id);
  } else {
    savedCities = [...savedCities, shownPlace];
  }
  writeSetting("cities", savedCities);
  showSavedCities();
}

// ---------- Loading a place ----------

// findPlace returns the place to show, or undefined if there isn't one.
async function load(label, findPlace) {
  latestSearch += 1;
  const thisSearch = latestSearch;
  searchMessage.textContent = `Loading weather for ${label}…`;

  try {
    const place = await findPlace();
    if (thisSearch !== latestSearch) return;

    if (!place) {
      searchMessage.textContent = `No city found for "${label}". Check the spelling and try again.`;
      return;
    }

    const weather = await fetchWeather(place);
    if (thisSearch !== latestSearch) return;

    // Keep only what the page needs, because this may be saved in the browser.
    const { id, name, admin1, country, latitude, longitude } = place;
    shownPlace = { id, name, admin1, country, latitude, longitude };
    shownWeather = weather;

    weatherSection.hidden = false;
    showSavedCities();
    showWeather(shownPlace, shownWeather, unit);
    showSky(shownWeather);
    resetScrolling();
    lastLoaded = Date.now();
    searchMessage.textContent = "";

    // Your exact location is never stored, only cities you choose.
    if (id) writeSetting("last-city", shownPlace);
  } catch (error) {
    if (thisSearch !== latestSearch) return;
    console.error(error);
    searchMessage.textContent = "Couldn't load the weather. Check your connection and try again.";
  }
}

function loadPlace(place) {
  return load(place.name, () => place);
}

function loadCity(name) {
  return load(name, async () => (await findPlaces(name, 1))[0]);
}

function showUnit() {
  unitButtons.forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.unit === unit);
  });
}

unitButtons.forEach((button) => {
  button.addEventListener("click", () => {
    unit = button.dataset.unit;
    writeSetting("unit", unit);
    showUnit();
    if (shownWeather) showWeather(shownPlace, shownWeather, unit);
  });
});

saveButton.addEventListener("click", toggleSaved);

// Quietly updates the weather every 15 minutes, and when you come back to the tab.
async function refresh() {
  if (document.hidden || !shownPlace || Date.now() - lastLoaded < REFRESH_TIME) return;
  const thisSearch = latestSearch;
  lastLoaded = Date.now();
  try {
    const weather = await fetchWeather(shownPlace);
    if (thisSearch !== latestSearch) return;
    shownWeather = weather;
    showWeather(shownPlace, shownWeather, unit);
    showSky(shownWeather);
  } catch (error) {
    console.error(error); // Keep showing the last weather. It tries again in 15 minutes.
  }
}

setInterval(refresh, 60 * 1000);
document.addEventListener("visibilitychange", refresh);

showUnit();
showSavedCities();
loadPlace(readSetting("last-city", DEFAULT_PLACE));
