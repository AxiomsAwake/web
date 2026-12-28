"""Verify CI checkouts stay lean where published site media is not needed."""
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def checkout_blocks(text: str) -> list[str]:
    lines = text.splitlines()
    blocks: list[str] = []
    for index, line in enumerate(lines):
        if "uses: actions/checkout@" not in line:
            continue
        indent = len(line) - len(line.lstrip())
        block = [line]
        for follow in lines[index + 1:]:
            if follow.strip() and not follow.strip().startswith("#"):
                f_indent = len(follow) - len(follow.lstrip())
                if f_indent <= indent and (follow.lstrip().startswith("-") or not follow.lstrip().startswith("with:")):
                    break
            block.append(follow)
        blocks.append("\n".join(block))
    return blocks


def sparse_entries(block: str) -> list[str]:
    match = re.search(r"sparse-checkout:\s*\|\n((?:\s+[^\n]+\n?)+)", block)
    if not match:
        return []
    return [line.strip() for line in match.group(1).splitlines() if line.strip()]


class WorkflowCheckoutTests(unittest.TestCase):
    def test_all_publishing_jobs_use_the_local_pool(self):
        for path in (ROOT / ".github" / "workflows").iterdir():
            if path.suffix not in {".yml", ".yaml"}:
                continue
            with self.subTest(workflow=path.name):
                _, jobs = path.read_text(encoding="utf-8").split("\njobs:\n")
                jobs = re.split(r"^[^\s#]", jobs, maxsplit=1, flags=re.MULTILINE)[0]
                entries = re.split(r"^  ([^\s#].*)$", jobs, flags=re.MULTILINE)
                self.assertGreater(len(entries), 1)
                for header, body in zip(entries[1::2], entries[2::2]):
                    self.assertRegex(header, r"^[\w-]+:\s*(?:#.*)?$")
                    selectors = re.findall(r"^    runs-on: *(.*)$", body, re.MULTILINE)
                    self.assertEqual(len(selectors), 1, header)
                    self.assertRegex(selectors[0], r"^\[[\w, -]+\]$")
                    labels = {value.strip() for value in selectors[0][1:-1].split(",")}
                    self.assertTrue({"self-hosted", "romik-desktop"} <= labels, header)

    def test_supply_chain_excludes_untrusted_fork_code(self):
        text = (ROOT / ".github/workflows/supply-chain.yml").read_text(encoding="utf-8")
        self.assertIn("github.event_name != 'pull_request' || "
                      "github.event.pull_request.head.repo.full_name == github.repository", text)

    def test_non_deploy_workflows_use_blobless_sparse_checkouts(self):
        for name in ("infra.yml", "manage-site.yml"):
            text = (ROOT / ".github" / "workflows" / name).read_text(encoding="utf-8")
            blocks = checkout_blocks(text)
            self.assertGreater(len(blocks), 0, name)
            for block in blocks:
                self.assertIn("filter: blob:none", block, name)
                entries = sparse_entries(block)
                self.assertIn("tools", entries, name)
                self.assertIn("tests", entries, name)
                self.assertFalse(any(e == "site" or e.startswith("site/") for e in entries), name)

    def test_pages_deploy_remains_full_and_cleanup_is_sparse(self):
        text = (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
        deploy_section, cleanup_section = text.split("\n  cleanup:\n", 1)
        deploy_blocks = checkout_blocks(deploy_section)
        cleanup_blocks = checkout_blocks(cleanup_section)
        self.assertEqual(len(deploy_blocks), 1)
        self.assertEqual(len(cleanup_blocks), 1)
        self.assertNotIn("sparse-checkout:", deploy_blocks[0])
        self.assertNotIn("filter:", deploy_blocks[0])
        self.assertIn("filter: blob:none", cleanup_blocks[0])
        self.assertEqual(sparse_entries(cleanup_blocks[0]), ["tools"])

    def test_reused_worker_materializes_contracts_and_site_before_discovery(self):
        text = (ROOT / ".github/workflows/pages.yml").read_text(encoding="utf-8")
        deploy = text.split("\n  cleanup:\n", 1)[0]
        roots = [".github", "catalog", "information", "releases", "site", "tests", "tools"]
        restore = ["restore", "--source=HEAD", "--worktree", "--ignore-skip-worktree-bits", "--", *roots]
        step = "run: git " + " ".join(restore)
        self.assertLess(deploy.index("id: source"), deploy.index(step))
        discovery = deploy.index("python3 -m unittest discover -s tests -v")
        self.assertLess(deploy.index(step), discovery)
        self.assertLess(discovery, deploy.index("tools/publish.py assemble"))
        # The same SHA may have just run cleanup, or a workflow audit.
        for previous in ("tools", ".github"):
            with self.subTest(previous=previous), tempfile.TemporaryDirectory() as directory:
                self.exercise_restore(Path(directory), previous, roots, restore)

    def exercise_restore(self, repo, previous, roots, restore):
        def git(*args):
            subprocess.run(["git", *args], cwd=repo, check=True, capture_output=True)

        git("init", "-b", "main")
        for folder in roots:
            (repo / folder).mkdir()
            (repo / folder / "sample").write_text(folder, encoding="utf-8")
        git("add", "--", *roots)
        git("-c", "user.name=Test", "-c", "user.email=test@example.invalid",
            "commit", "-m", "Fixture with a published site")
        git("sparse-checkout", "set", "--cone", previous)
        self.assertFalse((repo / "site").exists())
        self.assertFalse((repo / "tests").exists())
        git(*restore)
        for folder in roots:
            self.assertEqual((repo / folder / "sample").read_text(encoding="utf-8"), folder)

    def test_pages_deploy_waits_for_the_exact_attempt_artifact(self):
        text = (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
        deploy_section = text.split("\n  cleanup:\n", 1)[0]
        upload = deploy_section.split("id: upload\n", 1)[1].split("      - name:", 1)[0]
        wait = deploy_section.split("      - name: Wait for the uploaded artifact metadata\n", 1)[1].split(
            "      - name: Deploy exact assembled snapshot\n", 1
        )[0]
        self.assertIn("actions: read", deploy_section)
        self.assertIn("name: github-pages-${{ github.run_attempt }}", upload)
        self.assertIn("PAGES_ARTIFACT_ID: ${{ steps.upload.outputs.artifact_id }}", wait)
        self.assertIn('"repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/artifacts"', wait)
        self.assertIn('"name=github-pages-$GITHUB_RUN_ATTEMPT"', wait)
        self.assertIn("select(.id == $PAGES_ARTIFACT_ID and .expired == false)", wait)
        self.assertIn("for attempt in {1..12}", wait)
        self.assertIn("sleep 2", wait)
        self.assertLess(
            deploy_section.index("Wait for the uploaded artifact metadata"),
            deploy_section.index("Deploy exact assembled snapshot"),
        )

    def test_pages_deployment_mutex_does_not_cover_cleanup(self):
        text = (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
        workflow_header, deploy_and_cleanup = text.split("\njobs:\n", 1)
        deploy_section, cleanup_section = deploy_and_cleanup.split("\n  cleanup:\n", 1)
        self.assertNotIn("\nconcurrency:\n", workflow_header)
        self.assertIn("\n    concurrency:\n      group: axioms-web-pages\n      cancel-in-progress: false", deploy_section)
        self.assertNotIn("concurrency:", cleanup_section)
        self.assertIn("\n    runs-on: [self-hosted, romik-desktop, general]", cleanup_section)
        self.assertIn("needs: deploy", cleanup_section)
        self.assertIn("needs.deploy.outputs.verified == 'true'", cleanup_section)
        self.assertIn("needs.deploy.outputs.artifact_id", cleanup_section)
        self.assertIn("actions: write", cleanup_section)
        self.assertIn("uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262", cleanup_section)
        self.assertIn("PAGES_ARTIFACT_ID: ${{ needs.deploy.outputs.artifact_id }}", cleanup_section)


if __name__ == "__main__":
    unittest.main()
