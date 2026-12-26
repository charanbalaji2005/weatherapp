// Puts the weather on the page: the big temperature, the panels and the tiles.
// script.js calls showWeather() and showSky() after it has loaded the data.

const hourTemplate = document.querySelector("#hour-template");
const cardTemplate = document.querySelector("#forecast-card-template");
const hourlyRow = document.querySelector(".hourly-row");
const rainRow = document.querySelector(".rain-row");
const alertsPanel = document.querySelector("#alerts");

const YESTERDAY = 0;
const TODAY = 1; // the daily lists start with yesterday
const HOURS_SHOWN = 24;
const COMPASS_POINTS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

let shownUnit = "C";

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
  const value = shownUnit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°`;
}

function getRegion(place) {
  return [place.admin1, place.country].filter(Boolean).join(", ");
}

function labelIcon(element, label, icon) {
  drawIcon(element, icon);
  element.title = label;
  element.setAttribute("aria-label", label);
}

function getClock(time) {
  return time.slice(11, 16);
}

function toMinutes(time) {
  return Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16));
}

// Finds the label for a number, such as the UV index, from a list of upper limits.
function findLabel(value, labels) {
  return labels.find(([limit]) => value <= limit)[1];
}


// Turns the API's separate lists into one object per hour, starting from now.
function getNextHours({ hourly, current }) {
  const start = Math.max(0, hourly.time.indexOf(`${current.time.slice(0, 13)}:00`));
  const hours = hourly.time.slice(start, start + HOURS_SHOWN).map((time, i) => ({
    time,
    label: getClock(time),
    temperature: hourly.temperature_2m[start + i],
    feelsLike: hourly.apparent_temperature[start + i],
    rainChance: hourly.precipitation_probability[start + i] ?? 0,
    rain: hourly.precipitation[start + i] ?? 0,
    gusts: hourly.wind_gusts_10m[start + i] ?? 0,
    code: hourly.weather_code[start + i],
    isDay: hourly.is_day[start + i],
  }));

  // The first hour uses the live reading, so it matches the big temperature.
  Object.assign(hours[0], {
    label: "Now",
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    code: current.weather_code,
    isDay: current.is_day,
  });
  return hours;
}

function findMostCommon(codes) {
  const count = (code) => codes.filter((other) => other === code).length;
  return codes.reduce((best, code) => (count(code) > count(best) ? code : best));
}

// The API's code for a day is its worst hour, so one cloudy hour makes a sunny day "Overcast".
// Keep that for rain, snow and storms, and use the most common daytime weather for dry days.
function getDayCode({ daily, hourly }, i) {
  if (daily.weather_code[i] >= 51) return daily.weather_code[i];
  const daytime = hourly.weather_code.filter((_, hour) => hourly.time[hour].startsWith(daily.time[i]) && hourly.is_day[hour]);
  return daytime.length > 0 ? findMostCommon(daytime) : daily.weather_code[i];
}

// ---------- The big temperature ----------

function showCurrent(place, { current, daily }) {
  const day = new Date(`${current.time.slice(0, 10)}T00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

  setText(".current-city", place.name);
  setText(".current-region", getRegion(place));
  setText(".current-temp", formatDegrees(current.temperature_2m));
  setText(".current-condition", getCondition(current.weather_code).label);
  setText(".current-range", `↑ ${formatDegrees(daily.temperature_2m_max[TODAY])} / ↓ ${formatDegrees(daily.temperature_2m_min[TODAY])}`);
  setText(".current-feels-like", formatDegrees(current.apparent_temperature));
  setText(".current-date", `${day}, ${getClock(current.time)} local time`);
}

// ---------- Heads-up messages ----------

function findAlerts(hours, daily, air) {
  const alerts = [];
  const hottest = hours.reduce((a, b) => (b.feelsLike > a.feelsLike ? b : a));
  const coldest = hours.reduce((a, b) => (b.feelsLike < a.feelsLike ? b : a));
  const windiest = hours.reduce((a, b) => (b.gusts > a.gusts ? b : a));
  const storm = hours.find((hour) => getCondition(hour.code).sky === "storm");
  const totalRain = hours.reduce((total, hour) => total + hour.rain, 0);
  const when = (hour) => (hour.label === "Now" ? "now" : `around ${hour.label}`);

  if (storm) alerts.push(`Thunderstorms possible ${when(storm)}`);
  if (hottest.feelsLike >= 40) alerts.push(`Extreme heat, feeling like ${formatDegrees(hottest.feelsLike)} ${when(hottest)}`);
  if (coldest.feelsLike <= -10) alerts.push(`Severe cold, feeling like ${formatDegrees(coldest.feelsLike)} ${when(coldest)}`);
  if (totalRain >= 50) alerts.push(`Heavy rain, about ${Math.round(totalRain)} mm in the next 24 hours`);
  if (windiest.gusts >= 70) alerts.push(`Strong gusts up to ${Math.round(windiest.gusts)} km/h ${when(windiest)}`);
  if (daily.uv_index_max[TODAY] >= 11) alerts.push("Extreme UV today. Cover up and use sunscreen");
  if (air?.us_aqi > 150) alerts.push("Unhealthy air. Limit time outdoors");
  return alerts;
}

