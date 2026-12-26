const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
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
const forecastRow = document.querySelector(".forecast-row");
const hourlyRow = document.querySelector(".hourly-row");
const saveButton = document.querySelector("#save-button");
const savedCitiesNav = document.querySelector("#saved-cities");
const unitButtons = document.querySelectorAll(".unit-button");
const cardTemplate = document.querySelector("#forecast-card-template");
const hourTemplate = document.querySelector("#hour-template");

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

// ---------- Small helpers ----------

function getCondition(code) {
  return CONDITIONS[code] || UNKNOWN_CONDITION;
}

// After dark, swap pictures that show the sun.
function getIcon(condition, isDay) {
  if (isDay) return condition.icon;
  if (condition.icon === "showers") return "rain";
  return condition.icon.replace("sun", "moon");
}

function setText(selector, text) {
  document.querySelector(selector).textContent = text;
}

// The API always sends Celsius, so switching units doesn't need a new request.
function formatDegrees(celsius) {
  const value = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°`;
}

function getRegion(place) {
  return [place.admin1, place.country].filter(Boolean).join(", ");
}

function labelIcon(element, condition, icon) {
  drawIcon(element, icon);
  element.title = condition.label;
  element.setAttribute("aria-label", condition.label);
}

function describeUv(index) {
  if (index < 3) return "Low";
  if (index < 6) return "Moderate";
  if (index < 8) return "High";
  if (index < 11) return "Very high";
  return "Extreme";
}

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

// Gets the weather for a place's coordinates.
function fetchWeather(place) {
  return fetchJson(FORECAST_URL, {
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",
    forecast_hours: 24,
    timezone: "auto",
  });
}

// ---------- Drawing the page ----------

function showCurrent(place, current) {
  const condition = getCondition(current.weather_code);

  setText(".current-city", place.name);
  setText(".current-region", getRegion(place));
  setText(".current-temp", formatDegrees(current.temperature_2m) + unit);
  setText(".current-condition", condition.label);
  setText(".current-feels-like", formatDegrees(current.apparent_temperature) + unit);
  setText(".current-humidity", `${current.relative_humidity_2m}%`);
  setText(".current-wind", `${Math.round(current.wind_speed_10m)} km/h`);

  // current.time is already the local time in that city.
  const date = new Date(current.time);
  const day = date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  setText(".current-date", `${day}, ${current.time.slice(11)} local time`);
}

function showSky(current) {
  const condition = getCondition(current.weather_code);
  const isDay = Boolean(current.is_day);
  const sky = condition.sky === "clear" && !isDay ? "night" : condition.sky;

  document.body.dataset.sky = sky;
  drawSky(sky);
  drawScene(document.querySelector(".current-scene"), {
    sky,
    icon: getIcon(condition, isDay),
    temperature: current.temperature_2m,
    isDay,
  });
}

function showHourly(hourly, current) {
  // The first hour uses the live reading, so it matches the big temperature.
  const now = { temperature: current.temperature_2m, code: current.weather_code, isDay: current.is_day };

  const hours = hourly.time.map((time, index) => {
    const hour = hourTemplate.content.cloneNode(true);
    const { temperature, code, isDay } =
      index === 0
        ? now
        : { temperature: hourly.temperature_2m[index], code: hourly.weather_code[index], isDay: hourly.is_day[index] };
    const condition = getCondition(code);

    hour.querySelector(".hour-time").textContent = index === 0 ? "Now" : time.slice(11);
    labelIcon(hour.querySelector(".hour-icon"), condition, getIcon(condition, isDay));
    hour.querySelector(".hour-temp").textContent = formatDegrees(temperature);
    hour.querySelector(".rain-value").textContent = `${hourly.precipitation_probability[index] ?? 0}%`;
    return hour;
  });

  hourlyRow.replaceChildren(...hours);
}

function showForecast(daily) {
  // Every bar shares one scale: the coldest and warmest temperatures of the week.
  const weekMin = Math.min(...daily.temperature_2m_min);
  const weekMax = Math.max(...daily.temperature_2m_max);
  const weekRange = weekMax - weekMin || 1;

  const cards = daily.time.map((date, index) => {
    const card = cardTemplate.content.cloneNode(true);
    const condition = getCondition(daily.weather_code[index]);
    const max = daily.temperature_2m_max[index];
    const min = daily.temperature_2m_min[index];
    const weekday = new Date(`${date}T00:00`).toLocaleDateString("en-GB", { weekday: "short" });

    card.querySelector(".forecast-day").textContent = index === 0 ? "Today" : weekday;
    labelIcon(card.querySelector(".forecast-icon"), condition, condition.icon);
    card.querySelector(".max-value").textContent = formatDegrees(max);
    card.querySelector(".min-value").textContent = formatDegrees(min);

    const bar = card.querySelector(".forecast-bar");
    bar.style.top = `${((weekMax - max) / weekRange) * 100}%`;
    bar.style.bottom = `${((min - weekMin) / weekRange) * 100}%`;

    return card;
  });

  forecastRow.replaceChildren(...cards);
}

function showDetails(daily) {
  const uv = daily.uv_index_max[0];
  const sunrise = daily.sunrise[0];
  const sunset = daily.sunset[0];
  // Near the poles the sun may not rise or set at all.
  const hasSunrise = sunrise < sunset;

  setText(".detail-rain", `${daily.precipitation_probability_max[0] ?? 0}%`);
  setText(".detail-uv", uv === null ? "Not available" : `${Math.round(uv)} ${describeUv(Math.round(uv))}`);
  setText(".detail-sunrise", hasSunrise ? sunrise.slice(11) : "None today");
  setText(".detail-sunset", hasSunrise ? sunset.slice(11) : "None today");
}

function showTemperatures() {
  showCurrent(shownPlace, shownWeather.current);
  showHourly(shownWeather.hourly, shownWeather.current);
  showForecast(shownWeather.daily);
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

    showTemperatures();
    showDetails(weather.daily);
    showSky(weather.current);
    showSavedCities();
    weatherSection.hidden = false;
    hourlyRow.scrollLeft = 0;
    forecastRow.scrollLeft = 0;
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
    if (shownWeather) showTemperatures();
  });
});

saveButton.addEventListener("click", toggleSaved);

showUnit();
showSavedCities();
loadPlace(readSetting("last-city", DEFAULT_PLACE));
