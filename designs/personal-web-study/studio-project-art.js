"use strict";

// Decorative cover studies, not project figures. Focal objects sit within the
// center crop used by the wider home rail.
const studioProjectCovers = (() => {
 const pine = "#19382f", forest = "#305447", olive = "#798654", sage = "#a9ba99";
 const citron = "#d3dfa8", paper = "#f3eedb", oat = "#e8dec4", brass = "#b79a5f";

 // A fictional lobed ring: project lit faces back-to-front and trace a seam
 // on the visible surface instead of laying a flat ellipse over the ring.
 function ringStudy() {
  const around = 42, across = 12, seam = 3;
  const tau = 2 * Math.PI, tilt = Math.PI / 5;
  const s = Math.sin(tilt), c = Math.cos(tilt);
  const greens = ["#294b41", "#375b4b", "#496d56", "#5e7f61", "#74936b", "#8ca878", "#a3b888"];
  const mesh = Array.from({length: around}, (_, i) => {
   const u = i / around * tau;
   const major = 66 + 9 * Math.cos(3 * u + .6);
   const minor = 22 + 4 * Math.sin(3 * u - .6);
   return Array.from({length: across}, (_, j) => {
    const v = j / across * tau;
    const radius = major + minor * Math.cos(v);
    return [radius * Math.cos(u), radius * Math.sin(u), .92 * minor * Math.sin(v) + 8 * Math.sin(2 * u + .65)];
   });
  });
  const point = ([x, y, z]) => `${(155 + x).toFixed(1)} ${(96 + y * s - z * c).toFixed(1)}`;
  const onSeam = (a, b) => point(a.map((value, axis) => .65 * value + .35 * b[axis]));
  const faces = [];
  for (let i = 0; i < around; i++) {
   for (let j = 0; j < across; j++) {
    const next = mesh[(i + 1) % around], k = (j + 1) % across;
    const a = mesh[i][j], b = next[j], d = mesh[i][k], e = next[k];
    const [ux, uy, uz] = b.map((value, axis) => value - a[axis]);
    const [vx, vy, vz] = d.map((value, axis) => value - a[axis]);
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (-ny * c + nz * s <= 0) continue;
    const lit = (-.42 * nx - .37 * ny + .83 * nz) / Math.hypot(nx, ny, nz);
    const fill = greens[Math.round(Math.max(0, lit) * (greens.length - 1))];
    const path = `<path d="M${[a, b, e, d].map(point).join("L")}Z" fill="${fill}"/>`;
    const orbit = j === seam ? `<path class="work-orbit-seam" style="--work-orbit-step:${i}" d="M${onSeam(a, d)}L${onSeam(b, e)}" fill="none" stroke="#f5e7ad" stroke-opacity="1" stroke-width="2.2" stroke-linecap="round"/>` : "";
    const depth = [a, b, e, d].reduce((sum, [, y, z]) => sum + z * s - y * c, 0);
    faces.push({depth, markup: path + orbit});
   }
  }
  return faces.sort((a, b) => a.depth - b.depth).map(face => face.markup).join("");
 }

 const grooves = (front = false) => [48, 43, 39, 34, 30].map(radius => {
  const reachStep = [34, 43, 48].indexOf(radius);
  const pulse = front && reachStep >= 0 ? ` class="work-reach-groove" style="--work-reach-step:${reachStep}"` : "";
  return `<circle r="${radius}"${pulse}/>`;
 }).join("");
 const classificationRoute = "M70 102c17-38 57-63 94-58 40 5 53 36 28 55-12 10-25 10-33 6";
 const drawer = (offset, top, edge, slot) => `
  <g transform="translate(0 ${offset})" stroke="${pine}" stroke-width="1.2">
   <path d="M63 88l81-31 107 33-81 31Z" fill="${top}"/>
   <path d="M63 88l107 33 81-31v12l-81 32-107-33Z" fill="${edge}"/>
   <path d="M170 121v13"/><path d="m184 122 24-9m8-3 9-3" stroke="${slot}"/>
  </g>`;

 // The hero alone uses this street. Its SVG strokes, moving scenery and fixed
 // lane position all share this centerline (ordered rear to front).
 const streetStart = [-22, 155];
 const streetBends = [
  [28, 151, 52, 113, 92, 109],
  [132, 105, 153, 127, 190, 103],
  [227, 79, 241, 44, 332, 43]
 ];
 const streetPath = `M${streetStart.join(" ")}${streetBends.map(bend => `C${bend.join(" ")}`).join("")}`;
 const streetFrom = .93, streetTo = .09, streetTime = 12.8, dashPeriod = 16;
 const asphalt = "#69756b", paint = "#eee4c7";

 // Sample arc length once, so the dash repeat and scenery advance at the
 // same pace. The same samples locate the car and the static scenery poses.
 const [startX, startY] = streetStart;
 const [firstControlX, firstControlY] = streetBends[0];
 const streetFrames = [{x: startX, y: startY, angle: Math.atan2(firstControlY - startY, firstControlX - startX), distance: 0}];
 streetBends.forEach(([bx, by, cx, cy, dx, dy], index) => {
  const [ax, ay] = index === 0 ? streetStart : streetBends[index - 1].slice(4);
  for (let step = 1; step <= 48; step++) {
   const t = step / 48, u = 1 - t;
   const x = u ** 3 * ax + 3 * u * u * t * bx + 3 * u * t * t * cx + t ** 3 * dx;
   const y = u ** 3 * ay + 3 * u * u * t * by + 3 * u * t * t * cy + t ** 3 * dy;
   const tx = u * u * (bx - ax) + 2 * u * t * (cx - bx) + t * t * (dx - cx);
   const ty = u * u * (by - ay) + 2 * u * t * (cy - by) + t * t * (dy - cy);
   const previous = streetFrames[streetFrames.length - 1];
   streetFrames.push({x, y, angle: Math.atan2(ty, tx), distance: previous.distance + Math.hypot(x - previous.x, y - previous.y)});
  }
 });
 const streetLength = streetFrames[streetFrames.length - 1].distance;
 const streetSpeed = streetLength * (streetFrom - streetTo) / streetTime;

 function streetPose(fraction, lateral = 0) {
  const distance = streetLength * fraction;
  const index = streetFrames.findIndex(frame => frame.distance >= distance);
  const a = streetFrames[index - 1], b = streetFrames[index];
  const t = (distance - a.distance) / (b.distance - a.distance);
  const angle = a.angle + t * (b.angle - a.angle);
  const x = a.x + t * (b.x - a.x) - lateral * Math.sin(angle);
  const y = a.y + t * (b.y - a.y) + lateral * Math.cos(angle);
  return `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${(angle * 180 / Math.PI).toFixed(3)})`;
 }

 function streetScenery(fraction, contents) {
  // Start at the same point as the SVG-only pose so the stylesheet can opt in.
  const delay = (fraction - streetFrom) * streetTime / (streetFrom - streetTo);
  return `<g class="street-scenery" transform="${streetPose(fraction)}" style="--street-delay:${delay.toFixed(3)}s">${contents}</g>`;
 }

 function streetPerson(x, y, turn, coat, skin) {
  return `<g class="street-pedestrian" transform="translate(${x} ${y}) rotate(${turn})">
   <ellipse cx=".8" cy="1.3" rx="2.9" ry="3.7" fill="${pine}" opacity=".35"/>
   <path d="M-.8 1.2l-1.1 2.7m2.8-2.7 .7 2" fill="none" stroke="#263c32" stroke-width="1.35" stroke-linecap="round"/>
   <path d="m-1.1-.7-1.6 2.1M1.1-.7l1.65 1.35" fill="none" stroke="${coat}" stroke-width="1.2" stroke-linecap="round"/>
   <rect x="-1.65" y="-1.1" width="3.3" height="3.3" rx="1.1" fill="${coat}"/>
   <circle cy="-1.75" r="1.4" fill="${skin}"/>
   <path d="M-1.35-1.85a1.35 1.35 0 0 1 2.7 0" fill="#343b2e"/>
  </g>`;
 }

 function streetScene() {
  return `
  <g class="studio-street" style="--street-track:path('${streetPath}');--street-from:${streetFrom * 100}%;--street-to:${streetTo * 100}%;--street-time:${streetTime}s;--street-dash-period:${dashPeriod};--street-dash-time:${(dashPeriod / streetSpeed).toFixed(6)}s">
   <path d="${streetPath}L332 11C293 10 282 1 248 12C209 25 196 52 163 61C139 68 120 55 91 61C45 68 29 101-22 108Z" fill="#365346"/>
   <path d="${streetPath}L332 92C302 94 277 95 249 119C221 143 195 171 152 165C123 161 109 148 80 159C46 170 28 192-22 188Z" fill="#4a664d"/>
   <path d="M104 152C134 144 147 159 176 155C222 148 227 120 261 107C287 97 308 100 332 90V69C293 77 268 78 239 98C206 122 184 144 153 141C132 138 124 144 104 152Z" fill="#5a7455"/>
   <path d="M144 70C178 80 197 56 219 36C242 17 257 14 280 17C252 16 239 31 222 48C203 67 194 86 163 87Z" fill="#456650"/>
   <g fill="none" stroke-linecap="round" stroke-width=".8">
    <path d="M27 105C48 87 62 75 87 72M159 73C197 75 213 32 250 23M231 38q16-14 27-15M263 102q19-11 44-13M177 157c22 0 37-13 45-20" stroke="${sage}" opacity=".3"/>
    <path d="M77 79l3-2m1 5 3-2M151 76l4 1m-6 2 4 1M236 134l3-3m2 2 3-3m-4 7 3-2M286 92l4-1m-3 4 4-1M49 163l4-2m-1 4 4-2" stroke="${citron}" opacity=".34"/>
   </g>
   <g fill="none">
    <path d="${streetPath}" stroke="#263f35" stroke-width="61" opacity=".35"/>
    <path d="${streetPath}" stroke="#7a896f" stroke-width="55"/>
    <path d="${streetPath}" stroke="#4f5e52" stroke-width="45"/>
    <path d="${streetPath}" stroke="#d8d1ae" stroke-width="42.4"/>
    <path d="${streetPath}" stroke="${asphalt}" stroke-width="40.4"/>
    <path class="hero-road-markings" d="${streetPath}" stroke="${paint}" stroke-opacity=".76" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="4.5 ${dashPeriod - 4.5}" style="animation:var(--street-dash-motion, none)"/>
   </g>
   ${streetScenery(.30, `
    <path d="M-13 13q3 .6 5-.2l5 .4m22-25.2 2 .3 3-.2" fill="none" stroke="#4d5c53" stroke-width=".9" opacity=".55"/>
    <g transform="translate(-7 23.8)">
     <rect width="6.8" height="2.8" rx=".7" fill="#46584c"/>
     <path d="M1.4.7v1.4m1.3-1.4v1.4M4 .7v1.4m1.3-1.4v1.4" stroke="#a1a991" stroke-width=".45"/>
    </g>
    <g fill="#d4d3ad" stroke="#53664e" stroke-width=".65">
     <circle cx="3" cy="-26" r="1.55"/><circle cx="11" cy="-26" r="1.55"/>
    </g>
   `)}
   ${streetScenery(.72, `
    <g class="street-crossing">
     <rect x="-9" y="-3" width="18" height="6" rx="1.2" fill="${asphalt}"/>
     <path d="M-4.8-17.5h9.6m-9.6 5h9.6m-9.6 5h9.6m-9.6 5h9.6m-9.6 5h9.6m-9.6 5h9.6m-9.6 5h9.6m-9.6 5h9.6" fill="none" stroke="${paint}" stroke-width="2.55"/>
     <path d="M-11 2.7v15M11-2.7v-15" stroke="${paint}" stroke-width="1.15" opacity=".85"/>
     <path d="M-4.8-23.3h9.6v1.9h-9.6Zm0 44.7h9.6v1.9h-9.6Z" fill="#c2aa78"/>
    </g>
    <g class="street-signal" transform="translate(-13 -26)">
     <ellipse cx="1.7" cy=".5" rx="3.2" ry="1.35" fill="${pine}" opacity=".38"/>
     <path d="M0 0v-4" stroke="#d1d1ac" stroke-width="1.25" stroke-linecap="round"/>
     <rect x="-3" y="-13.6" width="6" height="11" rx="1.8" fill="#23372e" stroke="#9aa787" stroke-width=".5"/>
     <circle cy="-11.65" r="1.18" fill="#d98d77"/>
     <circle cy="-8.2" r="1.18" fill="#ebcc7a"/>
     <circle cy="-4.75" r="1.18" fill="#a6c891"/>
    </g>
    ${streetPerson(6.5, -28, 156, "#d0a56c", "#e7c5a3")}
    ${streetPerson(-4.5, 27, -22, "#e5d5a6", "#ae7c5e")}
    ${streetPerson(5, 30.5, 26, "#9dbcac", "#e1b698")}
   `)}
   <g class="cover-car" transform="${streetPose(.565, 10.2)}">
    <circle r="20.5" fill="none" stroke="${paper}" stroke-opacity=".46" stroke-width=".65"/>
    <path d="M0-23.8v5.1m0 37.4v5.1m-23.8-23.8h5.1m37.4 0h5.1" fill="none" stroke="${paper}" stroke-opacity=".77" stroke-width=".8"/>
    <rect x="-13.3" y="-5.8" width="28.7" height="14.1" rx="5.5" fill="#213a30" opacity=".45"/>
    <path d="M-9-6h4m10 0h4M-9 6h4m10 0h4" stroke="#243b31" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M-9.7-6h16c5.2 0 7.6 1.6 7.6 4.8v2.4C13.9 4.4 11.5 6 6.3 6h-16C-12 6-13 4.4-13 2v-4c0-2.4 1-4 3.3-4Z" fill="${citron}" stroke="${pine}" stroke-width=".95"/>
    <path d="M-7.5-3.8h11L7-3c1 1.8 1 4.2 0 6l-3.5.8h-11L-9 2.2v-4.4Z" fill="#36564c"/>
    <path d="M-5.6-3h8v6h-8c-.8-1.6-.8-4.4 0-6Z" fill="#e1e8c0"/>
    <path d="m10.3-3.7 1.4.8m-1.4 6.6 1.4-.8" fill="none" stroke="#fff3ce" stroke-width="1.15" stroke-linecap="round"/>
    <path d="M-11.6-3.6v1.3m0 4.6v1.3" stroke="#be7967" stroke-width="1.2" stroke-linecap="round"/>
   </g>
  </g>`;
 }

 const lane = "M49 121c26-8 39-7 67-15l123-40";
 function riskRanking(scene) {
  if (scene) return streetScene();
  const car = `<rect x="-12" y="-6.5" width="24" height="13" rx="4" fill="${pine}"/>
    <path d="M-7-3.5h11l2 1v5l-2 1H-7l1-3.5Z" fill="${paper}"/>`;
  return `
   <path d="M24 142 276 59M33 164 285 81M25 109 270 28" fill="none" stroke="${sage}" stroke-opacity=".24" stroke-width=".8" stroke-dasharray="2 5"/>
   <g fill="none" stroke-linecap="round">
    <path d="M53 99c28-8 41-6 65-13l120-39" stroke="#476958" stroke-width="20"/>
    <path d="M61 148c27-9 40-7 65-15l112-37" stroke="#748962" stroke-width="20"/>
    <path d="${lane}" stroke="${citron}" stroke-width="24"/>
    <path d="${lane}" stroke="${pine}" stroke-width="1.1" stroke-dasharray="5 5" opacity=".6"/>
    <path d="M53 99c28-8 41-6 65-13l120-39M61 148c27-9 40-7 65-15l112-37" stroke="${paper}" stroke-width="1" stroke-dasharray="4 6" opacity=".54"/>
   </g>
   <g class="cover-car" transform="translate(177 86) rotate(-18)">
    <g class="work-priority-target">
     <circle r="23" fill="none" stroke="${paper}" stroke-width="1.2"/>
     <path d="M0-27v-5M0 27v5M-27 0h-5M27 0h5" stroke="${paper}" stroke-width="1.2"/>
    </g>
    ${car}
   </g>
   <path class="work-priority-marks" d="m257 118 12-4m-9 11 12-4m-10 11 12-4" stroke="${sage}" stroke-width="1.1" opacity=".7"/>
  `;
 }

 return {
  "risk-ranking": [pine, riskRanking],

  "battery-longevity": [oat, `
   <path d="M43 128 258 70M50 145l215-58M73 47l162 98" fill="none" stroke="${olive}" stroke-opacity=".37" stroke-width=".9" stroke-dasharray="3 5"/>
   <ellipse cx="156" cy="140" rx="86" ry="17" fill="${brass}" opacity=".2"/>
   <g transform="rotate(14 155 96)">
    <path d="M103 49v-8h22v8m54 0v-8h22v8" fill="${pine}"/>
    <rect x="87" y="47" width="54" height="108" rx="11" fill="${forest}" stroke="${pine}" stroke-width="1.4"/>
    <rect x="163" y="47" width="54" height="108" rx="11" fill="${pine}"/>
    <rect x="94" y="58" width="40" height="78" rx="7" fill="${sage}"/>
    <rect x="170" y="58" width="40" height="78" rx="7" fill="${paper}"/>
    <path class="work-battery-wave work-battery-low-use" d="M95 97c13-33 26-31 38-13v20c-17-19-24-12-38 13Z" fill="${citron}"/>
    <path class="work-battery-wave work-battery-high-use" d="M171 97c13-33 26-31 38-13v20c-13-11-24 6-38 13Z" fill="${brass}"/>
    <path d="M96 125c14-22 24-25 36-13m40 13c14-22 24-10 36-13" fill="none" stroke="${pine}" stroke-opacity=".48" stroke-width="1.1"/>
    <path d="M104 145h20m56 0h20" stroke="${citron}" stroke-width="1.4" stroke-linecap="round"/>
   </g>
   <path d="M64 79h14m-7-7v14m162 34h14m-7-7v14" fill="none" stroke="${olive}" stroke-width="1.1"/>
  `],

  "feature-store": [sage, `
   <path d="M39 91 144 52l127 38-102 40Zm0 33 105-39 127 38-102 40Z" fill="none" stroke="${pine}" stroke-opacity=".33" stroke-width=".9" stroke-dasharray="3 5"/>
   <path d="M58 140l88-33 112 34-88 34Z" fill="${forest}" opacity=".18"/>
   ${drawer(22, olive, forest, citron)}
   <g class="work-feature-drawer">${drawer(0, citron, olive, paper)}</g>
   ${drawer(-22, paper, citron, forest)}
   <g transform="translate(0 -22)">
    <path d="m89 88 55-21 19 6-55 21Zm31 10 55-21 19 6-55 21Zm31 10 55-21 19 6-55 21Z" fill="${olive}"/>
    <path d="m98 90 55-21m-24 31 55-21m-24 31 55-21" stroke="${paper}" stroke-width="1.1"/>
   </g>
   <path d="M63 51v93m107-44v65m81-113v94" stroke="${pine}" stroke-width="1" stroke-dasharray="2 4" opacity=".56"/>
  `],

  "risk-workbench": [paper, `
   <path d="M43 127 231 38m-179 105 188-89m-176 103 188-89" stroke="${brass}" stroke-width=".8" opacity=".44"/>
   <g transform="rotate(-10 135 99)">
    <path d="M77 50h48l12 11h75v91H72V55q0-5 5-5Z" fill="${olive}"/>
    <rect x="83" y="64" width="117" height="79" rx="3" fill="${oat}" stroke="${pine}" stroke-width="1.2"/>
    <path d="M96 88h21v31H96Zm33 0h21v31h-21Zm33 0h21v31h-21Z" fill="none" stroke="${olive}" stroke-width="1.1"/>
    <circle cx="106.5" cy="103.5" r="5" fill="${olive}"/>
    <path d="m134 111 5.5-14 5.5 14Z" fill="${olive}"/>
    <path d="M67 130h151l-6 22H73Z" fill="${forest}"/>
   </g>
   <g class="work-magnifier">
    <path d="m197 114 40 32" stroke="${pine}" stroke-width="14" stroke-linecap="round"/>
    <path d="m205 120 32 26" stroke="${olive}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="176" cy="92" r="33" fill="${citron}" stroke="${pine}" stroke-width="3"/>
    <circle cx="176" cy="92" r="26" fill="none" stroke="${olive}" stroke-width="1"/>
    <path d="m165 102-5-13 12-9 13 6 7 13-14 8Z" fill="none" stroke="${forest}" stroke-width="1.4"/>
    <circle cx="160" cy="89" r="3" fill="${forest}"/><circle cx="185" cy="86" r="3" fill="${forest}"/>
    <circle cx="178" cy="107" r="3" fill="${forest}"/><circle cx="172" cy="80" r="4.5" fill="${paper}" stroke="${pine}" stroke-width="1.5"/>
   </g>
   <path d="M243 58h14m-7-7v14" fill="none" stroke="${olive}" stroke-width="1.1"/>
  `],

  "work-order-nlp": ["#5c694b", `
   <path d="M35 141h240M35 151h240M57 133v26m198-26v26" stroke="${sage}" stroke-width=".8" opacity=".4"/>
   <path d="${classificationRoute}" fill="none" stroke="${citron}" stroke-width="1.5" stroke-dasharray="3 4"/>
   <path class="work-classification-route" d="${classificationRoute}" pathLength="100" fill="none" stroke="${paper}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="7 110" stroke-dashoffset="7" opacity="0"/>
   <path d="m166 102-9 2 5 8" fill="none" stroke="${citron}" stroke-width="1.5"/>
   <g transform="rotate(-12 97 108)">
    <path d="M61 68l9 5 9-5 9 5 9-5 9 5 9-5 9 5 9-5v78l-9-5-9 5-9-5-9 5-9-5-9 5-9-5-9 5Z" fill="${paper}"/>
    <path d="M74 94h46m-46 26h46" stroke="${olive}" stroke-width="1" stroke-dasharray="2 3"/>
    <path d="m85 108 7-6 7 6 7-6" fill="none" stroke="${pine}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="96" cy="105" rx="18" ry="12" fill="none" stroke="${brass}" stroke-width="2"/>
   </g>
   <path d="M180 85h56l14 16v41h-70Z" fill="${forest}" stroke="${pine}" stroke-width="1.2"/>
   <path d="M186 74h56v53h-56Z" fill="${sage}" stroke="${pine}" stroke-width="1.2" transform="rotate(9 214 101)"/>
   <path d="M177 80h56v53h-56Z" fill="${citron}" stroke="${pine}" stroke-width="1.2" transform="rotate(-9 205 106)"/>
   <path class="work-classification-check" d="m193 101 6 6 11-14" fill="none" stroke="${pine}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M174 116h30q11 15 22 0h30l-6 27h-70Z" fill="${pine}"/>
  `],

  "fanqie-ip": [oat, `
   <path d="m83 0 65 135L20 38Zm139 0-53 135L298 32Z" fill="${paper}" opacity=".86"/>
   <path class="work-book-spotlight" d="M141 0h28l13 136h-54Z" fill="${brass}" opacity=".27"/>
   <ellipse cx="155" cy="136" rx="109" ry="24" fill="${brass}" opacity=".25"/>
   <path d="M55 108q59-28 100 7 41-35 100-7l-12 32q-47-12-88 16-41-28-88-16Z" fill="${pine}"/>
   <path d="M63 103q56-25 92 13 36-38 92-13l-9 32q-44-14-83 16-39-30-83-16Z" fill="${sage}" stroke="${pine}" stroke-width="1.2"/>
   <path d="M65 99q48-30 90 14 42-44 90-14l-9 30q-44-18-81 19-37-37-81-19Z" fill="${paper}" stroke="${forest}" stroke-width="1.2"/>
   <path d="M155 113v35M72 103q42-21 78 14m10 0q36-35 78-14M74 111q39-17 73 13m16 0q34-30 73-13" fill="none" stroke="${olive}" stroke-width="1.1"/>
   <path d="M183 94q-7 10-8 25v16l6-6 6 2v-19q1-12 9-23Z" fill="${brass}"/>
   <path class="work-book-glint" d="M155 44v24m-12-12h24m-19-7 14 14m-14 0 14-14" stroke="${forest}" stroke-width="1.25" stroke-linecap="round"/>
  `],

  "qishui-acquisition": [forest, `
   <g fill="none" stroke="${sage}" stroke-width="1.05" opacity=".6">
    <path d="M44 99c10-44 56-71 104-57m-95 65c9-40 45-62 81-57m-70 61c4-26 28-49 57-49"/>
    <path d="M170 147c33 20 73 8 96-25m-83 28c27 8 54-2 72-25"/>
   </g>
   <g transform="translate(127 99)">
    <circle r="52" fill="${olive}" stroke="${citron}" stroke-width="1.2"/>
    <g fill="none" stroke="${paper}" stroke-width=".8" opacity=".48">${grooves()}</g>
    <circle r="17" fill="${paper}"/><circle r="3" fill="${pine}"/>
   </g>
   <g transform="translate(197 92)">
    <circle r="52" fill="${pine}" stroke="${sage}" stroke-width="1.2"/>
    <g fill="none" stroke="${sage}" stroke-width=".8" opacity=".63">${grooves(true)}</g>
    <path d="M-39-30a49 49 0 0 1 22-15l8 20a27 27 0 0 0-12 9Zm78 60a49 49 0 0 1-22 15l-8-20a27 27 0 0 0 12-9Z" fill="${sage}" opacity=".22"/>
    <circle r="17" fill="${citron}"/><circle r="7" fill="none" stroke="${forest}" stroke-width="1"/><circle r="2.7" fill="${pine}"/>
   </g>
   <path d="M76 140h13m-6.5-6.5v13m174-73h13m-6.5-6.5v13" stroke="${citron}" stroke-width="1.1"/>
  `],

  "equity-research": ["#c4cbb1", `
   <path d="M69 45h162l13 105H58Z" fill="${olive}" opacity=".27"/>
   <path d="M65 39h163l12 105H54Z" fill="${paper}" stroke="${forest}" stroke-width="1.2"/>
   <g fill="none" stroke="${olive}" stroke-width="1" stroke-dasharray="3 4">
    <path d="M62 91h170M127 45v94m47-82 38 22m-37 46 37-20"/>
    <circle cx="127" cy="91" r="44"/><circle cx="207" cy="91" r="20"/>
   </g>
   <g transform="translate(127 91)">
    <g class="work-equity-gear">
     <path d="M-8-35h16l3 8 8 4 9-2 8 14-6 7v8l6 7-8 14-9-2-8 4-3 8H-8l-3-8-8-4-9 2-8-14 6-7v-8l-6-7 8-14 9 2 8-4Z" fill="${olive}" stroke="${pine}" stroke-width="1.3"/>
     <circle r="22" fill="${citron}" stroke="${pine}" stroke-width="1.3"/>
     <circle r="13" fill="${paper}" stroke="${pine}" stroke-width="1.3"/>
     <path d="M-4 0h8M0-4v8" stroke="${olive}" stroke-width="1.1"/>
     <g fill="${pine}"><circle cy="-28" r="2"/><circle cy="28" r="2"/><circle cx="24" cy="14" r="2"/><circle cx="-24" cy="14" r="2"/><circle cx="24" cy="-14" r="2"/><circle cx="-24" cy="-14" r="2"/></g>
    </g>
   </g>
   <path d="M196 91a11 11 0 0 1 22 0v8a11 11 0 0 1-22 0Z" fill="${sage}" stroke="${pine}" stroke-width="1.2"/>
   <circle cx="207" cy="91" r="11" fill="${forest}" stroke="${pine}" stroke-width="1.2"/>
   <circle cx="207" cy="91" r="5" fill="${paper}"/>
   <path d="m254 118-27 38-9 5 2-10 27-38Z" fill="${brass}" stroke="${forest}" stroke-width="1.2"/>
   <path d="m223 155 28-39m-33 45 5-3-4-2Z" stroke="${forest}" stroke-width="1.1"/>
  `],

  "fermi-surface": [pine, `
   <g fill="none" stroke="${sage}" stroke-width=".8" opacity=".37">
    <ellipse cx="155" cy="110" rx="121" ry="44" stroke-dasharray="2 5"/>
    <path d="M30 110h250M155 29v134M61 144l181-70" stroke-dasharray="2 5"/>
    <path d="M51 52h14m-7-7v14m186 94h14m-7-7v14"/>
   </g>
   <g stroke="${pine}" stroke-opacity=".53" stroke-width=".75" stroke-linejoin="round">${ringStudy()}</g>
  `]
 };
})();

function art(p, scene = false) {
 const id = /^[a-z0-9-]+$/.test(p.id) ? p.id : "";
 const [background, illustration] = Object.hasOwn(studioProjectCovers, id)
  ? studioProjectCovers[id]
  : ["#dce8bb", ""];
 return `<div class="art" data-art="${id}"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 310 193" preserveAspectRatio="xMidYMid ${scene ? "meet" : "slice"}" aria-hidden="true" focusable="false">${scene ? "" : `<rect width="310" height="193" fill="${background}"/>`}${typeof illustration === "function" ? illustration(scene) : illustration}</svg></div>`;
}
