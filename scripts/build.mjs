// Genera las imágenes del README del perfil: portada, botones de enlace y stack.
// Estilo sobrio: un solo campo oscuro en la portada, tipografía de la marca del portafolio
// (Barlow Condensed y Barlow) y el resto en el color de texto de GitHub, con versión clara y oscura.
// Las fuentes van incrustadas como subconjunto porque GitHub sirve los SVG como <img>.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as fontkit from 'fontkit';
import * as si from 'simple-icons';
import subsetFont from 'subset-font';

const root = fileURLToPath(new URL('..', import.meta.url));
mkdirSync(`${root}assets`, { recursive: true });
const out = (name, svg) => writeFileSync(`${root}assets/${name}`, svg.replace(/\n\s*/g, '\n').trim() + '\n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ── Color ────────────────────────────────────────────────────────────────────
const C = {
  field: '#0b2e33', // portada: verde petróleo profundo del portafolio
  fieldHi: '#0f4f57',
  cream: '#f3f1ea',
  mist: '#b9cfcb', // texto secundario sobre la portada (≥ 7:1)
  accent: '#f2c230', // un solo acento: el filete inferior y nada más
  ok: '#8fd8a6',
};
const THEME = {
  light: { fg: '#1f2328', muted: '#59636e', rule: '#d1d9e0' },
  dark: { fg: '#f0f6fc', muted: '#9198a1', rule: '#3d444d' },
};

// ── Fuentes ──────────────────────────────────────────────────────────────────
const FONTS = {
  title700: { file: 'barlow-condensed-700.woff2', family: 'BC', weight: 700 },
  body400: { file: 'barlow-400.woff2', family: 'Barlow', weight: 400 },
  body500: { file: 'barlow-500.woff2', family: 'Barlow', weight: 500 },
};
const CHARSET = [...Array(95)].map((_, i) => String.fromCharCode(32 + i)).join('') + 'ÉÁÍÓÚÑéáíóúñ−–·';
for (const f of Object.values(FONTS)) {
  const buf = readFileSync(`${root}fonts/${f.file}`);
  f.kit = fontkit.create(buf);
  f.data = Buffer.from(await subsetFont(buf, CHARSET, { targetFormat: 'woff2' })).toString('base64');
}
const fontCss = (...keys) =>
  keys
    .map((k) => FONTS[k])
    .map((f) => `@font-face{font-family:${f.family};font-weight:${f.weight};src:url(data:font/woff2;base64,${f.data}) format('woff2')}`)
    .join('');
const width = (key, text, size, tracking = 0) => {
  const f = FONTS[key].kit;
  return (f.layout(text).advanceWidth / f.unitsPerEm) * size + tracking * size * Math.max(0, text.length - 1);
};

// ── 1. Portada ───────────────────────────────────────────────────────────────
function banner() {
  const W = 1280;
  const H = 300;
  // Retícula de puntos muy tenue: textura de plano técnico, no decoración llamativa.
  const dots = `<pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${C.cream}" fill-opacity=".07"/></pattern>`;
  const status = 'Open to remote roles';
  const pillW = width('body500', status, 20) + 62;
  const px = W - 72 - pillW;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">Adolfo Angel Pérez Salado. Full-Stack Software Engineer. Open to remote roles.</title>
  <defs>
    ${dots}
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.field}"/><stop offset="1" stop-color="${C.fieldHi}"/></linearGradient>
    <clipPath id="r"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  </defs>
  <style>${fontCss('title700', 'body400', 'body500')}
    .name{font:700 84px/1 BC;letter-spacing:-.005em}
    .role{font:500 32px Barlow}
    .line{font:400 23px Barlow}
    .pill{font:500 20px Barlow}
  </style>
  <g clip-path="url(#r)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect y="${H - 6}" width="${W}" height="6" fill="${C.accent}"/>
  </g>
  <text x="72" y="130" class="name" fill="${C.cream}">Adolfo Angel Pérez Salado</text>
  <text x="74" y="180" class="role" fill="${C.cream}">Full-Stack Software Engineer</text>
  <text x="74" y="226" class="line" fill="${C.mist}">Business systems with Django and React. Lower-level software in Rust.</text>
  <rect x="${px}" y="64" width="${pillW}" height="44" rx="22" fill="none" stroke="${C.cream}" stroke-opacity=".35" stroke-width="1.5"/>
  <circle cx="${px + 26}" cy="86" r="6" fill="${C.ok}"/>
  <text x="${px + 44}" y="93" class="pill" fill="${C.cream}">${status}</text>
</svg>`;
}

// ── 2. Botones de enlace (sirven en tema claro y oscuro: llevan su propio fondo) ──
const GLYPH = {
  globe: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c2.6 2.8 3.8 5.8 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-5.8-3.8-9S9.4 5.8 12 3z" fill="none" stroke="currentColor" stroke-width="2"/>`,
  linkedin: `<rect x="2" y="2" width="20" height="20" rx="3" fill="currentColor"/><path d="M7 10v7M7 7v.01M11 17v-7M11 13c0-2 1.2-3 2.7-3S16.5 11 16.5 13v4" fill="none" stroke="${C.field}" stroke-width="2.2" stroke-linecap="round"/>`,
  doc: `<path d="M6 2h8l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 2v5h5M9 13h7M9 17h7" fill="none" stroke="currentColor" stroke-width="2"/>`,
  mail: `<rect x="2.5" y="5" width="19" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" stroke-width="2"/>`,
  github: `<path d="${si.siGithub.path}" fill="currentColor"/>`,
};
function button(label, glyph) {
  const H = 44;
  const W = Math.ceil(width('body500', label, 18) + 74);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  <style>${fontCss('body500')}.l{font:500 18px Barlow}</style>
  <rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="${C.field}" stroke="${C.cream}" stroke-opacity=".14" stroke-width="1.5"/>
  <svg x="18" y="11" width="22" height="22" viewBox="0 0 24 24" color="${C.cream}">${GLYPH[glyph]}</svg>
  <text x="52" y="28.5" class="l" fill="${C.cream}">${esc(label)}</text>
</svg>`;
}

// ── 3. Stack: íconos monocromos en el color de texto de GitHub ───────────────
const STACK = [
  ['Languages', [['Rust', si.siRust], ['TypeScript', si.siTypescript], ['JavaScript', si.siJavascript], ['Python', si.siPython]]],
  ['Backend', [['Django', si.siDjango], ['DRF', 'DRF'], ['axum', 'ax'], ['Bun', si.siBun], ['JWT', si.siJsonwebtokens]]],
  ['Frontend', [['React', si.siReact], ['Vite', si.siVite], ['Astro', si.siAstro], ['Tailwind', si.siTailwindcss]]],
  ['Mobile', [['Expo', si.siExpo]]],
  ['Data', [['PostgreSQL', si.siPostgresql], ['MySQL', si.siMysql], ['SQLite', si.siSqlite]]],
  ['AI', [['Ollama', si.siOllama]]],
  ['Infra', [['Vercel', si.siVercel], ['Render', si.siRender], ['Cloudinary', si.siCloudinary], ['Git', si.siGit], ['GitHub', si.siGithub]]],
];
// Dos columnas por fila para que el bloque no quede más alto que ancho.
const ROWS = [
  ['Languages', 'Frontend'],
  ['Backend', 'Infra'],
  ['Data', 'Mobile', 'AI'],
];
function stackSvg(theme) {
  const t = THEME[theme];
  const groups = Object.fromEntries(STACK);
  const labelCol = 104;
  const cell = 82;
  const colW = labelCol + 5 * cell;
  const gap = 44;
  const W = colW * 2 + gap;
  const rowH = 100;
  const H = ROWS.length * rowH;
  let body = '';
  const group = (name, x, y, lc = labelCol) => {
    body += `<text x="${x}" y="${y + 52}" class="g" fill="${t.fg}">${name}</text>`;
    groups[name].forEach(([n, icon], i) => {
      const cx = x + lc + i * cell + cell / 2;
      body +=
        typeof icon === 'string'
          ? `<text x="${cx}" y="${y + 47}" text-anchor="middle" class="m" fill="${t.fg}">${icon}</text>`
          : `<svg x="${cx - 14}" y="${y + 20}" width="28" height="28" viewBox="0 0 24 24"><path d="${icon.path}" fill="${t.fg}"/></svg>`;
      body += `<text x="${cx}" y="${y + 76}" text-anchor="middle" class="n" fill="${t.muted}">${esc(n)}</text>`;
    });
  };
  ROWS.forEach((row, r) => {
    const y = r * rowH;
    if (r > 0) body += `<rect x="0" y="${y}" width="${W}" height="1" fill="${t.rule}"/>`;
    group(row[0], 0, y);
    if (row.length === 2) group(row[1], colW + gap, y);
    else {
      // Móvil e IA tienen una herramienta cada uno: comparten la segunda columna.
      group(row[1], colW + gap, y);
      group(row[2], colW + gap + labelCol + cell + 40, y, 44);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">${STACK.map(([g, i]) => `${g}: ${i.map(([n]) => n).join(', ')}`).join('. ')}.</title>
  <style>${fontCss('title700', 'body500')}
    .g{font:700 22px BC;letter-spacing:.01em}
    .n{font:500 14px Barlow}
    .m{font:700 21px BC}
  </style>
  ${body}
</svg>`;
}

out('banner.svg', banner());
out('btn-portfolio.svg', button('Portfolio', 'globe'));
out('btn-linkedin.svg', button('LinkedIn', 'linkedin'));
out('btn-cv.svg', button('Download CV', 'doc'));
out('btn-contact.svg', button('Contact', 'mail'));
out('stack-light.svg', stackSvg('light'));
out('stack-dark.svg', stackSvg('dark'));
console.log('ok');
