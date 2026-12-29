#!/usr/bin/env python3
"""Static publication contract. Standard library only; never executes payload code."""
from __future__ import annotations
import hashlib
import html
from html.parser import HTMLParser
import json
import re
import shutil
from pathlib import Path, PurePosixPath
from typing import Any

SCHEMA = 1
# Full upstream editors can exceed 90 MiB. Retain headroom below GitHub's
# 100 MiB per-file rejection; site and assembled-site budgets are unchanged.
MAX_FILE = 99 * 1024 * 1024
MAX_SITE = 250 * 1024 * 1024
MAX_TOTAL = 900 * 1024 * 1024
ID = re.compile(r"[a-z][a-z0-9-]{0,47}\Z")
SHA = re.compile(r"[a-f0-9]{40}\Z")
HASHED = re.compile(r"assets/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.[a-f0-9]{8,64}\.[A-Za-z0-9]+\Z")
RESERVED = {"__release.json"}
# Maintainer-owned static information, never a producer or playable catalogue entry.
INFORMATION = {"media-publisher": frozenset({"index.html", "privacy.html", "terms.html", "style.css"})}
SECTIONS = ("games", "capabilities", "research")
SECTION_SLOTS = {
    "games": ("<!-- GAMES_CARDS -->", "Complete games appear here after their first successful publication."),
    "capabilities": ("<!-- CAPABILITIES_CARDS -->", "The unified capabilities showcase appears here after its first successful publication."),
    "research": ("<!-- RESEARCH_CARDS -->", "External engine research and inspiration viewers appear here after publication."),
}


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


class _FaviconLinkParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.hrefs: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() != "link":
            return
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        rel_tokens = attr_map.get("rel", "").strip().lower().split()
        if "icon" in rel_tokens:
            href = attr_map.get("href", "").strip()
            if href and href != "#":
                self.hrefs.append(href)


def check_favicon_link(html_text: str, *, site_root: Path | None = None) -> str:
    """Require a non-empty <link rel=\"icon\"> (or shortcut icon) declaration in HTML."""
    require(isinstance(html_text, str) and bool(html_text.strip()), "HTML entry is empty")
    parser = _FaviconLinkParser()
    parser.feed(html_text)
    parser.close()
    require(bool(parser.hrefs), 'HTML entry requires a non-empty <link rel="icon"> favicon')
    href = parser.hrefs[0]
    if site_root is not None:
        lower = href.lower()
        if not lower.startswith(("data:", "http://", "https://", "//")):
            clean_href = href.split("?", 1)[0].split("#", 1)[0]
            if clean_href.startswith("./"):
                clean_href = clean_href[2:]
            safe_name(clean_href)
            target = site_root / clean_href
            require(target.is_file() and not target.is_symlink(), f"Missing favicon asset: {clean_href}")
    return href


def check_site_favicon(site_root: Path) -> str:
    """Verify a staged or published sub-site index.html declares a valid favicon."""
    index = site_root / "index.html"
    require(index.is_file() and not index.is_symlink(), "Site entry requires index.html")
    return check_favicon_link(index.read_text(encoding="utf-8"), site_root=site_root)


def read_json(path: Path) -> dict:
    require(path.is_file() and not path.is_symlink(), f"Missing or unsafe JSON: {path.name}")
    require(path.stat().st_size <= 8 * 1024 * 1024, "JSON exceeds limit")
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, sort_keys=True, indent=2) + "\n", encoding="utf-8")


def safe_name(name: str) -> str:
    require(isinstance(name, str) and bool(name), "Empty path")
    require(not any(c in name for c in ("\\", "\x00", "\n", "\r", ":", "?", "#", "%")), "Unsafe path characters")
    p = PurePosixPath(name)
    require(not p.is_absolute() and all(x not in ("", ".", "..") for x in name.split("/")), "Path escapes publication")
    # A native Godot import sentinel is an explicitly allowed file basename,
    # never an escape hatch for hidden directories, .env or other source files.
    require(not any(x.startswith(".") and x != ".nojekyll" and
                    not (i == len(p.parts) - 1 and x == ".gdignore")
                    for i, x in enumerate(p.parts)), "Hidden files are not public by default")
    require(not any(x.lower() in {"node_modules", "__pycache__"} for x in p.parts), "Development cache is not public")
    require(p.suffix.lower() not in {".pem", ".key", ".p12", ".pfx", ".map"}, "Secret/source-map extension is not public")
    require(name not in RESERVED, "Reserved publisher filename")
    return name


