figma.showUI(__html__, { width: 360, height: 520 });

const trendingGradients = [
  {
    name: "Sunset Dream",
    colors: ["#ff7a7a", "#ffc15e", "#6c63ff"],
  },
  {
    name: "Neon Mint",
    colors: ["#00f5a0", "#00d9f5", "#0061ff"],
  },
  {
    name: "Aqua Citrus",
    colors: ["#22d3ee", "#38bdf8", "#facc15"],
  },
  {
    name: "Rose Quartz",
    colors: ["#f472b6", "#fb7185", "#f97316"],
  },
  {
    name: "Soft Aurora",
    colors: ["#a5b4fc", "#f0abfc", "#5eead4"],
  },
  {
    name: "Night Pulse",
    colors: ["#0f172a", "#2563eb", "#ec4899"],
  },
];

function hexToRgb(hex) {
  const sanitized = hex.replace("#", "");
  const bigint = parseInt(sanitized, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return { r: r / 255, g: g / 255, b: b / 255 };
}

function buildGradientStops(colors) {
  const step = 1 / (colors.length - 1);
  return colors.map((color, index) => ({
    color: hexToRgb(color),
    position: Math.min(1, index * step),
  }));
}

function buildGradient(colors) {
  const angle = Math.random() * Math.PI * 2;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return {
    type: "GRADIENT_LINEAR",
    gradientStops: buildGradientStops(colors),
    gradientTransform: [
      [cos, sin, 0],
      [-sin, cos, 0],
    ],
  };
}

function randomColor() {
  const hue = Math.floor(Math.random() * 360);
  const saturation = 70 + Math.random() * 20;
  const lightness = 45 + Math.random() * 10;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

function hslToHex(hsl) {
  const values = hsl
    .replace("hsl(", "")
    .replace(")", "")
    .split(",")
    .map((item) => item.trim());
  const hue = Number(values[0]);
  const saturation = Number(values[1].replace("%", "")) / 100;
  const lightness = Number(values[2].replace("%", "")) / 100;

  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lightness - chroma / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hue >= 0 && hue < 60) {
    r = chroma;
    g = x;
  } else if (hue >= 60 && hue < 120) {
    r = x;
    g = chroma;
  } else if (hue >= 120 && hue < 180) {
    g = chroma;
    b = x;
  } else if (hue >= 180 && hue < 240) {
    g = x;
    b = chroma;
  } else if (hue >= 240 && hue < 300) {
    r = x;
    b = chroma;
  } else {
    r = chroma;
    b = x;
  }

  const toHex = (value) => Math.round((value + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function generateRandomGradientColors() {
  const colors = [randomColor(), randomColor(), randomColor()];
  return colors.map((color) => (color.startsWith("#") ? color : hslToHex(color)));
}

function applyGradientToNode(node, gradientPaint) {
  if ("fills" in node) {
    const fills = Array.isArray(node.fills) ? [...node.fills] : [];
    fills[0] = gradientPaint;
    node.fills = fills;
  }
}

function ensureSelection() {
  const selection = figma.currentPage.selection;
  if (selection.length > 0) {
    return selection;
  }

  const rect = figma.createRectangle();
  rect.resize(420, 260);
  rect.x = figma.viewport.center.x - rect.width / 2;
  rect.y = figma.viewport.center.y - rect.height / 2;
  figma.currentPage.appendChild(rect);
  figma.currentPage.selection = [rect];
  figma.viewport.scrollAndZoomIntoView([rect]);
  return [rect];
}

figma.ui.onmessage = (message) => {
  if (message.type === "random-gradient") {
    const colors = generateRandomGradientColors();
    const gradientPaint = buildGradient(colors);
    ensureSelection().forEach((node) => applyGradientToNode(node, gradientPaint));
    figma.notify("Випадковий градієнт застосовано!");
  }

  if (message.type === "apply-trend") {
    const trend = trendingGradients[message.index];
    if (!trend) {
      figma.notify("Не вдалося знайти трендовий градієнт.");
      return;
    }
    const gradientPaint = buildGradient(trend.colors);
    ensureSelection().forEach((node) => applyGradientToNode(node, gradientPaint));
    figma.notify(`Застосовано: ${trend.name}`);
  }
};