function showAlerts(alerts) {
  const items = alerts.map((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  });
  document.querySelector(".alert-list").replaceChildren(...items);
  alertsPanel.hidden = alerts.length === 0;
}

// ---------- Next 24 hours ----------

function showSummary(hours, daily) {
  const mostly = getCondition(findMostCommon(hours.slice(0, 12).map((hour) => hour.code))).label;
  const high = formatDegrees(daily.temperature_2m_max[TODAY]);
  const low = formatDegrees(daily.temperature_2m_min[TODAY]);
  const wetHour = hours.find((hour) => hour.rainChance >= 50);
  let rain = "";
  if (wetHour) rain = wetHour.label === "Now" ? " Rain or snow is likely now." : ` Rain or snow is likely from ${wetHour.label}.`;
  setText(".summary", `${mostly} over the next 12 hours. Today's high is ${high} and the low is ${low}.${rain}`);
}

function showHourly(hours, daily) {
  // Slot sunrise and sunset in between the hours.
  const end = hours[hours.length - 1].time;
  const start = hours[1].time;
  const sunTimes = [
    ...daily.sunrise.map((time) => ({ time, label: getClock(time), sun: "Sunrise" })),
    ...daily.sunset.map((time) => ({ time, label: getClock(time), sun: "Sunset" })),
  ].filter(({ time }, i, list) => time > start && time < end && list.findIndex((other) => other.time === time) === i);
  const columns = [...hours, ...sunTimes].sort((a, b) => (a.time < b.time ? -1 : 1));

  const temperatures = hours.map((hour) => hour.temperature);
  const warmest = Math.max(...temperatures);
  const range = warmest - Math.min(...temperatures) || 1;
  const points = [];

  const cells = columns.map((column, i) => {
    const cell = hourTemplate.content.cloneNode(true);
    const point = cell.querySelector(".hour-point");
    cell.querySelector(".hour-time").textContent = column.label;

    if (column.sun) {
      labelIcon(cell.querySelector(".hour-icon"), column.sun, column.sun.toLowerCase());
      cell.querySelector(".hour-temp").textContent = column.sun;
      cell.querySelector(".hour").classList.add("hour-sun");
      cell.querySelector(".hour-rain").remove();
      return cell;
    }

    const condition = getCondition(column.code);
    labelIcon(cell.querySelector(".hour-icon"), condition.label, getIcon(condition, column.isDay));
    cell.querySelector(".hour-temp").textContent = formatDegrees(column.temperature);
    cell.querySelector(".rain-value").textContent = `${column.rainChance}%`;

    // Warmest sits at 15% from the top of the curve area and coldest at 85%.
    const y = 15 + ((warmest - column.temperature) / range) * 70;
    point.style.setProperty("--y", `${y}%`);
    points.push([((i + 0.5) / columns.length) * 100, y]);
    return cell;
  });

  const curve = document.createElement("div");
  curve.className = "hour-curve";
  curve.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${drawCurve(points)}"/></svg>`;

  const strip = document.createElement("div");
  strip.className = "strip";
  strip.append(...cells, curve);
  hourlyRow.replaceChildren(strip);
}

// Joins the points with a smooth line.
function drawCurve(points) {
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const [lastX, lastY] = points[i - 1];
      const middle = (lastX + x) / 2;
      return `C${middle} ${lastY} ${middle} ${y} ${x} ${y}`;
    })
    .join("");
}

function showRain(hours) {
  const most = Math.max(...hours.map((hour) => hour.rain));
  const isDry = most < 0.1;
  rainRow.hidden = isDry;
  document.querySelector(".rain-empty").hidden = !isDry;

  const strip = document.createElement("div");
  strip.className = "strip";
  strip.append(
    ...hours.map((hour, i) => {
      const column = document.createElement("div");
      column.className = "rain-hour";
      column.innerHTML = `<p class="hour-time"></p><div class="rain-track" aria-hidden="true"><div class="rain-bar"></div></div><p class="rain-amount"></p>`;
      column.querySelector(".hour-time").textContent = hour.label;
      column.querySelector(".rain-amount").textContent = hour.rain.toFixed(1);
      const bar = column.querySelector(".rain-bar");
      // Light rain keeps short bars: the scale always reaches at least 2 mm.
      bar.style.height = `${(hour.rain / Math.max(most, 2)) * 100}%`;
      bar.style.animationDelay = `${i * 40}ms`;
      return column;
    })
  );
  rainRow.replaceChildren(strip);
}

