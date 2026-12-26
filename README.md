# WeatherNow: City Weather Dashboard

A weather app built with HTML, CSS and JavaScript. Search for a city to see its current weather and 7-day forecast, using live data from [Open-Meteo](https://open-meteo.com/).

I'm building this during my web development internship at SkillMe. Week 1 was the static layout; this version adds live data and a new design.

![WeatherNow on desktop](screenshots/desktop.png)

## Features

- Search for any city, with suggestions as you type
- Use your current location
- Switch between °C and °F
- Save favourite cities, and reopen on the last city you viewed
- Current temperature, conditions, wind, humidity and feels-like temperature
- Background colour that changes with the weather and at night
- Animated person who walks through the weather, with clothes and props that match it: a raincoat and umbrella, a winter coat and scarf, sunglasses and a dog, or a torch at night
- Animated weather icons, with moving rain, snow, clouds, stars and lightning in the background
- Animations switch off for people who have reduced motion set on their device
- Hourly forecast for the next 24 hours, with the chance of rain
- Sunrise, sunset, UV index and chance of rain for today
- 7-day forecast with bars that compare each day's low and high across the week
- Messages for loading, unknown cities and connection problems
- Layout that adapts to small screens

## Run it

Open `index.html` in a browser while you're online. There is nothing to install, and no API key is needed.

## How it gets the weather

1. The [Geocoding API](https://open-meteo.com/en/docs/geocoding-api) turns the city name into coordinates.
2. The [Forecast API](https://open-meteo.com/en/docs) returns the weather for those coordinates.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and the forecast card template |
| `style.css` | Layout, sky colours and responsive styles |
| `animations.js` | Draws the weather icons and sky effects |
| `animations.css` | Makes the icons and sky move |
| `scene.js` | Draws the walking person and scenery |
| `scene.css` | Colours and movement for the scene |
| `script.js` | Loads the weather, updates the page and remembers settings |
| `search.js` | City suggestions and the location button |

## Built with

HTML, CSS (flexbox, variables and keyframe animations), SVG, JavaScript (`fetch`) and the Open-Meteo API
# weatherapp
