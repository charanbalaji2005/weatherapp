/* ========== Weather icons ========== */

// Animated weather pictures, drawn as SVG and moved by style.css.

const SUN_RAYS = [0, 45, 90, 135, 180, 225, 270, 315]
  .map((angle) => `<path d="M44 18 50 6 56 18Z" transform="rotate(${angle} 50 50)"/>`)
  .join("");

const SUN = `<g class="sun-rays">${SUN_RAYS}</g><circle class="sun-disc" cx="50" cy="50" r="24"/>`;
const MOON = `<path class="moon" d="M60 16A35 35 0 1 0 85 64 30 30 0 0 1 60 16Z"/>`;
const STARS = `<circle class="star" cx="72" cy="26" r="2.5"/><circle class="star" cx="86" cy="42" r="1.8"/>`;

const CLOUD_SHAPE = "M28 74a17 17 0 0 1-1-34 22 22 0 0 1 42-6 20.5 20.5 0 0 1 4 40Z";
const CLOUD = `<path class="cloud" d="${CLOUD_SHAPE}"/>`;
const BACK_CLOUD = `<g transform="translate(34 2) scale(0.7)"><path class="cloud-back" d="${CLOUD_SHAPE}"/></g>`;

// Moves and resizes part of a picture.
function place(shape, x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`;
}

const RAIN = [28, 44, 60, 76].map((x) => `<path class="drop" d="M${x} 66l-3 10"/>`).join("");
const SNOW = [28, 44, 60, 76].map((x) => `<circle class="flake" cx="${x}" cy="70" r="3.2"/>`).join("");
const BOLT = `<path class="bolt" d="M54 54 38 76h11l-5 18 20-25H52l7-15Z"/>`;
const FOG = `<path class="fog-line" d="M18 72h58"/><path class="fog-line" d="M28 82h56"/><path class="fog-line" d="M20 92h46"/>`;

const RAISED_CLOUDS = place(BACK_CLOUD + CLOUD, 0, -14);
const SMALL_SUN = place(SUN, 32, -4, 0.7);
const SMALL_MOON = place(MOON, 34, -4, 0.65);

const SUN_ON_HORIZON = `<path class="sun-disc" d="M26 72a24 24 0 0 1 48 0Z"/><path class="horizon-line" d="M12 82h76"/>`;
const HORIZON_ARROW = `<path class="horizon-line" d="M50 32V8m-11 10 11-11 11 11"/>`;

// The names match "icon" in the CONDITIONS list below.
const ICONS = {
  sun: SUN,
  moon: MOON + STARS,
  "sun-cloud": SMALL_SUN + place(CLOUD, 0, 14),
  "moon-cloud": SMALL_MOON + place(CLOUD, 0, 14),
  cloud: BACK_CLOUD + place(CLOUD, 0, 8),
  fog: FOG + RAISED_CLOUDS,
  showers: RAIN + SMALL_SUN + place(CLOUD, 0, -8),
  rain: RAIN + RAISED_CLOUDS,
  snow: SNOW + RAISED_CLOUDS,
  storm: RAIN + BOLT + RAISED_CLOUDS,
  unknown: CLOUD,
  sunrise: SUN_ON_HORIZON + place(HORIZON_ARROW, 0, 0),
  sunset: SUN_ON_HORIZON + `<g transform="rotate(180 50 19)">${HORIZON_ARROW}</g>`,
};

function drawIcon(element, name) {
  element.innerHTML = `<svg class="weather-icon" viewBox="0 0 100 100" aria-hidden="true">${ICONS[name]}</svg>`;
}

/* ========== Person ========== */

// The person looking out over the lake, seen from behind. style.css adds the movement.
// The feet stand at y = 252. The clothes follow the weather and the temperature.

function chooseOutfit(sky, temperature) {
  if (sky === "rain" || sky === "storm") return "rain";
  if (sky === "snow" || temperature < 12) return "winter";
  return temperature >= 24 ? "summer" : "mild";
}

// Colours run from the sunlit side to the shaded side: [light, middle, dark].
const OUTFIT_COLOURS = {
  summer: { top: ["#f2b457", "#dc9038", "#a9652a"], legs: ["#5e8fae", "#41718f", "#294d68"], shoes: "#6b4630" },
  mild: { top: ["#6f9f8c", "#4d7d6d", "#305548"], legs: ["#56617d", "#3d4762", "#272f45"], shoes: "#e9e6df" },
  winter: { top: ["#d5624f", "#b0432f", "#772a25"], legs: ["#4c556b", "#363e52", "#22283a"], shoes: "#4a3226" },
  rain: { top: ["#5fb2c4", "#3a8ba3", "#235f78"], legs: ["#56617d", "#3d4762", "#272f45"], shoes: "#e8dfd0" },
};

function shade(id, [light, middle, dark], from, to) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${from}" y1="0" x2="${to}" y2="0">
    <stop offset="0" stop-color="${dark}"/><stop offset="0.45" stop-color="${middle}"/><stop offset="1" stop-color="${light}"/></linearGradient>`;
}

