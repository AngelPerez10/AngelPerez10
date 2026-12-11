// Tarjeta de actividad del perfil: contribuciones del último año, rachas y barras por semana.
// Corre cada día en GitHub Actions (ver .github/workflows/profile.yml) sin dependencias:
// las fuentes llegan ya recortadas en scripts/fonts.json, que genera scripts/build.mjs.
// Uso: node scripts/stats.mjs <carpeta de salida>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const USER = 'AngelPerez10';
const outDir = process.argv[2] ?? 'dist';
const root = fileURLToPath(new URL('..', import.meta.url));
const token = process.env.GITHUB_TOKEN || execSync('gh auth token').toString().trim();

const C = { field: '#0b2e33', fieldHi: '#0f4f57', cream: '#f3f1ea', mist: '#b9cfcb', accent: '#f2c230' };

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-stats' },
  body: JSON.stringify({
    query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
    variables: { login: USER },
  }),
});
const json = await res.json();
if (!res.ok || json.errors) throw new Error(`GitHub GraphQL: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
const cal = json.data.user.contributionsCollection.contributionCalendar;
const weeks = cal.weeks.map((w) => w.contributionDays);
const days = weeks.flat();

// Rachas: la actual cuenta desde ayer si hoy todavía no hay contribuciones.
let current = 0;
let i = days.length - 1;
if (days[i].contributionCount === 0) i--;
for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
let longest = 0;
let run = 0;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}

const fonts = JSON.parse(readFileSync(`${root}scripts/fonts.json`, 'utf8'));
const fontCss = (...keys) =>
  keys
    .map((k) => fonts[k])
    .map((f) => `@font-face{font-family:${f.family};font-weight:${f.weight};src:url(data:font/woff2;base64,${f.data}) format('woff2')}`)
    .join('');
const num = (n) => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const last = days.at(-1).date;
const [y, m, d] = last.split('-').map(Number);
const updated = `${MONTHS[m - 1]} ${d}, ${y}`;

const W = 1280;
const H = 300;
// Números a la izquierda.
const stats = [
  [num(cal.totalContributions), 'contributions in', 'the last year'],
  [`${current}`, current === 1 ? 'day current' : 'days current', 'streak'],
  [`${longest}`, 'days longest', 'streak'],
];
let left = '';
stats.forEach(([n, a, b], k) => {
  const x = 72 + k * 205;
  left += `<g class="in" style="animation-delay:${(0.1 + k * 0.1).toFixed(2)}s">
    <text x="${x}" y="162" class="num" fill="${C.cream}">${n}</text>
    <text x="${x + 2}" y="196" class="lab" fill="${C.mist}">${a}</text>
    <text x="${x + 2}" y="220" class="lab" fill="${C.mist}">${b}</text>
  </g>`;
});

// Barras por semana a la derecha.
const bx = 660;
const bw = W - 72 - bx;
const base = 222;
const maxH = 128;
const totals = weeks.map((w) => w.reduce((s, x) => s + x.contributionCount, 0));
const peak = Math.max(1, ...totals);
const step = bw / totals.length;
let bars = '';
let labels = '';
let prevMonth = -1;
totals.forEach((t, k) => {
  const h = Math.max(2, (t / peak) * maxH);
  const x = bx + k * step;
  const isNow = k === totals.length - 1;
  bars += `<rect class="bar" style="animation-delay:${(0.3 + k * 0.012).toFixed(3)}s" x="${(x + 1).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(step - 3).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${C.accent}" fill-opacity="${isNow ? 1 : t ? 0.78 : 0.25}"><title>${weeks[k][0].date}: ${t}</title></rect>`;
  const month = Number(weeks[k][0].date.slice(5, 7)) - 1;
  if (month !== prevMonth && k > 0 && k < totals.length - 2) labels += `<text x="${x.toFixed(1)}" y="${base + 26}" class="mon" fill="${C.mist}">${MONTHS[month]}</text>`;
  prevMonth = month;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">GitHub activity of ${USER}: ${num(cal.totalContributions)} contributions in the last year, current streak ${current} days, longest streak ${longest} days. Updated ${updated}.</title>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.field}"/><stop offset="1" stop-color="${C.fieldHi}"/></linearGradient>
</defs>
<style>${fontCss('title700', 'body400', 'body500')}
  .h{font:700 26px BC;letter-spacing:.01em}
  .num{font:700 72px/1 BC}
  .lab{font:400 18px Barlow}
  .mon{font:400 15px Barlow}
  .upd{font:400 15px Barlow}
  .bar{transform-box:fill-box;transform-origin:bottom}
  @media (prefers-reduced-motion:no-preference){
    .in{animation:in .6s cubic-bezier(.2,.7,.2,1) both}
    .bar{animation:grow .7s cubic-bezier(.2,.7,.2,1) both}
  }
  @keyframes in{from{opacity:0;transform:translateY(12px)}}
  @keyframes grow{from{transform:scaleY(0)}}
</style>
<rect width="${W}" height="${H}" rx="16" fill="url(#bg)"/>
<text x="72" y="70" class="h" fill="${C.cream}">GitHub activity</text>
<text x="${bx}" y="70" class="lab" fill="${C.mist}">Contributions per week</text>
<text x="${W - 72}" y="70" text-anchor="end" class="upd" fill="${C.mist}">Updated ${updated}</text>
${left}
<rect x="${bx}" y="${base}" width="${bw}" height="1" fill="${C.cream}" fill-opacity=".25"/>
${bars}
${labels}
</svg>
`;

mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/stats.svg`, svg);
console.log(`stats.svg: ${cal.totalContributions} contribuciones, racha ${current}/${longest}`);
