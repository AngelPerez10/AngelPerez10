import { encodePng } from './png.mjs';

// Renderizamos por capas para animar el amanecer sin mover el texto: el sol sale de detrás
// de la sierra, la noche se retira, el volcán humea y el lago se enciende. Termina en 4,8 s.
// La semilla fija reproduce cada píxel del paisaje en compilaciones sucesivas.
export function banner(font, mobile = false) {
  let seed = 48538;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const int = (n) => Math.floor(rand() * n);
  const r = Math.round,
    { sin, cos, max } = Math;
  const scale = mobile ? 2 : 2.5,
    w = mobile ? 200 : 400,
    h = mobile ? 130 : 128;
  const sx = mobile ? 163 : 283,
    sy = mobile ? 71 : 51,
    rad = mobile ? 19 : 24;
  const ax = mobile ? 121 : 321,
    ay = mobile ? 66 : 42;
  const out = [];
  const pixels = { data: Buffer.alloc(w * h * 4) };
  function paint(color, x, y, width = 1, height = 1) {
    if (width < 1 || height < 1) return;
    const rgba = parseInt(color.slice(1) + 'ff', 16);
    const right = Math.min(w, r(x) + r(width));
    const bottom = Math.min(h, r(y) + r(height));
    for (let row = Math.max(0, r(y)); row < bottom; row++) {
      for (let col = Math.max(0, r(x)); col < right; col++) {
        pixels.data.writeUInt32BE(rgba, (row * w + col) * 4);
      }
    }
  }
  function flush(classes = '', style = '') {
    const data = encodePng(pixels.data, w, h).toString('base64');
    out.push(
      `<image ${classes} width="${w}" height="${h}" style="image-rendering:pixelated;${style}" href="data:image/png;base64,${data}"/>`,
    );
    pixels.data.fill(0);
  }
  /** @param {Array<[number,string,number?]>} list */
  const stops = (list) =>
    list
      .map(
        ([n, c, o = 1]) => '<stop offset="' + n + '%" stop-color="' + c + '" stop-opacity="' + o + '"/>',
      )
      .join('');
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w * scale} ${h * scale}" width="100%" role="img" aria-labelledby="a-title">
    <title id="a-title">Angel Pérez, Full-Stack Software Engineer</title>
    <defs>
      <clipPath id="edge"><rect width="${w * scale}" height="${h * scale}" rx="11"/></clipPath>
      <linearGradient id="sky" x2="0" y2="1">${stops([
        [0, '#27194e'],
        [mobile ? 39 : 23, '#663a98'],
        [mobile ? 52 : 42, '#e26a99'],
        [mobile ? 73 : 64, '#ff966f'],
        [95, '#ffcc92'],
      ])}</linearGradient>
      <linearGradient id="shade" x2="${mobile ? 0 : 1}" y2="${mobile ? 1 : 0}">${stops([
        [0, '#231438', 0.96],
        [mobile ? 21 : 30, '#291744', 0.92],
        [mobile ? 36 : 44, '#31194d', 0.78],
        [mobile ? 54 : 68, '#491c66', 0],
      ])}</linearGradient>
      <radialGradient id="glow"><stop stop-color="#fff3b1"/><stop offset=".42" stop-color="#ff995a" stop-opacity=".92"/><stop offset="1" stop-color="#fe7491" stop-opacity="0"/></radialGradient>
      <radialGradient id="dusk" gradientUnits="userSpaceOnUse" cx="${sx}" cy="${sy}" r="${rad * 3}"><stop offset=".3" stop-color="#1c1040" stop-opacity=".12"/><stop offset="1" stop-color="#1c1040"/></radialGradient>
      <linearGradient id="lake" x2="0" y2="1">${stops([
        [0, '#f0879b'],
        [54, '#824890'],
        [100, '#432770'],
      ])}</linearGradient>
    </defs>
    <style>
      @font-face{font-family:Bric;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}
      text{font-family:Bric,sans-serif}
      @media(prefers-reduced-motion:no-preference){
       .dawn{animation:dawn 4.2s cubic-bezier(.22,.7,.25,1) both}
       .wind{animation:drift 4.8s cubic-bezier(.2,.6,.3,1) both}
       .night{animation:night 3.8s cubic-bezier(.4,.1,.4,1) both}
       .gold{animation:gold 3s 1.6s cubic-bezier(.3,.6,.3,1) both}
       .star{animation:star 1.5s ease-in-out 2 both}
       .puff{animation:puff 2.2s cubic-bezier(.2,.7,.3,1) both}
      }
      @keyframes dawn{from{transform:translateY(${mobile ? 44 : 62}px)}}
      @keyframes drift{from{transform:scaleX(1.1)}}
      @keyframes night{from{opacity:.86}}
      @keyframes gold{from{opacity:0;transform:translateY(9px)}}
      @keyframes star{50%{opacity:.25}}
      @keyframes puff{from{opacity:0;transform:translate(-5px,8px)}}
    </style>
    <g clip-path="url(#edge)"><g transform="scale(${scale})" shape-rendering="crispEdges">
    <rect width="${w}" height="${h}" fill="url(#sky)"/>
    <rect class="night" width="${w}" height="${h}" fill="#1c1040" opacity="0"/>
    <g class="dawn"><circle cx="${sx}" cy="${sy}" r="${rad * 2.8}" fill="url(#glow)"/>`);
  for (let y = -rad; y <= rad; y++) {
    const half = r(Math.sqrt(rad * rad - y * y));
    paint(y < 5 ? '#fff6bf' : '#ffe5a2', sx - half, sy + y, half * 2);
  }
  flush();
  out.push('</g>');

  function cloud(x, y, len, hi, body, lit) {
    for (let k = 0; k < len; k += 2) {
      const t = k / len;
      const f = max(
        1,
        r((0.72 + 0.2 * sin(k * 0.4) + 0.08 * cos(k * 0.25)) * sin(t * Math.PI) * hi + rand()),
      );
      paint(body, x + k, y - f, 3, f);
      if (k % 8 === 0) paint(lit, x + k - int(8), y, 5 + int(13));
    }
    paint(lit, x - 4, y - 1, len - 7);
    paint(body, x + int(len / 2), y + 2, len * 0.44);
    paint(lit, x - 9, y + 4, len * 0.23);
  }
  const spill = mobile ? 19 : 0;
  for (const [x, y, l, b] of [
    [-141, 34, 62, 6],
    [-105, 48, 45, 4],
    [-152, 57, 94, 9],
    [18, 25, 48, 4],
    [41, 43, 71, 10],
    [11, 55, 49, 3],
    [37, 60, 63, 4],
    [-80, 68, 52, 4],
  ]) {
    cloud(ax + x, y + spill, l, b, y < 46 ? '#be5d99' : '#f9858a', y < 46 ? '#f48a9c' : '#ffb67c');
  }
  for (let i = 0; i < 28; i++) paint('#ffb188', ax - 135 + int(240), spill + 48 + int(25), 2 + int(13));
  flush('class="wind"');
  // Fumarola del Volcán de Colima: bocanadas que suben desde el cráter y se quedan en su sitio.
  const wind = mobile ? -1 : 1;
  for (const [i, [x, y, width, height]] of [[1, 3, 6, 4], [4, 7, 9, 5], [9, 12, 12, 6], [16, 17, 15, 6], [26, 21, 17, 5]].entries()) {
    const cx = ax + x * wind - (mobile ? width : 0), top = ay - y - height;
    paint('#8d4a8f', cx + 1, top, width - 2, height);
    paint('#8d4a8f', cx, top + 1, width, height - 2);
    paint('#d5799c', cx + (wind > 0 ? 1 : width - 1 - r(width * 0.5)), top, width * 0.5, 2);
    paint('#ffb18f', cx + (wind > 0 ? 0 : width - 2), top + 1, 2, max(1, height - 3));
    flush(`class="puff" opacity="${(0.95 - i * 0.14).toFixed(2)}" `, `animation-delay:${(0.5 + i * 0.45).toFixed(2)}s`);
  }
  function ridge(base, amp, color, rough, phase) {
    for (let x = 0; x < w; x++) {
      let v = x + phase;
      const y = r(
        base + (sin(v * 0.066) + 0.53 * cos(v * 0.159) + 0.22 * sin(v * 0.39)) * amp + rand() * rough,
      );
      paint(color, x, y, 1, 110 - y);
    }
  }
  ridge(mobile ? 93 : 82, 5, '#c05a8d', 2, 34);
  ridge(mobile ? 96 : 89, 4, '#a74884', 2, 99);
  // The cone is lit on the eastern or western face, depending on the crop.
  for (let y = ay; y <= 107; y++) {
    const d = y - ay,
      t = d / (107 - ay),
      dx = r(d * 0.94 + d * t * 0.85) + 3,
      left = ax - dx - int(3),
      right = ax + dx + int(3);
    paint('#572d77', left, y, right - left);
    const edge = mobile ? right : left,
      dir = mobile ? -1 : 1;
    const span = (offset, size, col) => paint(col, edge + offset * dir - (mobile ? size : 0), y, size);
    span(0, dx * 0.94 + int(4), '#873d81');
    span(0, dx * 0.59 + int(3), '#c65585');
    span(0, dx * 0.28 + int(3), '#ed7482');
    span(0, 2 + int(3), '#ff9c78');
    if (d < 9) span(0, (9 - d) * 0.69 + int(3), '#ffcd92');
    for (const [k, c] of /** @type {const} */ ([
      [0.26, '#c65585'],
      [0.52, '#873d81'],
      [0.81, '#572d77'],
      [1.25, '#713582'],
      [1.68, '#713582'],
    ])) {
      if (d > 4) span(k * dx + sin(d * 0.35) * 1.3 + int(2), 1 + dx * 0.076 + int(2), c);
    }
  }
  ridge(mobile ? 100 : 94, 3, '#592e78', 3, 77);
  ridge(mobile ? 103 : 100, 3, '#402262', 2, 109);
  flush();
  const shore = mobile ? 106 : 105;
  out.push(`<rect y="${shore}" width="${w}" height="26" fill="url(#lake)"/>`);
  for (let i = 0; i < 185; i++) {
    const x = ax - 130 + int(220),
      y = shore + int(23);
    paint(rand() < 0.5 ? '#c46899' : '#7d418d', x, y, 2 + int(12));
  }
  flush();
  for (let i = 0; i < 49; i++)
    paint(i % 4 ? '#ffb68c' : '#ffdf9d', sx - 13 + int(19), shore + int(21), 1 + int(15));
  flush('class="gold"');
  function tree(x, y, size, col) {
    paint(col, x, y - size, 1, size);
    for (let d = 2; d < size * 0.85; d++) {
      const len = d * 0.19 * (0.64 + 0.36 * ((d % 5) / 4));
      paint(col, x - r(len), y - size + d, r(2 * len) + 1);
      if (d % 3 === 0) paint(col, x - r(len) - 1, y - size + d + 1, r(2 * len) + 3);
    }
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const color = ['#37205e', '#28184e', '#1a1238'][j];
      const start = mobile ? [56, 38, 18][j] : [104, 79, 46][j];
      const width = side < 0 ? start + (mobile ? 4 : 95) : start;
      for (let i = 0; i < width; i++) {
        const x = side < 0 ? i : w - i - 1;
        const y = r(shore + 3 + j * 9 - (1 - i / width) * (14 + j * 7) + sin(i * 0.18) * 1.4) + int(2);
        paint(color, x, y, 1, h - y);
        if (i === width - 1)
          for (let row = y + 1; row < h; row++) {
            const len = Math.round((row - y) * 1.7 + Math.sin(row * 0.9) * 2 + 2);
            paint(color, side < 0 ? x : x - len, row, len + 1);
          }
        if (i % 3 === 0) tree(x, y + 2, r(2 + (1 - i / width) * (4 + j * 4) * rand()), color);
      }
    }
  }
  for (let [x, y, size] of [
    [w - 6, 126, 63],
    [w - 20, 127, 47],
    [w - 27, 126, 30],
    [w - 33, 128, 24],
    [6, 125, 44],
    [19, 125, 31],
    [30, 125, 25],
  ]) {
    tree(x, y, mobile ? r(size * 0.68) : size, '#1a1238');
  }
  flush();
  out.push(
    `<rect class="night" width="${w}" height="${h}" fill="url(#dusk)" opacity="0"/><rect width="${w}" height="${h}" fill="url(#shade)"/>`,
  );
  for (let i = 0; i < w * 0.31; i++) {
    let x = int(w),
      y = int(mobile ? 53 : 51);
    if (x < (mobile ? 164 : 206) && y > (mobile ? 9 : 28)) continue;
    if ((x - sx) ** 2 + (y - sy) ** 2 < rad * rad * 1.8) continue;
    paint(['#ffdbb7', '#dfaad2', '#b879b8', '#9764a3'][int(4)], x, y);
  }
  flush();
  for (let [x, y] of mobile
    ? [
        [183, 25],
        [139, 11],
        [68, 7],
      ]
    : [
        [26, 19],
        [124, 13],
        [201, 27],
        [245, 16],
        [324, 11],
        [364, 34],
      ]) {
    paint('#fcb4bd', x, y - 2, 1, 5);
    paint('#fcb4bd', x - 2, y, 5);
    paint('#fff6c8', x, y);
  }
  flush('class="star"');
  out.push(`</g>
    <text x="${mobile ? 21 : 54}" y="${mobile ? 66 : 162}" font-weight="760" font-size="${mobile ? 51 : 86}" letter-spacing="-.035em" fill="#fff9f7">Angel Pérez</text>
    <text x="${mobile ? 23 : 58}" y="${mobile ? 98 : 209}" font-weight="530" font-size="${mobile ? 20 : 28}" fill="#ffdfdc">Full-Stack Software Engineer</text>
    </g></svg>`);
  return out.join('');
}
