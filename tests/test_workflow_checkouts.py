"""Verify CI checkouts stay lean where published site media is not needed."""
import re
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


if __name__ == "__main__":
    unittest.main()
