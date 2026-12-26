// Animated weather pictures, drawn as SVG and moved by animations.css.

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

// The names match "icon" in the CONDITIONS list in script.js.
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
};

function drawIcon(element, name) {
  element.innerHTML = `<svg class="weather-icon" viewBox="0 0 100 100" aria-hidden="true">${ICONS[name]}</svg>`;
}

// What moves across the page background for each sky theme.
const SKY_EFFECTS = {
  clear: [],
  night: [{ type: "sky-star", count: 60 }],
  cloudy: [{ type: "sky-cloud", count: 5 }],
  fog: [{ type: "sky-cloud", count: 7 }],
  rain: [{ type: "sky-rain", count: 70 }],
  snow: [{ type: "sky-snow", count: 50 }],
  storm: [{ type: "sky-rain", count: 90 }, { type: "sky-flash", count: 1 }],
};

function drawSky(sky) {
  const layer = document.querySelector("#sky-effects");
  if (layer.dataset.sky === sky) return;
  layer.dataset.sky = sky;

  const pieces = SKY_EFFECTS[sky].flatMap(({ type, count }) =>
    Array.from({ length: count }, () => {
      const piece = document.createElement("span");
      piece.className = type;
      // Random values stop the pieces from moving in step with each other.
      piece.style.setProperty("--x", Math.random());
      piece.style.setProperty("--y", Math.random());
      piece.style.setProperty("--random", Math.random());
      return piece;
    })
  );
  layer.replaceChildren(...pieces);
}
