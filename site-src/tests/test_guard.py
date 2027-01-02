"""The build's guard (check() in build.py): every plant below must be refused, and the real site must pass.

    python -m unittest discover -s site-src/tests
"""
import html, pathlib, re, subprocess, sys, unittest

SRC = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SRC))
import build  # noqa: E402

PLANTS = {
    # The review's probe list: each of these got through the old deny-list.
    "google fonts link": '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">',
    "tracking pixel": '<img src="https://tracker.example/p?id=1" alt="">',
    "protocol-relative": '<img src="//evil.example/a.png" alt="">',
    "look-alike host": '<img src="https://sol-glo.app.evil.example/a.png" alt="">',
    "javascript: link": '<a href="javascript:alert(1)">x</a>',
    "object": '<object data="https://evil.example/x.swf"></object>',
    "embed": '<embed src="https://evil.example/x.swf">',
    "meta refresh": '<meta http-equiv="refresh" content="0;url=https://evil.example/">',
    "inline url()": '<p style="background:url(https://evil.example/a.png)">x</p>',
    "form": '<form action="https://evil.example/"><button>x</button></form>',
    # The three the old guard already caught, kept caught.
    "script": '<script src="/x.js"></script>',
    "third-party image": '<img src="https://evil.example/a.png" alt="">',
    "style @import": '<style>@import "https://evil.example/a.css";</style>',
    # Near misses.
    "look-alike link host": '<a href="https://github.com.evil.example/">x</a>',
    "http link": '<a href="http://github.com/sol-glo/">x</a>',
    "unlisted link host": '<a href="https://evil.example/">x</a>',
    "unquoted src": '<img src=https://evil.example/a.png alt="">',
    "single-quoted src": "<img src='//evil.example/a.png' alt=''>",
    "entity-coded javascript": '<a href="&#106;avascript:alert(1)">x</a>',
    "srcset": '<img src="/a.webp" srcset="/a.webp 1x, https://evil.example/b.webp 2x" alt="">',
    "data: image": '<img src="data:image/svg+xml,<svg/>" alt="">',
    "handler": '<img src="/a.webp" onerror="x()" alt="">',
    "base": '<base href="https://evil.example/">',
    "iframe": '<iframe src="/x"></iframe>',
    "svg image": '<svg><image href="https://evil.example/a.png"/></svg>',
    "conflict start": "<p>a</p>\n<<<<<<< HEAD\n<p>b</p>",
    "conflict middle": "<p>a</p>\n=======\n<p>b</p>",
    "conflict end": "<p>a</p>\n>>>>>>> branch\n<p>b</p>",
    "backslash path": '<img src="/\\evil.example/a.png" alt="">',
    "css url": "a{background:url('https://evil.example/a.png')}",
    "other mailto": '<a href="mailto:someone">x</a>',
    "csp outside layout": build.CSP_META,
}

class Guard(unittest.TestCase):
    def test_every_plant_is_refused(self):
        for name, plant in PLANTS.items():
            with self.subTest(name):
                self.assertTrue(build.check(f"<p>ok</p>\n{plant}\n", name), f"{name} got through: {plant}")

    def test_the_site_itself_passes(self):
        run = subprocess.run([sys.executable, str(SRC / "build.py")], capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stderr)

    def test_allowed_links_pass(self):
        for ok in ['<a href="/help/">x</a>', '<a href="#yahoo">x</a>', '<a href="mailto:support@sol-glo.app">x</a>',
                   '<a href="https://github.com/sol-glo/sol-glo-releases/releases">x</a>',
                   '<a href="https://myaccount.google.com/linkedapps">x</a>', '<img src="/assets/a.webp" alt="">',
                   '<g filter="url(#soft)"></g>', "@font-face{src:url(/fonts/Inter-Regular.woff2)}"]:
            with self.subTest(ok):
                self.assertEqual(build.check(ok, "ok"), [])

    def test_layout_must_keep_the_csp(self):
        layout = (SRC / "layout.html").read_text(encoding="utf-8")
        self.assertIn(build.CSP_META, layout)
        self.assertEqual(build.check(layout, "layout.html", layout=True), [])

class WhatsNew(unittest.TestCase):
    """An entry on What's new says what is new: no "Good to know" under it, and no address to write to."""

    @staticmethod
    def wrong(page):
        words = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", "", page))).lower()
        raw = html.unescape(page).lower()
        return [w for w in ("good to know",) if w in words] + [w for w in ("mailto:", "@sol-glo") if w in raw or w in words]

    def test_no_good_to_know_and_no_address(self):
        subprocess.run([sys.executable, str(SRC / "build.py")], capture_output=True, check=True)
        for page in (SRC / "pages" / "9-whats-new.html", SRC.parent / "docs" / "whats-new" / "index.html"):
            text = page.read_text(encoding="utf-8")
            with self.subTest(page.name):
                self.assertGreater(text.count("<h2>Sol-Glo "), 20, "the entries are not on this page: nothing was looked at")
                self.assertEqual(self.wrong(text), [])

    def test_each_is_seen_when_it_comes_back(self):
        for plant in ("<p>Good to know: x</p>", "<strong>Good</strong> to\n know", "GOOD&nbsp;TO KNOW", '<a href="mailto:support@sol-glo.app">tell us</a>',
                      "support&#64;sol-glo.app", "support<wbr>@sol-glo.app"):
            with self.subTest(plant):
                self.assertTrue(self.wrong(plant), plant)

