// Paints the animated lake landscape, plus rain and snow over the whole page.
// The landscape is a stack of canvases. The still ones are painted once, and only the
// small moving ones are repainted, which keeps the animation smooth.
// script.js calls setScene() with the weather. Every picture here is drawn by code.

const backCanvas = document.querySelector("#scene-back"); // still: sky colours
const skyCanvas = document.querySelector("#scene-sky"); // moving: sun, moon, stars, clouds
const landCanvas = document.querySelector("#scene-land"); // still: hills, lake, ground
const frontCanvas = document.querySelector("#scene-front"); // moving: water and grass
const weatherCanvas = document.querySelector("#weather-canvas"); // moving: rain and snow
const skyPaint = skyCanvas.getContext("2d");
const frontPaint = frontCanvas.getContext("2d");
const weatherPaint = weatherCanvas.getContext("2d");
const personBox = document.querySelector("#person");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Colours for each sky, from top to bottom. "page" colours the area behind the panels.
const PALETTES = {
  clear: { sky: ["#2467b8", "#4c97dc", "#b5ddf3"], hills: "#5b8fba", water: ["#4f9bc9", "#2f78ab"], grass: ["#b4bd58", "#5f9147"], page: ["#35683f", "#1f5c9e"], cloud: "#ffffff" },
  dusk: { sky: ["#2c3f7d", "#8a5382", "#f3a56b"], hills: "#6b5580", water: ["#b9808a", "#5a5580"], grass: ["#b08f4c", "#5e6b3c"], page: ["#3d4f39", "#43365f"], cloud: "#f7c3a8" },
  night: { sky: ["#070f2e", "#142a63", "#2f5390"], hills: "#1b2f5a", water: ["#24468a", "#12295a"], grass: ["#4a7a5a", "#27503f"], page: ["#14323a", "#0c1a45"], cloud: "#7f93c4" },
  cloudy: { sky: ["#4b6577", "#6d8796", "#a9bcc5"], hills: "#7890a0", water: ["#7f9aa6", "#567584"], grass: ["#94a35a", "#5f7c48"], page: ["#3c583f", "#375668"], cloud: "#dfe8ec" },
  rain: { sky: ["#3e5f6c", "#5d8088", "#8fb0b5"], hills: "#6a8a92", water: ["#6c929d", "#436b78"], grass: ["#8b9c50", "#57753f"], page: ["#3a5738", "#2f5f68"], cloud: "#a9bfc4" },
  storm: { sky: ["#1d2138", "#3a3f5c", "#6a7088"], hills: "#3d435c", water: ["#49536d", "#2b3450"], grass: ["#5f7044", "#3a5237"], page: ["#263a30", "#262a4c"], cloud: "#5b6180" },
  snow: { sky: ["#4a6c8e", "#7d9dba", "#c9dae6"], hills: "#9bb2c7", water: ["#7f9fb8", "#53758f"], grass: ["#ffffff", "#d3e0ea"], page: ["#56748f", "#3b5a7d"], cloud: "#eef4f8" },
  fog: { sky: ["#66757c", "#88979c", "#b4bfc1"], hills: "#98a5a8", water: ["#9aa8ab", "#738388"], grass: ["#8f9a6c", "#66785a"], page: ["#4c5d4c", "#46565e"], cloud: "#dde3e4" },
};

const CLOUD_COUNT = { clear: 3, dusk: 4, night: 2, cloudy: 9, rain: 10, storm: 11, snow: 8, fog: 9 };

// Where things sit, as a share of the scene's height or width.
const HORIZON = 0.7;
const SHORE = 0.8;
const PANELS_START = 0.88;
const FRONT_START = 0.69; // the water and grass canvas covers only this strip
const FRONT_END = 0.84;

let scene = { sky: "clear", isNight: false, isDusk: false, wind: 8, rain: 1, clouds: 3 };
let width = 0;
let height = 0;
let colours = PALETTES.clear;
let cloudPictures = [];
let clouds = [];
let blades = [];
let stars = [];
let drops = [];

