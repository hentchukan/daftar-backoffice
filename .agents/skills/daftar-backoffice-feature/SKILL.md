---
name: daftar-backoffice-feature
description: Develop, debug, integration-test, or refactor the daftar-backoffice Vue CMS, including article creation, editing, deletion, organization, movie metadata, media, publication, visibility, website configuration UI, and CMS API integration. Exclude public-site-only, backend-only, IAM-only, infrastructure-only, and deployment-only work.
---

# Blue Daftar editorial workflows

Work from daftar-backoffice. Read applicable instructions including `../daftar-back/AGENTS.md`. Check Git status and preserve unrelated edits. Keep changes focused and backward-compatible unless explicitly requested otherwise.

## Define the change

- Describe the editor journey, business rules, input constraints, acceptance criteria, failure cases, and effects on published content. Separate verified behavior from assumptions. Ask targeted questions about essential ambiguities.
- Trace the affected entry point, components, routes, state, composables, requests, and responses before proposing edits. Verify capabilities in code. Add editing, deletion, archiving, publication controls, reference management, search, filters, sorting, pagination, or website settings only when requested.
- For nontrivial changes, propose a concise plan listing files, repositories, API changes, public presentation, access implications, tests, dependencies, and implementation order. Obtain approval before changing application code.

## Trace the CMS

- Start at `src/main.js`. Keycloak initializes with `login-required`, then Vue mounts `src/views/BackDoor.vue` directly. It renders `src/components/backoffice/BackOffice.vue`. Check actual navigation before assuming a route renders the editor.
- Follow the local Options API, setup refs, v-model bindings, and child events. Reuse shared components, `src/composables/useThemeSwitcher.js`, Tailwind theme classes, and existing libraries. Avoid unnecessary abstractions and dependencies.
- In `BackOfficeFilmInfo.vue`, trace vue-select, date pickers, rating, title, summary, and file inputs to parent handlers. Check focus-out updates, rating conversion, release year versus article date, and metadata consistency. Axios loads directors, starring, and genre/country tags via GET under `/v1`.
- Check both multipart stages. Selecting media posts `filename` and `image` to `/v1/articles/upload` and receives a string. After upload, the child emits the file. Saving posts to `/v1/articles` with JSON part `article` and optional `coverImage` and `posterImage`. Verify filenames, references, partial failures, retries, and duplicate submissions.
- Compare `filmInfo`, `title`, `text`, `articleDate`, and `rating` with the backend's ArticleDTO and ArticleFilmInfoDTO. Quill's getText() submits plain text. The form treats HTTP 200 as success and resets on success-toast dismissal. Local `draft` status alone provides no evidence of persisted drafts.
- Where relevant, check unsaved edits, cancellation, concurrent changes, loading, empty results, success and error feedback. Verify responsive layouts, keyboard use, focus, labels, validation messages, Arabic localization, mixed RTL/LTR text, and light/dark styling.

## Respect service boundaries

- Own editorial UI here. Verify requests, responses, persistence constraints, and business rules in daftar-back. Check existing content and daftar-front rendering when fields or publication rules change. Coordinate with the relevant repository skills. Edit another repository only with explicit authorization.
- daftar-auth owns users, profiles, roles, permissions, and Keycloak configuration. Treat changes there as cross-service work. Inspect `src/services/keycloak.ts`, initialization, and `src/router/index.js`. The /admin guard checks authentication and Admin.vue checks the admin realm role. Verify session expiry, protected navigation, operation permissions, 401/403 handling, and server enforcement independently of UI visibility.
- Never expose or modify credentials, secrets, or production configuration. Keep tokens out of logs and fixtures. Leave IntelliJ settings alone. Exclude `devOps/` unless deployment changes are requested. Require explicit permission to commit, push, or deploy.

## Test and review

- Discover scripts, frameworks, tests, and CI commands first. If integration tooling is absent, recommend Playwright Test with a browser, local Vue CLI server, isolated authentication fixtures, and controlled API responses. Explain dependencies and configuration before installing anything.
- Establish a baseline. Add automated integration tests through normal editor interactions for each main journey. Assert visible results and relevant request parts. Cover failed saves and retained input where applicable. Use isolated data to avoid publishing real content.
- For new or changed behavior, verify tests detect missing behavior before implementation where feasible. Check that obsolete expectations fail for the intended reason and investigate unexpected passes. Reproduce bugs with failing regression tests first. For refactors, capture observable behavior and keep tests green.
- Recheck package.json. Run `npm run lint`, `npm run build`, and applicable discovered test commands. Never invent commands. Verify which tests ran and passed. Review the final diff and new files. Report behavior, files, repositories, contract changes, check results, unverified scenarios, and remaining risks.
