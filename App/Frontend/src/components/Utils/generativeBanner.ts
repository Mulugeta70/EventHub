function makeRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return Math.abs(s) / 0xffffffff;
  };
}


export function titleToHash(title: string): number {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}


const bannerCache = new Map<string, string>();

export function titleToBannerSvg(title: string): string {
  if (bannerCache.has(title)) return bannerCache.get(title)!;

  const hash = titleToHash(title);
  const rng = makeRng(hash);
  const style = hash % 6;

  const h1 = hash % 360;
  const h2 = (h1 + 40 + Math.floor(rng() * 60)) % 360;
  const h3 = (h1 + 180 + Math.floor(rng() * 40)) % 360;

  const c1 = `hsl(${h1},70%,22%)`;
  const c2 = `hsl(${h2},65%,16%)`;
  const c3 = `hsl(${h3},80%,55%)`;
  const c4 = `hsl(${h1},60%,40%)`;
  const cAccent = `hsla(${h3},90%,70%,0.7)`;
  const cAccent2 = `hsla(${h2},85%,65%,0.5)`;

  const W = 400,
    H = 130;
  const id = `b${hash % 99999}`;
  let inner = "";

  if (style === 0) {
    const lines = Array.from({ length: 10 }, () => {
      const y = Math.floor(rng() * H);
      const x2 = W + Math.floor(rng() * 60);
      const opacity = 0.15 + rng() * 0.25;
      return `<line x1="-20" y1="${y}" x2="${x2}" y2="${y - 40 + Math.floor(rng() * 80)}" stroke="${cAccent}" stroke-width="${1 + rng() * 2}" opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    const circles = Array.from({ length: 4 }, () => {
      const cx = Math.floor(rng() * W);
      const cy = Math.floor(rng() * H);
      const r = 10 + Math.floor(rng() * 35);
      const opacity = 0.08 + rng() * 0.15;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cAccent2}" opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    const bigCircle = `<circle cx="${Math.floor(rng() * 100) + 280}" cy="${Math.floor(rng() * 40) + 20}" r="${50 + Math.floor(rng() * 30)}" fill="none" stroke="${cAccent}" stroke-width="1.5" opacity="0.25"/>`;
    inner = `<defs><linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${circles}${lines}${bigCircle}`;
  } else if (style === 1) {
    const tris = Array.from({ length: 8 }, () => {
      const x = Math.floor(rng() * W);
      const y = Math.floor(rng() * H);
      const size = 20 + Math.floor(rng() * 55);
      const pts = `${x},${y} ${x + size},${y + size / 2} ${x - size / 2},${y + size}`;
      const opacity = 0.08 + rng() * 0.2;
      const fill = rng() > 0.5 ? cAccent : cAccent2;
      return `<polygon points="${pts}" fill="${fill}" opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    const strips = Array.from({ length: 5 }, () => {
      const x = Math.floor(rng() * (W - 20));
      const opacity = 0.06 + rng() * 0.1;
      return `<rect x="${x}" y="0" width="${2 + rng() * 3}" height="${H}" fill="${cAccent}" opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    inner = `<defs><linearGradient id="${id}" x1="0%" y1="0%" x2="110%" y2="100%"><stop offset="0%" stop-color="${c2}"/><stop offset="60%" stop-color="${c1}"/><stop offset="100%" stop-color="hsl(${h3},50%,14%)"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${tris}${strips}`;
  } else if (style === 2) {
    const cx = Math.floor(rng() * 120) + 260;
    const cy = Math.floor(rng() * 40) - 10;
    const rings = Array.from({ length: 5 }, (_, i) => {
      const r = 25 + i * 22;
      const opacity = 0.08 + (4 - i) * 0.05;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${cAccent}" stroke-width="1" opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    const dots = Array.from({ length: 30 }, () => {
      const dx = Math.floor(rng() * W);
      const dy = Math.floor(rng() * H);
      const opacity = 0.1 + rng() * 0.3;
      return `<circle cx="${dx}" cy="${dy}" r="1.5" fill="${cAccent2}" opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    inner = `<defs><radialGradient id="${id}" cx="70%" cy="30%" r="80%"><stop offset="0%" stop-color="${c4}"/><stop offset="100%" stop-color="${c2}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${dots}${rings}`;
  } else if (style === 3) {
    const waveCount = 3 + Math.floor(rng() * 3);
    const waves = Array.from({ length: waveCount }, (_, i) => {
      const amp = 8 + Math.floor(rng() * 18);
      const freq = 0.015 + rng() * 0.025;
      const yBase = 20 + i * (H / (waveCount + 1));
      const phase = rng() * Math.PI * 2;
      const pts = Array.from({ length: 41 }, (_, j) => {
        const x = (j / 40) * W;
        const y = yBase + Math.sin(x * freq + phase) * amp;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(" ");
      const opacity = 0.1 + rng() * 0.25;
      return `<polyline points="${pts}" fill="none" stroke="${i % 2 === 0 ? cAccent : cAccent2}" stroke-width="${1 + rng() * 1.5}" opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    inner = `<defs><linearGradient id="${id}" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="${c2}"/><stop offset="100%" stop-color="hsl(${h1},55%,20%)"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${waves}`;
  } else if (style === 4) {
    const gridLines =
      Array.from({ length: 8 }, (_, i) => {
        const x = (i / 7) * W;
        return `<line x1="${x}" y1="0" x2="${x + 20}" y2="${H}" stroke="${cAccent}" stroke-width="0.5" opacity="0.12"/>`;
      }).join("") +
      Array.from({ length: 5 }, (_, i) => {
        const y = (i / 4) * H;
        return `<line x1="0" y1="${y}" x2="${W}" y2="${y + 10}" stroke="${cAccent}" stroke-width="0.5" opacity="0.1"/>`;
      }).join("");
    const bx = Math.floor(rng() * 200) + 100;
    const by = Math.floor(rng() * 60) + 20;
    const br = 40 + Math.floor(rng() * 30);
    inner = `<defs><linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient><radialGradient id="${id}b" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${c3}" stop-opacity="0.35"/><stop offset="100%" stop-color="${c3}" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${gridLines}<ellipse cx="${bx}" cy="${by}" rx="${br}" ry="${br * 0.7}" fill="url(#${id}b)"/>`;
  } else {
    const hexPath = (cx: number, cy: number, r: number) => {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      });
      return `M${pts.join("L")}Z`;
    };
    const hexes = Array.from({ length: 10 }, () => {
      const hx = Math.floor(rng() * W);
      const hy = Math.floor(rng() * H);
      const hr = 10 + Math.floor(rng() * 30);
      const opacity = 0.06 + rng() * 0.18;
      const stroke = rng() > 0.5;
      return `<path d="${hexPath(hx, hy, hr)}" ${stroke ? `fill="none" stroke="${cAccent}" stroke-width="1"` : `fill="${cAccent2}"`} opacity="${opacity.toFixed(2)}"/>`;
    }).join("");
    inner = `<defs><linearGradient id="${id}" x1="30%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="hsl(${h3},45%,15%)"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>${hexes}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`;
  const result = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  bannerCache.set(title, result);
  return result;
}


export function titleToIcon(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("network")) return "🤝";
  if (t.includes("ai") || t.includes("tech") || t.includes("hack")) return "💻";
  if (t.includes("music") || t.includes("concert")) return "🎵";
  if (t.includes("sport") || t.includes("game") || t.includes("play")) return "🏆";
  if (t.includes("food") || t.includes("cook") || t.includes("dinner")) return "🍽️";
  if (t.includes("art") || t.includes("design") || t.includes("creative")) return "🎨";
  if (t.includes("birthday") || t.includes("party") || t.includes("celebration")) return "🎉";
  if (t.includes("workshop") || t.includes("class") || t.includes("learn")) return "📚";
  if (t.includes("meeting") || t.includes("conference")) return "📋";
  if (t.includes("cyber") || t.includes("security")) return "🔒";
  return "📅";
}