// ---------- Helpers ----------

// Random numbers that repeat, so the landscape looks the same after a resize.
function makeRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function toRgb(hex) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

function mix(from, to, amount) {
  const end = toRgb(to);
  const parts = toRgb(from).map((part, i) => Math.round(part + (end[i] - part) * amount));
  return `#${parts.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}

function fade(hex, opacity) {
  return `rgb(${toRgb(hex).join(" ")} / ${opacity})`;
}

function choosePalette({ sky, isNight, isDusk }) {
  if (sky === "clear" && isDusk) return PALETTES.dusk;
  if (sky === "clear" && isNight) return PALETTES.night;
  const day = PALETTES[sky];
  if (!isNight) return day;

  // Other weather at night is the daytime colours mixed with the night ones.
  const darken = (value, night) =>
    Array.isArray(value) ? value.map((colour, i) => mix(colour, night[i], 0.65)) : mix(value, night, 0.65);
  return Object.fromEntries(Object.entries(day).map(([name, value]) => [name, darken(value, PALETTES.night[name])]));
}

function makeLayer(layerWidth, layerHeight) {
  const canvas = document.createElement("canvas");
  return { canvas, paint: sizeCanvas(canvas, layerWidth, layerHeight, 1) };
}

// Sets a canvas's size and returns its brush. A higher scale is sharper but slower.
function sizeCanvas(canvas, w, h, scale) {
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const paint = canvas.getContext("2d");
  paint.setTransform(scale, 0, 0, scale, 0, 0);
  return paint;
}

function verticalGradient(paint, top, bottom, stops) {
  const gradient = paint.createLinearGradient(0, top, 0, bottom);
  stops.forEach(([position, colour]) => gradient.addColorStop(position, colour));
  return gradient;
}

function glow(paint, x, y, radius, stops) {
  const gradient = paint.createRadialGradient(x, y, 0, x, y, radius);
  stops.forEach(([position, colour]) => gradient.addColorStop(position, colour));
  paint.fillStyle = gradient;
  paint.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// The height of the grassy shore at any point across the page.
function shoreAt(x) {
  const share = x / width;
  return height * SHORE - Math.sin(share * 3.4 - 0.2) * 12 + Math.sin(x / 47) * 2 + Math.sin(x / 19) * 1.2;
}

// ---------- Parts that only change with the weather or the window size ----------

function paintBack() {
  const paint = sizeCanvas(backCanvas, width, height, 1);
  const [top, middle, low] = colours.sky;
  paint.fillStyle = verticalGradient(paint, 0, height * HORIZON, [[0, top], [0.55, middle], [1, low]]);
  paint.fillRect(0, 0, width, height);
}

function paintHills(paint, random, base, tallness, colour) {
  const phases = [random() * 9, random() * 9, random() * 9];
  paint.beginPath();
  paint.moveTo(0, base);
  for (let x = 0; x <= width + 8; x += 8) {
    const wave = Math.sin(x / 210 + phases[0]) + Math.sin(x / 90 + phases[1]) * 0.45 + Math.sin(x / 31 + phases[2]) * 0.12;
    paint.lineTo(x, base - tallness * (0.62 + wave * 0.3));
  }
  paint.lineTo(width, base);
  paint.closePath();
  paint.fillStyle = verticalGradient(paint, base - tallness, base, [[0, colour], [1, mix(colour, colours.sky[2], 0.45)]]);
  paint.fill();
}

function paintLand(scale) {
  const paint = sizeCanvas(landCanvas, width, height, scale);
  const random = makeRandom(77);
  const horizon = height * HORIZON;
  const shore = height * SHORE;

  paintHills(paint, random, horizon + 1, 40, mix(colours.hills, colours.sky[2], 0.45));
  paintHills(paint, random, horizon + 1, 22, colours.hills);

  // The lake, with faint streaks where the wind touches it.
  paint.fillStyle = verticalGradient(paint, horizon, shore + 14, [[0, colours.water[0]], [1, colours.water[1]]]);
  paint.fillRect(0, horizon, width, shore + 24 - horizon);
  for (let i = 0; i < width / 5; i += 1) {
    const depth = random();
    paint.fillStyle = random() > 0.5 ? fade(colours.sky[2], 0.16) : fade(colours.water[1], 0.3);
    paint.fillRect(random() * width, horizon + 2 + depth * (shore - horizon), 12 + depth * 60, 0.8 + depth * 1.4);
  }

  // The ground: bright along the top, blending into the page colour at the bottom.
  paint.beginPath();
  paint.moveTo(0, height);
  for (let x = 0; x <= width + 6; x += 6) paint.lineTo(x, shoreAt(x));
  paint.lineTo(width, height);
  paint.closePath();
  paint.fillStyle = verticalGradient(paint, shore - 12, height, [
    [0, colours.grass[0]],
    [0.28, colours.grass[1]],
    [0.72, colours.page[0]],
    [1, colours.page[0]],
  ]);
  paint.fill();
  paint.save();
  paint.clip();

  // Thousands of small brush strokes make the ground look like grass.
  const isSnow = scene.sky === "snow";
  for (let i = 0; i < width * 3.2; i += 1) {
    const x = random() * width;
    const depth = random() ** 1.7;
    const y = shoreAt(x) + 2 + depth * (height - shore);
    const light = random();
    const opacity = (1 - depth) * (isSnow ? 0.22 : 0.5);
    if (opacity <= 0.02) continue;
    const tint = isSnow ? "#9db8cc" : light > 0.5 ? mix(colours.grass[0], "#ffffff", (light - 0.5) * 0.4) : mix(colours.grass[1], "#10240f", 0.35);
    paint.strokeStyle = fade(tint, opacity);
    paint.lineWidth = 0.8 + depth * 1.6;
    paint.beginPath();
    paint.moveTo(x, y);
    paint.lineTo(x + (random() - 0.4) * 6, y - 3 - depth * 9);
    paint.stroke();
  }

  // Small flowers, except in the snow.
  if (!isSnow) {
    for (let i = 0; i < width / 14; i += 1) {
      const x = random() * width;
      const depth = random() * 0.35;
      paint.fillStyle = fade(random() > 0.4 ? mix("#fff3b0", colours.grass[1], scene.isNight ? 0.6 : 0.1) : colours.grass[0], 0.85);
      paint.beginPath();
      paint.arc(x, shoreAt(x) + 3 + depth * (height - shore), 0.9 + depth * 3, 0, Math.PI * 2);
      paint.fill();
    }
  }
  paint.restore();
  paint.drawImage(makeTextShade(), 0, 0, width, height);
}

function makeCloudPicture(seed) {
  const random = makeRandom(seed);
  const { canvas, paint } = makeLayer(420, 190);
  for (let i = 0; i < 42; i += 1) {
    const share = random();
    const x = 70 + share * 280;
    const rise = Math.sin(share * Math.PI);
    const radius = 22 + random() * 34 * rise + 8;
    const y = 128 - random() * 62 * rise;
    glow(paint, x, y, radius, [[0, fade(colours.cloud, 0.34)], [0.6, fade(colours.cloud, 0.16)], [1, fade(colours.cloud, 0)]]);
  }
  // Shade the underside.
  paint.globalCompositeOperation = "source-atop";
  paint.fillStyle = verticalGradient(paint, 70, 165, [[0, fade(colours.sky[1], 0)], [1, fade(colours.sky[1], 0.55)]]);
  paint.fillRect(0, 0, 420, 190);
  return canvas;
}

function placeMovingParts() {
  const random = makeRandom(41);

  clouds = Array.from({ length: scene.clouds }, (_, i) => ({
    x: ((i + random() * 0.7) / scene.clouds) * (width + 500),
    y: height * (scene.sky === "fog" ? 0.36 + random() * 0.3 : random() * 0.36) - 40,
    size: 0.7 + random() * 0.9,
    speed: 2 + random() * 5,
    picture: i % 3,
  }));

  blades = Array.from({ length: Math.round(width / 3.2) }, () => {
    const x = random() * width;
    const y = shoreAt(x) + random() * 5;
    return { x, y, tall: 5 + random() * 13, lean: (random() - 0.5) * 5, light: random() > 0.45 };
  });

  stars = Array.from({ length: Math.round(width / 7) }, () => ({
    x: random() * width,
    y: random() * height * 0.6,
    size: 0.5 + random() * 1.1,
    offset: random() * 9,
  }));
}

// ---------- Parts that move ----------

// The sun or moon. Phones have it lower, clear of the search box.
function getLightPosition() {
  const isPhone = width < 640;
  const share = scene.isDusk ? 0.6 : isPhone ? 0.38 : 0.2;
  return { x: width * (isPhone ? 0.62 : 0.55), y: height * share };
}

function paintSun(time) {
  const { x, y } = getLightPosition();
  const warm = scene.isDusk ? "#ffb066" : "#fff6d8";
  const pulse = 1 + Math.sin(time * 0.7) * 0.05;

  glow(skyPaint, x, y, 260 * pulse, [[0, fade(warm, 0.55)], [0.25, fade(warm, 0.22)], [1, fade(warm, 0)]]);

  // Long thin rays that turn slowly.
  skyPaint.save();
  skyPaint.translate(x, y);
  skyPaint.rotate(time * 0.03);
  for (let i = 0; i < 14; i += 1) {
    skyPaint.rotate((Math.PI * 2) / 14);
    const long = (i % 2 ? 62 : 105) * (1 + Math.sin(time * 0.9 + i * 1.7) * 0.18);
    skyPaint.fillStyle = verticalGradient(skyPaint, 0, -long, [[0, "rgb(255 255 255 / 0.55)"], [1, "rgb(255 255 255 / 0)"]]);
    skyPaint.beginPath();
    skyPaint.moveTo(-2.4, 0);
    skyPaint.lineTo(0, -long);
    skyPaint.lineTo(2.4, 0);
    skyPaint.fill();
  }
  skyPaint.restore();
  glow(skyPaint, x, y, 34 * pulse, [[0, "#ffffff"], [0.5, "#ffffff"], [0.72, fade(warm, 0.7)], [1, fade(warm, 0)]]);

  // Lens flare spots, like a photo taken towards the sun.
  if (!scene.isDusk) {
    [[0.3, 16], [0.55, 26], [0.8, 11]].forEach(([distance, radius]) => {
      const flareX = x - distance * width * 0.12;
      const flareY = y + distance * height * 0.42;
      glow(skyPaint, flareX, flareY, radius, [[0, "rgb(190 235 255 / 0.05)"], [0.8, "rgb(190 235 255 / 0.16)"], [1, "rgb(190 235 255 / 0)"]]);
    });
  }
}

function paintMoon(time) {
  const { x, y } = getLightPosition();
  glow(skyPaint, x, y, 150, [[0, "rgb(205 222 255 / 0.4)"], [0.3, "rgb(205 222 255 / 0.14)"], [1, "rgb(205 222 255 / 0)"]]);
  skyPaint.fillStyle = "#f2f4fb";
  skyPaint.beginPath();
  skyPaint.arc(x, y, 21, 0, Math.PI * 2);
  skyPaint.fill();
  skyPaint.fillStyle = "rgb(150 168 205 / 0.35)";
  [[-7, -5, 5], [6, 4, 6], [-3, 9, 3.4], [8, -9, 2.8]].forEach(([dx, dy, radius]) => {
    skyPaint.beginPath();
    skyPaint.arc(x + dx, y + dy, radius, 0, Math.PI * 2);
    skyPaint.fill();
  });
}

// Light glittering on the water under the sun or moon.
function paintReflection(x, colour, time) {
  const horizon = height * HORIZON;
  const lake = height * SHORE - 10 - horizon;
  for (let i = 0; i < 26; i += 1) {
    const depth = i / 26;
    const flicker = 0.5 + Math.sin(time * 2.2 + i * 2.4) * 0.5;
    const long = 10 + depth * 46 + flicker * 22;
    frontPaint.fillStyle = fade(colour, 0.12 + flicker * 0.4);
    frontPaint.fillRect(x - long / 2 + Math.sin(time + i * 1.9) * 7, horizon + 2 + depth * lake, long, 1 + depth);
  }
}

function paintStars(time) {
  stars.forEach((star) => {
    skyPaint.fillStyle = `rgb(255 255 255 / ${0.35 + Math.sin(time * 1.3 + star.offset) * 0.3})`;
    skyPaint.beginPath();
    skyPaint.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    skyPaint.fill();
  });

  // A shooting star every 14 seconds.
  const share = (time % 14) / 0.9;
  if (share < 1) {
    const x = width * (0.35 + share * 0.3);
    const y = height * (0.08 + share * 0.14);
    const trail = skyPaint.createLinearGradient(x, y, x - 90, y - 38);
    trail.addColorStop(0, `rgb(255 255 255 / ${0.9 * (1 - share)})`);
    trail.addColorStop(1, "rgb(255 255 255 / 0)");
    skyPaint.strokeStyle = trail;
    skyPaint.lineWidth = 1.6;
    skyPaint.beginPath();
    skyPaint.moveTo(x, y);
    skyPaint.lineTo(x - 90, y - 38);
    skyPaint.stroke();
  }
}

function paintClouds(time) {
  clouds.forEach((cloud) => {
    const across = width + 700;
    const x = ((cloud.x + time * cloud.speed * (0.6 + scene.wind / 14)) % across) - 600;
    skyPaint.drawImage(cloudPictures[cloud.picture], x, cloud.y, 420 * cloud.size, 190 * cloud.size);
  });
}

function paintBirds(time) {
  skyPaint.strokeStyle = fade(mix(colours.hills, "#000000", 0.35), 0.75);
  skyPaint.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    const x = ((time * 17 + i * 34) % (width + 900)) - 80;
    const y = height * 0.47 + Math.sin(time * 0.5 + i) * 7 + (i % 2) * 17;
    const flap = Math.sin(time * 7 + i * 1.6) * 4;
    skyPaint.beginPath();
    skyPaint.moveTo(x - 7, y - flap);
    skyPaint.quadraticCurveTo(x - 3, y - 3, x, y);
    skyPaint.quadraticCurveTo(x + 3, y - 3, x + 7, y - flap);
    skyPaint.stroke();
  }
}

function paintRipples(time) {
  const random = makeRandom(13);
  frontPaint.strokeStyle = "rgb(255 255 255 / 0.4)";
  frontPaint.lineWidth = 0.9;
  for (let i = 0; i < width / 22; i += 1) {
    const age = (time * 1.3 + random()) % 1;
    const depth = random();
    frontPaint.globalAlpha = 1 - age;
    frontPaint.beginPath();
    frontPaint.ellipse(random() * width, height * HORIZON + 4 + depth * height * 0.075, age * (4 + depth * 9), age * (1 + depth * 2), 0, 0, Math.PI * 2);
    frontPaint.stroke();
  }
  frontPaint.globalAlpha = 1;
}

function paintGrass(time) {
  const bend = 1.2 + scene.wind * 0.22;
  [true, false].forEach((light) => {
    frontPaint.strokeStyle = light ? mix(colours.grass[0], "#ffffff", 0.12) : mix(colours.grass[1], "#12240f", scene.sky === "snow" ? 0.12 : 0.15);
    frontPaint.lineWidth = 1.3;
    frontPaint.beginPath();
    blades.forEach((blade) => {
      if (blade.light !== light) return;
      const sway = Math.sin(time * (1.1 + scene.wind * 0.04) + blade.x * 0.02) * bend + bend * 0.7;
      frontPaint.moveTo(blade.x, blade.y);
      frontPaint.quadraticCurveTo(blade.x, blade.y - blade.tall * 0.6, blade.x + blade.lean + sway, blade.y - blade.tall);
    });
    frontPaint.stroke();
  });
}

function paintLightning(time) {
  // One soft strike every 9 seconds, so it never strobes.
  const moment = time % 9;
  if (moment > 0.5) return;
  const strength = 1 - moment / 0.5;
  skyPaint.fillStyle = `rgb(215 215 255 / ${strength * 0.28})`;
  skyPaint.fillRect(0, 0, width, height * HORIZON);

  const random = makeRandom(Math.floor(time / 9) * 97 + 5);
  let x = width * (0.45 + random() * 0.45);
  skyPaint.strokeStyle = `rgb(255 250 225 / ${strength})`;
  skyPaint.lineWidth = 2.4;
  skyPaint.beginPath();
  skyPaint.moveTo(x, height * 0.1);
  for (let y = 0.16; y <= HORIZON; y += 0.06) {
    x += (random() - 0.5) * 46;
    skyPaint.lineTo(x, height * y);
  }
  skyPaint.stroke();
}

function makeTextShade() {
  // Darkens the left side a little so the white text is easy to read.
  const { canvas, paint } = makeLayer(width, height);
  const shade = paint.createLinearGradient(0, 0, Math.max(width * 0.6, 280), 0);
  shade.addColorStop(0, "rgb(5 22 48 / 0.38)");
  shade.addColorStop(0.5, "rgb(5 22 48 / 0.24)");
  shade.addColorStop(1, "rgb(5 22 48 / 0)");
  paint.fillStyle = shade;
  paint.fillRect(0, 0, width, height);
  // Fade it out towards the shore, so it has no visible edge.
  paint.globalCompositeOperation = "destination-in";
  paint.fillStyle = verticalGradient(paint, 0, height, [[0, "#000"], [HORIZON - 0.02, "#000"], [SHORE + 0.06, "rgb(0 0 0 / 0)"]]);
  paint.fillRect(0, 0, width, height);
  return canvas;
}

function paintSky(time) {
  const isClear = scene.sky === "clear";
  skyPaint.clearRect(0, 0, width, height);
  if (isClear && scene.isNight) {
    paintStars(time);
    paintMoon(time);
  } else if (isClear) {
    paintSun(time);
  }
  paintClouds(time);
  if (isClear && !scene.isNight) paintBirds(time);
  if (scene.sky === "storm") paintLightning(time);
}

function paintFront(time) {
  frontPaint.clearRect(0, 0, width, height);
  if (scene.sky === "clear") {
    const colour = scene.isDusk ? "#ffcf9a" : scene.isNight ? "#dfe8ff" : "#fff6d8";
    paintReflection(getLightPosition().x, colour, time);
  }
  if (scene.sky === "rain" || scene.sky === "storm") paintRipples(time);
  paintGrass(time);
}

// ---------- Rain and snow over the whole page ----------

function hasFallingWeather() {
  return ["rain", "storm", "snow"].includes(scene.sky);
}

function placeDrops() {
  const area = window.innerWidth * window.innerHeight;
  const spacing = scene.sky === "snow" ? 9000 : 5200;
  const count = hasFallingWeather() ? Math.min(320, Math.round((area / spacing) * scene.rain)) : 0;
  drops = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), depth: 0.35 + Math.random() * 0.65 }));
}

function paintFallingWeather(time) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  weatherPaint.clearRect(0, 0, w, h);
  if (drops.length === 0) return;

  if (scene.sky === "snow") {
    weatherPaint.fillStyle = "rgb(255 255 255 / 0.8)";
    weatherPaint.beginPath();
    drops.forEach((flake) => {
      const y = ((flake.y + time * 0.055 * flake.depth) % 1) * (h + 20) - 10;
      const drift = Math.sin(time * 0.8 + flake.x * 30) * 14 + time * scene.wind * flake.depth * 1.4;
      const x = (flake.x * w + drift) % (w + 20);
      weatherPaint.moveTo(x, y);
      weatherPaint.arc(x, y, 1 + flake.depth * 2.3, 0, Math.PI * 2);
    });
    weatherPaint.fill();
    return;
  }

  const slant = Math.min(0.45, scene.wind / 90);
  weatherPaint.strokeStyle = "rgb(225 240 248 / 0.42)";
  weatherPaint.lineWidth = 1.1;
  weatherPaint.beginPath();
  drops.forEach((drop) => {
    const y = ((drop.y + time * 0.95 * drop.depth) % 1) * (h + 60) - 40;
    const long = 14 + drop.depth * 26;
    const x = ((drop.x * (w + h * slant) + y * slant) % (w + h * slant)) - 10;
    weatherPaint.moveTo(x, y);
    weatherPaint.lineTo(x + long * slant, y + long);
  });
  weatherPaint.stroke();
}

// ---------- Setting up and running ----------

function rebuildScene() {
  const firstPanel = [...document.querySelectorAll(".panel")].find((panel) => panel.offsetParent);
  const panelTop = firstPanel ? firstPanel.getBoundingClientRect().top + window.scrollY : 560;
  const scale = Math.min(window.devicePixelRatio || 1, 2);

  width = document.documentElement.clientWidth;
  height = Math.round(panelTop / PANELS_START);
  colours = choosePalette(scene);

  // Soft, blurry things look fine at normal sharpness. The ground and grass get more.
  sizeCanvas(skyCanvas, width, Math.ceil(height * HORIZON) + 2, 1);
  sizeCanvas(frontCanvas, width, height * (FRONT_END - FRONT_START), scale);
  frontPaint.translate(0, -height * FRONT_START);
  sizeCanvas(weatherCanvas, window.innerWidth, window.innerHeight, 1);

  const root = document.documentElement.style;
  root.setProperty("--scene-height", `${height}px`);
  root.setProperty("--page-top", colours.page[0]);
  root.setProperty("--page-bottom", colours.page[1]);

  frontCanvas.style.top = `${height * FRONT_START}px`;
  paintBack();
  paintLand(scale);
  cloudPictures = [3, 11, 29].map(makeCloudPicture);
  placeMovingParts();
  placeDrops();

  const personX = width * (width < 640 ? 0.77 : 0.7);
  personBox.style.left = `${personX}px`;
  personBox.style.top = `${shoreAt(personX) + 7}px`;
  personBox.style.height = `${Math.min(height * 0.36, 250)}px`;

  paintFrame(performance.now());
}

function paintFrame(now) {
  // Start a few seconds in, so still pictures don't catch a lightning flash.
  const time = reducedMotion.matches ? 4 : now / 1000 + 4;
  if (window.scrollY < height) {
    paintSky(time);
    paintFront(time);
  }
  if (hasFallingWeather()) paintFallingWeather(time);
}

const FRAME_GAP = 1000 / 31; // about 30 pictures a second is smooth and saves battery
let lastFrame = 0;
let paintTime = 0; // how long a frame takes on this computer, in milliseconds

function animate(now) {
  // The browser pauses this by itself while the tab is hidden.
  requestAnimationFrame(animate);
  if (reducedMotion.matches || now - lastFrame < Math.max(FRAME_GAP, paintTime * 3)) return;
  lastFrame = now;
  const started = performance.now();
  paintFrame(now);
  // On a slow computer, draw less often so buttons and typing stay quick.
  paintTime = paintTime * 0.8 + (performance.now() - started) * 0.2;
}

// Called by display.js whenever new weather arrives.
function setScene(next) {
  scene = { ...next, clouds: next.clouds ?? CLOUD_COUNT[next.sky === "clear" && next.isNight ? "night" : next.sky] };
  document.body.dataset.sky = next.sky;
  drawPerson(personBox, next);
  rebuildScene();
}

let resizeTimer;
new ResizeObserver(() => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(rebuildScene, 80);
}).observe(document.querySelector(".hero-area"));
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(rebuildScene, 80);
});
reducedMotion.addEventListener("change", rebuildScene);

rebuildScene();
requestAnimationFrame(animate);
