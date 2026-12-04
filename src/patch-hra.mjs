// Úprava hry z impnet.cz/www/pf2027: logo IMP+BRAVE, místo teček a pilulek lomítko „/“.
// Spuštění nad původním souborem: node src/patch-hra.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = path.join(ROOT, 'hra/index.html');
let s = fs.readFileSync(P, 'utf8');
const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'img/imp-brave-logo.svg')).toString('base64');

const SL = '<span aria-hidden="true" class="text-[#a239b7]">/</span>';
const label = (color, inner, id = '') =>
  `<span${id ? ` id="${id}"` : ''} class="mono inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[.14em] ${color}">${inner}</span>`;

const rep = [
  // logo: IMPnet / BRAVE lockup místo PNG loga + pilulky „Be Brave · PF 2027“
  [/<img src="data:image\/png;base64,[^"]+" alt="IMPnet" width="196" height="54" class="h-8 w-auto sm:h-9">\s*<span class="pill hidden[^>]*>Be Brave · PF 2027<\/span>/,
   `<img src="${logo}" alt="IMPnet / BRAVE" width="271" height="48" class="w-auto" style="height:clamp(40px,4.2vw,54px)">`],
  // stavový řádek: bez pilulky a tečky
  [/<div class="mono pill hidden items-center gap-2 border border-\[#3f3e3e\] bg-\[#1c1c1c\] px-3 py-1\.5 text-\[11px\] text-\[#bebebf\] md:flex">\s*<span id="statusDot" class="statusDot h-2 w-2 rounded-full bg-\[#ff4d6d\]"><\/span>\s*<span id="statusTxt">vanoce v2026\.12 · 5 chyb<\/span>\s*<\/div>/,
   `<div class="mono hidden items-center gap-2 text-[12px] text-[#bebebf] md:flex">
        <span id="statusDot" class="hidden" aria-hidden="true"></span>
        <span id="statusTxt">vanoce v2026.12 / 5 chyb</span>
      </div>`],
  // štítek nad nadpisem: zaoblený štítek, místo tečky ikona aktualizace (dvě šipky v kruhu)
  [/(<span id="badge" class="mono pill[^"]*">)\s*<span class="h-1\.5 w-1\.5 rounded-full bg-current"><\/span>/,
   '$1<svg class="shrink-0" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>'],
  // štítek ve výsledné kartě: zaoblený štítek, bez tečky
  [/(<span class="mono pill inline-flex[^"]*">)<span class="h-1\.5 w-1\.5 rounded-full bg-current"><\/span>Deploy successful · PF 2027<\/span>/,
   '$1Deploy successful</span>'],
  // stav v JS
  ["'vanoce v2026.12 · ' + bugs", "'vanoce v2026.12 / ' + bugs"],
  ["'vanoce v2027.0 · 0 chyb ✓'", "'vanoce v2027.0 / 0 chyb ✓'"],
  ["$('#statusDot').style.background = bugs", "$('#statusDot').style.color = bugs"],
  // hotovo: vstupní stránka (rodič iframe) se dozví, že venku už má být vše opravené
  ["$('#statusDot').style.color = bugs ? '#ff4d6d' : '#21c051';", "$('#statusDot').style.color = bugs ? '#ff4d6d' : '#21c051'; if (!bugs && window.parent !== window) { try { parent.postMessage({ pf2027: 'done' }, '*'); } catch (e) {} }"],
  // blikání lomítka místo pulzujícího stínu tečky
  ['@keyframes dot{0%{box-shadow:0 0 0 0 rgba(255,77,109,.6)}100%{box-shadow:0 0 0 8px rgba(255,77,109,0)}}',
   '@keyframes dot{0%,100%{opacity:1}50%{opacity:.25}}'],
  // texty se středovou tečkou
  ['>PF 2027 · BE BRAVE</text>', '>PF 2027 / BE BRAVE</text>'],
  ['IMPnet</a> · weby, aplikace a chytré systémy', 'IMPnet</a> / weby, aplikace a chytré systémy'],
  ["sub:'doporučeno · nulová latence'", "sub:'doporučeno / nulová latence'"],
  ['<title>Vánoce potřebují update! · PF 2027 · IMPnet</title>', '<title>Vánoce potřebují update! / PF 2027 / IMPnet</title>'],
  ['content="Vánoce potřebují update! · Be Brave"', 'content="Vánoce potřebují update! / Be Brave"'],
];
// ---- obraz na stěně: rám s paspartou, logo IMPnet nad BRAVE (z originálního loga, bez lomítka) ----
{
  const src = fs.readFileSync(path.join(ROOT, 'img/imp-brave-logo.svg'), 'utf8');
  const paths = [...src.matchAll(/<path d="M([\d.]+)[^"]*"[^>]*\/>/g)].map(m => ({ x: +m[1], el: m[0] }))
    .filter(p => !p.el.includes('#1D1D1B'));
  const ids = { paint0_linear_2718_608: 'pfl0', paint1_linear_2718_608: 'pfl1', paint2_linear_2718_608: 'pfl2', paint3_linear_2718_608: 'pfl3' };
  let defs = src.match(/<defs>([\s\S]*)<\/defs>/)[1];
  const ren = t => Object.entries(ids).reduce((a, [k, v]) => a.split(k).join(v), t);
  const imp = ren(paths.filter(p => p.x < 115).map(p => p.el).join(''));   // ikona + IMPnet
  const brave = paths.filter(p => p.x > 150).map(p => p.el).join('');      // BRAVE™
  defs = ren(defs);
  // IMPnet: x 0–110, y 9–39 → šířka 66; BRAVE: x 155–271, y 16–34 → šířka 58
  const sI = 66 / 110, sB = 58 / 116;
  const frameNew = `<g id="frameIn">
            <defs>${defs}<linearGradient id="pfWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b54bcb"/><stop offset="1" stop-color="#7e2a90"/></linearGradient>
              <radialGradient id="pfLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd98a" stop-opacity=".22"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
            <path d="M14 4 L52 -16 L90 4" fill="none" stroke="#8f8e93" stroke-width="1.2"/><circle cx="52" cy="-16" r="2.2" fill="#bebebf"/>
            <ellipse cx="52" cy="26" rx="78" ry="60" fill="url(#pfLamp)"/>
            <rect x="0" y="2" width="104" height="84" rx="3" fill="#000" opacity=".35" transform="translate(3 4)"/>
            <rect x="0" y="2" width="104" height="84" rx="3" fill="url(#pfWood)"/>
            <rect x="2" y="4" width="100" height="80" rx="2" fill="none" stroke="#d58ee6" stroke-opacity=".45" stroke-width="1"/>
            <rect x="7" y="9" width="90" height="70" fill="#141414"/>
            <rect x="12" y="14" width="80" height="60" fill="#1c1c1c" stroke="#2f2f2f" stroke-width="1"/>
            <g transform="translate(${(52 - 55 * sI).toFixed(2)} ${(39 - 9 * sI - 18).toFixed(2)}) scale(${sI.toFixed(4)})">${imp}</g>
            <rect x="30" y="47.5" width="44" height=".8" fill="#3f3e3e"/>
            <g transform="translate(${(52 - 213 * sB).toFixed(2)} ${(54 - 16 * sB).toFixed(2)}) scale(${sB.toFixed(4)})">${brave}</g>
            <rect x="40" y="-6" width="24" height="4" rx="2" fill="#cba960"/><rect x="50" y="-10" width="4" height="5" fill="#8f8e93"/>
          </g>`;
  rep.push([/<g id="frameIn">\s*<rect width="90" height="70" rx="6" fill="#1c1c1c" stroke="#a239b7" stroke-width="3"\/>\s*<text[^<]*>IMPnet<\/text>\s*<text[^<]*>be\.brave\(\)<\/text>\s*<\/g>/, frameNew]);
}

// ---- patička: obrysový nápis BE BRAVE (img/be-brave-outline.svg) místo plného textu ----
{
  let w = fs.readFileSync(path.join(ROOT, 'img/be-brave-outline.svg'), 'utf8').trim();
  w = w.replace('<svg width="194" height="24"', '<svg class="mx-auto block" style="width:min(100%,900px);height:auto;opacity:.12" role="img" aria-label="BE BRAVE"')
       .replace(/stroke="white"/g, 'fill="white"'); // BE plné, ne obrys
  rep.push(['<div class="wordmark text-[clamp(56px,17vw,220px)]" aria-hidden="true">BE BRAVE</div>', w]);
}

for (const [a, b] of rep) {
  const n = typeof a === 'string' ? s.split(a).length - 1 : (s.match(new RegExp(a.source, 'g')) || []).length;
  if (n !== 1) throw new Error(`${n}× ${String(a).slice(0, 80)}`);
  s = s.replace(a, typeof a === 'string' ? () => b : b); // u regexu funguje $1
}
// písmo: všude Space Grotesk (místo JetBrains Mono a systémových písem)
s = s.replace(/&family=JetBrains\+Mono:wght@[\d;]+/g, '')
     .replace(/'JetBrains Mono',[^;}"]*/g, "'Space Grotesk',system-ui,sans-serif")
     .replace(/ui-monospace,SFMono-Regular,[^;}]*monospace/g, "'Space Grotesk',system-ui,sans-serif")
     .replace(/font-family:ui-sans-serif,system-ui,/g, "font-family:'Space Grotesk',ui-sans-serif,system-ui,");
{ const m = s.match(/.{60}(JetBrains|monospace).{30}/); if (m) throw new Error('zbylo jiné písmo: ' + m[0]); }
// šipky na tlačítkách: šikmá tenká šipka ↗ jako na bravesystem.cz
{
  const re = /stroke-width="[\d.]+" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"\/>/g;
  const n = (s.match(re) || []).length;
  if (n !== 3) throw new Error(n + '× šipka');
  s = s.replace(re, 'stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter"><path d="M7 17 17 7M8 7h9v9"/>');
}
fs.writeFileSync(P, s);
console.log('hra ok');