// ---------- Days ----------

function showComparison(daily) {
  const difference = daily.temperature_2m_max[TODAY] - daily.temperature_2m_max[YESTERDAY];
  const degrees = Math.round(Math.abs(difference) * (shownUnit === "F" ? 9 / 5 : 1));
  const direction = difference > 0 ? "warmer" : "cooler";

  if (degrees === 0) {
    setText(".compare-text", "The high is about the same as yesterday");
    setText(".compare-value", "=");
    return;
  }
  setText(".compare-text", `The high is ${degrees < 4 ? "a little" : "much"} ${direction} than yesterday`);
  setText(".compare-value", `${degrees}° ${difference > 0 ? "↑" : "↓"}`);
}

function showForecast(weather) {
  const { daily, hourly } = weather;
  // Every bar shares one scale: the coldest and warmest temperatures in the list.
  const coldest = Math.min(...daily.temperature_2m_min);
  const warmest = Math.max(...daily.temperature_2m_max);
  const range = warmest - coldest || 1;

  const cards = daily.time.map((date, i) => {
    const card = cardTemplate.content.cloneNode(true);
    const max = daily.temperature_2m_max[i];
    const min = daily.temperature_2m_min[i];
    const weekday = new Date(`${date}T00:00`).toLocaleDateString("en-GB", { weekday: "long" });
    const day = getCondition(getDayCode(weather, i));
    const night = getCondition(hourly.weather_code[hourly.time.indexOf(`${date}T22:00`)]);

    card.querySelector(".forecast-day").textContent = i === YESTERDAY ? "Yesterday" : i === TODAY ? "Today" : weekday;
    card.querySelector(".forecast-card").classList.toggle("is-past", i === YESTERDAY);
    labelIcon(card.querySelector(".day-icon"), day.label, day.icon);
    labelIcon(card.querySelector(".night-icon"), `${night.label} at night`, getIcon(night, false));
    card.querySelector(".max-value").textContent = formatDegrees(max);
    card.querySelector(".min-value").textContent = formatDegrees(min);

    if (i === YESTERDAY) {
      card.querySelector(".forecast-rain").replaceChildren();
    } else {
      card.querySelector(".rain-value").textContent = `${daily.precipitation_probability_max[i] ?? 0}%`;
    }

    const bar = card.querySelector(".forecast-bar");
    bar.style.left = `${((min - coldest) / range) * 100}%`;
    bar.style.right = `${((warmest - max) / range) * 100}%`;
    return card;
  });

  document.querySelector(".forecast-list").replaceChildren(...cards);
}

// ---------- Tiles ----------

function moveDot(selector, share) {
  const dot = document.querySelector(selector);
  dot.parentElement.hidden = share === null;
  if (share !== null) dot.style.left = `${Math.min(1, share) * 100}%`;
}

function showUv(uvIndex) {
  const uv = uvIndex === null ? null : Math.round(uvIndex);
  setText(".tile-uv", uv ?? "–");
  setText(".tile-uv-note", uv === null ? "Not available" : `${findLabel(uv, [[2, "Low"], [5, "Moderate"], [7, "High"], [10, "Very high"], [Infinity, "Extreme"]])} at its peak today`);
  moveDot(".uv-dot", uv === null ? null : uv / 12);
}

function showAirQuality(air) {
  const aqi = air?.us_aqi ?? null;
  setText(".tile-air", aqi ?? "–");
  setText(
    ".tile-air-note",
    aqi === null
      ? "Not available"
      : findLabel(aqi, [[50, "Good"], [100, "Moderate"], [150, "Unhealthy for sensitive groups"], [200, "Unhealthy"], [300, "Very unhealthy"], [Infinity, "Hazardous"]])
  );
  moveDot(".air-dot", aqi === null ? null : aqi / 300);
}