const HEAD_SHAPE = `
  <path fill="url(#skin)" d="M54 36H66V53Q60 57 54 53Z"/>
  <path fill="url(#skin)" d="M49 24C49 11 71 11 71 24 71 35 67 43 60 43S49 35 49 24Z"/>
  <path fill="url(#skin)" d="M70 24q4 0 3 4t-4 4Z"/>
  <path fill="url(#hair)" d="M48 26C46 9 73 8 72 22 72 26 70 27 70 31 69 38 66 42 60 42 52 42 49 35 48 26Z"/>`;

const CAP = `
  <path fill="#2f5877" d="M47 23C45 5 74 4 73 20L72 24Q60 20 47 25Z"/>
  <path fill="#234560" d="M69 18Q82 17 85 23 78 25 70 24Z"/>
  <path fill="none" stroke="#1c3850" stroke-width="1" d="M60 8Q57 15 58 22"/>`;

const BEANIE = `
  <path fill="#e0b04e" d="M47 23C46 2 74 2 73 23Z"/><circle cx="60" cy="4" r="5" fill="#f1cd7d"/>
  <path fill="none" stroke="#c18f34" stroke-linecap="round" stroke-width="7" d="M49 23Q60 20 71 23"/>`;

const HOOD = `<path fill="url(#top)" d="M44 48C41 20 46 7 60 6 75 6 79 22 76 48 68 56 52 56 44 48Z"/>
  <path fill="none" stroke="#1d5268" stroke-opacity="0.5" d="M60 7Q57 28 60 53"/>`;

const SCARF = `
  <path class="scarf-tail" fill="#d9a63f" d="M66 50C82 48 88 60 104 54L103 64C88 70 80 60 67 60Z"/>
  <path fill="none" stroke="#efc566" stroke-linecap="round" stroke-width="10" d="M51 51Q60 56 69 51"/>`;

const UMBRELLA = `<g class="umbrella">
  <path fill="none" stroke="#d5dadd" stroke-width="2.4" d="M85 84 74-34"/>
  <path fill="#22306f" d="M14-2C22-44 60-58 88-50 116-42 134-18 133 6 124-4 112-5 104 1 94-8 82-9 73-3 62-10 50-9 42-2 34-7 23-8 14-2Z"/>
  <path fill="#33459a" d="M42-2C46-30 62-48 74-51 90-44 102-22 104 1 94-8 82-9 73-3 62-10 50-9 42-2Z"/>
  <path fill="none" stroke="#192352" stroke-opacity="0.6" d="M74-51Q71-28 73-3"/>
  <path stroke="#d5dadd" stroke-linecap="round" stroke-width="2.4" d="M74-51 73-58"/></g>`;

const SATCHEL = `<path fill="none" stroke="#6a3f28" stroke-width="3" d="M75 56 44 104"/>
  <rect x="30" y="100" width="23" height="28" rx="3" fill="#8a5535"/><path fill="#6f4229" d="M30 103q0-3 3-3h17q3 0 3 3v11q-11 5-23 0Z"/>`;

function limb(colour, thickness, path) {
  return `<path fill="none" stroke="${colour}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${thickness}" d="${path}"/>`;
}

function shoesAt(colour) {
  return `<path fill="${colour}" d="M42 252Q41 243 48 243H56Q58 247 57 252Z"/><path fill="${colour}" d="M65 252Q64 243 68 243H76Q83 245 84 252Z"/>`;
}

