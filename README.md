# Dev_Dna 🧬

**Your team's history, turned into a guided first week – right inside Jira.**

A Jira app built using [Atlassian Forge](https://developer.atlassian.com/platform/forge) for **Atlassian Codegeist 2026** ("Build with context. Ship with confidence.").

Dev_Dna (DevDNA) reads a team's Jira tickets and Confluence pages and turns them into a clear, trustworthy picture of the project: what the team builds, who to ask, which decisions still apply, what keeps breaking and which tickets are safe to start. A Rovo agent, the **Onboarding Buddy**, answers the same questions in chat.

> ✅ **Current Status:** Feature-complete for the hackathon. DevDNA is deployed to production and can be installed on any Jira Cloud site with the installation link in [TESTING.md](TESTING.md).

---

## ❓ The Problem

Joining a team is hard. On day one you open Jira and see dozens of tickets with no idea which ones matter. The reasons behind the work are spread across Confluence pages, and some of those decisions have already been replaced by newer ones – but the old pages are still lying around.

So new joiners:

- spend weeks asking seniors the same questions,
- read outdated pages and **follow an old rule by mistake**,
- pick up tickets that quietly depend on a decision the team has already reversed,
- never hear about the problems that keep coming back.

Search and chat tools can *find* a ticket or a page. They can't tell you that the ticket follows a decision the team already replaced. That connection usually lives only in people's heads.

## 💡 The Solution

DevDNA adds a **DevDNA** tab to every Jira space. When you open it, DevDNA reads every ticket in that space and every decision record and key document in the matching Confluence space, **live**, and connects them with simple, explainable rules. Nothing is typed in by hand, and every finding links back to the real ticket or page it came from.

---

## ✨ Features

### 🏠 Start here – the new-joiner overview
- **The project in one sentence** – the big picture in seconds.
- **Six "at a glance" tiles** – work done, in progress now, open bugs, decisions (still apply vs replaced), people to meet, and watch-outs.
- **Watch-outs** – what a newcomer would miss, sorted by urgency: tickets that still follow a replaced decision, problems that keep coming back without a documented fix.
- **Your first week**, built from the team's own pages and tickets:
  1. **Read** – the documents to read, in order.
  2. **Meet** – who to talk to, and what each person knows.
  3. **Pick up** – safe first tickets: not started, not urgent, not tied to an old decision.
  4. **Don't cite** – decisions that were replaced, with the newer one to use instead.
- Tabs for **What we build · People · Then vs now · Bugs & changes · Ticket check · Glossary**.

### 🎫 Ticket check
Pick any ticket before you start it. DevDNA shows the decisions that apply, flags when the ticket relies on a **replaced** decision, lists related knowledge gaps and tells you who to talk to – the kind of catch normally only a senior teammate would make.

### 🧭 Decision Intelligence
Every decision record (ADR) from Confluence, split into **still applies** and **replaced**, with the quoted decision, the reason, the owner and the Jira work that implements it.

### 🕳️ Knowledge Gaps
Answers *"what is nobody telling me?"*:
- open tickets built on a **superseded** decision,
- tickets citing a decision that **does not exist**,
- **recurring problems** (grouped by the team's own labels) and whether a fix is documented.

### 📜 Project Memory
The project's story in order – phases, when each decision was made and when it was replaced – plus open work and key Confluence documents with their **version history**.

### 🤖 Onboarding Buddy (Rovo agent)
Ask in Rovo chat: *"Guide me through my first week"*, *"Give me a 60-second overview"*, *"Is my first ticket safe to start?"*. The Buddy uses the same facts as the DevDNA page through two Rovo actions, so the page and the chat never disagree – and it does not invent people, tickets or decisions.

---

## 🙌 Who Benefits

| Who | Benefit |
|---|---|
| **New joiners** | A guided first week instead of weeks of guessing; no quoting outdated rules; safe first tickets. |
| **Team leads and seniors** | Fewer repeated questions and shorter onboarding; decisions stay visible and respected. |
| **The whole team** | Outdated decisions, missing records and recurring problems surface before they cause rework. |
| **Any kind of team** | Works for software, HR, sales, marketing and data teams. Bugs can be a Bug/Incident work type **or** a `bug` / `incident` label, so business spaces work too. |

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Platform | Atlassian Forge (Jira Cloud + Confluence Cloud) |
| Frontend | React 18 + Forge UI Kit (`@forge/react`) |
| Bridge | `@forge/bridge` (`invoke`) |
| Backend | `@forge/resolver` + `@forge/api` on Node.js 24.x (arm64) |
| AI agent | Rovo (`rovo:agent` with two `action` modules) |
| Language | JavaScript |
| Linting | ESLint + `eslint-plugin-react-hooks` |

### Atlassian capabilities used

| Capability | How DevDNA uses it |
|---|---|
| **Forge** | The whole app: UI Kit frontend and resolver backend, hosted by Atlassian |
| **Jira** (`jira:projectPage`) | The DevDNA tab in every space; reads work items, statuses, people and labels |
| **Confluence** | Reads decision records and key documents in the matching space |
| **Rovo** (`rovo:agent` + 2 `action`s) | The Onboarding Buddy; actions `get-onboarding-brief` and `check-ticket` |

### 🔒 Privacy and security
- **Read-only** permissions: `read:jira-work`, `read:space:confluence`, `read:page:confluence`. DevDNA never creates, changes or deletes anything.
- Uses **each user's own access**, so people only see what they are already allowed to see.
- **Stores nothing** and makes **no external calls** – it **Runs on Atlassian**; no data leaves Atlassian.

---

## 📁 Project Structure

```text
.
├── manifest.yml                    # Modules, permissions, Jira + Confluence compatibility
├── package.json                    # Project dependencies and npm scripts
├── README.md                       # This file
├── TESTING.md                      # Installation link and testing instructions for judges
├── src/
│   ├── index.js                    # Exports the resolver and the Rovo action handlers
│   ├── resolvers/
│   │   ├── index.js                # getDevDnaData / getPageVersions for the UI
│   │   ├── jira.js                 # Loads work items for the space
│   │   ├── confluence.js           # Finds the Confluence space, parses ADR pages and documents
│   │   ├── analysis.js             # Timeline, connections, knowledge-gap rules, recurring problems
│   │   └── onboarding.js           # Watch-outs, first week, people, bugs & changes, ticket check
│   ├── rovo/
│   │   └── onboardingBuddy.js      # Rovo action handlers for the Onboarding Buddy
│   └── frontend/
│       ├── index.jsx               # App shell and navigation
│       ├── AskBuddy.jsx            # "Ask the Buddy" buttons
│       ├── components.jsx          # Shared UI pieces
│       └── screens/                # Start here, Project Memory, Decisions, Knowledge Gaps
│           └── overview/           # Start here tabs (What we build, People, Then vs now, …)
├── AGENTS.md                       # Guidelines for AI coding assistants
└── .eslintrc                       # ESLint configuration
```

### How the application works

```text
 Jira space (tickets, statuses, people, labels)  ─┐
                                                  ├─►  DevDNA rules  ─►  DevDNA tab in Jira
 Confluence space (ADRs, key documents)  ─────────┘        │
                                                           └─►  Onboarding Buddy (Rovo actions)
```

1. **Read** – when a user opens the DevDNA tab, the frontend calls `invoke('getDevDnaData')`. The resolver loads the space's work items from Jira and, from the matching Confluence space, the decision records and key documents – using the user's own permissions.
2. **Understand** – each decision record is parsed: status, dates, owner, what it supersedes and related tickets.
3. **Connect** – plain, explainable rules link the two: which tickets cite a replaced or missing decision, which bugs keep recurring, who works on what and which tickets are safe to start.
4. **Show** – the results appear in the DevDNA tab, and the same logic powers the Onboarding Buddy's Rovo actions.

### Conventions DevDNA relies on

- The Confluence space for a Jira space has the **same key**, a **URL alias** equal to the Jira key, or the **same name**.
- Decision records are pages titled like `ADR-007: …` or `OB-ADR-007: …`, with a summary table (`Status`, `Date`, `Owner`, `Supersedes / Superseded by`, `Related Jira`) and **Context / Decision / Consequences** sections.

---

## 🧪 Try It

- **Install:** use the installation link in [TESTING.md](TESTING.md), choose your site and keep **Confluence** selected so DevDNA can read decision records.
- **Explore:** open any Jira space → **DevDNA** tab. [TESTING.md](TESTING.md) has a 5-minute tour, sample data and the findings to expect.

---

## ✅ Prerequisites (for developers)

- [Node.js](https://nodejs.org/) in a version the Forge CLI supports (Node 22.23.4+, 24.22.1+ or 26.12.1+ at the time of writing)
- [Forge CLI](https://developer.atlassian.com/platform/forge/cli-reference/)
- An Atlassian Cloud site with **Jira and Confluence** where you can install apps

If you don't already have a development site, you can create a free one through [Atlassian's developer program](http://go.atlassian.com/cloud-dev).

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YashPaswan2003/Atlassian-Hackathon-2026-.git
cd Atlassian-Hackathon-2026-
```

### 2. Install dependencies

```bash
npm install
```

### 3. Log in to Atlassian Forge

```bash
forge login
```

### 4. Deploy the application

```bash
forge deploy -e development
```

### 5. Install it on your site (Jira, then Confluence)

```bash
forge install -e development --site <your-site>.atlassian.net --product jira
forge install -e development --site <your-site>.atlassian.net --product confluence
```

Once installed, open any **Jira space** and click the **DevDNA** tab (it may be under **More**). The **Onboarding Buddy** appears in Rovo chat.

---

## 🛠️ Development

| Task | File / Command |
|---|---|
| Update the UI | `src/frontend/` |
| Change how data is loaded | `src/resolvers/jira.js`, `src/resolvers/confluence.js` |
| Change the rules and findings | `src/resolvers/analysis.js`, `src/resolvers/onboarding.js` |
| Change the Onboarding Buddy | `src/rovo/onboardingBuddy.js`, `rovo:agent` in `manifest.yml` |
| Configure modules and permissions | `manifest.yml` |
| Start the development tunnel | `forge tunnel` |
| Check JavaScript code | `npm run lint` |
| Validate the Forge configuration | `forge lint` |
| Check application logs | `forge logs` |

### A few things to keep in mind

- After making code changes, use `forge deploy` to deploy the updated application.
- You don't need to run `forge install` every time. Installation is a one-time step for each site.
- If you change permissions or scopes in `manifest.yml`, deploy and then run `forge install --upgrade`.
- While `forge tunnel` is running, code changes are hot-reloaded; changes to `manifest.yml` need a redeploy and a tunnel restart.
- The frontend uses Atlassian UI Kit, so components must come from `@forge/react` rather than standard HTML elements.

For more information, check the [Forge resolver documentation](https://developer.atlassian.com/platform/forge/runtime-reference/custom-ui-resolver/).

---

## 🗺️ Roadmap

- [x] Set up the Forge application.
- [x] Move from a Jira admin page to a **DevDNA tab in every Jira space** (`jira:projectPage`).
- [x] Read live data from Jira and Confluence (read-only).
- [x] Project Memory, Decision Intelligence and Knowledge Gaps.
- [x] New-joiner overview: watch-outs, first-week plan, people, bugs & changes, ticket check, glossary.
- [x] Onboarding Buddy Rovo agent.
- [x] Support business spaces (bugs as labels, recurring problems by label).
- [x] Deploy to production and create an installation link.
- [ ] Add screenshots and the demo video link.
- [ ] Submit the application for Atlassian Codegeist 2026.

### Ideas for later
- AI-assisted conflict check: flag new tickets that contradict an active decision.
- A DevDNA panel on every Jira ticket.
- Expose DevDNA's checks to AI coding assistants through an MCP server.

---

## 👥 Team

Developed by the DevDNA team for **Atlassian Codegeist 2026**.
<!-- Add team member names here. -->

---

## 📚 Useful Resources

- [Atlassian Forge Documentation](https://developer.atlassian.com/platform/forge)
- [Forge UI Kit Components](https://developer.atlassian.com/platform/forge/ui-kit/components/)
- [Jira Project Page Module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-project-page/)
- [Rovo Agent Module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/)
- [Forge App Compatibility (Jira + Confluence)](https://developer.atlassian.com/platform/forge/app-compatibility/)
