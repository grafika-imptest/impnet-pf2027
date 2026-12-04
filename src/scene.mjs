// Exteriér domku v grafickém stylu Brave hry (PF 2027).
// svg({ t })        -> statický snímek pro GIF (t = 0..1 fáze smyčky)
// svg({ css:true }) -> verze s CSS animací pro vstupní stránku
export const W = 1000, H = 600;
const PC = ['#a239b7', '#5c6ee2', '#21c051', '#cba960', '#f97316'];

// deterministický pseudonáhodný generátor
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function pine(x, base, h, dark, light, snow = '#eeecf6') {
  const w = h * 0.62, tiers = 3; let out = '';
  for (let i = 0; i < tiers; i++) {
    const top = base - h + i * h * 0.26, bot = top + h * 0.5, ww = w * (0.55 + i * 0.22);
    out += `<polygon points="${x},${top} ${x - ww / 2},${bot} ${x + ww / 2},${bot}" fill="${i % 2 ? light : dark}"/>`;
    const st = top + (bot - top) * 0.28;
    out += `<polygon points="${x},${top} ${x - ww * 0.14},${st} ${x - ww * 0.05},${st - 3} ${x + ww * 0.03},${st + 2} ${x + ww * 0.14},${st}" fill="${snow}"/>`;
  }
  out += `<rect x="${x - h * 0.04}" y="${base - h * 0.02}" width="${h * 0.08}" height="${h * 0.07}" fill="#3a2a24"/>`;
  return out;
}