function drawLegs(outfit, colours) {
  if (outfit === "summer") {
    return `
      ${limb("url(#skin)", 10, "M51 168Q48 196 50 236")}${limb("url(#skin)", 10, "M70 168Q74 196 72 236")}
      ${limb("#efeae0", 9, "M50 236V243")}${limb("#efeae0", 9, "M72 236V243")}
      ${shoesAt(colours.shoes)}
      <path class="shorts" fill="url(#legs)" d="M41 112H80Q84 142 84 176 74 181 63 177L61 140 59 177Q48 181 38 176 38 142 41 112Z"/>
      <path fill="none" stroke="#1f3f57" stroke-opacity="0.5" d="M61 118V142"/>`;
  }
  const boots = outfit === "rain" || outfit === "winter";
  return `
    <path fill="url(#legs)" d="M42 112H79Q80 180 79 ${boots ? 226 : 245}H65L61 146 57 ${boots ? 226 : 245}H43Q40 180 42 112Z"/>
    ${boots ? limb(colours.shoes, 14, "M50 222V244") + limb(colours.shoes, 14, "M72 222V244") : ""}
    ${shoesAt(colours.shoes)}`;
}

function drawTop(outfit) {
  if (outfit === "summer" || outfit === "mild") {
    return `<path class="shirt" fill="url(#top)" d="M52 49Q60 54 68 49L81 55Q86 60 84 80 82 102 85 126 61 133 37 126 40 102 37 80 34 60 39 55Z"/>
      <path fill="none" stroke="#000" stroke-opacity="0.13" stroke-width="2" d="M60 56Q57 88 62 128M46 70Q50 98 45 124M76 72Q73 98 78 124"/>`;
  }
  return `<path class="shirt" fill="url(#top)" d="M50 48Q60 54 70 48L82 55Q88 62 86 90 86 120 91 158 61 168 31 158 35 120 34 90 32 62 38 55Z"/>
    <path fill="none" stroke="#000" stroke-opacity="0.16" stroke-width="2" d="M60 58Q58 110 61 162"/>
    ${outfit === "winter" ? `<path fill="none" stroke="#000" stroke-opacity="0.16" stroke-width="2" d="M35 80Q60 87 85 80M35 104Q60 111 86 104M34 130Q60 138 88 130"/>` : ""}`;
}

function drawPerson(box, { sky, temperature }) {
  const outfit = chooseOutfit(sky, temperature);
  const colours = OUTFIT_COLOURS[outfit];
  const sleeve = "url(#top)";
  const lowerArm = outfit === "summer" ? "url(#skin)" : sleeve;
  const headwear = { summer: CAP, mild: "", winter: BEANIE + SCARF, rain: HOOD }[outfit];

  // With an umbrella the right arm is raised. Otherwise it hangs down.
  const rightArm =
    outfit === "rain"
      ? limb(sleeve, 13, "M80 62Q92 80 86 88")
      : `${limb(lowerArm, 9, "M88 88 86 116")}${limb(sleeve, 13, "M80 62Q87 74 88 90")}<circle cx="86" cy="120" r="5" fill="url(#skin)"/>`;

  box.innerHTML = `
    <svg class="person" viewBox="-20 -62 160 322" data-outfit="${outfit}">
      <defs>
        ${shade("top", colours.top, 32, 90)}
        ${shade("legs", colours.legs, 38, 84)}
        ${shade("skin", ["#dba077", "#bd7f56", "#8a5638"], 42, 82)}
        ${shade("hair", ["#6b4330", "#44291e", "#2a1812"], 46, 74)}
      </defs>
      <ellipse cx="62" cy="253" rx="38" ry="5" fill="#000" opacity="0.28"/>
      ${drawLegs(outfit, colours)}
      <g class="upper-body">
        ${outfit === "rain" ? "" : rightArm}
        ${limb(lowerArm, 9, "M31 90 41 114")}
        ${drawTop(outfit)}
        ${limb(sleeve, 13, "M41 62Q32 76 31 92")}
        ${outfit === "rain" ? SATCHEL : ""}
        <g class="head">${HEAD_SHAPE}${headwear}</g>
        ${outfit === "rain" ? `${UMBRELLA}${rightArm}<circle cx="85" cy="85" r="5.5" fill="url(#skin)"/>` : ""}
      </g>
      <path class="foot-grass" d="M36 256l-3-12m7 12 0-15m7 15 2-10m9 11-2-13m10 12 3-12m8 13-1-15m8 14 4-11"/>
    </svg>`;
}

/* ========== Landscape scene ========== */

// Paints the animated lake landscape, plus rain and snow over the whole page.
// The landscape is a stack of canvases. The still ones are painted once, and only the
// small moving ones are repainted, which keeps the animation smooth.
// setScene() receives the weather. Every picture here is drawn by code.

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

