# DevDNA – testing instructions for judges

DevDNA is a Forge app that adds a **DevDNA** tab to every Jira space. It reads the space's
Jira work items and the decision records (ADRs) in the matching Confluence space, and turns
them into a new-joiner overview: what the team builds, who to ask, which decisions still apply,
what changed, what keeps breaking, and which tickets are risky.

- **App ID:** `0265338c-cbb4-4593-bfad-8582c4e4e71d`
- **Atlassian products:** Jira (required), Confluence (optional, for decisions and documents), Rovo (Onboarding Buddy agent)
- **Forge modules:** `jira:projectPage`, `rovo:agent`, `action` ×2, plus a resolver
- **Permissions (read-only):** `read:jira-work`, `read:space:confluence`, `read:page:confluence`
- **Runs on Atlassian:** no data leaves Atlassian; no external egress, no external AI service

---

## Option A – see it with our demo data (fastest, ~2 minutes)

<!-- TODO before submitting: create a judge/guest account on the demo site and fill in below.
     Never commit real passwords to this repo – put the credentials in the Devpost
     "testing instructions" field instead. -->

1. Sign in to our demo site: `https://one-atlas-juim.atlassian.net` (credentials are in the Devpost testing instructions field).
2. Open **Spaces → Online Boutique** (software team demo) or **Spaces → Marketing Hackathon** (business team demo).
3. Click the **DevDNA** tab in the space navigation (next to Summary / Board / Backlog; it may sit under **More**).

## Option B – install on your own site

1. Open the installation link: `<PASTE INSTALLATION LINK>` and install DevDNA into **Jira**.
2. Connect it to **Confluence** on the same site when prompted (DevDNA reads decisions from Confluence).
   If you are not prompted: *Jira settings → Apps → Manage apps → DevDNA →* connect Confluence.
   <!-- TODO: confirm the exact wording of this step on a fresh test site. -->
3. Create a Jira space and a Confluence space with the **same key** (or a Confluence space whose URL alias matches the Jira key).
4. Add some data (any of these is enough):
   - Jira work items; bugs can be work type **Bug/Incident** or any work item labelled `bug` / `incident`.
   - Confluence pages titled like `ADR-001: Use a message queue for payments`, each with a small table:
     `Status` (Accepted / Superseded by ADR-00x), `Date`, `Owner`, `Supersedes / Superseded by`, `Related Jira`,
     followed by **Context**, **Decision** and **Consequences** headings.
5. Open the Jira space → **DevDNA** tab.

---

## What to try (5 minutes)

| Where | What you should see |
|---|---|
| **Start here** (landing page) | Welcome banner, "project in one sentence", six *At a glance* tiles (work done, in progress, open bugs, decisions, people, watch-outs) and tabs: Start here · What we build · People · Then vs now · Bugs & changes · Ticket check · Glossary |
| **Then vs now** tab | Decisions that were replaced (e.g. *OB-ADR-003 superseded by OB-ADR-007*) and what applies today |
| **Bugs & changes** tab | Open bugs, plus **recurring problems** (e.g. *Payment timeouts reported 6 times*, *Landing page problems reported 3 times*) and whether a fix is documented |
| **Ticket check** tab | Pick any ticket to see its related decisions, gaps and whether a new joiner can safely start it |
| **Decisions** (top nav) | Every ADR with its quoted decision, context, owner and linked Jira work; replaced ones are labelled |
| **Knowledge Gaps** (top nav) | Open tickets built on a **superseded** decision (OB-60, OB-61), tickets citing a decision that **does not exist** (OB-62 → ADR-009), recurring bugs with no documented fix |
| **Project Memory** (top nav) | Timeline of phases and decisions, open work, Confluence documents with **Version history** |
| **Rovo → Onboarding Buddy** | Ask *"Guide me through my first week in OB"* or *"Can I start OB-51?"* – answers come from the same live data via the agent's actions |

## Expected findings in the demo data

**Online Boutique (OB):** OB-60 and OB-61 rely on superseded OB-ADR-003; OB-62 cites a missing ADR-009;
recurring payment timeouts (×6) and duplicate charges (×3) addressed by OB-ADR-007; currency rounding errors (×3) with no documented fix.

**Marketing Hackathon (MAR1):** MAR1-63 / MAR1-64 cite replaced decisions; MAR1-65 cites a missing ADR-009;
recurring landing-page (×3, documented by a postmortem), tracking (×3) and email-personalisation (×3) problems.

## Known limitations

- DevDNA reads data when the page opens; refresh the page after changing Jira or Confluence.
- Conflict detection is rule-based (superseded / missing decisions, recurring bug themes); it does not yet use an LLM.
