"""3-pillar showcase portal assembly, retirement checks, and unmasking verification."""
import re
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from contract import MAX_TOTAL, assemble, install, read_json, registry, write_json
from test_publishing import A, candidate, init_tree, payload

WEB_ROOT = Path(__file__).resolve().parents[1]
RETIRED = ("the-keepers-suite", "explosion-lab", "the-keepers-three-fronts")
ENGINE_NAMES = re.compile(r"\b(godot|three\.?js|webgl|webgpu)\b", re.IGNORECASE)
EXPECTED_GAMEDEV_LINKS = [
    {"label": "Living World & Maps", "href": "app.html?mode=world"},
    {"label": "Planet & Multiscale", "href": "app.html?mode=planet"},
    {"label": "Explosions & Destruction", "href": "app.html?mode=explosions"},
    {"label": "Entities, Units & Motion", "href": "app.html?mode=entities"},
    {"label": "Authoring Workbench", "href": "app.html?mode=workbench"},
]


class PortalRedesignTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.repo = self.root / "repo"
        init_tree(self.repo)
        self.payload = payload(self.root / "payload")

    def test_three_pillar_assembly_populates_semantic_slots(self):
        catalog = read_json(self.repo / "catalog/sites.json")
        catalog["sites"]["alpha"]["section"] = "games"
        catalog["sites"]["beta"].update(
            section="capabilities",
            title="Unified Showcase",
            kind="Interactive capabilities",
            links=[{"label": "World", "href": "app.html?mode=world"}],
        )
        catalog["sites"]["gamma"] = {
            "producer": "OtherOrg/gamma",
            "enabled": True,
            "workflow": ".github/workflows/verify.yml",
            "artifact": "public-site",
            "title": "Comparison Viewer",
            "kind": "Engine comparison",
            "section": "research",
        }
        write_json(self.repo / "catalog/sites.json", catalog)
        (self.repo / "catalog/index.html").write_text(
            '<!doctype html><link rel="icon" href="data:image/svg+xml,%3Csvg/%3E">'
            '<section id="g"><!-- GAMES_CARDS --></section>'
            '<section id="c"><!-- CAPABILITIES_CARDS --></section>'
            '<section id="r"><!-- RESEARCH_CARDS --></section>',
            encoding="utf-8",
        )
        for site in ("alpha", "beta", "gamma"):
            install(self.repo, site, self.payload, candidate(self.payload, site, A), None)
        out = self.root / "out"
        assemble(self.repo, out, A)
        rendered = (out / "index.html").read_text(encoding="utf-8")
        games = re.search(r'<section id="g">(.*?)</section>', rendered, re.DOTALL).group(1)
        caps = re.search(r'<section id="c">(.*?)</section>', rendered, re.DOTALL).group(1)
        research = re.search(r'<section id="r">(.*?)</section>', rendered, re.DOTALL).group(1)
        self.assertIn('href="./alpha/"', games)
        self.assertNotIn('href="./beta/"', games)
        self.assertNotIn('href="./gamma/"', games)
        self.assertIn('href="./beta/app.html?mode=world"', caps)
        self.assertIn('href="./beta/"', caps)
        self.assertIn('class="card card-featured"', caps)
        self.assertIn('href="./gamma/"', research)
        self.assertNotIn("<!-- GAMES_CARDS -->", rendered)
        self.assertNotIn("<!-- CAPABILITIES_CARDS -->", rendered)
        self.assertNotIn("<!-- RESEARCH_CARDS -->", rendered)

    def test_legacy_cards_placeholder_remains_compatible(self):
        install(self.repo, "alpha", self.payload, candidate(self.payload, "alpha", A), None)
        out = self.root / "out"
        assemble(self.repo, out, A)
        rendered = (out / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="./alpha/"', rendered)
        self.assertNotIn("<!-- CARDS -->", rendered)

    def test_registry_validates_section_and_links(self):
        path = self.repo / "catalog/sites.json"
        original = read_json(path)
        bad_section = read_json(path)
        bad_section["sites"]["alpha"]["section"] = "unknown"
        write_json(path, bad_section)
        with self.assertRaisesRegex(ValueError, "catalog section"):
            registry(self.repo)
        for bad_href in (
            "javascript:alert(1)",
            "https://example.invalid/x",
            "/abs/path",
            "../escape.html",
            "app.html#frag",
            "app\\bad.html",
            "",
        ):
            with self.subTest(href=bad_href):
                bad = read_json(path)
                bad["sites"]["alpha"] = dict(
                    original["sites"]["alpha"],
                    links=[{"label": "Mode", "href": bad_href}],
                )
                write_json(path, bad)
                with self.assertRaisesRegex(ValueError, "link href|Path escapes|Unsafe path|Empty path"):
                    registry(self.repo)
        bad_label = read_json(path)
        bad_label["sites"]["alpha"] = dict(
            original["sites"]["alpha"],
            links=[{"label": "  ", "href": "app.html?mode=world"}],
        )
        write_json(path, bad_label)
        with self.assertRaisesRegex(ValueError, "link label"):
            registry(self.repo)

    def test_unmasked_gamedev_explosion_lab_redirect_is_served(self):
        catalog = {
            "schema": 1,
            "sites": {
                "gamedev": {
                    "producer": "AxiomsAwake/GameDev",
                    "enabled": True,
                    "workflow": ".github/workflows/verify-web.yml",
                    "release_asset": "gamedev-{sha}.zip",
                    "section": "capabilities",
                    "title": "GameDev Capabilities Showcase",
                    "kind": "Interactive capabilities",
                    "links": EXPECTED_GAMEDEV_LINKS,
                }
            },
        }
        write_json(self.repo / "catalog/sites.json", catalog)
        bundle = payload(self.root / "gamedev-bundle")
        redirect_html = '<meta http-equiv="refresh" content="0;url=../app.html?mode=explosions">'
        redirect_file = bundle / "explosion-lab/index.html"
        redirect_file.parent.mkdir(parents=True)
        redirect_file.write_text(redirect_html, encoding="utf-8")
        install(
            self.repo,
            "gamedev",
            bundle,
            {"site": "gamedev", "source": "AxiomsAwake/GameDev", "source_sha": A, "run_id": 1,
             "digest": candidate(bundle, "gamedev", A)["digest"]},
            None,
        )
        out = self.root / "out"
        assemble(self.repo, out, A)
        served = out / "gamedev/explosion-lab/index.html"
        self.assertTrue(served.is_file())
        self.assertEqual(served.read_text(encoding="utf-8"), redirect_html)
        self.assertFalse((out / "explosion-lab").exists())

    def test_real_web_registry_and_retired_sites(self):
        sites = registry(WEB_ROOT)
        for retired in RETIRED:
            self.assertNotIn(retired, sites)
            self.assertFalse((WEB_ROOT / "site" / retired).exists())
            self.assertFalse((WEB_ROOT / "releases" / f"{retired}.json").exists())
        self.assertFalse(sites["living-worlds"]["enabled"])
        self.assertEqual(sites["gamedev"]["section"], "capabilities")
        self.assertEqual(sites["gamedev"]["links"], EXPECTED_GAMEDEV_LINKS)
        for field in ("title", "kind", "description"):
            self.assertIsNone(ENGINE_NAMES.search(sites["gamedev"][field]), field)
        for link in sites["gamedev"]["links"]:
            self.assertIsNone(ENGINE_NAMES.search(link["label"]), link["label"])
        for site_id in ("cross-engine-comparison", "engine-inspiration"):
            self.assertEqual(sites[site_id]["section"], "research")
        for site_id, entry in sites.items():
            self.assertIn(entry["section"], ("games", "capabilities", "research"), site_id)
        if (WEB_ROOT / "README.md").is_file():
            readme = (WEB_ROOT / "README.md").read_text(encoding="utf-8")
            self.assertIn("99 MiB per file", readme)
            self.assertNotIn("90 MiB per file", readme)

    @unittest.skipUnless((WEB_ROOT / "site").is_dir(), "sparse checkout omits site/")
    def test_real_web_assembly_three_pillars_and_budget(self):
        out = self.root / "assembled-real"
        result = assemble(WEB_ROOT, out, A)
        self.assertLess(result["bytes"], MAX_TOTAL)
        for retired in ("the-keepers-suite", "explosion-lab"):
            self.assertNotIn(retired, result["sites"])
            self.assertFalse((out / retired).exists())
        # Without releases/explosion-lab.json, site/gamedev/explosion-lab/ is unmasked.
        self.assertTrue((out / "gamedev/explosion-lab/index.html").is_file())
        rendered = (out / "index.html").read_text(encoding="utf-8")
        for anchor in ('href="#games"', 'href="#capabilities"', 'href="#research"'):
            self.assertIn(anchor, rendered)
        for link in EXPECTED_GAMEDEV_LINKS:
            self.assertIn(f'href="./gamedev/{link["href"]}"', rendered)
        for slot in ("<!-- GAMES_CARDS -->", "<!-- CAPABILITIES_CARDS -->", "<!-- RESEARCH_CARDS -->", "<!-- CARDS -->"):
            self.assertNotIn(slot, rendered)
        caps = re.search(r'<section id="capabilities"[^>]*>(.*?)</section>', rendered, re.DOTALL).group(1)
        self.assertIsNone(ENGINE_NAMES.search(caps))
        self.assertNotIn("the-keepers-suite", rendered)
        self.assertNotIn("media-publisher", rendered)


if __name__ == "__main__":
    unittest.main()
