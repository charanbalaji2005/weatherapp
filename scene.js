// The animated person walking through the weather. scene.css sets the colours and movement.
// Every shape uses the same 400 x 320 drawing area, with the ground at y = 266.

// Scenery is drawn twice, side by side, so it can scroll left forever without a gap.
function scrolling(className, shapes) {
  return `<g class="${className}">${shapes}<g transform="translate(400 0)">${shapes}</g></g>`;
}

const HILLS = `<path class="hills" d="M0 232Q100 172 200 232T400 232V320H0Z"/>`;

function tree(x, size) {
  return `<g transform="translate(${x} 262) scale(${size})">
    <path class="trunk" d="M0 0V-50"/>
    <g class="leaves"><circle cx="0" cy="-72" r="28"/><circle cx="-18" cy="-54" r="19"/><circle cx="19" cy="-54" r="20"/></g>
    <path class="tree-snow" d="M-27-78A28 28 0 0 1 27-78Q14-88 0-80T-27-78Z"/>
  </g>`;
}

const TREES = tree(60, 1) + tree(180, 0.75) + tree(320, 1.15);
const GROUND_DETAILS = [30, 105, 170, 260, 345]
  .map((x, i) => `<path class="grass" d="M${x} ${288 + (i % 3) * 8}q-1-5-5-7m10 7v-11m5 11q1-5 5-7"/>`)
  .join("");
const PUDDLES = [70, 215, 320]
  .map((x) => `<g class="puddle"><ellipse cx="${x}" cy="284" rx="26" ry="5"/><ellipse class="ripple" cx="${x}" cy="284" rx="16" ry="3"/></g>`)
  .join("");

function leg(side) {
  return `<g class="leg ${side}">
    <path class="trousers" d="M190 192V229"/>
    <g class="shin">
      <path class="trousers" d="M190 229V254"/>
      <path class="boot" d="M190 242V256"/>
      <path class="shoe" d="M181 266V256Q181 251 190 252L199 257Q207 259 207 266Z"/>
    </g>
  </g>`;
}

function swingingArm(side) {
  return `<g class="arm ${side}">
    <path class="sleeve" d="M190 135V160"/>
    <g transform="rotate(-28 190 160)"><path class="forearm" d="M190 160V182"/><circle class="skin" cx="190" cy="187" r="6"/></g>
  </g>`;
}

// An arm holding something, with the hand at (handX, handY).
function holdingArm(handX, handY) {
  return `<path class="forearm" d="M203 160L${handX} ${handY}"/><path class="sleeve" d="M190 135L203 160"/>
    <circle class="skin" cx="${handX}" cy="${handY}" r="6"/>`;
}

const DOG_LEGS = [280, 286, 310, 316]
  .map((x, i) => `<path class="dog-leg ${i % 2 ? "far" : "near"}" style="transform-origin:${x}px 242px" d="M${x} 242V263"/>`)
  .join("");

const PROPS = {
  none: swingingArm("near"),
  umbrella: `<g class="umbrella">
      <path class="umbrella-pole" d="M221 140 212 24"/>
      <path class="umbrella-top" d="M140 76A72 58 0 0 1 284 65Q272 58 260 67 248 60 236 69 224 62 212 71 200 63 188 72 176 65 164 74 152 68 140 76Z"/>
      <path class="umbrella-stripe" d="M188 72Q190 34 207 13 228 32 236 69 224 62 212 71 200 63 188 72Z"/>
    </g>${holdingArm(221, 138)}`,
  torch: `<path class="beam" d="M236 153 400 105V245L236 161Z"/>
    <path class="torch" d="M220 157H236"/>${holdingArm(222, 157)}`,
  dog: `<g class="dog">
      <path class="tail" d="M276 230Q264 226 262 212"/>
      ${DOG_LEGS}
      <rect class="dog-fur" x="270" y="224" width="54" height="23" rx="11"/>
      <path class="dog-neck" d="M316 233 328 219"/>
      <circle class="dog-fur" cx="331" cy="214" r="12"/>
      <rect class="dog-fur" x="332" y="213" width="20" height="10" rx="5"/>
      <circle class="dark" cx="351" cy="215" r="2.6"/><circle class="dark" cx="335" cy="211" r="1.8"/>
      <path class="dog-ear" d="M322 206Q318 220 325 226 332 220 329 206Z"/>
      <path class="collar" d="M317 222 327 231"/>
    </g>
    <path class="leash" d="M221 164Q270 214 321 227"/>${holdingArm(221, 162)}`,
};

