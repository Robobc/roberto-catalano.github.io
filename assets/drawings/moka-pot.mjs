// Plotter drawing: a moka pot in elevation.
// Relationship: the collector and the boiler are the same frustum mirrored about the
// screw joint, so both have height h; one centerline runs through knob, column and funnel.
// Run: node assets/drawings/moka-pot.mjs > assets/drawings/moka-pot.svg
const C = 280;            // centerline x
const J = 250;            // screw joint (mirror axis) y
const band = 8;           // half-height of the joint band
const h = 100;            // height of each chamber
const wJ = 46;            // half-width at the joint
const wE = 78;            // half-width at rim and base
const fJ = 18, fE = 30;   // half-width of the front facet at joint and ends

const topY = J - band - h;   // collector rim
const baseY = J + band + h;  // boiler base
const sx = (y, w0, w1, y0, y1) => w0 + ((y - y0) / (y1 - y0)) * (w1 - w0);
const f = (n) => +n.toFixed(2);

// side edge half-width of the collector at y
const colW = (y) => sx(y, wE, wJ, topY, J - band);

const P = [];
const add = (role, d, extra = "") => P.push({ role, d, extra });

// Primary forms
add("primary", `M${C - wE} ${topY}L${C - wJ} ${J - band}H${C + wJ}L${C + wE} ${topY}Z`); // collector
add("primary", `M${C - wJ} ${J + band}L${C - wE} ${baseY}H${C + wE}L${C + wJ} ${J + band}Z`); // boiler
add("primary", `M${C - wJ - 6} ${J - band}H${C + wJ + 6}V${J + band}H${C - wJ - 6}Z`); // joint band
add("primary", `M${C - wE + 4} ${topY}L${C - wE + 20} ${topY - 12}H${C + wE - 20}L${C + wE - 4} ${topY}`); // lid
add("primary", `M${C - 12} ${topY - 12}V${topY - 22}Q${C - 12} ${topY - 26} ${C - 8} ${topY - 26}H${C + 8}Q${C + 12} ${topY - 26} ${C + 12} ${topY - 22}V${topY - 12}`); // knob
add("primary", `M${f(C - colW(topY + 14))} ${topY + 14}L${C - wE - 22} ${topY - 8}L${C - wE} ${topY}`); // spout
const hy0 = topY + 14, hy1 = J - 14;
add("primary", `M${f(C + colW(hy0))} ${hy0}H${C + wE + 38}L${C + wE + 30} ${hy1}H${f(C + colW(hy1))}`); // handle outer
add("primary", `M${f(C + colW(hy0 + 12))} ${hy0 + 12}H${C + wE + 25}L${C + wE + 20} ${hy1 - 12}H${f(C + colW(hy1 - 12))}`); // handle inner
add("primary", `M${C + 44} ${J + 52}m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0`); // safety valve

// Secondary: octagonal facet edges
add("secondary", `M${C - fE} ${topY}L${C - fJ} ${J - band}M${C + fE} ${topY}L${C + fJ} ${J - band}M${C - fJ} ${J + band}L${C - fE} ${baseY}M${C + fJ} ${J + band}L${C + fE} ${baseY}`);

// Hidden internals (3 5): funnel in the boiler, column in the collector
add("hidden", `M${C - 26} ${J + band}V${J + 40}L${C - 5} ${J + 52}V${baseY - 10}M${C + 26} ${J + band}V${J + 40}L${C + 5} ${J + 52}V${baseY - 10}`);
add("hidden", `M${C - 5} ${J - band}V${J - 58}H${C + 5}V${J - band}`);

// Centerlines: the vertical axis and the mirror axis through the joint
add("centerline", `M${C} ${topY - 40}V${baseY + 22}M${C - wE - 60} ${J}H${C - wJ - 14}M${C + wJ + 14} ${J}H${C + wE + 60}`);

// Dimensions: equal heights h, witnesses stop 8 short of the form
const dx = C - wE - 44, wx0 = C - wE - 52;
const wit = (y, x1) => `M${wx0} ${y}H${f(x1)}`;
add("dimension", [wit(topY, C - wE - 8), wit(J - band, C - wJ - 14), wit(J + band, C - wJ - 14), wit(baseY, C - wE - 8)].join(""));
const slash = (y) => `M${dx - 4} ${y + 4}L${dx + 4} ${y - 4}`;
const lab1 = (topY + J - band) / 2, lab2 = (J + band + baseY) / 2;
add("dimension", `M${dx} ${topY}V${lab1 - 10}M${dx} ${lab1 + 10}V${J - band}M${dx} ${J + band}V${lab2 - 10}M${dx} ${lab2 + 10}V${baseY}` + [topY, J - band, J + band, baseY].map(slash).join(""));

const styles = {
  primary: 'opacity="1"',
  secondary: 'opacity="0.32"',
  hidden: 'opacity="0.32" stroke-dasharray="3 5"',
  centerline: 'opacity="0.14" stroke-dasharray="8 3 1 3"',
  dimension: 'opacity="0.32"',
};
const roleAttr = (r) => (r === "hidden" ? "secondary" : r);

const text = [
  { x: dx, y: lab1 + 4, s: "h", o: 0.5, a: "middle" },
  { x: dx, y: lab2 + 4, s: "h", o: 0.5, a: "middle" },
  { x: C + wE + 64, y: J + 4, s: "Screw joint", o: 0.72, a: "start" },
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" data-plotter="" fill="none" focusable="false" stroke="currentColor" stroke-width="1" viewBox="0 0 560 440" width="560" height="440" role="img" aria-labelledby="moka-title" aria-describedby="moka-desc" style="overflow:visible;font-family:Cal Sans, sans-serif;font-optical-sizing:auto;font-synthesis:none;font-weight:400">
<title id="moka-title">A moka pot, drawn in elevation</title>
<desc id="moka-desc">The collector and the boiler are the same octagonal frustum mirrored about the screw joint, each of height h. One centerline runs through the knob, the column and the funnel.</desc>
<g stroke-linecap="butt" stroke-linejoin="round">
${P.map((p) => `<path d="${p.d}" data-plotter-role="${roleAttr(p.role)}" ${styles[p.role]} />`).join("\n")}
</g>
<g fill="currentColor" stroke="none" font-size="11">
${text.map((t) => `<text x="${f(t.x)}" y="${f(t.y)}" text-anchor="${t.a}" opacity="${t.o}">${t.s}</text>`).join("\n")}
</g>
</svg>
`;
process.stdout.write(svg);
