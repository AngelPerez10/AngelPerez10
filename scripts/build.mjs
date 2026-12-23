import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import subsetFont from 'subset-font';
import { banner } from './colima.mjs';
import { emblem, EMBLEMS } from './emblems.mjs';
import { stack } from './stack.mjs';

const assets = new URL('../assets/', import.meta.url);
mkdirSync(assets, { recursive: true });
function save(name, svg) {
  writeFileSync(new URL(name + '.svg', assets), svg.trim() + '\n');
}

// La tipografía viaja dentro del SVG. GitHub sirve las imágenes de forma aislada.
const family = new URL('../node_modules/@fontsource-variable/bricolage-grotesque/', import.meta.url);
const source = readFileSync(new URL('files/bricolage-grotesque-latin-wght-normal.woff2', family));
copyFileSync(new URL('LICENSE', family), new URL('Bricolage-OFL.txt', assets));
async function subset(text) {
  const data = await subsetFont(source, text, { targetFormat: 'woff2' });
  return Buffer.from(data).toString('base64');
}
const titleFont = await subset('Angel Pérez Full-Stack Software Engineer');
save('banner', banner(titleFont));
save('banner-mobile', banner(titleFont, true));

const paths = {
  portfolio: 'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
  cv: 'M5 2h10l5 5v15H5zM14 2v6h6M9 12h7M9 16h5',
  contact: 'M2 5h20v14H2zM2 6l10 8L22 6',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
};
function icon(key, color) {
  return `<path d="${paths[key]}" fill="none" stroke="${color}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>`;
}
save('pin', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${icon('pin', '#b14b78')}</svg>`);
for (const name of EMBLEMS) save('emblem-' + name, emblem(name));
// Alto táctil de 44 px para el desplegable: GitHub no admite estilos propios.
save('more', '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="44"/>');
save('stack', stack());
save('stack-mobile', stack(true));
save(
  'available',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="#23935f"/></svg>',
);

async function button(key, label, width, inset) {
  const type = await subset(label);
  for (const dark of [false, true]) {
    const primary = key === 'portfolio';
    const accent = dark ? '#ffb8aa' : '#723361';
    const fg = primary ? (dark ? '#241937' : '#ffffff') : accent;
    const fill = primary ? (dark ? accent : '#4b2345') : 'none';
    save(
      'btn-' + key + (dark ? '-dark' : ''),
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="44" viewBox="0 0 ${width} 44">
<title>${label}</title>
<style>@font-face{font-family:Bric;src:url(data:font/woff2;base64,${type}) format('woff2');font-weight:200 800}</style>
<rect x=".5" y=".5" width="${width - 1}" height="43" rx="8" fill="${fill}" stroke="${primary ? fill : fg}"/>
<g transform="translate(${inset} 13) scale(.75)">${icon(key, fg)}</g>
<text x="${inset + 24}" y="27" font-family="Bric,sans-serif" font-weight="620" font-size="15" fill="${fg}">${label}</text>
</svg>`,
    );
  }
}
await button('portfolio', 'Portfolio', 108, 10);
await button('cv', 'CV', 64, 10);
await button('contact', 'Contact', 102, 10);
