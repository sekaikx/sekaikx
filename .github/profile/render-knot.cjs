// Run with Node, Playwright and Chrome to regenerate the looping WebGL sprite.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

async function render() {
  const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.setContent(`
      <section><canvas class="sculpture" style="width:640px;height:640px"></canvas></section>
      <span class="form-label"></span><button class="play"></button>
    `);
    // Use the site's mesh, lighting, and shader, exposing its draw call for frame capture.
    const source = fs.readFileSync(path.join(__dirname, "../../portfolio/assets/js/sculpture.js"), "utf8").replaceAll("\r\n", "\n");
    await page.addScriptTag({ content: source.replace("  build();\n  size();", "  build();\n  size();\n  window.pose = (x,y) => { angle=x; tilt=y; draw(); };") });
    const sprite = await page.evaluate(() => {
      const sheet = document.createElement("canvas");
      const size = 320, columns = 9, rows = 8;
      sheet.width = columns * size;
      sheet.height = rows * size;
      const ctx = sheet.getContext("2d");
      const knot = document.querySelector(".sculpture");
      ctx.imageSmoothingQuality = "high";
      for (let i = 0; i < rows * columns; i++) {
        const a = i * 2 * Math.PI / (rows * columns);
        window.pose(0.34 + 0.92 * Math.sin(a), 0.12 - 0.47 * Math.cos(a));
        ctx.drawImage(knot, i % columns * size, Math.floor(i / columns) * size, size, size);
      }
      return sheet.toDataURL("image/webp", 0.72);
    });
    process.stdout.write(sprite.split(",")[1]);
  } finally {
    await browser.close();
  }
}
render();
