// The person looking out over the lake, seen from behind. person.css adds the movement.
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
