// Sestaví vstup/index.html – zasněžený domek, klik na dveře = vstup do hry.
// Spuštění: node src/build-vstup.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { svg } = await import(pathToFileURL(path.join(ROOT, 'src/scene.mjs')).href);

// Na impnet.cz se načte nasazená hra, jinde (GitHub Pages náhled) upravená kopie ze složky hra/.
const GAME_LIVE = '/www/pf2027/index.html?v=6';
const GAME_PREVIEW = '../hra/index.html?v=' + Date.now().toString(36);
// hlavní: vstup = nefunkční potemnělá chatka, po dohrání hry opravená; vstup-v1 = původní rozsvícená chatka
for (const [DIR, broken] of [['vstup', true], ['vstup-v1', false]]) {
const scene = svg({ css: true, idPrefix: 'x', wide: true, broken });
const fixedScene = broken ? svg({ css: true, idPrefix: 'x', wide: true, fly: true }) : '';
const PAGE = 'https://www.impnet.cz/vanocni-hra';
const LOGO = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'img/imp-brave-logo.svg')).toString('base64');

const html = `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Are you BRAVE enough to enter? / PF 2027 / IMPnet</title>
<meta name="description" content="Za dveřmi se rozbily Vánoce. Odvážíte se vstoupit a opravit je? PF 2027 od IMPnet.">
<meta property="og:title" content="Are you BRAVE enough to enter? / PF 2027 / IMPnet">
<meta property="og:description" content="Za dveřmi se rozbily Vánoce. Odvážíte se vstoupit?">
<meta property="og:url" content="${PAGE}">
<link rel="canonical" href="${PAGE}">
<meta name="theme-color" content="#0f0c1a">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
<style>
  :root { --bg:#141414; --card:#1c1c1c; --line:#3f3e3e; --muted:#bebebf; --purple:#a239b7; --purpleL:#c76fdc; --dev:#21c051; --red:#ff4d6d; }
  * { box-sizing: border-box; }
  html, body { margin:0; height:100%; background:#0f0c1a; color:#fff; font-family:'Space Grotesk',Arial,sans-serif; overflow:hidden; }
  #stage { position:fixed; inset:0; display:flex; align-items:flex-end; justify-content:center;
           background:linear-gradient(#0f0c1a 0%, #241a36 100%); }
  @media (max-aspect-ratio: 4/5) {
    #stage { padding-bottom:128px; background: linear-gradient(#0f0c1a, #0f0c1a) top / 100% calc(100% - 140px) no-repeat, #dcd9e8; }
  }
  @media (max-width: 560px) { .status b { display:none; } .brand img { width:170px; height:auto; } }
  #cam { width:100%; height:100%; transform-origin:50% 70%; will-change:transform; }
  #cam svg { width:100%; height:100%; display:block; }
  /* animace scény */
  .flake { animation: fall linear infinite; }
  .puff { opacity:0; transform-box:fill-box; transform-origin:center; animation: puff 6.6s linear infinite; }
  @keyframes puff { 0% { opacity:0; transform:translate(0,0) scale(.6); } 12% { opacity:.2; } 55% { opacity:.12; transform:translate(14px,-70px) scale(1.6); } 100% { opacity:0; transform:translate(4px,-150px) scale(2.6); } }
  @keyframes fall { from { transform: translate(0,0); } 50% { transform: translate(6px,315px); } to { transform: translate(0,630px); } }
  .bulb { animation: blink 1.6s ease-in-out infinite; }
  /* nefunkční chatka: problikávající světýlka, rozbitý neon, Santa ve stromě */
  .flick { animation: flick 3.2s steps(1) infinite; }
  @keyframes flick { 0%,100% { opacity:0; } 8% { opacity:1; } 10% { opacity:0; } 14% { opacity:.8; } 16%,60% { opacity:0; } 62% { opacity:.6; } 64% { opacity:0; } }
  .neonbad { animation: neonbad 4.5s steps(1) infinite; }
  @keyframes neonbad { 0%,100% { opacity:.45; } 6% { opacity:.9; } 8% { opacity:.3; } 11% { opacity:.85; } 13%,70% { opacity:.4; } 72% { opacity:.8; } 74% { opacity:.35; } }
  /* Santa letí do stromu, odrazí se a zkouší to znovu (jako v okně ve hře) */
  .santa { transform-box: fill-box; transform-origin: 70% 50%; animation: santa 1.9s ease-in infinite; }
  @keyframes santa { 0% { transform: translate(-60px,0); } 58% { transform: translate(0,0); } 62% { transform: translate(-9px,-4px) rotate(-9deg); } 80% { transform: translate(-38px,1px) rotate(0); } 100% { transform: translate(-60px,0); } }
  .err { animation: blink 1.2s ease-in-out infinite; }
  /* po opravě: Santa létá zleva doprava za okraj obrazovky a zprava doleva zpátky */
  .flyX { animation: flyX 18s linear infinite; }
  @keyframes flyX { 0% { transform: translate(-800px,0); } 12% { transform: translate(-176px,-14px); } 25% { transform: translate(500px,6px); } 37% { transform: translate(1124px,-12px); } 50% { transform: translate(1800px,0); } 62% { transform: translate(1176px,-14px); } 75% { transform: translate(500px,8px); } 87% { transform: translate(-124px,-10px); } 100% { transform: translate(-800px,0); } }
  .flyFace { transform-box: fill-box; transform-origin: center; animation: flyFace 18s steps(1) infinite; }
  @keyframes flyFace { 0% { transform: scaleX(1); } 50% { transform: scaleX(-1); } }
  @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:.35; } }
  #xdoor { transform-box: fill-box; transform-origin: 0% 50%; transition: transform .9s cubic-bezier(.6,0,.3,1), filter .3s; cursor:pointer; }
  #xdoor:hover, #xdoor:focus-visible { filter: drop-shadow(0 0 10px #c76fdc) brightness(1.12); outline:none; }
  .open #xdoor { transform: scaleX(.06) skewY(-6deg); }
  /* UI */
  header { position:fixed; top:0; left:0; right:0; z-index:5; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:16px clamp(14px,3vw,28px); pointer-events:none; }
  header a { pointer-events:auto; }
  .brand { display:flex; align-items:center; gap:12px; text-decoration:none; color:#fff; }
  .status { font:500 12px/1 'Space Grotesk',Arial,sans-serif; color:var(--muted); white-space:nowrap; letter-spacing:.02em; }
  .status b { font-weight:500; }
  .sl { color:var(--purple); font-weight:700; }
  #cta { position:fixed; left:50%; bottom:max(22px, env(safe-area-inset-bottom)); transform:translateX(-50%); z-index:5; display:flex; flex-direction:column; align-items:center; gap:10px; transition:opacity .4s; }
  #enter { font:700 16px/1 'Space Grotesk',Arial,sans-serif; color:#fff; background:var(--purple); border:0; border-radius:999px; padding:16px 26px 16px 30px; display:flex; align-items:center; gap:22px; cursor:pointer; box-shadow:0 10px 30px rgba(162,57,183,.45); }
  #enter span { display:grid; place-items:center; width:18px; height:18px; color:#fff; transition:transform .25s; }
  #enter:hover span { transform:translate(2px,-2px); }
  #cta small { font:500 12px/1.4 'Space Grotesk',sans-serif; color:#5a5470; }
  #cta small a { color:#5a5470; }
  .open #cta, .open header { opacity:0; pointer-events:none; }
  #flash { position:fixed; inset:0; z-index:8; pointer-events:none; opacity:0; background:${broken ? 'radial-gradient(circle at 50% 55%, #2a2738 0%, #16141f 45%, #0b0a10 80%)' : 'radial-gradient(circle at 50% 55%, #ffd98a 0%, #f98a2e 35%, #141414 75%)'}; transition:opacity .7s ease-in; }
  #game { position:fixed; inset:0; z-index:9; width:100%; height:100%; border:0; background:#141414; opacity:0; visibility:hidden; transition:opacity .9s ease-out; }
  .inside #game { opacity:1; visibility:visible; }
  .inside #stage, .inside header, .inside #cta { display:none; }
  /* tlačítko Jít ven (jen uvnitř) */
  #exit { position:fixed; left:clamp(12px,2.4vw,24px); bottom:max(16px, env(safe-area-inset-bottom)); z-index:10; display:none; align-items:center; gap:12px; font:700 14px/1 'Space Grotesk',Arial,sans-serif; color:#fff; background:rgba(28,28,28,.88); border:1px solid #3f3e3e; border-radius:999px; padding:12px 18px 12px 20px; cursor:pointer; backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); transition:background .25s, border-color .25s, box-shadow .25s; }
  #exit svg { transition:transform .25s; }
  #exit:hover { border-color:#a239b7; }
  #exit:hover svg { transform:translate(-2px,2px); }
  .inside #exit { display:flex; }
  #exit.done { background:#a239b7; border-color:#a239b7; box-shadow:0 10px 30px rgba(162,57,183,.45); }
  .status.ok b, .status.ok { color:#6fe08f; }
  @media (prefers-reduced-motion: reduce) { .flake, .bulb, .flick, .neonbad, .santa, .err, .flyX, .flyFace { animation:none; } .puff { animation:none; opacity:.1; } #cam { transition:none !important; } }
</style>
</head>
<body>
<header>
  <a class="brand" href="https://www.impnet.cz" target="_blank" rel="noopener" aria-label="IMPnet – web">
    <img src="${LOGO}" width="226" height="40" alt="IMPnet / BRAVE">
  </a>
  <span class="status"><b>vanoce v2026.12 <span class="sl">/</span> </b>5 chyb</span>
</header>

<div id="stage"><div id="cam">${scene}</div></div>

<div id="cta">
  <button id="enter" type="button">Otevřít dveře <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></span></button>
  <small>nebo klepněte přímo na dveře <span class="sl">/</span> <a id="direct" href="${GAME_PREVIEW}">rovnou do hry</a></small>
</div>
<div id="flash"></div>
<button id="exit" type="button"><span id="exitTxt">Jít ven</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="M17 7 7 17M16 17H7V8"/></svg></button>
${broken ? `<template id="fixedScene">${fixedScene}</template>` : ''}
<iframe id="game" title="Vánoční hra PF 2027" allow="autoplay; fullscreen; clipboard-write; web-share" loading="lazy"></iframe>

<script>
(() => {
  let svg = document.querySelector('#cam svg');
  const cam = document.getElementById('cam');
  let door = document.getElementById('xdoor');
  const game = document.getElementById('game');
  const flash = document.getElementById('flash');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function bindDoor() {
    door.setAttribute('role', 'button'); door.setAttribute('tabindex', '0');
    door.setAttribute('aria-label', 'Otevřít dveře a vstoupit do hry');
    door.addEventListener('click', enter);
    door.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } });
  }

  // výřez scény podle poměru stran: na mobilu přiblížit domek
  function frame() {
    const a = innerWidth / innerHeight;
    if (a < 0.8) { svg.setAttribute('viewBox', '282 -140 436 740'); svg.setAttribute('preserveAspectRatio', 'xMidYMax meet'); }
    else if (a < 1.3) { svg.setAttribute('viewBox', '120 0 760 600'); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); }
    else if (a < 1000 / 550) { svg.setAttribute('viewBox', '0 0 1000 600'); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); }
    // široké monitory: nad střechou nechat místo, scéna pokračuje do stran
    else { const w = 550 * a; svg.setAttribute('viewBox', (500 - w / 2).toFixed(1) + ' 50 ' + w.toFixed(1) + ' 550'); svg.setAttribute('preserveAspectRatio', 'xMidYMax slice'); }
  }
  frame(); addEventListener('resize', frame);

  // hru načíst dopředu, ať je po vstupu hned připravená
  const GAME = /(^|.)impnet.cz$/.test(location.hostname) ? ${JSON.stringify(GAME_LIVE)} : ${JSON.stringify(GAME_PREVIEW)};
  document.getElementById('direct').href = GAME;
  const preload = () => { if (!game.src) game.src = GAME; };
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
  bindDoor();
  document.getElementById('enter').addEventListener('click', enter);

  // hra hlásí dohrání -> venku už vše funguje
  let done = false;
  const exitBtn = document.getElementById('exit');
  addEventListener('message', e => {
    if (!e.data || e.data.pf2027 !== 'done' || done) return;
    done = true;
    exitBtn.classList.add('done');
    document.getElementById('exitTxt').textContent = 'Jít ven, už to funguje';
  });

  // Jít ven: zpátky před chaloupku (po dohrání opravenou)
  function exit() {
    busy = false;
    const tpl = document.getElementById('fixedScene');
    if (done && tpl) {
      cam.innerHTML = tpl.innerHTML; tpl.remove();
      svg = cam.querySelector('svg'); door = document.getElementById('xdoor');
      bindDoor(); frame();
    }
    if (done) {
      const st = document.querySelector('.status');
      // opravená chaloupka: za dveřmi zase hoří krb, vstup přes teplé světlo
      flash.style.background = 'radial-gradient(circle at 50% 55%, #ffd98a 0%, #f98a2e 35%, #141414 75%)';
      st.classList.add('ok'); st.innerHTML = '<b>vanoce v2027.0 <span class="sl">/</span> </b>0 chyb ✓';
      document.querySelector('#enter').firstChild.textContent = 'Zpátky dovnitř ';
    }
    cam.style.transition = 'none'; cam.style.transform = '';
    document.body.classList.remove('inside', 'open');
    flash.style.transition = 'none'; flash.style.opacity = '0';
    // po návratu vrátit plynulé přechody pro další vstup (záblesk i zoom)
    requestAnimationFrame(() => requestAnimationFrame(() => { flash.style.transition = ''; }));
    history.replaceState(null, '', location.pathname + location.search);
  }
  exitBtn.addEventListener('click', exit);
  // přímý odkaz #uvnitr = rovnou hra
  if (location.hash === '#uvnitr') { preload(); document.body.classList.add('inside'); }
})();
</script>
</body>
</html>`;

fs.mkdirSync(path.join(ROOT, DIR), { recursive: true });
fs.writeFileSync(path.join(ROOT, DIR + '/index.html'), html);
console.log(DIR + '/index.html ok');
}
