.PHONY: three-fronts-check-source three-fronts-push three-fronts-register
.DEFAULT_GOAL := three-fronts-check-source
.PHONY: fetch-main publish-infrastructure
export WEB_INFRA_SOURCE WEB_INFRA_BASE

# Observe the same branch the infrastructure publisher compares before pushing.
fetch-main:
	@set -eu; \
	test "$$(git remote get-url --all origin)" = https://github.com/AxiomsAwake/web.git; \
	git -c fetch.writeCommitGraph=false fetch --no-tags --no-recurse-submodules origin refs/heads/main:refs/remotes/origin/main; \
	git rev-parse refs/remotes/origin/main

# Publish reviewed portal code without touching any accepted game payload.
publish-infrastructure:
	@set -eu; \
	source=$${WEB_INFRA_SOURCE:?Set the reviewed infrastructure commit}; \
	base=$${WEB_INFRA_BASE:?Set the reviewed remote main base}; \
	test "$$(git symbolic-ref --quiet --short HEAD)" = main; \
	test "$$(git rev-parse HEAD)" = "$$source"; \
	test "$$(git rev-parse --verify --end-of-options "$$base^{commit}")" = "$$base"; \
	test -z "$$(git status --porcelain)"; \
	git merge-base --is-ancestor "$$base" "$$source"; \
	test -z "$$(git diff --name-only "$$base" "$$source" -- . ':!Makefile' ':!README.md' ':!catalog/' ':!tools/' ':!tests/' ':!.github/')"; \
	remote=https://github.com/AxiomsAwake/web.git; \
	test "$$(git remote get-url --push --all origin)" = "$$remote"; \
	current=$$(git ls-remote --exit-code --refs "$$remote" refs/heads/main); \
	test "$${current%%[[:space:]]*}" = "$$base"; \
	git push --no-follow-tags --recurse-submodules=no "$$remote" "$$source:refs/heads/main"; \
	current=$$(git ls-remote --exit-code --refs "$$remote" refs/heads/main); \
	test "$${current%%[[:space:]]*}" = "$$source"

export KEEPERS_SHOWCASE_SOURCE KEEPERS_WEB_REGISTRATION_BASE
# Publish only the reviewed registry branch; serving and main admission are separate.
three-fronts-check-source:
	@test "$$(git symbolic-ref --quiet --short HEAD)" = demo/three-fronts
	@test "$$(git rev-parse HEAD)" = "$${KEEPERS_SHOWCASE_SOURCE:?Set exact reviewed registration commit}"
	@test -z "$$(git status --porcelain)"
	@test "$$(git remote get-url --push --all origin)" = https://github.com/AxiomsAwake/web.git

three-fronts-push: three-fronts-check-source
	git push --no-follow-tags --recurse-submodules=no https://github.com/AxiomsAwake/web.git "$$KEEPERS_SHOWCASE_SOURCE:refs/heads/demo/three-fronts"
	@test "$$(git ls-remote --refs https://github.com/AxiomsAwake/web.git refs/heads/demo/three-fronts | cut -f1)" = "$$KEEPERS_SHOWCASE_SOURCE"

# Admit only new showcase registry/instruction/activity files; stable payloads stay exact.
three-fronts-register: three-fronts-check-source
	git fetch --no-tags origin main
	@test "$$(git rev-parse origin/main)" = "$${KEEPERS_WEB_REGISTRATION_BASE:?Set reviewed host main commit}"
	git merge-base --is-ancestor "$$KEEPERS_WEB_REGISTRATION_BASE" "$$KEEPERS_SHOWCASE_SOURCE"
	@test -z "$$(git diff --name-only "$$KEEPERS_WEB_REGISTRATION_BASE" "$$KEEPERS_SHOWCASE_SOURCE" -- . ':!catalog/sites.json' ':!README.md' ':!Makefile')"
	python3 -c 'import json, os, subprocess; before=json.loads(subprocess.check_output(["git", "show", os.environ["KEEPERS_WEB_REGISTRATION_BASE"]+":catalog/sites.json"])); after=json.load(open("catalog/sites.json")); entry=after["sites"].pop("the-keepers-three-fronts"); assert before==after, "Existing registry entries changed"; assert entry["producer"]=="AxiomsAwake/TheKeepers" and entry["source_branch"]=="demo/three-fronts" and entry["workflow"]==".github/workflows/three-fronts-showcase.yml" and entry["manifest_path"]=="web-publish-three-fronts.json"'
	git push --no-follow-tags --recurse-submodules=no https://github.com/AxiomsAwake/web.git "$$KEEPERS_SHOWCASE_SOURCE:refs/heads/main"
	@test "$$(git ls-remote --refs https://github.com/AxiomsAwake/web.git refs/heads/main | cut -f1)" = "$$KEEPERS_SHOWCASE_SOURCE"
