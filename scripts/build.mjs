// Genera las imágenes fijas del README del perfil: portada animada, botones y stack.
// La tarjeta de estadísticas la genera scripts/stats.mjs cada día en GitHub Actions.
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
  mono: { file: 'red-hat-mono.woff2', family: 'Mono', weight: 500, axes: { wght: 500 } },
};
const CHARSET = [...Array(95)].map((_, i) => String.fromCharCode(32 + i)).join('') + 'ÉÁÍÓÚÑéáíóúñ−–·';
for (const f of Object.values(FONTS)) {
  const buf = readFileSync(`${root}fonts/${f.file}`);
  f.kit = fontkit.create(buf);
  const opts = { targetFormat: 'woff2', ...(f.axes && { variationAxes: f.axes }) };
  f.data = Buffer.from(await subsetFont(buf, CHARSET, opts)).toString('base64');
}
// La tarjeta de estadísticas se genera cada día en GitHub Actions sin dependencias:
// le dejamos los subconjuntos ya hechos para que no necesite las fuentes originales.
writeFileSync(
  `${root}scripts/fonts.json`,
  JSON.stringify(Object.fromEntries(Object.entries(FONTS).map(([k, f]) => [k, { family: f.family, weight: f.weight, data: f.data }]))) + '\n',
);
const fontCss = (...keys) =>
  keys
    .map((k) => FONTS[k])
    .map((f) => `@font-face{font-family:${f.family};font-weight:${f.weight};src:url(data:font/woff2;base64,${f.data}) format('woff2')}`)
    .join('');
const width = (key, text, size, tracking = 0) => {
  const f = FONTS[key].kit;
  return (f.layout(text).advanceWidth / f.unitsPerEm) * size + tracking * size * Math.max(0, text.length - 1);
};

