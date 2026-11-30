"""Builds the site's brand files from logo concept D (navy badge, lens Q).

Writes into WEB/:
  assets/sqi-logo.svg            header logo (badge)
  favicon.svg                    lens-Q icon
  favicon.ico                    16/32/48
  assets/favicon-32.png
  assets/apple-touch-icon.png    180, full-bleed navy (iOS rounds it)
  assets/icon-192.png, icon-512.png + site.webmanifest
  assets/og-image.jpg            1200x628 share image (rendered with headless Chrome/Edge)

Run:  python logo/build_site_assets.py
"""
import os, shutil, subprocess, tempfile
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = os.path.join(ROOT, "logo")
WEB = os.path.join(ROOT, "WEB")
ASSETS = os.path.join(WEB, "assets")
NAVY, LIGHT, WHITE = (15, 29, 48), (96, 165, 250), (255, 255, 255)

# ---------- SVGs ----------
shutil.copyfile(os.path.join(LOGO, "sqi-logo-d.svg"), os.path.join(ASSETS, "sqi-logo.svg"))
shutil.copyfile(os.path.join(LOGO, "sqi-icon-d.svg"), os.path.join(WEB, "favicon.svg"))

# ---------- raster icon (same geometry as icon_d in build_logos.py) ----------
# viewBox -14..114 (128 units); ring centre (50,50) r36 stroke 13; handle at 45deg, stroke 15, round caps.
def icon(px, full_bleed=False, pad=0.0):
    ss = 8                                  # supersampling
    S = px * ss
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # content box: shrink by pad (for maskable icons)
    inner = S * (1 - 2 * pad)
    off = S * pad
    u = inner / 128.0
    tx = lambda v: off + (v + 14) * u
    if full_bleed:
        d.rectangle([0, 0, S, S], fill=NAVY)
    else:
        d.rounded_rectangle([tx(-14), tx(-14), tx(114), tx(114)], radius=26 * u, fill=NAVY)
    r, w = 36, 13
    d.ellipse([tx(50 - r - w / 2), tx(50 - r - w / 2), tx(50 + r + w / 2), tx(50 + r + w / 2)], fill=WHITE)
    d.ellipse([tx(50 - r + w / 2), tx(50 - r + w / 2), tx(50 + r - w / 2), tx(50 + r - w / 2)], fill=NAVY)
    c = 0.70710678
    r0 = r + w / 2 - 1
    x1 = y1 = 50 + r0 * c
    x2 = y2 = 50 + (r0 + 16) * c
    hw = 15
    d.line([tx(x1), tx(y1), tx(x2), tx(y2)], fill=LIGHT, width=round(hw * u))
    for x, y in ((x1, y1), (x2, y2)):
        d.ellipse([tx(x) - hw / 2 * u, tx(y) - hw / 2 * u, tx(x) + hw / 2 * u, tx(y) + hw / 2 * u], fill=LIGHT)
    return img.resize((px, px), Image.LANCZOS)

icon(32).save(os.path.join(ASSETS, "favicon-32.png"))
icon(180, full_bleed=True).save(os.path.join(ASSETS, "apple-touch-icon.png"))
icon(192, full_bleed=True, pad=0.1).save(os.path.join(ASSETS, "icon-192.png"))
icon(512, full_bleed=True, pad=0.1).save(os.path.join(ASSETS, "icon-512.png"))
icon(48).save(os.path.join(WEB, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)],
              append_images=[icon(16), icon(32)])

open(os.path.join(WEB, "site.webmanifest"), "w", encoding="utf-8").write("""{
  "name": "SQI — Sourcing & Quality Inspection",
  "short_name": "SQI",
  "icons": [
    { "src": "assets/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "assets/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ],
  "theme_color": "#0f1d30",
  "background_color": "#0f1d30",
  "display": "browser"
}
""")

# ---------- share image ----------
OG_HTML = os.path.join(LOGO, "og-image.html")
browser = next(p for p in (r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                           r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe") if os.path.exists(p))
tmp = tempfile.mkdtemp()
png = os.path.join(tmp, "og.png")
subprocess.run([browser, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                f"--user-data-dir={os.path.join(tmp, 'profile')}", "--window-size=1200,628",
                f"--screenshot={png}", "file:///" + OG_HTML.replace("\\", "/")], check=True,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60)
Image.open(png).convert("RGB").crop((0, 0, 1200, 628)).save(
    os.path.join(ASSETS, "og-image.jpg"), quality=90, optimize=True, progressive=True)
shutil.rmtree(tmp, ignore_errors=True)
print("site assets written")
