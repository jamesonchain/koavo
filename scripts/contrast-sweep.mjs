/**
 * Measures every piece of text on every page against what is actually behind
 * it, and reports anything under AA.
 *
 * It composites through transparency, so text-chalk-dim/80 over a board panel
 * is measured as what the eye sees rather than as its own colour. That is how
 * six strings sitting at 4.47 were found, which no token table would show.
 *
 * Start the site first, then:  node scripts/contrast-sweep.mjs
 */
import { chromium, devices } from "@playwright/test";
const base = "http://localhost:3100";
const paths = ["/","/skills","/work","/results","/how-it-works","/today","/progress",
  "/learn-anything","/signin","/privacy","/terms","/contact","/skills/first-web-page",
  "/coach/first-web-page","/nope"];
const browser = await chromium.launch();
const audit = () => {
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4; };
  const lum = ([r,g,b]) => 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
  const parse = (s) => { const m = s.match(/[\d.]+/g); return m ? m.slice(0,4).map(Number) : null; };
  const over = (fg, bg) => { const a = fg[3] ?? 1; return [0,1,2].map(i => fg[i]*a + bg[i]*(1-a)); };
  const bgOf = (el) => {
    let n = el, acc = [23, 24, 27]; // the board behind everything
    const stack = [];
    while (n) { const c = parse(getComputedStyle(n).backgroundColor); if (c && (c[3] ?? 1) > 0) stack.push(c); n = n.parentElement; }
    for (let i = stack.length-1; i>=0; i--) acc = over(stack[i], acc);
    return acc;
  };
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const text = [...el.childNodes].filter(n => n.nodeType===3).map(n=>n.textContent.trim()).join("");
    if (!text) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) continue;
    // Text drawn transparent on purpose, with a coloured copy layered over it.
    if ((parse(cs.color) ?? [0, 0, 0, 1])[3] === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue;
    const fg = parse(cs.color); if (!fg) continue;
    const bg = bgOf(el);
    const c = over(fg, bg);
    const [hi, lo] = [lum(c), lum(bg)].sort((a,b)=>b-a);
    const ratio = (hi+0.05)/(lo+0.05);
    const px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    const large = px >= 24 || (bold && px >= 18.66);
    const need = large ? 3 : 4.5;
    if (ratio < need) out.push({ text: text.slice(0,48), ratio: +ratio.toFixed(2), need, px, tag: el.tagName });
  }
  return out;
};
for (const [name, opts] of [["desktop", { viewport: { width: 1280, height: 900 } }], ["phone", devices["Pixel 5"]]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  for (const p of paths) {
    await page.goto(base + p, { waitUntil: "networkidle" }).catch(()=>{});
    await page.waitForTimeout(250);
    const bad = await page.evaluate(audit);
    if (bad.length) { console.log(`\n${name} ${p}`); for (const b of bad) console.log(`  ${b.ratio} (need ${b.need}) ${b.px}px ${b.tag}  "${b.text}"`); }
  }
  await ctx.close();
}
await browser.close();
console.log("\ncontrast sweep done");
