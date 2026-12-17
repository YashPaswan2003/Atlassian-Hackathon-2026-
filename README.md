# DevDNA

**The living memory of a project, inside Jira.**
Built on Atlassian Forge for Codegeist 2026 ("Build with context. Ship with confidence.").

When someone joins a team, the knowledge they need is scattered: tickets in Jira, decisions in
Confluence, history in people's heads. DevDNA adds a **DevDNA** tab to every Jira space and
turns that scattered context into answers a new joiner (or anyone) can act on:

- **What are we building, and how far along is it?**
- **Who should I ask, and about what?**
- **Which decisions still apply – and which were replaced?**
- **What keeps breaking, and is the fix documented?**
- **Is this ticket safe to start, or does it rely on an outdated decision?**

Everything is read live from Jira and Confluence. Nothing is typed in by hand.

## Features

| Screen | What it does |
|---|---|
| **Start here** (new-joiner overview) | Welcome banner, the project in one sentence, six "at a glance" tiles, and tabs: *Start here · What we build · People · Then vs now · Bugs & changes · Ticket check · Glossary* |
| **Project Memory** | Timeline of phases and decisions, open work, key Confluence documents with version history, and how decisions and tickets connect |
| **Decision Intelligence** | Every decision record (ADR) with its quoted decision, context, owner and linked Jira work; superseded decisions are clearly marked |
| **Knowledge Gaps** | Open tickets built on a superseded decision, tickets citing a decision that does not exist, and recurring bugs with no documented fix |
| **Onboarding Buddy** (Rovo agent) | Chat in Rovo: "Guide me through my first week", "Is my first ticket safe to start?" – answers come from the same live data |

Bugs are recognised by work type (Bug / Incident) **or** by a `bug` / `incident` label, so business
spaces without a Bug type (e.g. marketing) work too. Recurring problems are grouped by the team's own labels.

## How it uses the Atlassian platform

| Capability | How DevDNA uses it |
|---|---|
| **Forge** | The whole app: UI Kit frontend, resolver backend, no external hosting |
| **Jira** (`jira:projectPage`) | The DevDNA tab in every space; reads work items, statuses, people and labels (`read:jira-work`) |
| **Confluence** | Reads decision records (pages titled `ADR-001: …`) and key documents in the matching space (`read:space:confluence`, `read:page:confluence`) |
| **Rovo** (`rovo:agent` + 2 `action`s) | The Onboarding Buddy agent; its actions `get-onboarding-brief` and `check-ticket` reuse DevDNA's analysis |

DevDNA is **read-only** and **Runs on Atlassian**: no data leaves Atlassian and no external AI service is called.

## Conventions DevDNA relies on

- The Confluence space for a Jira space has the **same key**, or a URL alias equal to the Jira key.
- Decision records are pages titled like `ADR-007: …` or `OB-ADR-007: …`, with a summary table
  (`Status`, `Date`, `Owner`, `Supersedes / Superseded by`, `Related Jira`) and **Context / Decision / Consequences** sections.

## Project structure

```
manifest.yml                     Forge modules, permissions, Jira + Confluence compatibility
src/index.js                     Exports the resolver and the Rovo action handlers
src/resolvers/
  index.js                       getDevDnaData / getPageVersions for the UI
  jira.js                        Loads work items for the space
  confluence.js                  Finds the Confluence space, parses ADR pages and documents
  analysis.js                    Timeline, connections, knowledge-gap rules, recurring bugs
  onboarding.js                  The new-joiner overview data (people, first week, bugs & changes, ticket check)
src/rovo/onboardingBuddy.js      Rovo action handlers
src/frontend/                    UI Kit screens (index.jsx, screens/, screens/overview/)
```

## Develop and deploy

Requires Node.js 22.x/24.x (or newer, as supported by the Forge CLI) and the [Forge CLI](https://developer.atlassian.com/platform/forge/set-up-forge/).

```bash
npm install
forge lint
forge deploy -e development
forge install -e development --site <your-site>.atlassian.net --product jira
forge install -e development --site <your-site>.atlassian.net --product confluence
```

Use `forge tunnel` for live reload while developing.

## Testing

See **[TESTING.md](TESTING.md)** for step-by-step instructions, the demo data and the expected findings.
