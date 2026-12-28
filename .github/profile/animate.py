"""Build the GitHub covers with the original contours and the portfolio trefoil.

Install numpy, pillow, contourpy and Playwright for Node with Chrome available.
Run python .github/profile/animate.py to render the sprite and both covers.
"""
from base64 import b64encode
from pathlib import Path
import subprocess
from header import terrain, contours

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LABELS = ["live maps", "desktop apps", "games", "AI tools"]
THEMES = {
    "light": ("#f8f8f5", "#121316", "#1c40ec", "#576175", "#a2b2d0"),
    "dark": ("#111622", "#f8f8f5", "#819fff", "#bbc5d8", "#475a82"),
}


def cover(theme, sprite, lines):
    bg, ink, blue, muted, line = THEMES[theme]
    font = b64encode((ROOT / "portfolio/assets/inter.woff2").read_bytes()).decode()
    minor, major = lines
    captions = "".join(
        f'<text class="label" x="49" y="337" style="animation-delay:{3*i-.55}s">{word}<tspan fill="{blue}">.</tspan></text>'
        for i, word in enumerate(LABELS)
    )
    stops = [(664, 361), (716, 292), (771, 299), (875, 194), (1026, 186), (1105, 88), (1164, 70)]
    markers = "".join(
        f'<circle cx="{x}" cy="{y}" r="6"/>' for x, y in stops
    )
    return f"""<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 420" width="1200" height="420" role="img" aria-label="Otto, software developer. I build live maps, desktop apps, games and AI tools.">
<style>
@font-face {{font-family:Inter;src:url(data:font/woff2;base64,{font}) format('woff2');font-weight:100 900}}
text {{font-family:Inter,Arial,sans-serif;fill:{ink}}}
.headline {{font-weight:640;font-size:98px;letter-spacing:-6.5px}}
.label {{opacity:0;animation:roll 12s infinite cubic-bezier(.32,0,.18,1)}}
.label:first-child {{opacity:1}}
@keyframes roll {{
  0% {{opacity:0;transform:translateY(90px)}}
  4%,22% {{opacity:1;transform:translateY(0)}}
  26%,100% {{opacity:0;transform:translateY(-100px)}}
}}
/* A nine-column WebGL sprite. Stepping the axes separately keeps the loop seamless. */
#rows {{animation:row 3.6s steps(8) infinite}}
#columns {{animation:column .45s steps(9) infinite}}
@keyframes row {{to {{transform:translateY(-3200px)}}}}
@keyframes column {{to {{transform:translateX(-3600px)}}}}
.trace {{stroke-dasharray:110 640;animation:travel 4s linear infinite;stroke-dashoffset:110}}
@keyframes travel {{to {{stroke-dashoffset:-640}}}}
.beacon {{animation:pulse 2s ease-out infinite;transform-box:fill-box;transform-origin:center}}
@keyframes pulse {{from {{transform:scale(.4);opacity:.9}} to {{transform:scale(2.5);opacity:0}}}}
@media (prefers-reduced-motion: reduce) {{
  #rows,#columns,.trace,.beacon,.label {{animation:none}}
  .trace,.beacon {{opacity:0}}
}}
</style>
<defs>
  <linearGradient id="fade"><stop offset=".18" stop-color="white" stop-opacity="0"/><stop offset=".62" stop-color="white" stop-opacity=".62"/><stop offset="1" stop-color="white" stop-opacity=".92"/></linearGradient>
  <mask id="terrain"><rect width="1200" height="420" fill="url(#fade)"/></mask>
  <clipPath id="frame"><rect width="1200" height="420" rx="20"/></clipPath>
  <clipPath id="words"><rect x="28" y="250" width="675" height="115"/></clipPath>
  <clipPath id="knot"><rect width="400" height="400"/></clipPath>
  <path id="path" d="M664 361 C696 361 688 292 716 292 S750 299 771 299 C820 299 837 194 875 194 S977 186 1026 186 C1077 186 1072 88 1105 88 S1140 70 1164 70" pathLength="750"/>
</defs>
<g clip-path="url(#frame)">
  <rect width="1200" height="420" fill="{bg}"/>
  <g mask="url(#terrain)" stroke="{line}" fill="none">
    <g transform="scale(1.02 1.19)">
      <path opacity=".56" d="{minor}"/>
      <path stroke-width="1.5" d="{major}"/>
    </g>
  </g>
  <g fill="none" stroke="{blue}" stroke-linecap="round">
    <use xlink:href="#path" stroke="{bg}" stroke-width="11"/>
    <use xlink:href="#path" stroke-width="3" opacity=".32"/>
    <use xlink:href="#path" class="trace" stroke-width="5"/>
    <g fill="{bg}" stroke-width="3">{markers}</g>
    <circle class="beacon" cx="664" cy="361" r="12" stroke-width="2"/>
    <circle class="beacon" cx="1164" cy="70" r="12" stroke-width="2" style="animation-delay:-1s"/>
  </g>
  <g transform="translate(704 0)" clip-path="url(#knot)">
    <g id="rows"><g id="columns">
      <image width="3600" height="3200" xlink:href="data:image/webp;base64,{sprite}"/>
    </g></g>
  </g>
  <g transform="translate(52 49) scale(1.18)" stroke="{blue}" stroke-width="3.8" fill="none">
    <ellipse cx="17" cy="16" rx="10" ry="15" transform="rotate(35 17 16)"/>
    <ellipse cx="31" cy="16" rx="10" ry="15" transform="rotate(35 31 16)"/>
  </g>
  <text x="119" y="82" font-weight="690" font-size="44" letter-spacing="-3">otto</text>
  <path d="M229 53V85" stroke="{line}" stroke-width="2"/>
  <text x="256" y="79" font-size="28" font-weight="520" letter-spacing="-.9" style="fill:{muted}">Software developer</text>
  <g class="headline">
    <text x="49" y="239">I build</text>
    <g clip-path="url(#words)">{captions}</g>
  </g>
</g>
</svg>
"""


if __name__ == "__main__":
    sprite = subprocess.check_output(["node", HERE / "render-knot.cjs"]).decode("ascii")
    lines = contours(terrain())
    for theme in THEMES:
        target = ROOT / "readme" / f"motion-{theme}.svg"
        target.write_text(cover(theme, sprite, lines), encoding="utf8", newline="\n")