class Front(unittest.TestCase):
    """The moving front of Home: only Home may play sound, and its own files keep to the site's rules."""

    @classmethod
    def setUpClass(cls):
        subprocess.run([sys.executable, str(SRC / "build.py")], capture_output=True, check=True)
        cls.docs = SRC.parent / "docs"
        cls.home = (cls.docs / "index.html").read_text(encoding="utf-8")
        cls.code = [(cls.docs / "assets" / n).read_text(encoding="utf-8") for n in ("front.js", "front-first.js")]

    def test_only_home_may_play_sound_and_only_its_own(self):
        for page in self.docs.rglob("*.html"):
            policy = re.search(r'Content-Security-Policy" content="([^"]*)"', page.read_text(encoding="utf-8")).group(1)
            with self.subTest(page.relative_to(self.docs).as_posix()):
                self.assertEqual("; media-src 'self';" in policy, page == self.docs / "index.html")
                self.assertNotIn("unsafe", policy)

    def test_no_inline_style_and_nothing_from_elsewhere(self):
        self.assertNotRegex(self.home, r"<style|\sstyle=")
        for code in self.code:
            self.assertNotRegex(code, r"""style=["'\\]|setAttribute\(\s*["']style|https?:|//[a-z0-9-]+\.[a-z]{2,}|\beval\b|localStorage|sessionStorage|\.cookie""")

    def test_every_file_the_front_names_is_there(self):
        names = set(re.findall(r'data-scene="([\w-]+)"', self.code[0])) | {"lakeside-" + h for h in ("night", "dawn", "day", "evening")}
        names |= {"coast-summer-day", "farm-evening", "village-summer-night", "lakeside-even-wet", "lakeside-even-snow"}
        files = [f"{n}{cut}.webp" for n in names if "$" not in n for cut in ("", "-m", "-p")]
        files += [f"{n}.mp3" for n in ("raindrop", "gymnopedie", "storm", "winter", "soft-day-short")] + ["soft-day.ogg", "soft-day.m4a", "icon.svg", "c-rain-chip.webp", "c-rain-d.webp"]
        files += [f"app-inbox-{t}{cut}.webp" for t in ("day", "evening") for cut in ("", "-m")]
        for f in files:
            with self.subTest(f):
                self.assertTrue((self.docs / "assets" / "front" / f).is_file())

    def test_one_heading_and_the_version_that_is_out(self):
        self.assertEqual(len(re.findall(r"<h1\b", self.home)), 1)
        newest = build.VERSION.search((self.docs / "whats-new" / "index.html").read_text(encoding="utf-8")).group(1)
        self.assertIn(f'data-version="{newest}"', self.home)
        self.assertNotIn("{{", self.home)

class SignInPage(unittest.TestCase):
    """The Yahoo hand-back page handles a sign-in code, so it carries nothing else that navigates."""

    def test_the_built_page_links_only_to_help(self):
        subprocess.run([sys.executable, str(SRC / "build.py")], capture_output=True, check=True)
        page = (SRC.parent / "docs" / "oauth" / "yahoo.html").read_text(encoding="utf-8")
        self.assertEqual(build.bare_check(page, "yahoo.html"), [])
        self.assertEqual(re.findall(r"<a\b[^>]*>", page), ['<a href="/help/#yahoo">'])
        self.assertNotIn("<!--chrome-->", page)
        home = (SRC.parent / "docs" / "index.html").read_text(encoding="utf-8")
        self.assertIn("<header", home)
        self.assertNotIn("<!--chrome-->", home)

    def test_anything_else_that_navigates_is_refused(self):
        for bad in ['<a href="/">x</a>', '<a href="https://github.com/sol-glo/sol-glo-releases/releases">x</a>',
                    '<a href="/privacy/">x</a>', '<a class="skip" href="#main">x</a>', '<a href="/help/" target="_blank">x</a>',
                    '<header class="top"></header>', '<footer class="foot"></footer>', '<nav></nav>']:
            with self.subTest(bad):
                self.assertTrue(build.bare_check(f"<p>ok</p>\n{bad}\n", "bare"))

if __name__ == "__main__":
    unittest.main()
