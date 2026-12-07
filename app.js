const schemes = {
  complementary: {
    name: "Complementary",
    description: "Two colours, opposite sides of the wheel. Bold contrast, naturally balanced.",
    theory: "Complementary colours sit opposite each other on the colour wheel. Together, they create high contrast and make each other feel more vivid.",
    offsets: [0, 180],
    lightness: [54, 60, 48, 66],
  },
  analogous: {
    name: "Analogous",
    description: "A close-knit set of hues that flow together, just like they do in nature.",
    theory: "Analogous colours sit next to each other on the colour wheel. Their shared hues make palettes feel calm, cohesive, and easy to use.",
    offsets: [-40, -15, 15, 40],
    lightness: [56, 49, 61, 53],
  },
  triadic: {
    name: "Triadic",
    description: "Three colours spaced evenly apart for a vibrant, considered mix.",
    theory: "Triadic colours are evenly spaced around the wheel. Their balanced contrast brings energy while keeping the palette visually in tune.",
    offsets: [0, 120, 240],
    lightness: [53, 58, 49, 63],
  },
  "split-complementary": {
    name: "Split complementary",
    description: "One colour meets the two hues beside its opposite for softer contrast.",
    theory: "Split complementary combines a base hue with the two colours beside its opposite. You get the energy of contrast with a little more room to play.",
    offsets: [0, 150, 210],
    lightness: [54, 59, 49, 64],
  },
  tetradic: {
    name: "Tetradic",
    description: "Four hues in two complementary pairs. Plenty of possibilities, still in balance.",
    theory: "Tetradic colours form two complementary pairs around the wheel. Choose one hue to lead and let the others play supporting roles.",
    offsets: [0, 90, 180, 270],
    lightness: [54, 60, 48, 64],
  },
};

const colourWheel = document.querySelector("#colour-wheel");
const wheelMarker = document.querySelector("#wheel-marker");
const colourPicker = document.querySelector("#base-colour");
const hexValue = document.querySelector("#hex-value");
const hueRange = document.querySelector("#hue-range");
const hueLabel = document.querySelector("#hue-label");
const swatches = document.querySelector("#swatches");
const paletteTitle = document.querySelector("#palette-title");
const paletteDescription = document.querySelector("#palette-description");
const theoryCopy = document.querySelector("#theory-copy");
const paletteCount = document.querySelector("#palette-count");
const toast = document.querySelector("#toast");
const schemeButtons = [...document.querySelectorAll(".scheme-button")];

let baseColour = "#e76f51";
let selectedScheme = "complementary";
let toastTimeout;

function hexToHsl(hex) {
  const red = parseInt(hex.slice(1, 3), 16) / 255;
  const green = parseInt(hex.slice(3, 5), 16) / 255;
  const blue = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const difference = max - min;
  let hue = 0;
  let saturation = 0;
  const lightness = (max + min) / 2;

  if (difference !== 0) {
    saturation = difference / (1 - Math.abs(2 * lightness - 1));
    switch (max) {
      case red:
        hue = ((green - blue) / difference + (green < blue ? 6 : 0)) * 60;
        break;
      case green:
        hue = ((blue - red) / difference + 2) * 60;
        break;
      default:
        hue = ((red - green) / difference + 4) * 60;
    }
  }

  return { hue, saturation, lightness };
}