// wide: true -> scéna pokračuje do stran a nahoru (x -700..1700, y od -400) pro široké monitory
// saně se Santou a sobem, čelem doprava (+x)
const SLED = `      <path d="M-52 20 H34 q14 0 16 -14" stroke="#cba960" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M-34 20 v-8 M14 20 v-8" stroke="#cba960" stroke-width="3"/>
      <path d="M-46 -12 H22 q16 0 16 16 v8 H-40 q-10 -10 -6 -24z" fill="#d8324a"/><rect x="-44" y="-2" width="80" height="4" fill="#cba960"/>
      <ellipse cx="-34" cy="-16" rx="12" ry="9" fill="#7a4a2a"/><rect x="-42" y="-30" width="10" height="10" fill="#5c6ee2"/><rect x="-32" y="-27" width="9" height="8" fill="#21c051"/>
      <circle cx="-6" cy="-20" r="13" fill="#e23b4e"/><rect x="-19" y="-22" width="26" height="4" fill="#1c1c1c"/>
      <circle cx="-4" cy="-38" r="9" fill="#f2c9a8"/><path d="M-13 -36 q9 16 18 0 q-1 -4 -18 0z" fill="#f4f4f8"/><circle cx="-1" cy="-41" r="1.4" fill="#1c1c1c"/><path d="M-6 -44 l4 2 M1 -44 l4 2" stroke="#1c1c1c" stroke-width="1.2"/>
      <path d="M-14 -44 q6 -18 22 -8 q4 6 0 8z" fill="#e23b4e"/><rect x="-15" y="-46" width="24" height="5" rx="2.5" fill="#f4f4f8"/><circle cx="12" cy="-46" r="4" fill="#f4f4f8"/>
      <path d="M8 -22 q14 -6 20 -18" stroke="#e23b4e" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="29" cy="-41" r="4" fill="#f4f4f8"/>
      <path d="M36 2 L50 -4" stroke="#cba960" stroke-width="2"/>
      <path d="M52 0 l-3 14 M58 1 l1 14 M66 1 l-2 14 M72 -1 l3 14" stroke="#6b4428" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="62" cy="-5" rx="15" ry="8" fill="#8a5a3a"/><path d="M72 -9 l6 -9" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="80" cy="-20" r="6" fill="#8a5a3a"/><circle cx="86" cy="-18" r="2.6" fill="#ff4d6d"/><circle cx="80" cy="-22" r="1.2" fill="#1c1c1c"/>
      <path d="M77 -25 l-3 -9 l-4 2 M74 -34 l3 -3 M81 -25 l2 -10 l4 1 M83 -35 l-3 -3" stroke="#cba960" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;

// Santa naráží do stromu (2× za smyčku GIFu): [podíl, x, y, rotace] jako @keyframes santa ve vstupu
const BUMP = [[0, -60, 0, 0], [.58, 0, 0, 0], [.62, -9, -4, -9], [.80, -38, 1, 0], [1, -60, 0, 0]];
function bumpAt(p) {
  for (let k = 1; k < BUMP.length; k++) if (p <= BUMP[k][0]) {
    const [a, b] = [BUMP[k - 1], BUMP[k]], f = (p - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * f);
  }
  return BUMP[0].slice(1);
}
// problikávání (rozbitá světýlka a neon) podle snímku
const flickAt = (t, seed) => { const f = Math.floor(t * 40 + seed * 7) % 13; return f === 2 || f === 4 || f === 9 ? 1 : 0.12; };
const neonAt = t => { const f = Math.floor(t * 40) % 20; return f === 3 || f === 5 || f === 14 ? 0.95 : 0.45; };

export function svg({ t = 0, css = false, idPrefix = '', vb = [0, 0, W, H], wide = false, broken = false, fly = false } = {}) {
  // broken: true -> nefunkční, potemnělá chatka (vše se teprve opraví ve hře)
  const wr = rng(1234), X0 = -700, X1 = 1700;
  const r = rng(7);
  const P = idPrefix;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}" font-family="'Space Grotesk',Arial,sans-serif">
<defs>
  <linearGradient id="${P}sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="#0f0c1a"/><stop offset=".65" stop-color="#241a36"/><stop offset="1" stop-color="#3a2747"/></linearGradient>
  <linearGradient id="${P}warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#f98a2e"/></linearGradient>
  <radialGradient id="${P}glowW" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35c" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
  <radialGradient id="${P}glowP" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#a239b7" stop-opacity=".55"/><stop offset="1" stop-color="#a239b7" stop-opacity="0"/></radialGradient>
  <radialGradient id="${P}moonG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f3efd0" stop-opacity=".25"/><stop offset="1" stop-color="#f3efd0" stop-opacity="0"/></radialGradient>
  <filter id="${P}neon" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <linearGradient id="${P}dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2738"/><stop offset="1" stop-color="#16141f"/></linearGradient>
  <filter id="${P}soft"><feGaussianBlur stdDeviation="2.2"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#${P}sky)"/>`;
  if (wide) {
    s += `<rect x="${X0}" y="-400" width="${X1 - X0}" height="${H + 400}" fill="url(#${P}sky)"/>`;
    for (let i = 0; i < 160; i++) {
      const x = X0 + wr() * (X1 - X0), y = -400 + wr() * 730;
      if (x > 0 && x < W && y > 0) continue;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + wr() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.35 + wr() * 0.6).toFixed(2)}"/>`;
    }
  }

  // hvězdy
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = r() * 330, rr = 0.6 + r() * 1.3, o = 0.35 + r() * 0.6;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="#fff" opacity="${o.toFixed(2)}"/>`;
  }
  // měsíc
  if (broken) s += `<circle cx="862" cy="92" r="34" fill="#5f5c55"/><circle cx="850" cy="84" r="6" fill="#55524c"/><circle cx="872" cy="104" r="4" fill="#55524c"/>`;
  else s += `<circle cx="862" cy="92" r="90" fill="url(#${P}moonG)"/><circle cx="862" cy="92" r="34" fill="#f3efd0"/><circle cx="850" cy="84" r="6" fill="#e2dcb8"/><circle cx="872" cy="104" r="4" fill="#e2dcb8"/>`;

  // vzdálené kopce + lesy
  s += `<path d="M0 420 Q160 360 330 405 T680 395 T1000 380 V600 H0Z" fill="#2c2440"/>`;
  for (const [x, h] of [[40, 90], [95, 120], [210, 80], [780, 85], [850, 115], [950, 95], [905, 70]]) s += pine(x, 430, h, '#1a3a2e', '#1f4636', '#cfcbe0');
  if (wide) {
    s += `<path d="M${X0} 395 C-400 380 -80 450 0 420 V600 H${X0}Z" fill="#2c2440"/><path d="M1000 380 C1140 420 1300 385 1500 392 S1650 400 ${X1} 398 V600 H1000Z" fill="#2c2440"/>`;
    for (const [x, h] of [[-660, 95], [-560, 120], [-470, 80], [-380, 110], [-260, 90], [-170, 125], [-80, 85], [1060, 100], [1140, 80], [1240, 120], [1330, 90], [1420, 115], [1520, 85], [1610, 105]]) s += pine(x, 430, h, '#1a3a2e', '#1f4636', '#cfcbe0');
  }
  s += `<path d="M0 455 Q200 425 420 450 T820 440 T1000 445 V600 H0Z" fill="#cfcbe0" opacity=".9"/>`;
  if (wide) s += `<path d="M${X0} 445 C-450 420 -200 485 0 455 V600 H${X0}Z" fill="#cfcbe0" opacity=".9"/><path d="M1000 445 C1000 465 1150 432 1400 445 S1600 436 ${X1} 440 V600 H1000Z" fill="#cfcbe0" opacity=".9"/>`;

  // ---- DŮM ----
  const bx = 270, bw = 460, by = 300, bh = 205; // tělo
  s += `<ellipse cx="500" cy="512" rx="330" ry="24" fill="#000" opacity=".25" filter="url(#${P}soft)"/>`;
  s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#292929"/>`;
  for (let y = by + 20; y < by + bh; y += 22) s += `<line x1="${bx}" y1="${y}" x2="${bx + bw}" y2="${y}" stroke="#333" stroke-width="2"/>`;
  // komín (za střechou)
  s += `<rect x="606" y="165" width="40" height="95" fill="#3f3e3e"/><rect x="600" y="158" width="52" height="14" rx="3" fill="#4a4752"/><path d="M598 160 q28 -16 56 0 v4 h-56z" fill="#eeecf6"/>`;
  // kouř
  if (broken) { /* komín nekouří */ }
  else if (css) {
    // animovaný kouř: obláčky stoupají z komína, zvětšují se a mizí
    for (let i = 0; i < 6; i++) s += `<circle class="puff" cx="626" cy="150" r="10" fill="#d3d4d4" filter="url(#${P}soft)" style="animation-delay:-${(i * 1.1).toFixed(1)}s"/>`;
  } else {
    for (const [cx, cy, rr, o] of [[630, 140, 10, .14], [640, 116, 13, .1], [630, 90, 16, .07], [644, 60, 19, .045]]) s += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="#d3d4d4" opacity="${o}"/>`;
  }
  // střecha
  s += `<polygon points="240,308 500,128 760,308" fill="#3f3e3e"/>`;
  s += `<polygon points="276,300 500,146 724,300" fill="#353434"/>`;
  // štítové kulaté okno
  s += broken ? `<circle cx="500" cy="235" r="27" fill="#1c1c1c"/><circle cx="500" cy="235" r="22" fill="url(#${P}dark)"/><path d="M486 222 l10 -6" stroke="#4a4660" stroke-width="3" stroke-linecap="round"/>` : `<circle cx="500" cy="235" r="60" fill="url(#${P}glowW)"/><circle cx="500" cy="235" r="27" fill="#1c1c1c"/><circle cx="500" cy="235" r="22" fill="url(#${P}warm)"/>`;
  s += `<path d="M500 213 V257 M478 235 H522" stroke="#1c1c1c" stroke-width="4"/>`;
  // sníh na střeše
  s += `<path d="M228 314 L500 118 L772 314 Q770 328 754 322 L500 140 L246 322 Q230 328 228 314Z" fill="#eeecf6"/>`;
  s += `<path d="M500 118 L560 161 Q540 170 520 160 Q505 152 492 160 Q470 172 448 158 Z" fill="#eeecf6"/>`;
  // rampouchy
  for (let i = 0; i < 11; i++) {
    const f = 0.12 + i * 0.075;
    for (const side of [-1, 1]) {
      const x = 500 + side * 272 * f * 1.0 + 0, y = 140 + 182 * f;
      const L = 8 + ((i * 7) % 4) * 4;
      s += `<polygon points="${x - 3},${y} ${x + 3},${y} ${x},${y + L}" fill="#dfe6f5" opacity=".85"/>`;
    }
  }
  // girlanda světýlek po hraně střechy
  const lights = [];
  for (let i = 0; i <= 22; i++) {
    const f = i / 22; const sag = Math.sin((f * 11) % 1 * Math.PI) * 5;
    lights.push([248 + (500 - 248) * f, 318 - 180 * f + sag]);
    if (i) lights.push([752 - (752 - 500) * f, 318 - 180 * f + sag]);
  }
  s += `<path d="M248 318 L500 138 L752 318" fill="none" stroke="#1c1c1c" stroke-width="2"/>`;
  lights.forEach(([x, y], i) => {
    const c = PC[i % 5];
    if (broken) {
      // zhasnutá světýlka, jen pár jich zlobí a problikává
      const bad = i % 11 === 4;
      s += bad ? `<g${css ? ` class="flick" style="animation-delay:-${(i * 0.37 % 3).toFixed(2)}s"` : ''} opacity="${css ? 1 : flickAt(t, i)}"><circle cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" r="8" fill="${c}" opacity=".3" filter="url(#${P}soft)"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="4" ry="5.5" fill="${c}"/></g>`
        : `<ellipse cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="4" ry="5.5" fill="#4a4752"/>`;
      return;
    }
    const on = css ? 1 : (((i + Math.floor(t * 8)) % 3) !== 0 ? 1 : 0.35);
    const anim = css ? ` class="bulb" style="animation-delay:${((i * 0.23) % 1.6).toFixed(2)}s"` : '';
    s += `<g${anim} opacity="${on}"><circle cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" r="9" fill="${c}" opacity=".35" filter="url(#${P}soft)"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="4" ry="5.5" fill="${c}"/></g>`;
  });

  // okna
  const win = (x, y, w, h, inner) => {
    let o = broken ? '' : `<rect x="${x - 30}" y="${y - 30}" width="${w + 60}" height="${h + 60}" fill="url(#${P}glowW)"/>`;
    o += `<rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 14}" rx="4" fill="#1c1c1c"/>`;
    o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${P}${broken ? 'dark' : 'warm'})"/>` + (broken ? `<g opacity=".35">${inner}</g><path d="M${x + 8} ${y + 22} l18 -14 M${x + 8} ${y + 34} l30 -24" stroke="#4a4660" stroke-width="3" stroke-linecap="round"/>` : inner);
    o += `<path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#1c1c1c" stroke-width="5"/>`;
    o += `<path d="M${x - 12} ${y + h + 7} h${w + 24} v6 q-${(w + 24) / 2} 8 -${w + 24} 0z" fill="#eeecf6"/>`;
    return o;
  };
  // levé okno: stromeček uvnitř
  s += win(298, 400, 100, 78, `<polygon points="330,410 306,478 354,478" fill="#1f7a43"/><circle cx="322" cy="452" r="3" fill="#a239b7"/><circle cx="338" cy="440" r="3" fill="#5c6ee2"/><circle cx="330" cy="465" r="3" fill="#21c051"/><polygon points="330,404 333,411 327,411" fill="#cba960"/><rect x="360" y="458" width="18" height="20" fill="#a239b7"/><rect x="366" y="458" width="5" height="20" fill="#cba960"/>`);
  // pravé okno: akvárium s kaprem v brýlích (z hry)
  if (broken) s += win(602, 400, 100, 78, `<rect x="640" y="444" width="54" height="34" rx="3" fill="#1c1c1c"/><rect x="643" y="447" width="48" height="28" fill="#2f3f9e"/><text x="673" y="464" text-anchor="middle" font-size="5.6" font-weight="700" fill="#fff">Načítám…</text>`);
  else s += win(602, 400, 100, 78, `<rect x="640" y="444" width="54" height="34" rx="3" fill="#1c1c1c"/><rect x="643" y="447" width="48" height="28" fill="#2f3f9e"/><path d="M650 474 q-3 -10 1 -20" stroke="#21c051" stroke-width="2" fill="none"/><path d="M686 474 q3 -9 -1 -17" stroke="#21c051" stroke-width="2" fill="none"/><ellipse cx="666" cy="461" rx="10" ry="6" fill="#f0a53a"/><polygon points="675,461 683,455 683,467" fill="#f0a53a"/><rect x="657" y="458" width="7" height="3" rx="1" fill="#1c1c1c"/>`);

  // neonová cedule nad dveřmi (styl cedule „Veselé Vánoce“ z hry)
  s += broken ? `<g${css ? ' class="neonbad"' : ` opacity="${neonAt(t)}"`}>` : '<g>';
  s += `<rect x="318" y="316" width="364" height="70" rx="14" fill="url(#${P}glowP)" opacity=".8" transform="translate(-20 -18) scale(1.11 1.5)" transform-origin="500 351"/>`;
  s += `<rect x="330" y="314" width="340" height="72" rx="13" fill="#1c1c1c" stroke="#a239b7" stroke-width="3.5" filter="url(#${P}neon)"/>`;
  s += `<text x="500" y="347" text-anchor="middle" font-size="27" font-weight="700" fill="#fff" letter-spacing="-.3">Are you <tspan fill="#c76fdc">BRAVE</tspan></text>`;
  s += `<text x="500" y="373" text-anchor="middle" font-size="19" font-weight="500" fill="#bebebf">enough to enter?</text></g>`;

  // dveře
  s += `<rect x="450" y="392" width="100" height="113" rx="6" fill="#1c1c1c"/>`;
  s += `<rect id="${P}doorLight" x="458" y="400" width="84" height="105" rx="3" fill="url(#${P}${broken ? 'dark' : 'warm'})"/>`;
  s += `<g id="${P}door"><rect x="458" y="400" width="84" height="105" rx="3" fill="#a239b7"/>
    <rect x="466" y="410" width="30" height="40" rx="3" fill="#8a2f9c"/><rect x="504" y="410" width="30" height="40" rx="3" fill="#8a2f9c"/>
    <rect x="466" y="458" width="30" height="40" rx="3" fill="#8a2f9c"/><rect x="504" y="458" width="30" height="40" rx="3" fill="#8a2f9c"/>
    <circle cx="500" cy="432" r="15" fill="none" stroke="#1f7a43" stroke-width="7"/><circle cx="500" cy="432" r="15" fill="none" stroke="#21c051" stroke-width="2" stroke-dasharray="3 5"/>
    <circle cx="491" cy="420" r="2.5" fill="#ff4d6d"/><circle cx="510" cy="423" r="2.5" fill="#cba960"/><circle cx="508" cy="444" r="2.5" fill="#ff4d6d"/><circle cx="490" cy="442" r="2.5" fill="#5c6ee2"/>
    <path d="M495 447 l5 6 l5 -6z" fill="#ff4d6d"/>
    <circle cx="532" cy="460" r="4" fill="#cba960"/></g>`;
  if (!broken) s += `<rect x="458" y="502" width="84" height="3" fill="#ffd98a" opacity=".9"/>`; // světlo pode dveřmi
  // lampička u dveří
  s += broken ? `<rect x="433" y="396" width="10" height="14" rx="2" fill="#4a4752" stroke="#1c1c1c" stroke-width="2"/>` : `<circle cx="438" cy="404" r="26" fill="url(#${P}glowW)"/><rect x="433" y="396" width="10" height="14" rx="2" fill="#ffd98a" stroke="#1c1c1c" stroke-width="2"/>`;

  // popředí: sníh, schod, rohožka, cestička
  s += `<path d="M0 498 Q120 482 260 500 Q380 512 500 506 Q640 500 760 504 Q880 506 1000 494 V600 H0Z" fill="#eeecf6"/>`;
  s += `<path d="M0 540 Q250 524 500 536 T1000 528 V600 H0Z" fill="#dcd9e8"/>`;
  if (wide) {
    s += `<path d="M${X0} 505 C-450 490 -120 514 0 498 V600 H${X0}Z" fill="#eeecf6"/><path d="M1000 494 C1120 482 1250 506 1450 500 S1650 494 ${X1} 500 V600 H1000Z" fill="#eeecf6"/>`;
    s += `<path d="M${X0} 535 C-400 548 -250 556 0 540 V600 H${X0}Z" fill="#dcd9e8"/><path d="M1000 528 C1250 508 1450 530 ${X1} 536 V600 H1000Z" fill="#dcd9e8"/>`;
    s += pine(-140, 528, 170, '#1f7a43', '#22a45a') + pine(-60, 532, 105, '#1a6b3b', '#1f7a43') + pine(-420, 526, 140, '#1f7a43', '#22a45a') + pine(-560, 532, 95, '#1a6b3b', '#1f7a43');
    s += pine(1080, 528, 130, '#1a6b3b', '#1f7a43') + pine(1330, 525, 175, '#1f7a43', '#22a45a') + pine(1420, 532, 110, '#1a6b3b', '#1f7a43') + pine(1600, 528, 140, '#1f7a43', '#22a45a');
  }
  s += `<path d="M444 504 h112 l8 12 h-128z" fill="#c9c5da"/>`;
  s += `<rect x="462" y="507" width="76" height="9" rx="3" fill="#1c1c1c"/><text x="500" y="514.5" text-anchor="middle" font-family="'Space Grotesk',Arial,sans-serif" font-size="7.5" font-weight="700" fill="#21c051">be.brave()</text>`;
  // stopy ve sněhu
  for (let i = 0; i < 7; i++) {
    const y = 590 - i * 11, x = 500 + Math.sin(i * 0.9) * 10 + (i % 2 ? 7 : -7);
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${4.5 - i * 0.3}" ry="${2.6 - i * 0.15}" fill="#bdb8d0"/>`;
  }

  // velký ozdobený strom vlevo + menší vpravo
  s += pine(150, 520, 230, '#1f7a43', '#22a45a');
  for (let i = 0; i < 16; i++) {
    const yy = 330 + i * 11, ww = (yy - 290) * 0.55;
    const xx = 150 + Math.sin(i * 2.3) * ww * 0.45;
    const c = PC[i % 5];
    if (broken) { s += `<circle cx="${xx.toFixed(1)}" cy="${yy}" r="3.4" fill="#3d4a44"/>`; continue; }
    const anim = css ? ` class="bulb" style="animation-delay:${((i * 0.31) % 1.6).toFixed(2)}s"` : '';
    const on = css ? 1 : (((i + Math.floor(t * 8)) % 3) !== 1 ? 1 : 0.35);
    s += `<g${anim} opacity="${on}"><circle cx="${xx.toFixed(1)}" cy="${yy}" r="7" fill="${c}" opacity=".35" filter="url(#${P}soft)"/><circle cx="${xx.toFixed(1)}" cy="${yy}" r="3.6" fill="${c}"/></g>`;
  }
  if (!broken) s += `<polygon points="150,276 155,288 168,288 158,296 162,309 150,301 138,309 142,296 132,288 145,288" fill="#cba960"/>`;
  else {
    // Santa naráží do stromu tam a zpět (jako v okně ve hře), hvězda spadlá do sněhu, dárky rozházené, 403
    s += `<g transform="translate(112 520) rotate(-30)"><polygon points="0,-12 5,0 18,0 8,8 12,21 0,13 -12,21 -8,8 -18,0 -5,0" fill="#8a7440"/></g>`;
    s += `<g transform="translate(232 306) scale(-.78 .78)"><g${css ? ' class="santa"' : (() => { const [bx, by, br] = bumpAt((t * 2) % 1); return ` transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${br.toFixed(1)} 20 -10)"`; })()}>
