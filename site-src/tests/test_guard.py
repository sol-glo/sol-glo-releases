"""The build's guard (check() in build.py): every plant below must be refused, and the real site must pass.

    python -m unittest discover -s site-src/tests
"""
import pathlib, re, subprocess, sys, unittest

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