function hslToHex(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const secondary = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
  const match = lightness - chroma / 2;
  let red = 0;
  let green = 0;
  let blue = 0;

  if (hue < 60) [red, green, blue] = [chroma, secondary, 0];
  else if (hue < 120) [red, green, blue] = [secondary, chroma, 0];
  else if (hue < 180) [red, green, blue] = [0, chroma, secondary];
  else if (hue < 240) [red, green, blue] = [0, secondary, chroma];
  else if (hue < 300) [red, green, blue] = [secondary, 0, chroma];
  else [red, green, blue] = [chroma, 0, secondary];

  return `#${[red, green, blue]
    .map((channel) => Math.round((channel + match) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

function hueName(hue) {
  const names = [
    "red", "red-orange", "orange", "yellow-orange", "yellow", "yellow-green",
    "green", "blue-green", "cyan", "blue-cyan", "blue", "blue-violet",
    "violet", "red-violet", "magenta", "red-magenta",
  ];
  return names[Math.round((((hue % 360) + 360) % 360) / 22.5) % names.length];
}

function updateWheel(hue) {
  const radians = (hue * Math.PI) / 180;
  const radius = 84;
  const x = Math.sin(radians) * radius;
  const y = -Math.cos(radians) * radius;
  wheelMarker.style.left = `calc(50% + ${x}px)`;
  wheelMarker.style.top = `calc(50% + ${y}px)`;
  wheelMarker.style.backgroundColor = baseColour;
  colourWheel.setAttribute("aria-valuenow", String(Math.round(hue) % 360));
  hueRange.value = String(Math.round(hue) % 360);
  hueLabel.textContent = `${Math.round(hue) % 360}°`;
}

function buildPalette() {
  const scheme = schemes[selectedScheme];
  const { hue: baseHue } = hexToHsl(baseColour);
  const colours = scheme.offsets.map((offset, index) => {
    const hue = (baseHue + offset + 360) % 360;
    const lightness = scheme.lightness[index % scheme.lightness.length] / 100;
    return {
      hex: index === 0 ? baseColour.toUpperCase() : hslToHex(hue, 0.66, lightness).toUpperCase(),
      name: hueName(hue),
    };
  });

  paletteTitle.innerHTML = `${scheme.name}<span class="title-period">.</span>`;
  paletteDescription.textContent = scheme.description;
  theoryCopy.textContent = scheme.theory;
  paletteCount.textContent = `${String(colours.length).padStart(2, "0")} COLOURS`;
  swatches.replaceChildren(...colours.map(({ hex, name }, index) => {
    const card = document.createElement("article");
    card.className = "swatch-card";

    const colourButton = document.createElement("button");
    colourButton.className = "swatch-colour";
    colourButton.type = "button";
    colourButton.style.backgroundColor = hex;
    colourButton.setAttribute("aria-label", `Copy ${hex}, ${name}`);
    colourButton.title = `Copy ${hex}`;

    const icon = document.createElement("span");
    icon.className = "swatch-copy-icon";
    icon.style.color = "#fff";
    icon.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="6" y="6" width="8" height="8" rx="1.5"></rect><path d="M11 6V4.5A1.5 1.5 0 0 0 9.5 3h-5A1.5 1.5 0 0 0 3 4.5v5A1.5 1.5 0 0 0 4.5 11H6"></path></svg>';
    colourButton.append(icon);
    colourButton.addEventListener("click", () => copyText(hex, `${hex} copied`));

    const info = document.createElement("div");
    info.className = "swatch-info";
    const value = document.createElement("span");
    value.className = "swatch-hex";
    value.textContent = hex;
    const label = document.createElement("span");
    label.className = "swatch-name";
    label.textContent = name;
    info.append(value, label);
    card.append(colourButton, info);
    return card;
  }));
}

function setBaseColour(colour) {
  baseColour = colour.toLowerCase();
  colourPicker.value = baseColour;
  hexValue.value = baseColour.toUpperCase();
  updateWheel(hexToHsl(baseColour).hue);
  buildPalette();
}

function setHue(hue) {
  const current = hexToHsl(baseColour);
  setBaseColour(hslToHex(hue, Math.max(current.saturation, 0.66), current.lightness || 0.54));
}

function updateHueFromWheel(event) {
  const bounds = colourWheel.getBoundingClientRect();
  const x = event.clientX - bounds.left - bounds.width / 2;
  const y = event.clientY - bounds.top - bounds.height / 2;
  const hue = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;
  setHue(hue);
}

async function copyText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
  } catch (error) {
    showToast("Clipboard access is unavailable in this browser");
    console.error("Could not copy colour to clipboard:", error);
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 1800);
}

colourWheel.addEventListener("pointerdown", (event) => {
  colourWheel.setPointerCapture(event.pointerId);
  updateHueFromWheel(event);
});
colourWheel.addEventListener("pointermove", (event) => {
  if (colourWheel.hasPointerCapture(event.pointerId)) updateHueFromWheel(event);
});
colourWheel.addEventListener("keydown", (event) => {
  const currentHue = hexToHsl(baseColour).hue;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") {
    event.preventDefault();
    setHue(currentHue + (event.shiftKey ? 10 : 1));
  } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
    event.preventDefault();
    setHue(currentHue - (event.shiftKey ? 10 : 1));
  }
});

colourPicker.addEventListener("input", (event) => setBaseColour(event.target.value));
hueRange.addEventListener("input", (event) => setHue(Number(event.target.value)));
hexValue.addEventListener("change", (event) => {
  const value = event.target.value.trim();
  if (/^#[0-9a-f]{6}$/i.test(value)) {
    setBaseColour(value);
  } else {
    hexValue.value = baseColour.toUpperCase();
    showToast("Enter a valid 6-digit HEX colour");
  }
});

document.querySelector("#random-colour").addEventListener("click", () => {
  const hue = Math.floor(Math.random() * 360);
  setBaseColour(hslToHex(hue, 0.66, 0.54));
});

schemeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedScheme = button.dataset.scheme;
    schemeButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    buildPalette();
  });
});

document.querySelector("#copy-palette").addEventListener("click", () => {
  const values = [...swatches.querySelectorAll(".swatch-hex")].map((item) => item.textContent);
  copyText(values.join(", "), "Palette copied");
});

const aboutDialog = document.querySelector("#about-dialog");
document.querySelector("#about-button").addEventListener("click", () => aboutDialog.showModal());
document.querySelector("#dialog-close").addEventListener("click", () => aboutDialog.close());

setBaseColour(baseColour);