${SLED}
    </g></g>`;
    for (const [x, y] of [[150, 318], [178, 282], [184, 300], [140, 290], [170, 326]]) s += `<circle cx="${x}" cy="${y}" r="${2.2}" fill="#eeecf6" opacity=".85"/>`;
    s += `<g transform="translate(232 504) rotate(-12)"><rect x="-12" y="-11" width="22" height="18" fill="#a239b7"/><rect x="-3" y="-11" width="5" height="18" fill="#cba960"/></g>`;
    s += `<g transform="translate(262 512) rotate(18)"><rect x="-9" y="-8" width="17" height="13" fill="#f97316"/><rect x="-2" y="-8" width="4" height="13" fill="#cba960"/></g>`;
    s += `<g transform="translate(84 512) rotate(-8)"><rect x="-9" y="-9" width="17" height="14" fill="#5c6ee2"/><rect x="-2" y="-9" width="4" height="14" fill="#cba960"/></g>`;
    s += `<g${css ? ' class="err"' : ''}><rect x="96" y="236" width="46" height="20" rx="10" fill="#ff4d6d"/><text x="119" y="250.5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">403</text></g>`;
  }
  s += pine(870, 525, 160, '#1f7a43', '#22a45a') + pine(945, 530, 110, '#1a6b3b', '#1f7a43');

  // kočka venku u dveří (z hry)
  s += `<g transform="translate(424 506) scale(-.85 .85)"><path d="M18 2 q22 -2 16 -26" stroke="#4a4752" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-8" rx="17" ry="14" fill="#4a4752"/><circle cx="0" cy="-28" r="12" fill="#4a4752"/><polygon points="-11,-34 -9,-48 -2,-38" fill="#4a4752"/><polygon points="11,-34 9,-48 2,-38" fill="#4a4752"/><circle cx="-4.5" cy="-29" r="2.5" fill="#21c051"/><circle cx="4.5" cy="-29" r="2.5" fill="#21c051"/><path d="M-2 -23 l2 2 l2 -2" stroke="#c76fdc" stroke-width="1.4" fill="none"/></g>`;

  // opravené Vánoce: Santa létá oblohou zleva doprava až za okraj a zprava doleva zpátky, dokola
  if (fly && css) s += `<g class="flyX"><g transform="translate(0 82) scale(.62)"><g class="flyFace">${SLED}</g></g></g>`;

  // padající sníh
  const sr = rng(42);
  s += `<g id="${P}snow">`;
  for (let i = 0; i < 110; i++) {
    const x0 = sr() * W, y0 = sr() * (H + 20), rr = 1.1 + sr() * 2.6, ph = sr(), k = rr > 2.6 ? 2 : 1;
    const o = (0.55 + sr() * 0.45).toFixed(2);
    if (css) {
      const dur = (k === 2 ? 6 : 11) + sr() * 3;
      s += `<circle class="flake" cx="${x0.toFixed(1)}" cy="-10" r="${rr.toFixed(1)}" fill="#fff" opacity="${o}" style="animation-duration:${dur.toFixed(1)}s;animation-delay:-${(ph * dur).toFixed(1)}s"/>`;
    } else {
      const y = ((y0 + k * (H + 20) * t) % (H + 20)) - 10;
      const x = x0 + 7 * Math.sin(2 * Math.PI * (t * k + ph));
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="#fff" opacity="${o}"/>`;
    }
  }
  if (wide) for (let i = 0; i < 170; i++) {
    const x0 = X0 + wr() * (X1 - X0), rr = 1.1 + wr() * 2.6, ph = wr(), k = rr > 2.6 ? 2 : 1, o = (0.55 + wr() * 0.45).toFixed(2);
    if (x0 > 0 && x0 < W) continue;
    const dur = (k === 2 ? 6 : 11) + wr() * 3;
    if (css) s += `<circle class="flake" cx="${x0.toFixed(1)}" cy="-10" r="${rr.toFixed(1)}" fill="#fff" opacity="${o}" style="animation-duration:${dur.toFixed(1)}s;animation-delay:-${(ph * dur).toFixed(1)}s"/>`;
    else s += `<circle cx="${x0.toFixed(1)}" cy="${(wr() * 600).toFixed(1)}" r="${rr.toFixed(1)}" fill="#fff" opacity="${o}"/>`;
  }
  s += `</g></svg>`;
  return s;
}
