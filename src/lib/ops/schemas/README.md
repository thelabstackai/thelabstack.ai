# Pipeline schemas

Bundled copies of public JSON Schemas used by the CI/CD YAML Validator (`src/lib/ops/ci-validate.ts`).
They are loaded in the browser only when that platform is validated.

| File | Source | Licence |
| --- | --- | --- |
| `github-workflow.json` | SchemaStore — https://www.schemastore.org/github-workflow.json | Apache-2.0 (https://github.com/SchemaStore/schemastore) |
| `gitlab-ci.json` | GitLab — https://gitlab.com/gitlab-org/gitlab/-/raw/master/app/assets/javascripts/editor/schema/ci.json | MIT (GitLab Community Edition) |
| `circleci.json` | CircleCI — https://raw.githubusercontent.com/CircleCI-Public/circleci-yaml-language-server/refs/heads/main/schema.json | Apache-2.0 (https://github.com/CircleCI-Public/circleci-yaml-language-server) |

Retrieved 2026-12-16. To update, download the same URLs again and run the validator's sample files.
