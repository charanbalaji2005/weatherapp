# WeatherNow: City Weather Dashboard

A weather app built with HTML, CSS and JavaScript. Search for a city to see its current weather and 7-day forecast, using live data from [Open-Meteo](https://open-meteo.com/).

I'm building this during my web development internship at SkillMe. Week 1 was the static layout; this version adds live data and a new design.

![WeatherNow on desktop](screenshots/desktop.png)

## Features

- Animated lake landscape that changes with the weather: sun, sunset, stars, clouds, fog, rain, snow and lightning
- A person by the lake whose clothes match the weather and temperature
- Wind speed that moves the grass, clouds and rain
- Search for any city, with suggestions as you type, or use your current location
- Hourly forecast with a temperature curve, sunrise and sunset, and the chance of rain
- Hourly rain and snow bars
- 7-day forecast with day and night icons, and a comparison with yesterday
- Heads-up messages for storms, extreme heat or cold, heavy rain, strong wind, extreme UV and unhealthy air (worked out from the forecast, not official warnings)
- UV index, air quality, wind, humidity, pressure, visibility, sun position and moon phase
- °C and °F, saved cities, and reopening on the last city you viewed
- Updates by itself every 15 minutes
- Works on small screens, with a keyboard, and with reduced motion turned on

## Run it

Open `index.html` in a browser while you're online. There is nothing to install, and no API key is needed.

## How it gets the weather

1. The [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) turns the city name into coordinates.
2. The [Forecast API](https://open-meteo.com/en/docs) returns the weather for those coordinates.
3. The [Air Quality API](https://open-meteo.com/en/docs/air-quality-api) adds the air quality.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and templates |
| `style.css` | Layout, panels and responsive styles |
| `animations.js` | Draws the small weather icons |
| `animations.css` | Makes the icons move |
| `scene.js` | Paints the landscape, rain and snow on canvases |
| `person.js` | Draws the person and their outfits |
| `person.css` | Movement for the person |
| `display.js` | Fills in the panels with the weather |
| `script.js` | Loads the weather and remembers settings |
| `search.js` | City suggestions and the location button |

## Built with

HTML, CSS (flexbox, variables and keyframe animations), SVG, Canvas, JavaScript (`fetch`) and the Open-Meteo API
# weatherapp
