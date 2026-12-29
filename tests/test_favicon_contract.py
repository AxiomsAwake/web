"""Favicon publication contract checks for catalog and sub-sites."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from contract import assemble, check_favicon_link, check_site_favicon, install
from test_publishing import A, candidate, init_tree, payload

WEB_ROOT = Path(__file__).resolve().parents[1]


class FaviconContractTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)

    def test_accepts_inline_svg_shortcut_icon_and_relative_asset(self):
        data_uri = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"
        self.assertEqual(
            check_favicon_link(f'<!doctype html><head><link rel="icon" href="{data_uri}"></head>'),
            data_uri,
        )
        self.assertEqual(
            check_favicon_link('<!doctype html><LINK REL="Shortcut Icon" HREF="./icon.svg" />'),
            "./icon.svg",
        )
        site = self.root / "site-ok"
        site.mkdir()
        (site / "index.html").write_text(
            '<!doctype html><head><link rel="icon" type="image/svg+xml" href="./favicon.svg?v=1"></head>',
            encoding="utf-8",
        )
        (site / "favicon.svg").write_text("<svg xmlns='http://www.w3.org/2000/svg'/>", encoding="utf-8")
        self.assertEqual(check_site_favicon(site), "./favicon.svg?v=1")

    def test_rejects_missing_empty_commented_script_and_broken_favicons(self):
        for bad_html in (
            "",
            "<!doctype html><title>No icon</title>",
            '<!doctype html><link rel="icon" href="">',
            '<!doctype html><link rel="icon" href="   ">',
            '<!doctype html><link rel="icon" href="#">',
            '<!doctype html><link rel="apple-touch-icon" href="apple.png">',
            '<!doctype html><!-- <link rel="icon" href="icon.svg"> --><title>Commented</title>',
            '<!doctype html><script>const s = \'<link rel="icon" href="icon.svg">\';</script>',
        ):
            with self.subTest(html=bad_html), self.assertRaises(ValueError):
                check_favicon_link(bad_html)

        site = self.root / "site-bad"
        site.mkdir()
        (site / "index.html").write_text('<!doctype html><link rel="icon" href="./missing.png">', encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Missing favicon asset"):
            check_site_favicon(site)

        (site / "index.html").write_text('<!doctype html><link rel="icon" href="../escape.png">', encoding="utf-8")
        with self.assertRaises(ValueError):
            check_site_favicon(site)

    def test_assemble_enforces_catalog_favicon_without_blocking_legacy_subsites(self):
        repo = self.root / "repo"
        init_tree(repo)
        p = payload(self.root / "payload")
        install(repo, "alpha", p, candidate(p, "alpha", A), None)

        # Missing favicon in catalog/index.html fails assemble()
        (repo / "catalog/index.html").write_text("<!doctype html><title>No icon</title><!-- CARDS -->", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "favicon"):
            assemble(repo, self.root / "out-bad", A)

        # Valid favicon in catalog/index.html succeeds even when legacy sub-site lacks a favicon
        (repo / "catalog/index.html").write_text(
            '<!doctype html><link rel="icon" href="data:image/svg+xml,%3Csvg/%3E"><!-- CARDS -->',
            encoding="utf-8",
        )
        out = self.root / "out-ok"
        assemble(repo, out, A)
        self.assertTrue((out / "index.html").is_file())

    def test_real_catalog_template_declares_favicon(self):
        catalog_html = (WEB_ROOT / "catalog/index.html").read_text(encoding="utf-8")
        href = check_favicon_link(catalog_html, site_root=WEB_ROOT / "catalog")
        self.assertTrue(href.startswith("data:image/svg+xml,") or (WEB_ROOT / "catalog" / href).is_file())


if __name__ == "__main__":
    unittest.main()
