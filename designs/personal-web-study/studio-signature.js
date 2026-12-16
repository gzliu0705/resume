"use strict";

// Each pair is a relative pen-travel weight and a hand-drawn centerline.
// A path represents a pen-down gesture, not the outline of a glyph.
const studioInkSignatures = (() => {
 const liuSimplified = [
  [9, "M19 7Q23 10 25 15"],
  [25, "M7 20Q18 17 32 18.5"],
  [31, "M26 20C23 32 16 43 6 48"],
  [28, "M12 27C18 32 24 41 33 46"],
  [19, "M36 19Q37 28 36 37"],
  [47, "M44 8Q45 28 44 45Q44 51 38 48L35 46"]
 ];

 const liuTraditional = [
  [14, "M20 7Q16 11 9 14"],
  [15, "M11 14L10 24Q10 26 13 24L18 21"],
  [5, "M16 15Q19 16 20 19"],
  [20, "M23 12Q29 10 33 10L31 21Q31 23 27 21"],
  [16, "M24 11Q24 20 22 26"],
  [19, "M22 26Q16 33 6 37"],
  [17, "M23 27Q29 33 34 34"],
  [15, "M14 36Q21 34 29 34"],
  [22, "M10 41Q20 39 31 39"],
  [13, "M21 36Q22 42 21 48"],
  [5, "M13 43Q15 44 16 47"],
  [6, "M29 42Q28 44 25 46"],
  [31, "M7 49Q20 47 38 48"],
  [21, "M38 17Q39 27 38 37"],
  [49, "M46 7Q47 28 46 46Q46 52 40 49L37 47"]
 ];

 const guan = [
  [8, "M56 9Q57 13 54 17"],
  [42, "M57 12Q76 9 93 10Q96 10 93 13L89 17"],
  [13, "M60 20Q66 19 72 19"],
  [18, "M57 27Q67 25 75 25"],
  [24, "M64 27C63 36 60 44 54 48"],
  [46, "M70 27L69 43Q69 49 77 49Q93 50 96 46L97 40"],
  [19, "M76 30Q87 28 95 28"],
  [28, "M88 21L88 41Q88 45 84 43L81 41"],
  [7, "M77 34Q79 35 81 39"]
 ];

 const zhang = [
  [7, "M122 5.5Q125 6.5 127 9.5"],
  [34, "M110 15Q126 12 143 13"],
  [6, "M117 18Q119 20 120 23"],
  [7, "M135 17Q133 20 130 23"],
  [44, "M104 25Q125 22 147 22"],
  [12, "M115 29Q115 35 116 41"],
  [34, "M116 30Q126 28 137 28Q138 28 138 30L136 40"],
  [20, "M116 35Q125 33 136 33"],
  [21, "M116 40Q127 38 137 39"],
  [43, "M104 45Q126 42 147 43"],
  [14, "M126 39Q126 46 125 52"]
 ];

 const wentworthLiu = [
  // W, e, n, t
  [119, "M7 12Q9 31 13 43Q17 40 21 21Q25 39 29 44Q34 35 36 11"],
  [54, "M43 33Q49 34 57 32C58 26 53 22 48 24C42 26 40 37 44 42Q49 47 57 42"],
  [17, "M66 27Q65 36 66 44"],
  [31, "M66 35C69 29 72 26 76 27Q82 28 80 42"],
  [34, "M92 16Q90 28 90 39Q91 46 98 41"],
  [13, "M86 26Q92 24 99 26"],
  // w, o, r, t, h
  [65, "M106 26Q108 39 112 44Q116 41 119 29Q122 40 125 43Q129 37 131 25"],
  [60, "M147 24C141 23 137 29 137 36C137 42 141 45 147 44C152 43 154 37 154 31Q153 24 147 24"],
  [18, "M162 25Q163 33 162 43"],
  [11, "M163 33Q166 24 171 27"],
  [34, "M185 15Q183 27 183 39Q184 44 191 42"],
  [13, "M179 25Q185 26 191 24"],
  [33, "M199 12Q199 27 198 45"],
  [31, "M199 34C204 23 215 22 214 33L214 44"],
  // L, i, u
  [49, "M231 12Q229 29 231 43Q238 45 247 43"],
  [16, "M256 29Q255 37 256 45"],
  [2, "M257 20l.3 -.7"],
  [34, "M265 27C264 37 265 44 270 44Q277 44 280 29"],
  [17, "M280 27Q279 38 281 44"]
 ];

 function makeSignature(width, strokeWidth, strokes, finish, lift) {
  const height = 56;
  const lead = 36;
  const minimumDraw = 16;
  const budget = finish - lead - lift * (strokes.length - 1) - minimumDraw * strokes.length;
  const totalWeight = strokes.reduce((sum, [weight]) => sum + weight, 0);
  let weightSoFar = 0;
  const paths = strokes.map(([weight, d], i) => {
   const start = Math.round(budget * weightSoFar / totalWeight);
   weightSoFar += weight;
   const end = Math.round(budget * weightSoFar / totalWeight);
   const delay = lead + i * (minimumDraw + lift) + start;
   const draw = minimumDraw + end - start;
   return `<path pathLength="1" d="${d}" style="--ink-i:${i};--ink-delay:${delay}ms;--ink-draw:${draw}ms"/>`;
  }).join("");
  return `<svg class="ink-signature" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
 }

 return new Map([
  ["刘冠章", makeSignature(152, 3.65, [...liuSimplified, ...guan, ...zhang], 1420, 5)],
  ["Wentworth Liu", makeSignature(288, 5.8, wentworthLiu, 1480, 10)],
  ["劉冠章", makeSignature(152, 3.15, [...liuTraditional, ...guan, ...zhang], 1560, 4)]
 ]);
})();

function inkSignature(name) {
 return studioInkSignatures.get(name) || "";
}
