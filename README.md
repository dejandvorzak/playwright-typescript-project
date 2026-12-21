# Playwright + TypeScript Test Automation Framework

[![Playwright Tests](https://github.com/dejandvorzak/playwright-typescript-project/actions/workflows/playwright.yml/badge.svg)](https://github.com/dejandvorzak/playwright-typescript-project/actions/workflows/playwright.yml)

End-to-end test suite for the [RealWorld / Conduit](https://demo.realworld.show/) application, built with
`@playwright/test`, TypeScript and the Page Object Model. Test preconditions (users, articles, follows, favorites)
are set up through the REST API, so UI tests stay fast, independent and focused on what they verify.
The suite runs in a GitHub Actions CI/CD pipeline on every push and pull request, using cloud-hosted browsers
in Azure Playwright Workspaces.

## Tech stack
- [Playwright Test](https://playwright.dev/) – test runner, browser automation and API requests
- TypeScript (strict mode)
- ESLint with `typescript-eslint` (including `no-floating-promises` to catch missing `await`)
- GitHub Actions + [Azure Playwright Workspaces](https://aka.ms/pww/docs) – CI with cloud-hosted browsers

## Project structure
```
├── .github/workflows/
│   └── playwright.yml CI pipeline (GitHub Actions)
├── pageobjects/       Page objects (one class per page + Navbar) and POManager
├── tests/             Test specs: authentication, articles, feed, profile, social
├── utils/
│   ├── APIUtils.ts    REST API client used for test setup
│   ├── fixtures.ts    Custom fixtures: apiUtils, loggedInPage
│   ├── testData.ts    Generators for unique users and article titles
│   └── *.json         Static and data-driven test data
├── playwright.config.ts          Base config (local runs)
├── playwright.service.config.ts  Extends the base config to run on Azure Playwright Workspaces
├── eslint.config.mjs
└── tsconfig.json
```

### Page objects
- Locators are declared as class fields and assigned in `constructor(page)`.
- `goTo()` navigates to a path relative to `baseURL`.
- Locators that depend on a parameter are exposed as methods (`feedTab(name)`, `popularTag(name)`,
  `pageButton(n)`, `commentsContaining(text)`).
- `POManager` creates all page objects and exposes them through getters (`getLoginPage()`, `getHomePage()`, ...).

### Test data
- `utils/testData.ts` – `uniqueUser()` and `uniqueArticleTitle()`; values are generated per run because the
  backend requires a unique email and username.
- `utils/seededData.json` – authors and an article that already exist on the demo site.
- `utils/registerValidationData.json` – sign-up cases with one required field missing.
- `utils/articleValidationData.json` – article cases with a missing title/body and the expected error.

## Writing a test
```ts
customtest('edit an existing article', async ({ loggedInPage, apiUtils }) => {
    const poManager = new POManager(loggedInPage);
    const articlePage = poManager.getArticlePage();
    const article = await apiUtils.createArticle(title, 'Seeded via API', 'Seeded body');
    await articlePage.goTo(article.slug);
    ...
});
```
- **Logged-in user** → `customtest` from `utils/fixtures.ts` with `{ loggedInPage, apiUtils }`.
- **Guest** → the standard `test` from `@playwright/test` with `{ page }`.
- **Data-driven** → `import dataSet from '../utils/...json'` and `for (const data of dataSet) { test(...) }`.

## Authentication
For every test, the `apiUtils` fixture creates a `request.newContext()`, registers a **new user via the API** and
stores the token in `apiUtils.token`. The `loggedInPage` fixture then opens a new browser context whose
`storageState` contains that token in localStorage under the `jwtToken` key.

No test logs in through the UI (except the tests that verify login itself), and tests never share state.

`addInitScript` is intentionally not used: it would write the token on every page load, so the user would be
logged in again after logging out, which would break the password change test.

## Getting started
```bash
npm install
npx playwright install chromium
```

## Running tests
```bash
npm run regression    # all tests (headless, parallel)
npm run smokeTests    # only tests tagged @Smoke
npm run test:headed   # run with a visible browser
npm run test:ui       # Playwright UI mode
npm run lint          # ESLint
npm run typecheck     # TypeScript type check
npx playwright show-report
```

### Configuration
URLs are defined in one place and can be overridden with environment variables:

| Variable   | Default                           | Defined in               |
|------------|-----------------------------------|--------------------------|
| `BASE_URL` | `https://demo.realworld.show`     | `playwright.config.ts`   |
| `API_URL`  | `https://api.realworld.show/api`  | `utils/APIUtils.ts`      |

```bash
BASE_URL=http://localhost:4200 npm run regression
```

On failure, a screenshot and a trace are saved; the HTML report is generated in `playwright-report/`.

## Parallel execution
The public demo backend returns `503` (or drops requests) under many parallel workers, so
`playwright.config.ts` uses `workers: 2` and `retries: 1`. If tests still fail because of the network, run:
```bash
npm run regression -- --workers=1
```

The Favorites tests change a global counter on the same article, so they use
`test.describe.configure({ mode: 'default' })` to run sequentially.

## CI/CD
Tests run automatically in GitHub Actions (`.github/workflows/playwright.yml`) on every push and pull request
to `main`. Browsers are not installed on the runner: tests run on cloud-hosted browsers in
**Azure Playwright Workspaces**.

Pipeline steps:
1. Checkout and Node.js (LTS) setup
2. `npm ci`
3. Azure login (`azure/login`) with a service principal
4. `npx playwright test --config=playwright.service.config.ts --workers=4`
5. Upload the HTML report as the `playwright-report` artifact (kept for 30 days, also uploaded when tests fail)

The test report is available in the GitHub Actions run under **Artifacts → playwright-report**.

`playwright.service.config.ts` extends `playwright.config.ts` and connects to the workspace through
`@azure/playwright` (authenticated with `DefaultAzureCredential`). Reporters (`list` + `html`) are inherited
from the base config, so test results are printed in the CI log. The Playwright Workspaces reporter is not
used.

### Required GitHub secrets
| Secret                   | Description                                                          |
|--------------------------|----------------------------------------------------------------------|
| `AZURE_CREDENTIALS`      | Service principal JSON (`clientId`, `clientSecret`, `tenantId`, `subscriptionId`) with access to the workspace |
| `PLAYWRIGHT_SERVICE_URL` | Browser endpoint of the Azure Playwright Workspace                   |

### Branch protection
`main` is protected by a repository ruleset that requires the `test` status check to pass, so changes are
merged through pull requests:
```bash
git switch -c my-change
git push -u origin my-change   # open a PR, wait for the green check, merge
```

### Running on Azure locally
```bash
az login
export PLAYWRIGHT_SERVICE_URL=<workspace browser endpoint>
npx playwright test --config=playwright.service.config.ts
```