const SHORT_TOP = `<path class="top" d="M178 127Q190 119 202 127L206 193Q190 199 175 193Z"/>`;
const LONG_COAT = `<path class="top" d="M178 127Q190 119 202 127L211 213Q190 220 169 213Z"/><path class="coat-line" d="M200 130 206 214"/>`;
const BACKPACK = `<rect class="backpack" x="158" y="130" width="25" height="44" rx="10"/>`;

const OUTFITS = {
  summer: { behind: BACKPACK, body: SHORT_TOP, head: "" },
  mild: { behind: BACKPACK, body: SHORT_TOP, head: "" },
  winter: {
    behind: `<path class="scarf scarf-tail" d="M184 119C168 113 158 128 140 118L142 130C160 140 168 126 184 131Z"/>`,
    body: LONG_COAT,
    head: `<rect class="scarf" x="177" y="113" width="29" height="13" rx="6"/>
      <circle class="scarf" cx="190" cy="69" r="7"/><path class="hat" d="M173 93C171 67 214 66 213 90Z"/>
      <path class="hat-band" d="M174 93 212 90"/>`,
  },
  rain: {
    behind: "",
    body: LONG_COAT,
    head: `<path class="top" d="M203 76C174 68 164 94 173 122L193 124C183 108 184 90 207 83Z"/>`,
  },
};

const HEAD = `<path class="neck" d="M191 112V124"/>
  <circle class="skin" cx="194" cy="98" r="19"/><circle class="skin" cx="213" cy="101" r="3.5"/>
  <path class="hair" d="M177 109C166 82 182 72 200 76 213 78 216 87 209 91 199 87 192 90 191 98 189 108 183 114 177 109Z"/>
  <circle class="skin" cx="189" cy="102" r="4.5"/>
  <path class="mouth" d="M203 109Q207 112 210 108"/>`;
const EYE = `<ellipse class="dark eye" cx="205" cy="98" rx="2" ry="2.8"/>`;
const SUNGLASSES = `<path class="glasses-arm" d="M190 97H203"/><path class="dark" d="M199 93H214V98Q213 104 207 104 200 104 199 93Z"/>`;

function chooseOutfit(sky, temperature) {
  if (sky === "rain" || sky === "storm") return "rain";
  if (sky === "snow" || temperature < 12) return "winter";
  return temperature >= 24 ? "summer" : "mild";
}

function chooseProp(sky, isDay) {
  if (sky === "rain" || sky === "storm") return "umbrella";
  if (sky === "fog" || !isDay) return "torch";
  return sky === "snow" ? "none" : "dog";
}

function drawScene(element, { sky, icon, temperature, isDay }) {
  const outfitName = chooseOutfit(sky, temperature);
  const outfit = OUTFITS[outfitName];
  const isWet = sky === "rain" || sky === "storm";
  const face = sky === "clear" && isDay ? SUNGLASSES : EYE;

  element.innerHTML = `
    <svg class="scene" data-outfit="${outfitName}" viewBox="0 0 400 320" aria-hidden="true">
      <defs>
        <linearGradient id="fade"><stop offset="0" stop-color="#000"/><stop offset="0.2" stop-color="#fff"/><stop offset="0.8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
        <linearGradient id="beam"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.6"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient>
        <mask id="soft-edges" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="320"><path fill="url(#fade)" d="M0 0H400V320H0Z"/></mask>
      </defs>
      <g transform="translate(296 0)">${ICONS[icon]}</g>
      <g mask="url(#soft-edges)">
        ${scrolling("scroll-hills", HILLS)}
        ${scrolling("scroll-trees", TREES)}
        <path class="ground" d="M0 258H400V320H0Z"/>
        ${scrolling("scroll-ground", isWet ? PUDDLES : GROUND_DETAILS)}
      </g>
      <ellipse class="shadow" cx="191" cy="268" rx="34" ry="4"/>
      <g class="person">
        ${swingingArm("far")}
        ${leg("far")}
        ${leg("near")}
        ${outfit.behind}
        ${HEAD}${face}
        ${outfit.body}
        ${outfit.head}
        ${PROPS[chooseProp(sky, isDay)]}
      </g>
    </svg>`;
}