// Called whenever new weather arrives.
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

/* ========== Weather panels ========== */

// Puts the weather on the page: the big temperature, the panels and the tiles.
// showWeather() and showSky() run after the data has loaded.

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

/* ========== Loading the weather ========== */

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
// Each one maps to a label, a picture from ICONS and a sky theme from style.css.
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

/* ========== City search and location ========== */

// The search box with city suggestions, and the "My location" button.

const searchForm = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const suggestionList = document.querySelector("#suggestions");
const locationButton = document.querySelector("#location-button");

const TYPING_PAUSE = 250; // milliseconds to wait before asking for suggestions

let suggestions = [];
let activeIndex = -1;
let typingTimer;

function closeSuggestions() {
  clearTimeout(typingTimer);
  suggestions = [];
  activeIndex = -1;
  suggestionList.hidden = true;
  cityInput.setAttribute("aria-expanded", "false");
  cityInput.removeAttribute("aria-activedescendant");
}

function setActive(index) {
  activeIndex = index;
  [...suggestionList.children].forEach((item, i) => {
    item.setAttribute("aria-selected", i === index);
  });
  if (index === -1) {
    cityInput.removeAttribute("aria-activedescendant");
  } else {
    cityInput.setAttribute("aria-activedescendant", `suggestion-${index}`);
  }
}

function finishSearch() {
  closeSuggestions();
  cityInput.value = "";
}

function choose(place) {
  finishSearch();
  loadPlace(place);
}

function showSuggestions(places) {
  if (places.length === 0) {
    closeSuggestions();
    return;
  }

  suggestions = places;
  const items = places.map((place, index) => {
    const item = document.createElement("li");
    item.id = `suggestion-${index}`;
    item.className = "suggestion";
    item.setAttribute("role", "option");

    const name = document.createElement("span");
    name.textContent = place.name;
    const region = document.createElement("span");
    region.className = "suggestion-region";
    region.textContent = getRegion(place);
    item.append(name, " ", region);

    // Stops the input losing focus, which would close the list before the click.
    item.addEventListener("mousedown", (event) => event.preventDefault());
    item.addEventListener("click", () => choose(place));
    return item;
  });

  suggestionList.replaceChildren(...items);
  suggestionList.hidden = false;
  cityInput.setAttribute("aria-expanded", "true");
  setActive(-1);
}

cityInput.addEventListener("input", () => {
  clearTimeout(typingTimer);
  const text = cityInput.value.trim();
  if (text.length < 2) {
    closeSuggestions();
    return;
  }

  typingTimer = setTimeout(async () => {
    try {
      const places = await findPlaces(text, 5);
      // Ignore the answer if the text changed or the box was left while waiting.
      if (cityInput.value.trim() === text && document.activeElement === cityInput) {
        showSuggestions(places);
      }
    } catch {
      closeSuggestions(); // Searching with the button still works and shows an error.
    }
  }, TYPING_PAUSE);
});

cityInput.addEventListener("keydown", (event) => {
  if (suggestionList.hidden) return;

  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActive((activeIndex + 1) % suggestions.length);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActive(activeIndex <= 0 ? suggestions.length - 1 : activeIndex - 1);
  } else if (event.key === "Escape") {
    event.preventDefault();
    closeSuggestions();
  }
});

cityInput.addEventListener("blur", closeSuggestions);

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (activeIndex >= 0) {
    choose(suggestions[activeIndex]);
    return;
  }
  const name = cityInput.value.trim();
  if (!name) return;
  finishSearch();
  loadCity(name);
});

locationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    searchMessage.textContent = "This browser can't share your location. Search for your city instead.";
    return;
  }

  searchMessage.textContent = "Finding your location…";
  // If another city is chosen while waiting, it wins.
  const searchBefore = latestSearch;

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      if (searchBefore !== latestSearch) return;
      loadPlace({ name: "Your location", latitude: coords.latitude, longitude: coords.longitude });
    },
    (error) => {
      if (searchBefore !== latestSearch) return;
      searchMessage.textContent =
        error.code === error.PERMISSION_DENIED
          ? "Location access is turned off. Allow it in your browser, or search for your city."
          : "Couldn't find your location. Search for your city instead.";
    },
    { timeout: 10000, maximumAge: 300000 }
  );
});
