# Design notes

Why the framework is shaped the way it is.

## Layers

`features → steps → actions → pages / api`

- **Steps** only translate Gherkin into calls and keep per-scenario values in the World (`scenarioData`). They hold no locators, so a UI change never touches a step file.
- **Actions** (`OrderActions`, `AuthActions`) are business flows built from page objects, such as "place an order and return the id the app assigned". Several steps reuse them.
- **Pages** expose locators as getters, which re-resolve on every use. They use roles, labels and visible text first, and a `data-testid` only where the app offers nothing better (the status badge).
- **API** code wraps `APIRequestContext`: `ApiClient.create(token)` builds an authenticated context and `OrdersApi` names the endpoints. Steps assert on the returned `APIResponse`.

## Setup is driven by tags

`src/support/hooks.ts` reads each scenario's tags and builds only what the scenario needs:

- `@ui` → a browser context; `@api` → an API context; `@hybrid` → both.
- `@as-trader` / `@as-approver` pick the role. A UI scenario loads that role's saved `storageState`; an API scenario gets a Bearer token for it.

A feature file states who acts and through which channel, and the step code never logs in by itself.

## Sessions are created once per run

`scripts/save-auth.ts` (run by the `pretest` hook) logs in each role through the real login page and saves the session to `auth/`. Scenarios reuse those sessions instead of logging in through the UI every time; only the login feature exercises the form. The hook fails with a clear message if a session file is missing.

## Hybrid scenarios

The UI is the slow, brittle part of a test, so it is used only for what the scenario is about. In the approval scenario the trader seeds the order via the API, the approver approves it over the API, and the trader's page is reloaded to check the status. 

## Test data

`DataFactory.getOrderData(template, overrides)` loads a JSON template from `src/data/templates/`, adds a unique `clientOrderId` (the API answers 409 on a duplicate), and applies per-scenario overrides, for example `{ quantity: -500 }` for a validation case. Scenarios create their own orders and never depend on seed data, so they can run in any order.

## Configuration

`src/support/env.ts` loads `env/.env.<ENV>` and checks the required values once, at start-up, so a missing `BASE_URL` or `VALID_PASSWORD` stops the run with one clear message instead of failing at a random login. Shell variables win over the file, so CI injects the password from a secret without writing it to disk.

## Tags and profiles

`@smoke` is the fast CI gate, `@regression` the broader set, and `@wip` is excluded by every profile in `cucumber.js`, so unfinished work can be committed without breaking a run.

## Flakiness and Retries

A retry is a signal of instability, not a "pass." Every test tagged @flaky must have a corresponding Jira/ticket for investigation. Retries must never be used to hide real application defects.

## Reports

- **HTML Report:** Open `reports/cucumber-report.html` in any browser for a visual summary.
- **JUnit XML:** Found at `reports/junit.xml`, used by CI (GitHub Actions) to display test trends.
- **Traces:** On failure, a Playwright trace is saved to `reports/traces/<id>.zip`. 
  - View them by dragging the file into [trace.playwright.dev](https://trace.playwright.dev/).

## Topic map

| Concept                |	Location                                                |
| Page Object Model      |  src/pages/ (BasePage + specific pages)                  |
| Custom World           |	src/support/world.ts                                    |
| Hooks (Setup/Teardown) |	src/support/hooks.ts                                    |
| Environment Config     |	src/support/env.ts + env/ files                         |
| Parallel Execution     |	cucumber.js (parallel property)                         |
| API Client             |	src/api/ApiClient.ts                                    |
| Tags / Profiles        | `cucumber.js` (logic) & `src/support/hooks.ts` (actions) |
| CI Pipeline            |	.github/workflows/tests.yml                             |

