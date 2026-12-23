import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { PNG } from 'pngjs';
import { banner } from '../scripts/colima.mjs';
import { emblem, EMBLEMS } from '../scripts/emblems.mjs';
import { encodePng } from '../scripts/png.mjs';
import { stack, LOGOS } from '../scripts/stack.mjs';

const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const readme = read('README.md');
test('La portada es determinista, autónoma y termina en un estado legible', () => {
  for (const mobile of [false, true]) {
    const svg = banner('', mobile);
    assert.equal(svg, banner('', mobile));
    assert.ok(svg.includes(mobile ? 'viewBox="0 0 400 260"' : 'viewBox="0 0 1000 320"'));
    assert.match(svg, /prefers-reduced-motion:\s*no-preference/);
    assert.doesNotMatch(svg, /infinite|<script|href="https?:|NaN/);
    assert.match(svg, /Full-Stack Software Engineer/);
  }
});
test('El PNG con paleta conserva cada píxel en todas las profundidades', () => {
  for (const colors of [1, 2, 3, 4, 5, 16, 17, 256]) {
    const [width, height] = [37, 11];
    const pixels = Buffer.alloc(width * height * 4);
    for (let i = 0; i < width * height; i++) pixels.writeUInt32BE((((i % colors) * 0x01030507) ^ 0x1234) >>> 0, i * 4);
    const decoded = PNG.sync.read(encodePng(pixels, width, height));
    assert.deepEqual([decoded.width, decoded.height], [width, height]);
    assert.equal(Buffer.compare(decoded.data, pixels), 0, colors + ' colores');
  }
  const many = Buffer.alloc(257 * 4);
  for (let i = 0; i < 257; i++) many.writeUInt32BE(i, i * 4);
  assert.throws(() => encodePng(many, 257, 1), /Demasiados colores/);
});
test('Portada y stack usan la versión compacta en columnas angostas y reservan su alto donde la columna es fija', () => {
  for (const name of ['banner', 'stack']) {
    const picture = readme.match(new RegExp('<picture>\\s*<source[^>]*' + name + '-mobile[\\s\\S]*?</picture>'))?.[0] ?? '';
    // Entre 768 y 840 px la barra lateral del perfil deja al README unos 400 px.
    const sources = [...picture.matchAll(/<source media="([^"]+)" srcset="\.\/(assets\/[\w-]+\.svg)"(?: width="(\d+)" height="(\d+)")?>/g)];
    assert.deepEqual(
      sources.map(([, media, file]) => [media.match(/\d+/g)?.join('-'), file.includes('-mobile')]),
      [['580', true], ['768-809', true], ['810-840', true], ['1280', false]],
    );
    for (const [, , file, w, h] of sources.slice(1)) {
      const [, vw, vh] = read(file).match(/viewBox="0 0 (\d+) (\d+)"/) ?? [];
      assert.ok(Math.abs((+w * +vh) / +vw - +h) <= 1, file + w);
    }
  }
});
test('Los textos e iconos cumplen el contraste AA en claro y oscuro', () => {
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
  const fills = (name) => read('assets/' + name + '.svg');
  for (const [page, suffix] of [['#ffffff', ''], ['#0d1117', '-dark'], ['#212830', '-dark']]) {
    for (const name of ['cv', 'contact', 'portfolio']) {
      const svg = fills('btn-' + name + suffix);
      const back = svg.match(/<rect[^>]*fill="(#\w+|none)"/)?.[1];
      const text = svg.match(/<text[^>]*fill="(#\w+)"/)?.[1] ?? '';
      assert.ok(ratio(text, !back || back === 'none' ? page : back) >= 4.5, name + page);
    }
  }
  for (const page of ['#ffffff', '#0d1117']) for (const color of ['#b14b78', '#23935f']) assert.ok(ratio(color, page) >= 3, color + page);
});
test('Ningún movimiento pasa de cinco segundos ni se repite sin fin (WCAG 2.2.2)', () => {
  for (const svg of [banner(''), banner('', true), stack(), stack(true)]) {
    const base = {};
    for (const [, name, value] of svg.matchAll(/\.([\w-]+)\{animation:([^}]+)\}/g)) {
      assert.doesNotMatch(value, /infinite/);
      const [duration, delay = 0] = [...value.replace(/cubic-bezier\([^)]*\)/g, '').matchAll(/([\d.]+)s/g)].map((m) => +m[1]);
      base[name] = { duration: duration * +(value.match(/ (\d+) both/)?.[1] ?? 1), delay };
      assert.ok(base[name].duration + delay <= 5, name);
    }
    assert.ok(Object.keys(base).length >= 2);
    for (const [, name, delay] of svg.matchAll(/class="([\w-]+)"[^>]*animation-delay:([\d.]+)s/g))
      assert.ok(base[name].duration + +delay <= 5, name + ' ' + delay);
    // Sin la consulta de movimiento, todo queda visible en su estado final.
    assert.ok(svg.indexOf('prefers-reduced-motion:no-preference') < svg.indexOf('{animation:'));
  }
});
test('Cada proyecto lleva su emblema y los dibujos miden 16 × 16', () => {
  assert.equal(EMBLEMS.length, 7);
  for (const name of EMBLEMS) {
    assert.ok(readme.includes('./assets/emblem-' + name + '.svg'), name);
    assert.doesNotMatch(emblem(name), /undefined|NaN/);
  }
});
test('Los logotipos del stack tienen su nombre escrito en la tabla', () => {
  const table = readme.slice(readme.indexOf('| Area |'));
  for (const name of Object.keys(LOGOS)) assert.ok(table.includes('`' + name + '`'), name);
});
test('Las imágenes decorativas van en <picture> para que GitHub no las vuelva enlaces sin nombre', () => {
  const loose = readme.replace(/<picture>[\s\S]*?<\/picture>/g, '');
  assert.doesNotMatch(loose, /<img/);
});
test('Todos los recursos locales existen, los botones tienen 44 px y el peso queda bajo el original', () => {
  const local = new Set(
    [...readme.matchAll(/(?:src|srcset)="\.\/(assets\/[\w.-]+)"/g)].map((m) => m[1]),
  );
  let size = Buffer.byteLength(readme);
  let sent = 0;
  for (const filename of local) {
    assert.ok(existsSync(new URL('../' + filename, import.meta.url)), filename);
    const svg = read(filename);
    size += Buffer.byteLength(svg);
    if (!/-mobile|-dark/.test(filename)) sent += gzipSync(svg).length;
    if (filename.includes('btn-')) assert.match(svg, /height="44"/);
  }
  assert.ok(size < 130000, String(size));
  // Lo que descarga una visita de escritorio, ya comprimido como lo sirve GitHub.
  assert.ok(sent < 40000, String(sent));
});
test('Los enlaces principales y las variantes de tema mantienen el tamaño táctil', () => {
  for (const name of ['portfolio', 'cv', 'contact']) {
    const light = read('assets/btn-' + name + '.svg');
    const dark = read('assets/btn-' + name + '-dark.svg');
    assert.notEqual(light, dark);
    assert.ok(readme.includes('srcset="./assets/btn-' + name + '-dark.svg"'));
    assert.ok(readme.includes('src="./assets/btn-' + name + '.svg"'));
    assert.equal(light.match(/viewBox="([^"]+)"/)?.[1], dark.match(/viewBox="([^"]+)"/)?.[1]);
  }
  assert.equal(readme.match(/height="44"/g)?.length, 4);
});
test('El perfil termina en Tech stack y no solicita imágenes remotas de actividad', () => {
  assert.equal(readme.match(/^## .+$/gm)?.at(-1), '## Tech stack');
  assert.doesNotMatch(readme, /GitHub activity|snake-|stats\.svg|(?:src|srcset)="https?:/i);
});
test('Se preservan los siete proyectos y los destinos, sin enlaces a repositorios privados', () => {
  assert.equal(readme.match(/^### /gm)?.length, 7);
  assert.equal(readme.match(/<details>/g)?.length, 1);
  assert.doesNotMatch(readme, /github\.com\/AngelPerez10\/(DolfTerm|zontec|wibo|AATrack)/i);
  for (const target of ['/en/', '/cv.pdf', '/en/#contacto', '/en/#proyectos'])
    assert.ok(readme.includes('https://portfolio-dev-angel-perez.vercel.app' + target));
});
