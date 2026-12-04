// Sestaví vstup/index.html – zasněžený domek, klik na dveře = vstup do hry.
// Spuštění: node src/build-vstup.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { svg } = await import(pathToFileURL(path.join(ROOT, 'src/scene.mjs')).href);

const GAME = 'https://www.impnet.cz/www/pf2027/index.html?v=5';
const scene = svg({ css: true, idPrefix: 'x' });
const PAGE = 'https://www.impnet.cz/vanocni-hra';
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'img/impnet-logo.png')).toString('base64');

const html = `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Are you BRAVE enough to enter? · PF 2027 · IMPnet</title>
<meta name="description" content="Za dveřmi se rozbily Vánoce. Odvážíte se vstoupit a opravit je? PF 2027 od IMPnet.">
<meta property="og:title" content="Are you BRAVE enough to enter? · PF 2027 · IMPnet">
<meta property="og:description" content="Za dveřmi se rozbily Vánoce. Odvážíte se vstoupit?">
<meta property="og:url" content="${PAGE}">
<link rel="canonical" href="${PAGE}">
<meta name="theme-color" content="#0f0c1a">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
  :root { --bg:#141414; --card:#1c1c1c; --line:#3f3e3e; --muted:#bebebf; --purple:#a239b7; --purpleL:#c76fdc; --dev:#21c051; --red:#ff4d6d; }
  * { box-sizing: border-box; }
  html, body { margin:0; height:100%; background:#0f0c1a; color:#fff; font-family:'Space Grotesk',Arial,sans-serif; overflow:hidden; }
  #stage { position:fixed; inset:0; display:flex; align-items:flex-end; justify-content:center;
           background:linear-gradient(#0f0c1a 0%, #241a36 100%); }
  @media (max-aspect-ratio: 4/5) {
    #stage { padding-bottom:128px; background: linear-gradient(#0f0c1a, #0f0c1a) top / 100% calc(100% - 140px) no-repeat, #dcd9e8; }
  }
  @media (max-width: 560px) { .tag, .chip b { display:none; } .brand img { width:110px; height:auto; } }
  #cam { width:100%; height:100%; transform-origin:50% 70%; will-change:transform; }
  #cam svg { width:100%; height:100%; display:block; }
  /* animace scény */
  .flake { animation: fall linear infinite; }
  @keyframes fall { from { transform: translate(0,0); } 50% { transform: translate(6px,315px); } to { transform: translate(0,630px); } }
  .bulb { animation: blink 1.6s ease-in-out infinite; }
  @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:.35; } }
  #xdoor { transform-box: fill-box; transform-origin: 0% 50%; transition: transform .9s cubic-bezier(.6,0,.3,1), filter .3s; cursor:pointer; }
  #xdoor:hover, #xdoor:focus-visible { filter: drop-shadow(0 0 10px #c76fdc) brightness(1.12); outline:none; }
  .open #xdoor { transform: scaleX(.06) skewY(-6deg); }
  /* UI */
  header { position:fixed; top:0; left:0; right:0; z-index:5; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px clamp(14px,3vw,28px); pointer-events:none; }
  header a, header .chip { pointer-events:auto; }
  .brand { display:flex; align-items:center; gap:12px; text-decoration:none; color:#fff; }
  .chip { font:500 12px/1 'JetBrains Mono',Consolas,monospace; border:1px solid var(--line); background:rgba(28,28,28,.85); border-radius:999px; padding:8px 13px; color:var(--muted); white-space:nowrap; }
  .chip i { display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--red); margin-right:8px; box-shadow:0 0 8px var(--red); vertical-align:1px; }
  .tag { font:700 11px/1 'JetBrains Mono',monospace; color:var(--purpleL); border:1px solid rgba(162,57,183,.6); background:rgba(162,57,183,.12); padding:6px 9px; border-radius:8px; letter-spacing:.04em; }
  #cta { position:fixed; left:50%; bottom:max(22px, env(safe-area-inset-bottom)); transform:translateX(-50%); z-index:5; display:flex; flex-direction:column; align-items:center; gap:10px; transition:opacity .4s; }
  #enter { font:700 16px/1 'Space Grotesk',Arial,sans-serif; color:#fff; background:var(--purple); border:0; border-radius:999px; padding:15px 18px 15px 26px; display:flex; align-items:center; gap:14px; cursor:pointer; box-shadow:0 10px 30px rgba(162,57,183,.45); }
  #enter span { display:grid; place-items:center; width:30px; height:30px; border-radius:50%; background:#fff; color:var(--purple); transition:transform .25s; }
  #enter:hover span { transform:translateX(3px); }
  #cta small { font:500 12px/1.4 'JetBrains Mono',monospace; color:#5a5470; }
  #cta small a { color:#5a5470; }
  .open #cta, .open header { opacity:0; pointer-events:none; }
  #flash { position:fixed; inset:0; z-index:8; pointer-events:none; opacity:0; background:radial-gradient(circle at 50% 55%, #ffd98a 0%, #f98a2e 35%, #141414 75%); transition:opacity .7s ease-in; }
  #game { position:fixed; inset:0; z-index:9; width:100%; height:100%; border:0; background:#141414; opacity:0; visibility:hidden; transition:opacity .9s ease-out; }
  .inside #game { opacity:1; visibility:visible; }
  .inside #stage, .inside header, .inside #cta { display:none; }
  @media (prefers-reduced-motion: reduce) { .flake, .bulb { animation:none; } #cam { transition:none !important; } }
</style>
</head>
<body>
<header>
  <a class="brand" href="https://www.impnet.cz" target="_blank" rel="noopener" aria-label="IMPnet – web">
    <img src="${LOGO}" width="131" height="36" alt="IMPnet">
    <span class="tag">BE BRAVE · PF 2027</span>
  </a>
  <span class="chip"><i></i><b style="font-weight:500">vanoce v2026.12 · </b>5 chyb</span>
</header>

<div id="stage"><div id="cam">${scene}</div></div>

<div id="cta">
  <button id="enter" type="button">Otevřít dveře <span aria-hidden="true">&rarr;</span></button>
  <small>nebo klepněte přímo na dveře · <a href="${GAME}">rovnou do hry</a></small>
</div>
<div id="flash"></div>
<iframe id="game" title="Vánoční hra PF 2027" allow="autoplay; fullscreen; clipboard-write; web-share" loading="lazy"></iframe>

<script>
(() => {
  const svg = document.querySelector('#cam svg');
  const cam = document.getElementById('cam');
  const door = document.getElementById('xdoor');
  const game = document.getElementById('game');
  const flash = document.getElementById('flash');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  door.setAttribute('role', 'button'); door.setAttribute('tabindex', '0');
  door.setAttribute('aria-label', 'Otevřít dveře a vstoupit do hry');

  // výřez scény podle poměru stran: na mobilu přiblížit domek
  function frame() {
    const a = innerWidth / innerHeight;
    if (a < 0.8) { svg.setAttribute('viewBox', '282 -140 436 740'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); }
    else if (a < 1.3) { svg.setAttribute('viewBox', '120 0 760 600'); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); }
    else { svg.setAttribute('viewBox', '0 0 1000 600'); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); }
  }
  frame(); addEventListener('resize', frame);

  // hru načíst dopředu, ať je po vstupu hned připravená
  const preload = () => { if (!game.src) game.src = ${JSON.stringify(GAME)}; };
  setTimeout(preload, 1200);

  let busy = false;
  function enter() {
    if (busy) return; busy = true; preload();
    document.body.classList.add('open');
    const r = document.getElementById('xdoorLight').getBoundingClientRect();
    const ox = r.left + r.width / 2, oy = r.top + r.height * 0.55;
    cam.style.transformOrigin = ox + 'px ' + oy + 'px';
    if (reduce) { document.body.classList.add('inside'); return; }
    setTimeout(() => {
      cam.style.transition = 'transform 1.5s cubic-bezier(.7,0,.25,1)';
      const z = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.6;
      cam.style.transform = 'scale(' + z + ')';
      flash.style.opacity = '1';
    }, 650);
    setTimeout(() => {
      document.body.classList.add('inside');
      flash.style.transition = 'opacity 1s ease-out'; flash.style.opacity = '0';
      history.replaceState(null, '', '#uvnitr');
    }, 2100);
  }
  door.addEventListener('click', enter);
  door.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } });
  document.getElementById('enter').addEventListener('click', enter);
  // přímý odkaz #uvnitr = rovnou hra
  if (location.hash === '#uvnitr') { preload(); document.body.classList.add('inside'); }
})();
</script>
</body>
</html>`;

fs.mkdirSync(path.join(ROOT, 'vstup'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'vstup/index.html'), html);
console.log('vstup/index.html ok');
