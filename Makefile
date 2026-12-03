.PHONY: three-fronts-push
export KEEPERS_SHOWCASE_SOURCE
# Publish only the reviewed registry branch; serving and registry admission on main are separate.
three-fronts-push:
	@test "$$(git symbolic-ref --quiet --short HEAD)" = demo/three-fronts
	@test "$$(git rev-parse HEAD)" = "$${KEEPERS_SHOWCASE_SOURCE:?Set exact reviewed registration commit}"
	@test -z "$$(git status --porcelain)"
	@test "$$(git remote get-url --push --all origin)" = https://github.com/AxiomsAwake/web.git
	git push --no-follow-tags --recurse-submodules=no https://github.com/AxiomsAwake/web.git "$$KEEPERS_SHOWCASE_SOURCE:refs/heads/demo/three-fronts"
	@test "$$(git ls-remote --refs https://github.com/AxiomsAwake/web.git refs/heads/demo/three-fronts | cut -f1)" = "$$KEEPERS_SHOWCASE_SOURCE"
