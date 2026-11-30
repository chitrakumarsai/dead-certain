# Dead Certain

**LLMs guess. The dead are certain.**

Dead Certain is a small expert-system skeleton with two working apps on it. An LLM writes the rules from a rulebook once, at build time, and a person reviews them. At run time a deterministic engine in the browser makes every decision and shows the proof behind it. No LLM runs at run time, and there is no backend, account or analytics.

**Try it:** [chitrakumarsai.github.io/dead-certain](https://chitrakumarsai.github.io/dead-certain/)

| App | What it does |
| --- | --- |
| [Claim Check](https://chitrakumarsai.github.io/dead-certain/claim-check/) | Asks only the questions that matter, then shows how much of a hospital bill a fictional sample health policy pays, each deduction and the clause behind it. |
| [Pre-Flight](https://chitrakumarsai.github.io/dead-certain/pre-flight/) | Reads a public GitHub repository and checks it against a submission checklist: pass, fail or "needs your answer" for each item, with its evidence. |

In both apps, "See why" opens the X-ray of any line: the rules that fired, the facts they used and the clause each rule cites. A verdict link keeps the answers in its URL fragment, so the same link always gives the same verdict.

## How it works

```text
rulebook (Markdown, numbered clauses)
  → Kiro's knowledge-engineer agent writes rules as YAML, and a person reviews each one against its clause
  → pnpm dc validate / dc build: Zod checks, static checks and golden scenarios, then compiles to JSON
  → the app ships the JSON; the engine (packages/engine, no runtime dependencies) decides in the browser
```

The engine asks for a fact only when the answer could change the verdict, and it builds a proof tree for every value it derives. The same engine runs behind an MCP server, so an agent can consult a knowledge base without a browser.

## Getting started

You need Node 22 (see `.nvmrc`) and pnpm 10.9.0 (`corepack enable` sets it up).

```sh
git clone https://github.com/chitrakumarsai/dead-certain.git
cd dead-certain
pnpm install
pnpm build     # compiles both knowledge bases and builds every app
```

Run one app in development:

```sh
pnpm --filter @dead-certain/claim-check dev
pnpm --filter @dead-certain/pre-flight dev
pnpm --filter @dead-certain/site dev       # landing page and component gallery
```

Each dev server prints its address. For browser tests, install Playwright's browsers once with `pnpm exec playwright install chromium`.

## Commands

| Command | Does |
| --- | --- |
| `pnpm check` | Biome lint and format check, `tsc`, unit and property tests |
| `pnpm test:props` | Property tests only (fast-check, files named `*.props.test.ts`) |
| `pnpm e2e` | Playwright end-to-end, keyboard and axe accessibility tests, at 390, 768 and 1280 px and in both themes |
| `pnpm build` | Builds every app |
| `pnpm dc validate`, `pnpm dc build`, `pnpm dc golden` | Knowledge-base checks, compile and golden scenarios, for every app or for the path given |
| `pnpm new-app <name>` | Makes a new app from the skeleton (see below) |
| `pnpm record:snapshots` | Re-records Pre-Flight's GitHub responses (maintainers only) |
| `pnpm seo:check` | Checks the built site's titles, descriptions and sitemap |

CI runs `pnpm check`, `pnpm dc validate`, `pnpm dc golden` and `pnpm e2e` on every pull request, then builds the site and runs `pnpm seo:check`. A second job runs the README's "Add a third app" commands on a fresh copy whenever the skeleton or this README changes. The site is published to GitHub Pages from `main`.

## Repository layout

```text
packages/engine     deterministic inference engine and proofs (zero runtime dependencies)
packages/kb-tools   YAML loader, validator and the dc command
packages/mcp        MCP server over the engine
packages/ui         design tokens and React components shared by every app
apps/claim-check    app 1: rulebook/, kb/, src/
apps/pre-flight     app 2: rulebook/, kb/, src/, collectors/
apps/site           landing page and component gallery
templates/app       source for pnpm new-app
e2e                 Playwright tests and golden scenarios
.kiro               Kiro specs, steering, hooks and agents
```

## How it was built

Two coding agents built it, each in its own lane. Kiro owns the specs (`.kiro/specs`), the engine, kb-tools, the MCP server and the knowledge bases. Claude Code owns the interface kit, the apps' source, the tests and CI. Every Claude Code task is reviewed by Kiro against its spec on the pull request, and Kiro logs each session in `docs/kiro-log.md`. The shared rules are in `AGENTS.md`.

## Claim Check

Claim Check works out how much of a hospital bill a sample health policy pays. It asks one question at a time, only the ones that matter, and then shows the amount paid, each deduction and the clause behind it. "See why" opens the proof of any line: the rules that fired, the facts they used and the clause each rule cites. The policy is fictional: it was written for this project, it is not a real insurance product, and it does not follow any insurer's wording.

The rules come from `apps/claim-check/kb/policy.yaml`, compiled at build time. A deterministic engine decides in the browser. Nothing is sent anywhere. The only thing stored is your theme choice, in `dc-theme`; your answers live in the link.

It has a dark and a light theme, and Ctrl+K (Cmd+K on a Mac) opens a menu to start over, copy the verdict link, open the rulebook or change an answer.

### Getting started

```sh
pnpm install
pnpm dc build apps/claim-check   # compiles the knowledge base the app imports
pnpm --filter @dead-certain/claim-check dev
```

`pnpm --filter @dead-certain/claim-check build` builds it for GitHub Pages under `/dead-certain/claim-check/`.

### The replay link

The answers live in the URL fragment: `#/?r=<token>`. The same link always gives the same verdict, and "Copy link to this verdict" copies it. A link made under older rules, or one that cannot be read, shows a notice and offers to start again, never a wrong verdict. The rulebook is at `#/rulebook`, and `#/rulebook?clause=4.2` opens on one clause.

### Not finished

Nothing in the spec is left undone. Two cases are tested only in unit tests, because the interface cannot reach them with the real policy: an answer the engine rejects, and a clause that no rule uses.

## Pre-Flight

Pre-Flight checks a public GitHub repository against a submission checklist of nine checks (R-01 to R-09). Each check passes, fails or waits for your answer, with the rule and the evidence behind it, and "Why" opens its proof. A facts-only collector reads the repository; the same deterministic engine as Claim Check decides. The demo video's length cannot be read from GitHub, so Pre-Flight asks for it, and asks anything else it cannot see.

It has a dark and a light theme, and Ctrl+K (Cmd+K on a Mac) opens a menu to audit another repository, copy the report as Markdown, copy the link to the report, jump to a check group or open a sample.

### Getting started

```sh
pnpm install
pnpm dc build apps/pre-flight   # compiles the knowledge base the app imports
pnpm --filter @dead-certain/pre-flight dev
```

Enter `owner/name` or a GitHub URL, or try one of the three samples. `pnpm --filter @dead-certain/pre-flight build` builds it for GitHub Pages under `/dead-certain/pre-flight/`.

### The four requests

A live run makes four unauthenticated requests to `api.github.com`, one after another, and nothing else:

1. `GET /repos/{owner}/{name}`: public or private, archived, the licence GitHub detects, and the default branch.
2. `GET /repos/{owner}/{name}/git/trees/{branch}?recursive=1`: the file tree (a licence file, `.kiro`, specs, app folders).
3. `GET /repos/{owner}/{name}/contents/.gitignore`: whether `.kiro` is ignored.
4. `GET /repos/{owner}/{name}/readme`: whether the README has run instructions.

No token or cookie is used. The only thing stored is your theme choice, in `dc-theme`. GitHub allows 60 such requests an hour per browser; when that runs out, Pre-Flight says when to try again and offers the samples, which make no request.

### Samples and recorded responses

The samples and the collector's tests use real GitHub responses saved in `apps/pre-flight/collectors/recorded/`. A sample is the collector run over those files, so it matches a live run of the same responses. Tests never call GitHub.

- `pnpm record:snapshots` records them: four requests for each of three repositories (this one, `dc-sample-not-ready` and `dc-sample-warnings`), 12 in all. It keeps only the rate-limit and content-type headers.
- A maintainer runs it by hand, and re-runs it when this repository's `.gitignore`, `.kiro` folder, README or app folders change.
- Responses that cannot be recorded safely, such as a rate limit or an empty repository, are hand-written in `recorded/synthetic/` and marked `"synthetic": true`.

### Not finished

Nothing in the spec is left undone. No sample is ready as it stands: the demo video length can never be read from GitHub, so a report is at best undecided until you answer it. The sample of this repository asks only that, and answering under 180 seconds makes it ready.

## Add a third app

The two apps below are built on a skeleton you can reuse. These three commands make a new consultation app called `my-app` (use your own name: lower case, digits and hyphens):

```sh
pnpm install
pnpm new-app my-app
pnpm install
```

`pnpm new-app` copies `templates/app` to `apps/my-app` and its smoke test to `e2e/my-app-smoke.spec.ts`. It edits three shared files: `playwright.config.ts` gets the app's address and preview server, `.github/workflows/ci.yml` gets the steps that compile the app's rules and publish it, and `packages/ui/src/site.ts` gets the app's search entry, which stays out of search results until you set `index: true`. The second `pnpm install` adds the new app to the workspace. Commit `pnpm-lock.yaml` with the app, because CI installs with a frozen lockfile.

The new app works at once. It runs a toy rulebook, the fine for a late library book: a few questions, a result, each line with its rule and clause, and "See why" for the proof.

### Run it

```sh
pnpm --filter @dead-certain/my-app dev
```

The dev server prints the address, `http://localhost:5173/dead-certain/my-app/`.

### Replace the rules

1. Write your rulebook in `apps/my-app/rulebook/`, with numbered clauses.
2. Run Kiro's `knowledge-engineer` agent with the prompt in section 12 of the build plan, with `apps/my-app` in place of `apps/claim-check` and the golden scenarios in `apps/my-app/golden/`.
3. Review every rule against its clause.
4. Run `pnpm dc validate apps/my-app`, `pnpm dc build apps/my-app` and `pnpm dc golden apps/my-app`.
5. Set `verdictGoal` in `apps/my-app/src/config.ts` to your goal. It is the one file that names a fact.

The site does not link to the new app on its own. Add the link by hand in `apps/site/index.html`, beside the other apps.

## MCP server

`packages/mcp` is a Model Context Protocol server over the same engine. An agent such as Kiro can run a knowledge base and read its proofs without opening a browser. It is read-only (it never writes a file), makes no network call and has no LLM in it: every answer comes from the deterministic engine.

| Tool | Does |
| --- | --- |
| `list_kbs` | Lists the knowledge bases in `apps/*/kb/*.yaml`, compiled fresh, with goals and counts. Call it first. |
| `consult` | Takes `kb` and the answers so far. Returns the next question (with why it matters and its clause) or the verdict with line items, and a replay token. |
| `explain` | Takes `kb`, a `fact` and the same answers or token. Returns the proof of that fact as JSON and as an indented outline, with the clauses it cites. |
| `validate` | Runs the same checks as `pnpm dc validate` on the YAML on disk. |

Add it to `.kiro/settings/mcp.json` (other MCP clients take the same command), then start a new session from the repo root:

```json
{
  "mcpServers": {
    "dead-certain": {
      "command": "pnpm",
      "args": ["-s", "--filter", "@dead-certain/mcp", "start"]
    }
  }
}
```

The launcher rebuilds `dist/server.mjs` when the source is newer, so no separate build step is needed.

Example: `consult` on `claim-check/policy` with no answers.

```json
{ "kb": "claim-check/policy" }
```

```json
{
  "status": "question",
  "question": {
    "fact": "claimed",
    "text": "What is the total on the final hospital bill?",
    "why": "The policy pays the hospital bill less its deductions, and never more than the bill.",
    "clause": "1.2",
    "type": "money"
  },
  "answers": {},
  "token": "AatnA4A26XRDn5MfWyyQLVIA"
}
```

Money is an integer in minor units. With all of golden scenario `G-01` the result is `status: "verdict"`, `payable` 13200000 and `outcome` `reduced`.

## Licence

MIT. See `LICENSE`.
