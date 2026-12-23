// Los logotipos del stack como faroles sobre el lago de la portada. Es una imagen decorativa:
// los nombres están escritos en la tabla del README. Logotipos de Simple Icons (CC0).
import { readFileSync } from 'node:fs';

export const LOGOS = JSON.parse(readFileSync(new URL('./logos.json', import.meta.url), 'utf8'));

export function stack(mobile = false) {
  const names = Object.keys(LOGOS);
  const [w, h, cols, size, unit] = mobile ? [400, 270, 5, 38, 2] : [1000, 200, names.length, 40, 2.5];
  const rows = Math.ceil(names.length / cols);
  const margin = mobile ? 38 : 70;
  const step = (w - margin * 2 - size) / (cols - 1);
  const top = mobile ? 32 : 46;
  const shore = mobile ? 184 : 122;
  const n = (value) => +value.toFixed(1);
  const snap = (value) => n(Math.round(value / unit) * unit);
  let seed = 48538;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Una sola silueta continua, en escalones de un píxel.
  let trees = `M0 ${shore}`;
  for (let x = 0; x < w; x += unit) {
    const edge = Math.abs(x / w - 0.5) * 2;
    const y = snap(shore - 5 - edge ** 3 * 22 - Math.abs(Math.sin(x * 0.11)) * 5 - rand() * 7);
    trees += `V${y}h${unit}`;
  }
  trees += `V${shore}z`;
  let ripples = '', stars = '';
  for (let i = 0; i < w / 9; i++)
    ripples += `M${snap(rand() * w)} ${snap(shore + 6 + rand() * (h - shore - 10))}h${snap(8 + rand() * 40)}v${unit}h-9z`;
  for (let i = 0; i < w / 14; i++) stars += `M${snap(rand() * w)} ${snap(6 + rand() * (shore - 55))}h${unit}v${unit}h-${unit}z`;

  let logos = '', mirror = '';
  names.forEach((name, i) => {
    const row = Math.floor(i / cols);
    const x = n(margin + (i % cols) * step), y = n(top + row * 68 + (i % 2) * (mobile ? 6 : 10));
    logos += `<g class="up" style="animation-delay:${n(0.2 + i * 0.09)}s"><circle cx="${n(x + size / 2)}" cy="${n(y + size / 2)}" r="${size * 0.95}" fill="url(#halo)"/><path id="l${i}" transform="translate(${x} ${y}) scale(${size / 24})" fill="${i % 2 ? '#ffdfdc' : '#ffcf9f'}" d="${LOGOS[name]}"/></g>`;
    if (row === rows - 1) mirror += `<use class="glint" style="animation-delay:${n(0.2 + i * 0.09)}s" href="#l${i}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%">
<defs><clipPath id="e"><rect width="${w}" height="${h}" rx="11"/></clipPath>
<linearGradient id="s" x2="0" y2="1"><stop stop-color="#27194e"/><stop offset=".6" stop-color="#4b2a78"/><stop offset="1" stop-color="#a74884"/></linearGradient>
<linearGradient id="k" x2="0" y2="1"><stop stop-color="#7d418d"/><stop offset="1" stop-color="#2b1a52"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#ffb068" stop-opacity=".42"/><stop offset="1" stop-color="#ff966f" stop-opacity="0"/></radialGradient></defs>
<style>@media(prefers-reduced-motion:no-preference){.up{animation:up 1.6s cubic-bezier(.16,1,.3,1) both}.glint{animation:glint 1.6s ease-out both}}
@keyframes up{from{opacity:0;transform:translateY(${mobile ? 34 : 46}px)}}@keyframes glint{from{opacity:0}}</style>
<g clip-path="url(#e)"><rect width="${w}" height="${shore}" fill="url(#s)"/><path fill="#dfaad2" opacity=".55" d="${stars}"/><path fill="#1a1238" d="${trees}"/>
<rect y="${shore}" width="${w}" height="${h - shore}" fill="url(#k)"/>
<g opacity=".34" transform="translate(0 ${2 * shore - (mobile ? 12 : 14)}) scale(1 -1)">${mirror}</g><path fill="#3a2066" opacity=".75" d="${ripples}"/>${logos}</g></svg>`;
}