// ── 1. Portada animada ───────────────────────────────────────────────────────
// Una sola secuencia: el nombre entra, el filete amarillo se dibuja y una línea de
// terminal escribe lo que hago. La escritura da dos vueltas y se queda quieta en la
// primera frase; con «reducir movimiento» se ve la frase fija desde el principio.
const TYPED = [
  'Building business systems with Django and React',
  'Writing lower-level software in Rust',
  'Running AI assistants on local Ollama servers',
  'Building DolfTerm, a Rust terminal for coding agents',
];
function typingTimeline(x0, size) {
  const adv = (FONTS.mono.kit.layout('M').advanceWidth / FONTS.mono.kit.unitsPerEm) * size;
  const TYPE = 0.055;
  const ERASE = 0.022;
  const HOLD = 2.4;
  const GAP = 0.45;
  // Pasos (tiempo, línea, caracteres visibles) de toda la secuencia.
  const steps = [];
  let t = 0.9; // espera a que entre el nombre
  steps.push([0, 0, 0]);
  const typeLine = (i, last) => {
    const n = TYPED[i].length;
    for (let c = 1; c <= n; c++) steps.push([(t += TYPE), i, c]);
    if (last) return;
    t += HOLD;
    for (let c = n - 1; c >= 0; c--) steps.push([(t += ERASE), i, c]);
    t += GAP;
  };
  for (let loop = 0; loop < 2; loop++) TYPED.forEach((_, i) => typeLine(i, false));
  typeLine(0, true);
  const D = t + 0.1;
  const keyTimes = steps.map(([s]) => (s / D).toFixed(5)).join(';');
  const widths = TYPED.map((_, li) => steps.map(([, i, c]) => (i === li ? (c * adv).toFixed(1) : 0)).join(';'));
  const cursorX = steps.map(([, , c]) => (x0 + c * adv + 2).toFixed(1)).join(';');
  return { D: D.toFixed(2), keyTimes, widths, cursorX, adv };
}
function banner() {
  const W = 1280;
  const H = 320;
  const dots = `<pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${C.cream}" fill-opacity=".07"/></pattern>`;
  const status = 'Open to remote roles';
  const pillW = width('body500', status, 20) + 62;
  const px = W - 72 - pillW;
  const tx = 104; // inicio del texto escrito, tras el chevrón
  const ty = 252;
  const size = 24;
  const tl = typingTimeline(tx, size);
  const anim = (vals) =>
    `<animate attributeName="width" dur="${tl.D}s" begin="0s" calcMode="discrete" keyTimes="${tl.keyTimes}" values="${vals}" fill="freeze"/>`;
  const clips = TYPED.map((_, i) => `<clipPath id="c${i}"><rect x="${tx}" y="${ty - 30}" width="0" height="42">${anim(tl.widths[i])}</rect></clipPath>`).join('');
  const lines = TYPED.map((s, i) => `<text x="${tx}" y="${ty}" class="type" clip-path="url(#c${i})" fill="${C.cream}">${esc(s)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">AngelPerez10. Full-Stack Software Engineer in Colima, Mexico. ${TYPED.join('. ')}. Open to remote roles.</title>
  <defs>
    ${dots}
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.field}"/><stop offset="1" stop-color="${C.fieldHi}"/></linearGradient>
    <clipPath id="r"><rect width="${W}" height="${H}" rx="16"/></clipPath>
    ${clips}
  </defs>
  <style>${fontCss('title700', 'body400', 'body500', 'mono')}
    .name{font:700 104px/1 BC;letter-spacing:-.005em}
    .role{font:500 32px Barlow}
    .loc{font:400 23px Barlow}
    .pill{font:500 20px Barlow}
    .type{font:500 ${size}px Mono}
    .typed,.cursor{display:none}
    .rule,.ring{transform-box:fill-box}
    @media (prefers-reduced-motion:no-preference){
      .typed,.cursor{display:inline}
      .static{display:none}
      .in{animation:in .7s cubic-bezier(.2,.7,.2,1) both}
      .in2{animation-delay:.12s}.in3{animation-delay:.22s}
      .rule{transform-origin:left;animation:draw 1.1s .15s cubic-bezier(.6,0,.2,1) both}
      .cursor{animation:blink 1.05s steps(1) infinite}
      .ring{transform-origin:center;animation:ring 2.6s ease-out infinite}
    }
    @keyframes in{from{opacity:0;transform:translateY(14px)}}
    @keyframes draw{from{transform:scaleX(0)}}
    @keyframes blink{50%{opacity:0}}
    @keyframes ring{0%{opacity:.7;transform:scale(1)}70%,100%{opacity:0;transform:scale(2.6)}}
  </style>
  <g clip-path="url(#r)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect class="rule" y="${H - 6}" width="${W}" height="6" fill="${C.accent}"/>
  </g>
  <text x="68" y="134" class="name in" fill="${C.cream}">AngelPerez10</text>
  <g class="in in2">
    <text x="73" y="182" class="role" fill="${C.cream}">Full-Stack Software Engineer</text>
  </g>
  <g class="in in3">
    <svg x="70" y="194" width="22" height="22" viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="none" stroke="${C.mist}" stroke-width="2"/><circle cx="12" cy="10" r="2.6" fill="${C.mist}"/></svg>
    <text x="100" y="213" class="loc" fill="${C.mist}">Colima, Mexico</text>
  </g>
  <text x="73" y="${ty}" class="type" fill="${C.accent}">›</text>
  <g class="typed">${lines}<rect class="cursor" x="${tx + 2}" y="${ty - 21}" width="${(tl.adv * 0.55).toFixed(1)}" height="26" fill="${C.accent}"><animate attributeName="x" dur="${tl.D}s" calcMode="discrete" keyTimes="${tl.keyTimes}" values="${tl.cursorX}" fill="freeze"/></rect></g>
  <text x="${tx}" y="${ty}" class="type static" fill="${C.cream}">${esc(TYPED[0])}</text>
  <rect x="${px}" y="64" width="${pillW}" height="44" rx="22" fill="none" stroke="${C.cream}" stroke-opacity=".35" stroke-width="1.5"/>
  <circle class="ring" cx="${px + 26}" cy="86" r="6" fill="none" stroke="${C.ok}" stroke-width="2"/>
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
  let order = 0;
  const group = (name, x, y, lc = labelCol) => {
    body += `<text x="${x}" y="${y + 52}" class="g" fill="${t.fg}">${name}</text>`;
    groups[name].forEach(([n, icon], i) => {
      const cx = x + lc + i * cell + cell / 2;
      body += `<g class="it" style="animation-delay:${(0.15 + order++ * 0.045).toFixed(3)}s">`;
      body +=
        typeof icon === 'string'
          ? `<text x="${cx}" y="${y + 47}" text-anchor="middle" class="m" fill="${t.fg}">${icon}</text>`
          : `<svg x="${cx - 14}" y="${y + 20}" width="28" height="28" viewBox="0 0 24 24"><path d="${icon.path}" fill="${t.fg}"/></svg>`;
      body += `<text x="${cx}" y="${y + 76}" text-anchor="middle" class="n" fill="${t.muted}">${esc(n)}</text></g>`;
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
    .it{transform-box:fill-box;transform-origin:center}
    @media (prefers-reduced-motion:no-preference){.it{animation:pop .5s cubic-bezier(.2,.7,.2,1) both}}
    @keyframes pop{from{opacity:0;transform:translateY(10px) scale(.92)}}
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
