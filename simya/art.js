/* Simya Bulmacası — kodla çizilmiş simgeler ve aletler (SVG) */
'use strict';
const ART = (() => {
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return rgb(A.map((v, i) => v + (B[i] - v) * t)); };

  /* ---------- Malzeme simgeleri (64x64) ---------- */
  function ingShape(i) {
    const g = `url(#ig-${i.id})`, c1 = i.c1, c2 = i.c2, dk = mix(c1, '#000000', .45);
    switch (i.sh) {
      case 'yaprak': return `<path d="M12 52C12 28 28 12 54 10C54 36 38 52 12 52Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <path d="M12 52C24 40 36 28 48 16" stroke="${c2}" stroke-width="2" fill="none" opacity=".8"/>
        <path d="M24 40l-2-9M31 33l-2-10M38 26l-1-8M24 40l9 1M31 33l10 1M38 26l8 1" stroke="${c2}" stroke-width="1.2" opacity=".55"/>`;
      case 'cicek': return [0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="17" rx="8" ry="14" fill="${g}" stroke="${dk}" stroke-width="1.2" transform="rotate(${a} 32 32)"/>`).join('') +
        `<circle cx="32" cy="32" r="7.5" fill="${c2}" stroke="${dk}" stroke-width="1.2"/><circle cx="29.5" cy="29.5" r="2" fill="#fff" opacity=".7"/>`;
      case 'yosun': return `<path d="M8 50C8 40 16 36 22 40C22 30 34 28 36 36C40 28 54 30 54 42C60 44 58 54 50 54H12C8 54 6 52 8 50Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <g fill="${c2}"><circle cx="20" cy="45" r="2"/><circle cx="33" cy="41" r="2.4"/><circle cx="45" cy="46" r="2"/><circle cx="27" cy="50" r="1.5"/><circle cx="40" cy="51" r="1.5"/></g>
        <path d="M18 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM46 14l1.4 3.5 3.6 1.5-3.6 1.4L46 24l-1.4-3.6L41 19l3.6-1.5z" fill="#fff" opacity=".85"/>`;
      case 'mantar': return `<path d="M26 34h12l3 20H23z" fill="${c2}" stroke="${dk}" stroke-width="1.5"/>
        <path d="M6 36C6 18 18 8 32 8S58 18 58 36C50 32 14 32 6 36Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <g fill="${c2}" opacity=".85"><circle cx="22" cy="20" r="3.5"/><circle cx="38" cy="16" r="2.5"/><circle cx="45" cy="26" r="3"/><circle cx="30" cy="27" r="2"/></g>`;
      case 'sarmasik': return `<path d="M32 58C32 46 18 44 20 32S40 22 38 12" stroke="${dk}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M32 58C32 46 18 44 20 32S40 22 38 12" stroke="${c1}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M20 34C10 34 6 26 8 20C16 20 22 26 20 34ZM36 24C46 26 52 20 52 12C44 10 36 16 36 24ZM28 48C38 52 46 48 48 42C40 38 30 42 28 48Z" fill="${g}" stroke="${dk}" stroke-width="1.2"/>
        <circle cx="38" cy="11" r="4" fill="${c2}"/><circle cx="12" cy="44" r="3" fill="${c2}" opacity=".8"/>`;
      case 'kok': return `<path d="M30 6C38 6 40 14 36 22C34 30 42 34 40 44C38 52 30 60 26 58C30 50 22 44 24 34C26 26 20 20 24 12C25 8 27 6 30 6Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <path d="M36 30C44 32 50 38 54 46M26 40C18 42 12 48 10 54M38 46C42 50 44 54 44 58" stroke="${dk}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M29 12C31 18 28 24 30 30" stroke="${c2}" stroke-width="1.6" fill="none" opacity=".7"/>`;
      case 'simsek': return `<path d="M12 50C12 28 28 12 54 10C54 36 38 52 12 52Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <path d="M36 14L24 32h9l-6 16 15-20h-9l6-14z" fill="#fff" stroke="${dk}" stroke-width="1.2" stroke-linejoin="round"/>`;
      case 'kristal': return `<path d="M20 56L14 30 22 14 30 30 28 56Z" fill="${g}" stroke="${dk}" stroke-width="1.4"/>
        <path d="M30 56L28 22 38 6 48 22 44 56Z" fill="${g}" stroke="${dk}" stroke-width="1.4"/>
        <path d="M44 56L46 36 52 28 58 38 54 56Z" fill="${g}" stroke="${dk}" stroke-width="1.4"/>
        <path d="M38 6L37 56M22 14l1 42" stroke="#fff" stroke-width="1.3" opacity=".55"/>
        <path d="M10 56h48" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>`;
      case 'toz': return `<path d="M6 54C10 40 22 30 32 30S54 40 58 54Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <g fill="${c2}"><circle cx="22" cy="46" r="1.6"/><circle cx="32" cy="40" r="1.8"/><circle cx="40" cy="47" r="1.5"/><circle cx="28" cy="51" r="1.2"/><circle cx="46" cy="52" r="1.2"/></g>
        <g fill="${c1}"><circle cx="20" cy="22" r="2"/><circle cx="44" cy="18" r="1.6"/><circle cx="33" cy="14" r="2.4"/></g>
        <path d="M48 26l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff" opacity=".8"/>`;
      case 'damla': return `<path d="M32 6C40 20 50 30 50 42A18 18 0 0 1 14 42C14 30 24 20 32 6Z" fill="${g}" stroke="${dk}" stroke-width="1.6"/>
        <path d="M22 40C22 34 26 28 29 24" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".65"/><circle cx="23" cy="46" r="2" fill="#fff" opacity=".6"/>`;
      case 'kanat': return `<path d="M4 22C14 16 24 18 32 26C40 18 50 16 60 22C58 32 52 40 46 44C44 38 40 36 36 40C34 34 30 34 28 40C24 36 20 38 18 44C12 40 6 32 4 22Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <path d="M32 26L18 44M32 26L28 40M32 26L36 40M32 26L46 44" stroke="${c2}" stroke-width="1.2" opacity=".6"/><circle cx="32" cy="26" r="3.5" fill="${dk}"/>`;
      case 'kan': return `<rect x="24" y="6" width="16" height="8" rx="2" fill="#a07850" stroke="#4a3018" stroke-width="1.2"/>
        <path d="M26 14h12v8c8 3 12 10 12 18a18 18 0 0 1-36 0c0-8 4-15 12-18z" fill="rgba(220,240,255,.12)" stroke="#cfe0ef" stroke-width="1.5"/>
        <path d="M15 38h34a17 17 0 0 1-34 0z" fill="${g}"/><path d="M20 30c2-3 4-5 7-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/>
        <g fill="${c2}" opacity=".8"><circle cx="26" cy="46" r="2"/><circle cx="36" cy="42" r="1.5"/><circle cx="33" cy="50" r="1.2"/></g>`;
      case 'pul': return `<path d="M32 4C44 10 52 20 52 34C52 48 42 58 32 60C22 58 12 48 12 34C12 20 20 10 32 4Z" fill="${g}" stroke="${dk}" stroke-width="1.6"/>
        <path d="M18 30C24 24 40 24 46 30M16 42C24 36 40 36 48 42M22 52C28 48 36 48 42 52" stroke="${dk}" stroke-width="1.6" fill="none" opacity=".7"/>
        <path d="M32 8V58" stroke="${c2}" stroke-width="1.4" opacity=".6"/><path d="M22 16C26 12 30 10 32 9" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6" fill="none"/>`;
      case 'goz': return `<path d="M4 32C14 16 50 16 60 32C50 48 14 48 4 32Z" fill="#f3f0d8" stroke="${dk}" stroke-width="1.6"/>
        <circle cx="32" cy="32" r="13" fill="${g}" stroke="${dk}" stroke-width="1.4"/><ellipse cx="32" cy="32" rx="3" ry="11" fill="#0b0f08"/>
        <circle cx="27" cy="27" r="3" fill="#fff" opacity=".8"/>`;
      case 'tuy': return `<path d="M52 6C30 10 16 26 14 50C26 48 44 36 52 6Z" fill="${g}" stroke="${dk}" stroke-width="1.5"/>
        <path d="M52 6L10 58" stroke="${dk}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M44 16l-12 0M40 22l-14 2M36 28l-14 4M32 34l-12 4M46 12l2 10M42 18l2 12M38 24l1 12" stroke="${c2}" stroke-width="1.2" opacity=".7"/>`;
      case 'oz': {
        const s = { ates: '<path d="M32 21L43 40H21Z" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>',
          su: '<path d="M32 43L43 24H21Z" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>',
          toprak: '<path d="M32 43L43 24H21Z M24 31H40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>',
          hava: '<path d="M32 21L43 40H21Z M24 33H40" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/>',
          isik: '<circle cx="32" cy="32" r="6" fill="#fff"/><path d="M32 20v5M32 39v5M20 32h5M39 32h5M24 24l3 3M37 37l3 3M40 24l-3 3M27 37l-3 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
          golge: '<path d="M37 22A11 11 0 1 0 37 42A8.5 8.5 0 1 1 37 22Z" fill="#e9e0ff"/>',
          ruh: '<path d="M32 19l3 9.5 10 .5-8 6 3 10-8-6-8 6 3-10-8-6 10-.5z" fill="#fff"/>' }[i.sym] || '';
        return `<circle cx="32" cy="32" r="26" fill="url(#ir-${i.id})" stroke="${dk}" stroke-width="1.5"/>
          <circle cx="32" cy="32" r="21" fill="none" stroke="${c2}" stroke-width="1" opacity=".5"/>${s}
          <ellipse cx="23" cy="20" rx="7" ry="4" fill="#fff" opacity=".35" transform="rotate(-30 23 20)"/>`;
      }
    }
    return '';
  }

  /* ---------- Ürün simgeleri ---------- */
  function prodShape(p) {
    const g = `url(#pg-${p.id})`, c = p.renk, dk = mix(c, '#000000', .55), glass = 'rgba(225,240,255,.16)', gs = '#d8e6f3';
    const cork = '<rect x="26" y="4" width="12" height="8" rx="2" fill="#a37b4f" stroke="#4d351c" stroke-width="1.2"/>';
    switch (p.sekil || p.tur) {
      case 'İksir': return cork + `<path d="M27 12h10v10c9 3 15 11 15 20a20 20 0 0 1-40 0c0-9 6-17 15-20z" fill="${glass}" stroke="${gs}" stroke-width="1.6"/>
        <path d="M13 40h38a19 19 0 0 1-38 0z" fill="${g}"/><path d="M19 32c2-4 6-7 9-8" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".6"/>
        <g fill="#fff" opacity=".55"><circle cx="26" cy="48" r="2"/><circle cx="37" cy="44" r="1.5"/><circle cx="33" cy="53" r="1.2"/></g>`;
      case 'Hap': return `<g transform="rotate(-30 24 34)"><rect x="8" y="26" width="32" height="15" rx="7.5" fill="#f4efe4" stroke="${dk}" stroke-width="1.4"/><path d="M24 26h8.5a7.5 7.5 0 0 1 0 15H24z" fill="${g}" stroke="${dk}" stroke-width="1.4"/></g>
        <circle cx="44" cy="42" r="11" fill="${g}" stroke="${dk}" stroke-width="1.4"/><path d="M36 42h16" stroke="${dk}" stroke-width="1.4"/><circle cx="40" cy="37" r="2.5" fill="#fff" opacity=".5"/>`;
      case 'Toz': return `<path d="M20 20c-2-6 4-10 12-10s14 4 12 10l-3 4c10 6 14 14 14 22 0 8-8 12-23 12S9 54 9 46c0-8 4-16 14-22z" fill="#c9a77a" stroke="#5c4326" stroke-width="1.5"/>
        <path d="M20 22c8 3 16 3 24 0" stroke="#5c4326" stroke-width="2.4" fill="none"/><circle cx="32" cy="44" r="9" fill="${g}" stroke="${dk}" stroke-width="1.2"/>
        <g fill="${c}"><circle cx="48" cy="12" r="1.8"/><circle cx="54" cy="18" r="1.3"/><circle cx="51" cy="7" r="1"/></g>`;
      case 'Merhem': return `<rect x="12" y="16" width="40" height="9" rx="3" fill="#8a6a45" stroke="#3e2c16" stroke-width="1.4"/>
        <path d="M14 25h36v24a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="${glass}" stroke="${gs}" stroke-width="1.6"/>
        <path d="M16 32h32v17a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z" fill="${g}"/><path d="M20 36v12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>`;
      case 'Yağ': return `<rect x="27" y="4" width="10" height="7" rx="2" fill="#a37b4f" stroke="#4d351c" stroke-width="1.2"/>
        <path d="M28 11h8v8l6 6v29a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6V25l6-6z" fill="${glass}" stroke="${gs}" stroke-width="1.6"/>
        <path d="M24 32h16v22a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4z" fill="${g}"/><path d="M27 36v14" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>
        <path d="M50 30c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11z" fill="${c}" stroke="${dk}" stroke-width="1"/>`;
      case 'Zehir': return cork + `<path d="M26 12h12v8l10 10v22a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8V30l10-10z" fill="${glass}" stroke="${gs}" stroke-width="1.6"/>
        <path d="M18 34h28v18a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="${g}"/>
        <circle cx="32" cy="42" r="6.5" fill="#f1ece0"/><rect x="28.5" y="46" width="7" height="5" rx="1.5" fill="#f1ece0"/><circle cx="29.6" cy="42" r="1.7" fill="#222"/><circle cx="34.4" cy="42" r="1.7" fill="#222"/>`;
      case 'Panzehir': return cork + `<path d="M26 12h12v8l10 10v22a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8V30l10-10z" fill="${glass}" stroke="${gs}" stroke-width="1.6"/>
        <path d="M18 34h28v18a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="${g}"/><path d="M32 38v14M25 45h14" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
      default: /* Öz */ return `<path d="M28 4h8v8h-8z" fill="#c9b06a" stroke="#5c4a1c" stroke-width="1.2"/>
        <path d="M32 12L50 30 32 60 14 30Z" fill="${glass}" stroke="${gs}" stroke-width="1.6"/><path d="M32 18L45 31 32 54 19 31Z" fill="${g}"/>
        <path d="M19 31h26M32 18v36" stroke="#fff" stroke-width="1" opacity=".45"/><path d="M24 27l6-6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`;
    }
  }

  function sprite() {
    let defs = '', sym = '';
    for (const i of INGS) {
      defs += `<linearGradient id="ig-${i.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${i.c2}"/><stop offset="1" stop-color="${i.c1}"/></linearGradient>
        <radialGradient id="ir-${i.id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${i.c2}"/><stop offset=".55" stop-color="${i.c1}"/><stop offset="1" stop-color="${mix(i.c1, '#000000', .55)}"/></radialGradient>`;
      sym += `<symbol id="i-${i.id}" viewBox="0 0 64 64">${ingShape(i)}</symbol>`;
    }
    for (const p of PRODS) {
      defs += `<linearGradient id="pg-${p.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(p.renk, '#ffffff', .35)}"/><stop offset="1" stop-color="${mix(p.renk, '#000000', .25)}"/></linearGradient>`;
      sym += `<symbol id="p-${p.id}" viewBox="0 0 64 64">${prodShape(p)}</symbol>`;
    }
    defs += `<linearGradient id="pg-camur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7656"/><stop offset="1" stop-color="#3e3122"/></linearGradient>`;
    sym += `<symbol id="p-camur" viewBox="0 0 64 64"><path d="M8 50c0-10 8-14 14-12 2-8 12-10 16-4 6-4 16 0 16 8 4 2 4 10-2 12H12c-4 0-4-2-4-4z" fill="url(#pg-camur)" stroke="#2a2016" stroke-width="1.5"/><circle cx="24" cy="46" r="3" fill="#a89270" opacity=".7"/><circle cx="40" cy="44" r="2" fill="#a89270" opacity=".7"/><path d="M30 30c-2-4 2-6 0-10M40 28c-2-4 2-6 0-10" stroke="#8a7656" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/></symbol>`;
    sym += `<symbol id="p-boom" viewBox="0 0 64 64"><path d="M32 4l6 14 14-8-6 15 15 3-13 8 10 12-15-3-1 15-10-12-10 12-1-15-15 3 10-12L3 28l15-3-6-15 14 8z" fill="#ffb02e" stroke="#8a2a00" stroke-width="1.5" stroke-linejoin="round"/><path d="M32 18l3 8 8-3-4 8 8 4-9 2 3 8-9-4-9 4 3-8-9-2 8-4-4-8 8 3z" fill="#fff3b0"/></symbol>`;
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs>${sym}</svg>`;
  }

  const ing = (id, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 64 64" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const prod = (id, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 64 64" aria-hidden="true"><use href="#p-${id}"/></svg>`;

  /* ---------- Küçük alet simgeleri (düğmeler için) ---------- */
  const toolIcon = {
    kazan: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h22c0 8-4 13-11 13S5 20 5 12z" fill="currentColor"/><ellipse cx="16" cy="12" rx="11" ry="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 28l2-3M23 28l-2-3M12 9c-1-2 1-3 0-5M17 9c-1-2 1-3 0-5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    havan: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16h22c-1 7-5 10-11 10S6 23 5 16z" fill="currentColor"/><rect x="11" y="26" width="10" height="3" rx="1" fill="currentColor"/><path d="M14 17L22 3" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
    damitici: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="10" cy="21" r="7" fill="currentColor"/><path d="M10 14V7c0-3 6-3 9 1l7 10" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M24 22h5v5a2.5 2.5 0 0 1-5 0z" fill="currentColor"/></svg>',
    kadeh: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 11h16c0 6-3 9-8 9s-8-3-8-9z" fill="currentColor"/><path d="M16 20v6M11 28h10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M20 3a4 4 0 1 0 3 6 3.2 3.2 0 1 1-3-6z" fill="currentColor"/></svg>'
  };

  /* ---------- Büyük aletler (sahne) ---------- */
  function bubbles(xs, y, cls = 'bub') {
    return xs.map(([x, r, d]) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${d}s"/>`).join('');
  }
  const steam = (xs, y) => `<g class="steam">${xs.map((x, i) => `<path d="M${x} ${y}c-10-14 10-22 0-36s8-20 0-30" style="animation-delay:${i * .45}s"/>`).join('')}</g>`;

  const apparatus = {
    kazan: `<svg viewBox="0 0 320 250" class="app kazan" aria-hidden="true"><defs>
        <linearGradient id="potG" x1="0" x2="1"><stop offset="0" stop-color="#15171d"/><stop offset=".42" stop-color="#4b5161"/><stop offset=".6" stop-color="#2c3039"/><stop offset="1" stop-color="#101217"/></linearGradient>
        <radialGradient id="fireG" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".35" stop-color="#ffb02e"/><stop offset=".8" stop-color="#ff4a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="160" cy="240" rx="128" ry="9" fill="#000" opacity=".45"/>
      <g class="fire"><path class="flame" d="M118 238c-14-20 4-30 0-52 16 14 24 30 14 52z" fill="url(#fireG)"/><path class="flame f2" d="M146 240c-16-26 8-38 2-66 22 18 30 42 14 66z" fill="url(#fireG)"/><path class="flame f3" d="M180 238c-12-22 6-30 4-56 18 16 22 36 10 56z" fill="url(#fireG)"/></g>
      <rect x="92" y="226" width="136" height="13" rx="6.5" fill="#5a3a22" transform="rotate(-5 160 232)"/><rect x="92" y="226" width="136" height="13" rx="6.5" fill="#6b4529" transform="rotate(6 160 232)"/>
      <path d="M78 196l-14 34h14l12-28zM242 196l14 34h-14l-12-28z" fill="#1c1f26"/>
      <g class="pot"><path d="M46 104A114 22 0 0 0 274 104C274 186 230 222 160 222S46 186 46 104Z" fill="url(#potG)"/>
      <path d="M62 128c4 40 30 66 70 76" stroke="#fff" stroke-width="5" opacity=".07" fill="none" stroke-linecap="round"/>
      <ellipse cx="160" cy="104" rx="114" ry="22" fill="#0b0c10"/>
      <ellipse class="liq" cx="160" cy="108" rx="102" ry="16"/>
      <ellipse cx="128" cy="104" rx="42" ry="5" fill="#fff" opacity=".16"/>
      ${bubbles([[96, 5, 0], [124, 3.5, .5], [150, 6, 1.1], [178, 4, .3], [204, 5.5, .8], [228, 3.5, 1.4], [138, 3, 1.7], [192, 3, 2]], 110)}
      <ellipse cx="160" cy="104" rx="114" ry="22" fill="none" stroke="#5f6676" stroke-width="7"/>
      <path d="M46 104A114 22 0 0 0 274 104" fill="none" stroke="#7b8394" stroke-width="3" opacity=".6"/>
      <circle cx="40" cy="128" r="10" fill="none" stroke="#3b404d" stroke-width="5"/><circle cx="280" cy="128" r="10" fill="none" stroke="#3b404d" stroke-width="5"/></g>
      ${steam([118, 160, 202], 84)}</svg>`,

    havan: `<svg viewBox="0 0 320 250" class="app havan" aria-hidden="true"><defs>
        <linearGradient id="stoneG" x1="0" x2="1"><stop offset="0" stop-color="#4a4e58"/><stop offset=".45" stop-color="#9aa0ad"/><stop offset="1" stop-color="#3d414a"/></linearGradient>
        <linearGradient id="pestleG" x1="0" x2="1"><stop offset="0" stop-color="#6d5236"/><stop offset=".5" stop-color="#c49a66"/><stop offset="1" stop-color="#5a4128"/></linearGradient></defs>
      <ellipse cx="160" cy="240" rx="110" ry="9" fill="#000" opacity=".45"/>
      <ellipse cx="160" cy="118" rx="100" ry="21" fill="#1e2026" stroke="#a9afbb" stroke-width="5"/>
      <ellipse class="liq" cx="160" cy="124" rx="80" ry="12"/>
      <g class="dust">${bubbles([[120, 2.5, 0], [150, 2, .4], [175, 2.6, .8], [200, 2, 1.2], [135, 1.8, 1.6]], 120, 'bub dustp')}</g>
      <g class="pestle"><rect x="170" y="8" width="26" height="124" rx="13" fill="url(#pestleG)" transform="rotate(24 183 128)"/><rect x="175" y="14" width="6" height="100" rx="3" fill="#fff" opacity=".14" transform="rotate(24 183 128)"/></g>
      <path d="M60 118A100 21 0 0 0 260 118C256 190 216 226 160 226S64 190 60 118Z" fill="url(#stoneG)"/>
      <path d="M60 118A100 21 0 0 0 260 118" fill="none" stroke="#c3c8d2" stroke-width="3" opacity=".7"/>
      <path d="M84 150c8 30 26 50 54 60" stroke="#fff" stroke-width="5" opacity=".08" fill="none" stroke-linecap="round"/>
      <rect x="112" y="220" width="96" height="16" rx="7" fill="#4a4e58"/></svg>`,

    damitici: `<svg viewBox="0 0 320 250" class="app damitici" aria-hidden="true"><defs>
        <clipPath id="flaskC"><circle cx="104" cy="160" r="49"/></clipPath><clipPath id="recC"><circle cx="262" cy="206" r="27"/></clipPath>
        <radialGradient id="fireG2" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#d6f0ff"/><stop offset=".4" stop-color="#4fa8ff"/><stop offset="1" stop-color="#2050ff" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="170" cy="242" rx="140" ry="8" fill="#000" opacity=".45"/>
      <path d="M62 240l18-40M146 240l-18-40M60 206h88" stroke="#6b5440" stroke-width="6" stroke-linecap="round"/>
      <g class="fire"><path class="flame" d="M96 222c-8-14 4-20 2-34 12 10 16 22 8 34z" fill="url(#fireG2)"/><path class="flame f2" d="M106 222c-6-12 4-16 2-28 10 8 12 18 6 28z" fill="url(#fireG2)"/></g>
      <rect x="92" y="222" width="24" height="10" rx="3" fill="#8a7050"/>
      <path class="vapor" d="M104 74C104 42 148 36 186 58L262 146" fill="none" stroke="#e8f6ff" stroke-width="3" stroke-dasharray="6 10" opacity="0"/>
      <path d="M104 74C104 42 148 36 186 58L262 146" fill="none" stroke="rgba(210,235,255,.35)" stroke-width="10" stroke-linecap="round"/>
      <rect class="liq" x="50" y="150" width="110" height="70" clip-path="url(#flaskC)"/>
      ${bubbles([[86, 3, 0], [104, 4, .6], [120, 3, 1.1], [96, 2.5, 1.6]], 168)}
      <circle cx="104" cy="160" r="52" fill="rgba(200,230,255,.1)" stroke="rgba(215,238,255,.6)" stroke-width="3"/>
      <rect x="93" y="66" width="22" height="48" rx="3" fill="rgba(200,230,255,.1)" stroke="rgba(215,238,255,.6)" stroke-width="3"/>
      <path d="M76 136c6-10 14-16 22-18" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>
      <circle class="drip" cx="262" cy="150" r="4"/>
      <rect class="liq liq2" x="230" y="212" width="64" height="30" clip-path="url(#recC)"/>
      <circle cx="262" cy="206" r="30" fill="rgba(200,230,255,.1)" stroke="rgba(215,238,255,.6)" stroke-width="3"/>
      <rect x="253" y="150" width="18" height="28" rx="3" fill="rgba(200,230,255,.1)" stroke="rgba(215,238,255,.6)" stroke-width="3"/>
      ${steam([104], 60)}</svg>`,

    kadeh: `<svg viewBox="0 0 320 250" class="app kadeh" aria-hidden="true"><defs>
        <linearGradient id="goldG" x1="0" x2="1"><stop offset="0" stop-color="#7a5a1c"/><stop offset=".45" stop-color="#f2d27a"/><stop offset=".62" stop-color="#c79a3a"/><stop offset="1" stop-color="#5e4312"/></linearGradient>
        <radialGradient id="moonGl"><stop offset="0" stop-color="#fff6d0" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient>
        <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d0" stop-opacity=".35"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></linearGradient>
        <mask id="moonM"><circle cx="160" cy="42" r="24" fill="#fff"/><circle cx="171" cy="35" r="21" fill="#000"/></mask></defs>
      <ellipse cx="160" cy="240" rx="96" ry="8" fill="#000" opacity=".45"/>
      <path class="beam" d="M146 60L176 60 236 104 84 104Z" fill="url(#beamG)"/>
      <circle class="moonglow" cx="160" cy="42" r="46" fill="url(#moonGl)"/>
      <circle cx="160" cy="42" r="24" fill="#fff3c4" mask="url(#moonM)"/>
      <g class="stars" fill="#fff6d0"><path d="M60 40l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M260 30l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" style="animation-delay:.7s"/><path d="M236 76l1.2 3.6 3.6 1.2-3.6 1.2-1.2 3.6-1.2-3.6-3.6-1.2 3.6-1.2z" style="animation-delay:1.3s"/><path d="M88 84l1.2 3.6 3.6 1.2-3.6 1.2-1.2 3.6-1.2-3.6-3.6-1.2 3.6-1.2z" style="animation-delay:.4s"/></g>
      <path d="M86 108A74 17 0 0 0 234 108C230 166 198 188 160 190S90 166 86 108Z" fill="url(#goldG)"/>
      <ellipse cx="160" cy="108" rx="74" ry="17" fill="#241805" stroke="#f2d27a" stroke-width="4"/>
      <ellipse class="liq" cx="160" cy="111" rx="64" ry="12"/>
      ${bubbles([[130, 2.5, 0], [160, 3, .6], [186, 2.5, 1.2]], 112)}
      <g fill="#c0392b" stroke="#5e1a12" stroke-width="1"><circle cx="160" cy="150" r="7"/></g><g fill="#2e86de" stroke="#123a66" stroke-width="1"><circle cx="122" cy="140" r="4.5"/><circle cx="198" cy="140" r="4.5"/></g>
      <rect x="150" y="186" width="20" height="34" fill="url(#goldG)"/><ellipse cx="160" cy="200" rx="16" ry="6" fill="url(#goldG)"/>
      <path d="M108 236c0-12 24-18 52-18s52 6 52 18z" fill="url(#goldG)"/>
      ${steam([140, 180], 90)}</svg>`
  };

  return { mix, hex, rgb, sprite, ing, prod, toolIcon, apparatus };
})();
