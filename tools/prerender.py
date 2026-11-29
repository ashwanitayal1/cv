"""
Prerender the JS-generated content into index.html for SEO.

Why: the timeline, projects, skills etc. are generated from js/data.js. Google
runs JavaScript, but many crawlers and link-preview bots (LinkedIn, WhatsApp,
Bing at times) do not. This script renders the page once in headless Chrome
and bakes the resulting HTML, plus schema.org JSON-LD, into index.html between
<!--pre:NAME--> ... <!--/pre:NAME--> markers. On page load the JS re-renders
those containers from data.js as usual, so visitors see no difference.

Usage (run after every edit to js/data.js, then commit index.html):
    python tools/prerender.py

Needs: Python 3 and Google Chrome or Microsoft Edge installed.
"""
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"

BROWSERS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "google-chrome", "chromium", "chromium-browser", "microsoft-edge",
]

# Runs inside the page: waits for render, then serialises the containers.
COLLECTOR = r"""
<script id="__collector">
window.addEventListener("load", function () { setTimeout(function () {
  var q = function (s) { return document.querySelector(s); };
  var out = {};
  document.querySelectorAll("#stats .num").forEach(function (n) { n.textContent = n.getAttribute("data-to"); });
  document.querySelectorAll("#marquee [aria-hidden]").forEach(function (n) { n.parentNode.removeChild(n); });
  ["stats", "highlights", "marquee", "skillPanel", "filters", "projectGrid", "eduGrid", "contactLinks"]
    .forEach(function (id) { out[id] = q("#" + id).innerHTML; });
  out.timeline = q("#timeline .tl-items").outerHTML;

  var D = window.PORTFOLIO, P = D.profile;
  var knows = [];
  D.skills.forEach(function (g) { g.items.forEach(function (i) { knows.push(i.replace(" · ", " ")); }); });
  var person = {
    "@type": "Person", "@id": P.url + "#person",
    "name": P.name, "url": P.url, "image": P.url + "assets/og-image.png",
    "jobTitle": "Senior System Manager, Solution Architect",
    "description": P.summary,
    "email": "mailto:" + P.email,
    "address": { "@type": "PostalAddress", "addressLocality": "Delhi", "addressCountry": "IN" },
    "worksFor": { "@type": "Organization", "name": P.company },
    "alumniOf": D.education.map(function (e) { return { "@type": "CollegeOrUniversity", "name": e.school }; }),
    "knowsAbout": knows.concat(["Digital Public Infrastructure", "GovTech", "Solution Architecture", "Interoperability"]),
    "sameAs": [P.linkedin, P.github]
  };
  var ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", "@id": P.url, "url": P.url, "name": document.title,
        "dateModified": new Date().toISOString().slice(0, 10), "mainEntity": { "@id": P.url + "#person" } },
      person
    ]
  };
  out.ld = '<script type="application/ld+json">' + JSON.stringify(ld, null, 2) + "<\/script>";

  var pre = document.createElement("pre");
  pre.id = "__prerender"; pre.textContent = JSON.stringify(out);
  document.body.appendChild(pre);
}, 400); });
</script>
"""

# Classes added by runtime interaction/animation that should not be baked in
TRANSIENT = {"in", "active", "lit", "pop", "hide"}


def find_browser():
    for b in BROWSERS:
        if os.path.isabs(b) and Path(b).exists():
            return b
        if not os.path.isabs(b) and shutil.which(b):
            return shutil.which(b)
    sys.exit("Could not find Chrome or Edge. Install one, or add its path to BROWSERS in this script.")


def clean(fragment):
    def fix(m):
        kept = [c for c in m.group(1).split() if c not in TRANSIENT]
        return 'class="%s"' % " ".join(kept)
    fragment = re.sub(r'class="([^"]*)"', fix, fragment)
    fragment = re.sub(r'\sstyle="(transition-delay:[^"]*)?"', "", fragment)
    return fragment


def main():
    source = INDEX.read_text(encoding="utf-8")
    # Strip previous prerender output so every run starts from empty markers
    source = re.sub(r"(<!--pre:(\w+)-->).*?(<!--/pre:\2-->)", r"\1\3", source, flags=re.S)

    tmp_page = ROOT / "__prerender_tmp.html"
    tmp_page.write_text(source.replace("</body>", COLLECTOR + "</body>"), encoding="utf-8")
    profile_dir = tempfile.mkdtemp(prefix="prerender-")
    try:
        result = subprocess.run(
            [find_browser(), "--headless=new", "--disable-gpu", "--no-first-run",
             "--user-data-dir=" + profile_dir, "--virtual-time-budget=8000",
             "--window-size=1440,4000", "--dump-dom", tmp_page.as_uri()],
            capture_output=True, text=True, encoding="utf-8", timeout=120)
    finally:
        tmp_page.unlink(missing_ok=True)
        shutil.rmtree(profile_dir, ignore_errors=True)

    m = re.search(r'<pre id="__prerender">(.*?)</pre>', result.stdout, re.S)
    if not m:
        sys.exit("Render failed: no output collected. Is js/data.js valid JavaScript?\n" + result.stderr[-2000:])
    parts = json.loads(html.unescape(m.group(1)))

    for name, fragment in parts.items():
        fragment = fragment if name == "ld" else clean(fragment)
        pattern = re.compile(r"(<!--pre:%s-->)(<!--/pre:%s-->)" % (name, name))
        if not pattern.search(source):
            print("  ! marker for '%s' not found in index.html, skipped" % name)
            continue
        source = pattern.sub(lambda mm: mm.group(1) + fragment + mm.group(2), source)
        print("  ok %-12s %6d chars" % (name, len(fragment)))

    INDEX.write_text(source, encoding="utf-8")
    print("index.html updated.")


if __name__ == "__main__":
    main()
