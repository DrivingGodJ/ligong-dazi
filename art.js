// Inline artwork keeps the same look in the hosted and offline demos.
const paths = {
  bell:'<path d="M18 9a6 6 0 0 0-12 0c0 5-2 6-3 8h18c-1-2-3-3-3-8M10 21h4"/>',
  heart:'<path d="M12 21C-5 10 5-2 12 6c7-8 17 4 0 15Z"/>',
  eye:'<path d="M2 12Q12-4 22 12 12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1"/>',
  edit:'<path d="M4 20l1-5L17 3a3 3 0 0 1 4 4L9 19Zm11-15 4 4"/>',
  save:'<path d="M5 5h14v15H5zM9 5v6h6V5M9 20v-5h6v5"/>',

  home:'<path d="M12 2C4-1 1 9 8 12c-9 4-2 14 4 7 5 7 15 0 7-7 7-5 0-14-7-7z"/><circle cx="12" cy="12" r="2.5"/>',
  square:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  invites:'<rect x="2" y="5" width="20" height="15" rx="4"/><path d="m3 7 9 7 9-7"/>',
  plans:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',
  profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  share:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3v4m7-7v4m-3 3h3"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  down:'<path d="m6 9 6 6 6-6"/>', right:'<path d="m9 6 6 6-6 6"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  sparkle:'<path d="M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6M19 17v4m-2-2h4"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2 7m-2-7V5m0 6h6"/>',
  swap:'<path d="M21 10a9 9 0 0 0-16-4L3 9m0-6v6h6M3 14a9 9 0 0 0 16 4l2-3m0 6v-6h-6"/>',
  close:'<path d="M6 6l12 12m0-12L6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>', minus:'<path d="M5 12h14"/>',
  people:'<circle cx="9" cy="8" r="4"/><path d="M2 20a7 6 0 0 1 14 0M16 4c5 0 5 8 0 8m2 3c3 .5 4 2 4 5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>',
  fire:'<path d="M11 2c2 6-2 7-3 11-1-1-2-2-2-5-6 8 0 14 6 14 7 0 13-8-1-20" fill="#ff8543" stroke="none"/><path d="M13 12c0 4-4 4-4 7a3.5 3.5 0 0 0 7 0c0-3-2-4-3-7Z" fill="#ffd467" stroke="none"/>',
  bad:'<ellipse cx="15" cy="9" rx="5.3" ry="7.6" transform="rotate(43 15 9)"/><path d="m3 21 7-7m3-7 4 4m-4 0 4-4"/>',
  book:'<path d="M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15"/>',
  cam:'<path d="M8 6l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
  food:'<path d="M7 3v7m-3-7v6q3 5 6 0V3M7 12v9m12-7h-5q0-8 5-11v18"/>',
  ball:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5v19M6 5q7 7 0 14M18 5q-7 7 0 14"/>',
  run:'<circle cx="16" cy="4" r="2"/><path d="m5 11 3-4 5 1 3 4h5m-8-4-3 6 5 3-1 5m-4-8-3 4H2"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 4v16m8-16v16M3 9h5m8 0h5M3 15h5m8 0h5"/>',
  star:'<path d="m12 2 3.1 6.4 7 1-5 5 1.1 7-6.2-3.3-6.2 3.3 1.1-7-5-5 7-1Z"/>'
};
function icon(key,size=19) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
}
function avatar(id,size=36) {
  if(id===0&&state.me.photo)return `<img class="avatar" src="${state.me.photo}" width="${size}" height="${size}" alt="">`;
  const n = Math.abs(id)%8;
  const [bg,face,hair] = [
    ['#ede1ff','#fff5e7','#9e79d9'],['#ffebbd','#ffda97','#de9653'],
    ['#d5edff','#fff','#b4cee9'],['#ffdedc','#fffbf1','#f8a998'],
    ['#d3f4e8','#fff2c1','#74b69e'],['#ffe1b7','#fff8e9','#e49b5d'],
    ['#f0e1ff','#f1cdad','#956f6a'],['#ddecff','#fff','#90a6e3']
  ][n];
  const ears = n%3===0 ? '<ellipse cx="20" cy="22" rx="8" ry="18" transform="rotate(-12 20 22)"/><ellipse cx="44" cy="22" rx="8" ry="18" transform="rotate(12 44 22)"/>' : n%3===1 ? '<path d="M9 34 12 8l20 13L52 8l3 26"/>' : '<circle cx="14" cy="22" r="10"/><circle cx="50" cy="22" r="10"/>';
  return `<svg class="avatar" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 64 64">
    <rect width="64" height="64" fill="${bg}"/><g fill="${hair}">${ears}<ellipse cx="32" cy="65" rx="23" ry="14"/></g>
    <ellipse cx="32" cy="38" rx="25" ry="20" fill="${face}"/>
    ${n%3===1?`<path d="M21 20q1 10 5 6l2-7 4 9q4 2 5-8" fill="${hair}"/>`:''}
    <g fill="#422d43"><ellipse cx="23" cy="37" rx="2.6" ry="3.4"/><ellipse cx="41" cy="37" rx="2.6" ry="3.4"/></g>
    <path d="M28 43q4 5 8 0" fill="none" stroke="#543d48" stroke-width="2.5" stroke-linecap="round"/>
    <g fill="#ffb1a8"><ellipse cx="16" cy="43" rx="4" ry="2.6"/><ellipse cx="48" cy="43" rx="4" ry="2.6"/></g></svg>`;
}
const drawings = {
  bad:`<g transform="rotate(37 85 77)">
    <path d="M85 70v70" stroke="#6056a5" stroke-width="5"/><path d="M85 111v32" stroke="#6d53c7" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="85" cy="48" rx="34" ry="44" fill="#fff" stroke="#614cb5" stroke-width="6"/>
    <path d="M60 30h50M56 40h58M56 50h58M58 60h54M63 70h44M70 17v63M80 10v76M90 10v76M100 17v63" stroke="#c6bee9" stroke-width="2"/>
    <ellipse cx="85" cy="45" rx="34" ry="43" stroke="#9975ef" stroke-width="6" fill="none"/>
    <path d="M80 119h10m-10 8h10m-10 8h10" stroke="#a99bf3" stroke-width="3"/></g>
    <g transform="translate(115 101) rotate(31)"><path d="M-10 0l-12-35q6-10 13-5 9-9 17 0 9-4 14 5L10 0Z" fill="#fff"/><path d="M-9-39-4 0m13-39L4 0m-22-24h36" stroke="#c4c6ed" stroke-width="2.5"/><path d="M-11-4h22v8a11 11 0 0 1-22 0" fill="#ffbb3d"/><path d="M-11 0h22" stroke="#563b85" stroke-width="5"/></g>`,
  book:`<g transform="rotate(-7 80 80)">
    <rect x="23" y="88" width="108" height="33" rx="10" fill="#458c93"/><path d="M128 95H37a9 9 0 0 0 0 18h91Z" fill="white"/>
    <rect x="14" y="65" width="104" height="29" rx="8" fill="#9c82df"/><path d="M18 71h87a8 8 0 0 1 0 16H18Z" fill="#fffbea"/><path d="M39 79h15v25l-8-6-7 6Z" fill="#ffc546"/>
    <path d="M30 42l27-24h74l-17 24Z" fill="#79cfbf"/><rect x="24" y="39" width="95" height="29" rx="9" fill="#5eb6a4"/><path d="M118 45H38a8 8 0 0 0 0 16h80Z" fill="white"/></g>
    <g transform="translate(142 17) rotate(25)"><path d="M0 8v73" stroke="#fba032" stroke-width="15"/><path d="M-4 8v70" stroke="#ffd35b" stroke-width="8"/><path d="M-8 80 0 102l8-22" fill="#fff0d1"/><path d="M-3 95 0 104l3-9" fill="#40304b"/><rect x="-8" y="-1" width="16" height="15" rx="5" fill="#ff898c"/><path d="M-8 14H8" stroke="#fff" stroke-width="6"/></g>`,
  cam:`<g transform="rotate(10 75 70)">
    <path d="M30 49V31h23v18" fill="#8b5765"/><path d="M58 41 64 24h40l5 17" fill="#ffae62"/>
    <rect x="16" y="37" width="132" height="81" rx="18" fill="#f58748"/><rect x="16" y="34" width="132" height="78" rx="18" fill="#ffb764"/>
    <path d="M16 55h132v39H16Z" fill="#ff8652"/><rect x="115" y="41" width="21" height="10" rx="4" fill="#fff4ce"/>
    <circle cx="82" cy="76" r="34" fill="#d36146"/><circle cx="82" cy="71" r="33" fill="#fff4e1"/><circle cx="82" cy="71" r="25" fill="#493c68"/><circle cx="82" cy="71" r="17" fill="#796faf"/><circle cx="75" cy="63" r="6" fill="#fff"/><circle cx="88" cy="75" r="3" fill="#e4ddff"/><circle cx="34" cy="68" r="6" fill="#fff1dd"/></g>`,
  ball:`<g transform="rotate(-26 80 70)"><circle cx="80" cy="70" r="58" fill="#ff9653"/><path d="M34 106Q117 128 127 36A58 58 0 0 1 34 106" fill="#ee7043"/><path d="M22 70h116M80 12v116M43 25q47 43 0 90M117 25q-47 43 0 90" fill="none" stroke="#763d47" stroke-width="5"/></g>`,
  food:`<g transform="rotate(14 87 64)"><path d="M67 79 99 0M76 82 116 2" stroke="#ad6449" stroke-width="6"/></g>
    <ellipse cx="79" cy="66" rx="64" ry="24" fill="white"/><ellipse cx="80" cy="67" rx="58" ry="18" fill="#ed9746"/><path d="M19 59q12-31 36-16 28-17 41 17" fill="#78bd89"/><ellipse cx="74" cy="60" rx="27" ry="15" fill="white"/><ellipse cx="74" cy="55" rx="14" ry="10" fill="#ffc449"/>
    <path d="M15 66Q81 90 143 66Q136 123 80 122Q26 121 15 66" fill="#ee8062"/><path d="M20 81Q80 101 139 81" stroke="#fffdea" fill="none" stroke-width="6"/>`,
  run:`<g transform="rotate(-15 80 80)"><path d="M6 94Q4 39 26 42Q40 67 64 35L101 75Q150 92 146 108H8" fill="#5978d7"/><path d="M8 97Q107 101 146 98V115H8Z" fill="#fff"/><path d="M20 78Q69 99 100 73Q75 115 20 78" fill="#ffc764"/><path d="M54 58l19-14M66 67l17-13M79 76l15-11" stroke="white" stroke-width="6"/></g>`,
  film:`<g transform="rotate(-10 80 80)"><rect x="24" y="46" width="118" height="78" rx="10" fill="#51456f"/><path d="M24 47 140 26M24 55H142" stroke="#8170b7" stroke-width="18"/><path d="M27 39l105-19m-105 28h104" stroke="white" stroke-dasharray="17 16" stroke-width="16"/><path d="M72 73v39l30-20Z" fill="#ffdb7b"/></g>`
};
function art(key) {
  return `<svg class="art" aria-hidden="true" viewBox="0 0 176 144" fill="none">
    <ellipse cx="81" cy="127" rx="54" ry="8" fill="currentColor" opacity=".12"/>
    <path d="M20 15q2 13 12 14-10 1-12 14-2-13-12-14 10-1 12-14M153 85q2 11 10 12-8 1-10 12-2-11-10-12 8-1 10-12" fill="white"/>
    <circle cx="43" cy="12" r="4" fill="currentColor" opacity=".35"/>${drawings[key]||drawings.book}</svg>`;
}
