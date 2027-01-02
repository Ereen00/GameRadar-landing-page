"""QR codes for the Google Play page, one per source, so a scan from a desktop keeps
the ?s= of the visit. Needs `pip install segno`. Run: python tools/qr.py"""
from pathlib import Path
from urllib.parse import quote
import segno

OUT = Path(__file__).resolve().parent.parent / "assets" / "qr"
# "web" is a visit without a source. source.js falls back to it for names not listed here.
SOURCES = ["web", "yt", "tt", "ig", "x", "bsky", "discord", "ph", "mail", "wheel", "c_viralvirtu", "c_iho"]
OUT.mkdir(parents=True, exist_ok=True)
for s in SOURCES:
    ref = quote(f"utm_source={s}&utm_medium=room&utm_campaign=qr", safe="")
    url = f"https://play.google.com/store/apps/details?id=com.lisowuapp.gameradar&referrer={ref}"
    segno.make(url, error="m", micro=False).save(OUT / f"{s}.svg", scale=4, border=3, dark="#101020", light="#fff", xmldecl=False, svgclass=None, lineclass=None)
print(len(SOURCES), "codes")