def source_branch(entry: dict) -> str:
    """A registry-selected literal branch, never a caller-supplied ref or pattern."""
    branch = entry.get("source_branch", "main")
    require(isinstance(branch, str) and 0 < len(branch) <= 255 and
            re.fullmatch(r"[A-Za-z0-9_][A-Za-z0-9_./-]*", branch) is not None and
            all(part and not part.startswith(".") and not part.endswith((".", ".lock"))
                for part in branch.split("/")) and
            ".." not in branch and branch != "HEAD" and not branch.startswith("refs/"),
            "Invalid literal source branch")
    return branch


def rows(root: Path) -> list[dict]:
    require(root.is_dir() and not root.is_symlink(), "Payload must be a real directory")
    out = []
    total = 0
    # Path objects sort by components; manifests and validation sort full relative names.
    for p in sorted(root.rglob("*"), key=lambda item: item.relative_to(root).as_posix()):
        require(not p.is_symlink(), "Payload symlinks are forbidden")
        name = p.relative_to(root).as_posix()
        safe_name(name)
        if p.is_dir():
            continue
        require(p.is_file(), "Special files are forbidden")
        size = p.stat().st_size
        require(size <= MAX_FILE, f"File exceeds {MAX_FILE // (1024 * 1024)} MiB: {name}; do not use LFS pointers for Pages")
        total += size
        require(total <= MAX_SITE and len(out) < 5000, "Site exceeds publication budget")
        data = p.read_bytes()
        require(not data.startswith(b"version https://git-lfs.github.com/spec/"), "LFS pointers cannot serve runtime assets")
        out.append({"path": name, "bytes": size, "sha256": hashlib.sha256(data).hexdigest()})
    require(any(r["path"] == "index.html" for r in out), "Public output needs index.html")
    return out