function showSun({ current, daily }) {
  const sunrise = daily.sunrise[TODAY];
  const sunset = daily.sunset[TODAY];
  // Near the poles the sun may not rise or set at all.
  const hasSunrise = sunrise < sunset;
  const sun = document.querySelector(".sun-now");

  setText(".tile-sunrise", hasSunrise ? getClock(sunrise) : "No sunrise today");
  setText(".tile-sunset", hasSunrise ? getClock(sunset) : "");

  const share = hasSunrise ? (toMinutes(current.time) - toMinutes(sunrise)) / (toMinutes(sunset) - toMinutes(sunrise)) : -1;
  const isUp = share >= 0 && share <= 1;
  sun.style.display = isUp ? "" : "none";
  if (isUp) {
    sun.setAttribute("cx", 100 - Math.cos(share * Math.PI) * 85);
    sun.setAttribute("cy", 82 - Math.sin(share * Math.PI) * 72);
  }
}

function showMoon(date, latitude) {
  // Days since a known new moon, divided by the length of a moon cycle.
  const days = (new Date(`${date}T12:00Z`) - new Date("2000-01-06T18:14Z")) / 86400000;
  const phase = (days / 29.530588853) % 1;
  const lit = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  const names = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
  setText(".tile-moon-note", `${names[Math.round(phase * 8) % 8]}, ${Math.round(lit * 100)}% lit`);

  // The lit part is a half circle joined to a curve that swells or shrinks.
  const isWaxing = phase < 0.5;
  const bulge = Math.abs(1 - 2 * lit) * 26;
  const curveSide = lit > 0.5 ? 1 : 0;
  const picture = document.querySelector(".moon-lit");
  picture.setAttribute("d", `M30 4A26 26 0 0 1 30 56A${bulge} 26 0 0 ${curveSide} 30 4Z`);
  // It lights from the right while growing in the north, and the other way round in the south.
  picture.setAttribute("transform", isWaxing === latitude >= 0 ? "" : "rotate(180 30 30)");
}

function showTiles(place, weather) {
  const { current, daily, air } = weather;
  const from = COMPASS_POINTS[Math.round(current.wind_direction_10m / 45) % 8];
  const kilometres = current.visibility === null ? null : current.visibility / 1000;

  showUv(daily.uv_index_max[TODAY]);
  showAirQuality(air);
  setText(".tile-wind", `${Math.round(current.wind_speed_10m)} km/h`);
  setText(".tile-wind-note", `From the ${from}, gusts ${Math.round(current.wind_gusts_10m)} km/h`);
  // The arrow points the way the wind is blowing.
  document.querySelector(".compass-arrow").style.transform = `rotate(${current.wind_direction_10m + 180}deg)`;
  setText(".tile-humidity", `${current.relative_humidity_2m}%`);
  setText(".tile-humidity-note", `Dew point ${formatDegrees(current.dew_point_2m)}`);
  setText(".tile-pressure", `${Math.round(current.pressure_msl)} hPa`);
  setText(".tile-visibility", kilometres === null ? "–" : `${kilometres < 10 ? kilometres.toFixed(1) : Math.round(kilometres)} km`);
  setText(".tile-visibility-note", kilometres === null ? "Not available" : findLabel(kilometres, [[1, "Very poor"], [4, "Poor"], [10, "Moderate"], [20, "Good"], [Infinity, "Very clear"]]));
  showSun(weather);
  showMoon(current.time.slice(0, 10), place.latitude);
}

// ---------- Everything together ----------

function showWeather(place, weather, unit) {
  shownUnit = unit;
  const hours = getNextHours(weather);
  showCurrent(place, weather);
  showAlerts(findAlerts(hours, weather.daily, weather.air));
  showSummary(hours, weather.daily);
  showHourly(hours, weather.daily);
  showRain(hours);
  showComparison(weather.daily);
  showForecast(weather);
  showTiles(place, weather);
}

// Picks the landscape for the weather and the time of day.
function showSky({ current, daily }) {
  const now = toMinutes(current.time);
  const isNearSun = [daily.sunrise[TODAY], daily.sunset[TODAY]].some((time) => Math.abs(now - toMinutes(time)) <= 40);
  const hasSunrise = daily.sunrise[TODAY] < daily.sunset[TODAY];
  const { sky } = getCondition(current.weather_code);
  const isDusk = sky === "clear" && hasSunrise && isNearSun;
  const isNight = !current.is_day && !isDusk;

  document.body.dataset.night = isNight;
  setScene({
    sky,
    isNight,
    isDusk,
    wind: current.wind_speed_10m,
    temperature: current.temperature_2m,
    // More rain drops when it rains harder.
    rain: Math.min(2, 0.8 + current.precipitation * 0.5),
    clouds: current.weather_code === 2 ? 6 : current.weather_code === 0 ? 1 : undefined,
  });
}

function resetScrolling() {
  hourlyRow.scrollLeft = 0;
  rainRow.scrollLeft = 0;
}