def digest(files: list[dict]) -> str:
    return hashlib.sha256(json.dumps(files, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def public_path(site_id: str, entry: dict) -> str:
    """Map a storage owner to its one canonical URL, never a filesystem input."""
    require(isinstance(site_id, str) and ID.fullmatch(site_id) is not None, "Invalid site id")
    path = entry.get("public_path", site_id)
    require(isinstance(path, str), "Invalid public path")
    parts = path.split("/")
    require(len(parts) in (1, 2) and parts[-1] == site_id and
            all(ID.fullmatch(part) is not None for part in parts), "Invalid public path")
    return path


def registry(repo: Path) -> dict:
    value = read_json(repo / "catalog/sites.json")
    require(value.get("schema") == SCHEMA, "Unsupported registry schema")
    sites = value.get("sites", {})
    require(isinstance(sites, dict) and bool(sites), "Empty registry")
    for key, entry in sites.items():
        require(bool(ID.fullmatch(key)), "Invalid site id")
        require(key not in INFORMATION, "Site id collides with maintainer information")
        path = public_path(key, entry)
        if "/" in path:
            parent = path.split("/")[0]
            require(parent != key and parent in sites and public_path(parent, sites[parent]) == parent,
                    "Nested public path requires a distinct registered top-level parent")
        require(re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", entry.get("producer", "")) is not None, "Invalid producer")
        section = entry.get("section", "games")
        require(isinstance(section, str) and section in SECTIONS, "Invalid catalog section")
        if "links" in entry:
            links = entry["links"]
            require(isinstance(links, list), "Invalid catalog links")
            for link in links:
                require(isinstance(link, dict), "Invalid catalog link")
                label = link.get("label")
                href = link.get("href")
                require(isinstance(label, str) and bool(label.strip()), "Invalid catalog link label")
                require(isinstance(href, str) and bool(href), "Invalid catalog link href")
                require(not any(c in href for c in ("\\", "\x00", "\n", "\r", ":", "#"))
                        and not href.startswith("/"), "Unsafe catalog link href")
                safe_name(href.split("?", 1)[0])
        require(isinstance(entry.get("enabled"), bool), "enabled must be explicit")
        require(re.fullmatch(r"\.github/workflows/[A-Za-z0-9_-]+\.ya?ml", entry.get("workflow", "")) is not None, "Invalid source workflow")
        source_branch(entry)
        manifest_path = entry.get("manifest_path", "web-publish.json")
        safe_name(manifest_path)
        require(PurePosixPath(manifest_path).suffix.lower() == ".json", "Source manifest must be JSON")
        package_names = [name for name in ("artifact", "release_asset") if name in entry]
        require(len(package_names) == 1, "Choose exactly one source package kind")
        package_name = entry[package_names[0]]
        require(isinstance(package_name, str) and bool(package_name) and all(c not in package_name for c in "\r\n/\\"), "Invalid source package name")
        if "accepted_release_channels" in entry:
            require(package_names == ["release_asset"], "Release channels require a release asset")
            channels = entry["accepted_release_channels"]
            require(isinstance(channels, list) and bool(channels) and
                    all(channel in ("prerelease", "stable") for channel in channels) and
                    len(channels) == len(set(channels)), "Invalid accepted release channels")
        if "release_manifest_path" in entry:
            require(package_names == ["release_asset"], "Release manifest requires a release asset")
            release_manifest_path = entry["release_manifest_path"]
            safe_name(release_manifest_path)
            require(PurePosixPath(release_manifest_path).suffix.lower() == ".json", "Release manifest must be JSON")
    return sites


def stage(artifact: Path, config: dict, target: Path) -> list[dict]:
    """Explicit mappings only; files not selected from a mixed archive never leave it."""
    require(config.get("schema") == SCHEMA and config.get("enabled") is True, "Publication not enabled in source config")
    require(not target.exists(), "Stage into a new directory")
    require(artifact.is_dir() and not artifact.is_symlink(), "Missing artifact directory")
    target.mkdir(parents=True)
    mappings = config.get("files", [])
    require(isinstance(mappings, list) and bool(mappings), "No approved files")
    try:
        for mapping in mappings:
            src_name, dst_name = mapping["from"], mapping["to"]
            for name in (src_name, dst_name):
                if name != ".":
                    safe_name(name)
            source = artifact if src_name == "." else artifact / src_name
            dest = target if dst_name == "." else target / dst_name
            require(source.exists() and not source.is_symlink(), f"Missing selected output: {src_name}")
            require(source.resolve().is_relative_to(artifact.resolve()), "Selected file escapes artifact")
            # Check every parent as well, including selected files beneath a symlink.
            require(not any(x.is_symlink() for x in [source, *source.parents] if x.is_relative_to(artifact)), "Symlink parent")
            if source.is_dir():
                for p in source.rglob("*"):
                    require(not p.is_symlink(), "Selected tree contains a symlink")
                    if p.is_file():
                        output = dest / p.relative_to(source)
                        safe_name(output.relative_to(target).as_posix())
                        require(not output.exists(), "Overlapping output mappings")
                        output.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copyfile(p, output)
            else:
                require(not dest.exists(), "Overlapping output mappings")
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, dest)
        return rows(target)
    except Exception:
        shutil.rmtree(target)
        raise


def validate_state(repo: Path, site_id: str, state: dict) -> None:
    require(state.get("schema") == SCHEMA and state.get("site") == site_id, "Invalid release record")
    if not state.get("active"):
        require(not (repo / "site" / site_id).exists(), "Unpublished site still has files")
        return
    files, retained = state["files"], state.get("retained", [])
    require(digest(files) == state["digest"], "Release digest mismatch")
    expected = sorted(files + retained, key=lambda r: r["path"])
    require(len({r['path'] for r in expected}) == len(expected), "Duplicate manifest paths")
    require(rows(repo / "site" / site_id) == expected, f"Release bytes differ: {site_id}")


def decide(old: dict | None, candidate: dict, compare) -> str:
    if old and old.get("suspended"):
        return "suspended"
    watermark = (old or {}).get("watermark")
    if not watermark:
        return "publish"
    sha = candidate["source_sha"]
    if sha == watermark:
        if old.get("source_sha") != sha or not old.get("active"):
            return "superseded"  # An explicit restore/unpublish wins over old queued jobs.
        require(old["digest"] == candidate["digest"], "Different bytes for the same source SHA; make a new source commit")
        return "unchanged"
    relation = compare(watermark, sha)
    if relation == "ahead":
        return "publish"
    if relation == "behind":
        return "superseded"
    raise ValueError("Diverged source history; deliberately resolve the release instead of overwriting it")


def install(repo: Path, site_id: str, payload: Path, candidate: dict, old: dict | None) -> dict:
    destination = repo / "site" / site_id
    files = rows(payload)
    require(digest(files) == candidate["digest"], "Payload changed after validation")
    retained: dict[str, bytes] = {}
    if candidate.get("retain_hashed_assets") and old and old.get("active"):
        validate_state(repo, site_id, old)
        names = {r["path"] for r in files}
        for item in old["files"]:  # Exactly one previous generation, not its retained files.
            name = item["path"]
            if HASHED.fullmatch(name) and name not in names:
                retained[name] = (destination / name).read_bytes()
    if destination.exists():
        shutil.rmtree(destination)
    shutil.copytree(payload, destination)
    retained_rows = []
    for name, data in retained.items():
        p = destination / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
        retained_rows.append({"path": name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
    state = dict(candidate, schema=SCHEMA, site=site_id, active=True, suspended=False,
                 watermark=candidate["source_sha"], files=files, retained=sorted(retained_rows, key=lambda r: r['path']))
    write_json(repo / "releases" / f"{site_id}.json", state)
    validate_state(repo, site_id, state)
    return state


def assemble(repo: Path, output: Path, commit: str) -> dict:
    sites = registry(repo)
    mounts = {site: public_path(site, entry) for site, entry in sites.items()}
    require(output.resolve() != repo.resolve() and not repo.resolve().is_relative_to(output.resolve()), "Unsafe output directory")
    require(not output.is_symlink(), "Unsafe output symlink")
    source = repo / "site"
    require(not output.resolve().is_relative_to(source.resolve()), "Cannot assemble inside input")
    if source.exists():
        require(not source.is_symlink(), "Unsafe site directory")
        for p in source.iterdir():
            require(p.name in sites and p.is_dir() and not p.is_symlink(), "Unregistered file/folder in site/")
    release_dir = repo / "releases"
    if release_dir.exists():
        require(not release_dir.is_symlink(), "Unsafe releases directory")
        for p in release_dir.iterdir():
            require(p.name.endswith('.json') and p.stem in sites and not p.is_symlink(), "Unregistered release")
    information = repo / "information"
    require(not output.resolve().is_relative_to(information.resolve()), "Cannot assemble inside information input")
    selected_information = {}
    require(not information.is_symlink(), "Unsafe information directory")
    if information.exists():
        require(information.is_dir() and not information.is_symlink(), "Unsafe information directory")
        require({p.name for p in information.iterdir()} == set(INFORMATION), "Unexpected information folder")
        for prefix, allowed in INFORMATION.items():
            files = rows(information / prefix)
            require({p.relative_to(information / prefix).as_posix() for p in (information / prefix).rglob("*")} == allowed,
                    "Information files differ from explicit allowlist")
            selected_information[prefix] = files
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)
    deployment = {"schema": SCHEMA, "commit": commit, "sites": {}}
    cards = []
    section_cards = {section: [] for section in SECTIONS}
    total = sum(r["bytes"] for files in selected_information.values() for r in files)
    require(total <= MAX_TOTAL, "Assembled site exceeds 900 MiB budget")
    for prefix in selected_information:
        shutil.copytree(information / prefix, output / prefix)
    # A nested release owns its URL once an independent state exists, even if
    # suspended. Before first publication only, preserve the former bundled URL.
    masked = {}
    for site_id, path in mounts.items():
        if "/" in path and (release_dir / f"{site_id}.json").is_file():
            parent, child = path.split("/")
            masked.setdefault(parent, set()).add(child)
    for site_id in sorted(sites, key=lambda site: mounts[site].count("/")):
        entry = sites[site_id]
        record = release_dir / f"{site_id}.json"
        if not record.exists():
            require(not (source / site_id).exists(), f"Files without release metadata: {site_id}")
            continue
        state = read_json(record)
        validate_state(repo, site_id, state)
        if not state.get("active"):
            continue
        require(entry['enabled'], f"Disable by unpublishing first: {site_id}")
        masked_children = masked.get(site_id, set())
        total += sum(r["bytes"] for r in state["files"] + state.get('retained', [])
                     if r["path"].split("/")[0] not in masked_children)
        require(total <= MAX_TOTAL, "Assembled site exceeds 900 MiB budget")
        path = mounts[site_id]
        source_dir = source / site_id
        shutil.copytree(source_dir, output / path,
                        ignore=lambda directory, names: masked_children if Path(directory) == source_dir else ())
        public = {k: state.get(k) for k in ("site", "source_sha", "digest", "watermark", "run_id")}
        if path != site_id:
            public['public_path'] = path
        public['deployment_commit'] = commit
        write_json(output / path / "__release.json", public)
        deployment['sites'][site_id] = public
        section = entry.get("section", "games")
        links = entry.get("links") or []
        pills = ""
        if links:
            items = "".join(
                f'<a class="mode-pill" href="./{path}/{html.escape(link["href"], quote=True)}">{html.escape(link["label"])}</a>'
                for link in links
            )
            pills = f'<div class="mode-pills" aria-label="Capability modes">{items}</div>'
        card_class = "card card-featured" if section == "capabilities" or links else "card"
        card = (
            f'<article class="{card_class}">'
            f'<small>{html.escape(entry.get("kind", "game"))}</small>'
            f'<h3>{html.escape(entry["title"])}</h3>'
            f'<p>{html.escape(entry.get("description", ""))}</p>'
            f'{pills}'
            f'<a class="card-cta" href="./{path}/">Open {html.escape(entry["title"])} <span aria-hidden="true">→</span></a>'
            f'</article>'
        )
        cards.append(card)
        section_cards[section].append(card)
    template = (repo / "catalog/index.html").read_text(encoding="utf-8")
    check_favicon_link(template, site_root=repo / "catalog")
    empty = '<p class="empty">The catalogue is being prepared. Games appear here after their first successful publication.</p>'
    rendered = template
    for section, (slot, section_empty) in SECTION_SLOTS.items():
        if slot in rendered:
            rendered = rendered.replace(slot, "\n".join(section_cards[section]) or f'<p class="empty">{section_empty}</p>')
    if "<!-- CARDS -->" in rendered:
        rendered = rendered.replace("<!-- CARDS -->", "\n".join(cards) or empty)
    (output / "index.html").write_text(rendered, encoding="utf-8")
    (output / ".nojekyll").write_text("")
    not_found_html = (
        '<!doctype html><html lang="en"><head>'
        '<meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="theme-color" content="#10131b">'
        '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\'%3E%3Crect width=\'32\' height=\'32\' rx=\'8\' fill=\'%2310131b\'/%3E%3Ccircle cx=\'16\' cy=\'16\' r=\'7\' fill=\'%23c7d8fe\'/%3E%3C/svg%3E">'
        '<title>Page Not Found · Axioms Awake Gaming</title>'
        '<style>'
        ':root{color-scheme:dark;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;--bg:#10131b;--card-a:#1b2231;--card-b:#141924;--border:#2d3649;--text:#f2f4fb;--muted:#b4bfd4;--accent:#c7d8fe;--accent-hover:#e4edff;--accent-ink:#10131b;--focus:#ffdb8a}'
        '*{box-sizing:border-box}'
        'body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 18% -10%,#1d2740 0%,transparent 48%),var(--bg);color:var(--text)}'
        'main{width:min(520px,100%);border:1px solid var(--border);border-radius:18px;padding:clamp(28px,5vw,42px);background:linear-gradient(145deg,var(--card-a),var(--card-b));box-shadow:0 18px 48px rgba(0,0,0,.28)}'
        '.eyebrow{text-transform:uppercase;letter-spacing:.14em;font-size:.74rem;color:#a6b8dc;font-weight:700}'
        'h1{font-size:clamp(1.7rem,4vw,2.3rem);letter-spacing:-.03em;margin:10px 0 12px;line-height:1.12}'
        'p{margin:0 0 26px;color:var(--muted);line-height:1.6}'
        '.cta{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:11px 18px;border-radius:10px;background:var(--accent);color:var(--accent-ink);font-weight:650;text-decoration:none}'
        '.cta:hover{background:var(--accent-hover)}'
        '.cta:focus-visible{outline:3px solid var(--focus);outline-offset:4px}'
        '</style></head><body><main>'
        '<div class="eyebrow">404 · Not found</div>'
        '<h1>This page is not available.</h1>'
        '<p>The link may have moved or the site is not currently published. Head back to the showcase portal to browse live games, GameDev capabilities, and engine research.</p>'
        '<a class="cta" href="/web/">Return to Axioms Awake Showcase Portal →</a>'
        '</main></body></html>'
    )
    (output / "404.html").write_text(not_found_html, encoding="utf-8")
    write_json(output / "deployment.json", deployment)
    return dict(deployment, bytes=total)
