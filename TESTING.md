# DevDNA – Testing instructions

DevDNA adds a **DevDNA** tab to every Jira space. It reads the space's Jira work items and the decision
records (ADRs) in the matching Confluence space, and turns them into a guided first week for new joiners,
plus an **Onboarding Buddy** agent in Rovo.

| | |
|---|---|
| **App ID** | `0265338c-cbb4-4593-bfad-8582c4e4e71d` |
| **Installation link** | [Install DevDNA](https://developer.atlassian.com/console/install/0265338c-cbb4-4593-bfad-8582c4e4e71d?signature=AYABeIlXfO4bbRpzlWfzc2EMCcUAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBhg4moM5vmYEz6Z%2F4Qo%2FJZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDI%2Bmd8X1LDNIhVmZvgIBEIA7bwqkB%2BHb7QeyXPP0GSi%2F2aAi54mTRNbniLN0VqKmdR7fNhWVj6qLE9dTBvOPsl4VXv3dZ7mutECCj6QAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFVjA%2F1MoMXYB9sTiCq7LknAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMKnx%2BQ%2B3CfOt3ekXqAgEQgDtx52OsN66C6lnAzOzLi%2BKQJVfqCoYO%2FTvLXOn9TuYv4wcpppofYrs6LrifIA5hVJHVUKi9fnQev0UCjgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAdQBccczRCPHZFrW%2Bii5JvMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwrdYP7%2BjC4lL3YfUQCARCAO%2F1Cu4N2Cwf1Dq4FkjuE%2FH48LqlQ5KjskynjLlHpYnHLM3aWbeT4mh%2FDvWegbjftfHpS0UT3dlbaDg9pAgAAAAAMAAAQAAAAAAAAAAAAAAAAALc5lChlDsRMVTsvDhVq5hn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJVt6aKI%2BMAjE2Ro4HXk9HNq1oTNhN07vCT8AAO6taJYTazlowcEaR0ghQAS7EkDyUyqzTN1HwEybdncIAdO3kF0vc%3D&product=jira&product=confluence) |
| **Products** | Jira (required), Confluence (for decisions and documents), Rovo (Onboarding Buddy) |
| **Permissions** | Read-only: `read:jira-work`, `read:space:confluence`, `read:page:confluence` |
| **Data** | Stores nothing, no external calls – Runs on Atlassian |

There are two ways to test. **Option A is the fastest** and shows everything from the demo video.

---

## Option A – Our demo site with sample data (about 5 minutes)

All data is sample data we created for the demo (a made-up company, Nimbus Analytics).

1. Sign in to **https://one-atlas-juim.atlassian.net** with the judge login given in the Devpost
   testing instructions.
2. Open **Spaces → hr** and click the **DevDNA** tab in the space navigation (it may sit under **More**).
3. Follow the tour below, then repeat on **AI & Data Solutions** and **sale**.

| Where | What to look at |
|---|---|
| **Start here** (top of the page) | "The project in one sentence" and the six tiles: Work done, In progress now, Open bugs, Decisions, People, Watch-outs |
| **Watch-outs** | Things a new joiner would miss, e.g. tickets that still follow a replaced decision, problems that keep coming back |
| **Your first week** | 1 · Read, 2 · Meet, 3 · Pick up (safe first tickets), 4 · Don't cite (replaced decisions) |
| **Ticket check** tab | Pick **GWEZ-79**: DevDNA shows it follows a decision that was **replaced by GWEZ-ADR-008**, and what to do instead |
| **Decisions** (top) | Every decision record, split into still applies / replaced, with reasons and linked tickets |
| **Knowledge Gaps** (top) | Tickets built on an old decision, missing decision records, recurring problems |
| **Project Memory** (top) | Timeline of phases and decisions, documents with version history |
| **Ask the Buddy: my first week** | Opens the Onboarding Buddy in Rovo (answers take 20–30 seconds). Try: *"Is GWEZ-79 safe to start?"* |

Expected highlights:
- **hr:** GWEZ-79 relies on a replaced decision (raises are no longer April-only); payslip problems keep coming back without a documented fix.
- **AI & Data Solutions:** all decisions still apply (for example BigQuery as the data warehouse); safe first tickets for a new analyst.
- **sale:** CRM sync problems keep coming back; "Don't cite" the old rule that sold AI Assist as a separate add-on.

---

## Option B – Install on your own site (about 15 minutes)

### 1. Prepare the site
Use an Atlassian Cloud site where you are an admin and that has **both Jira and Confluence**.
If Confluence is missing, add it first (app switcher → Confluence → *Try it free*), otherwise the
Confluence part of the install fails.

### 2. Install DevDNA
1. Open the **[installation link](https://developer.atlassian.com/console/install/0265338c-cbb4-4593-bfad-8582c4e4e71d?signature=AYABeIlXfO4bbRpzlWfzc2EMCcUAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBhg4moM5vmYEz6Z%2F4Qo%2FJZAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDI%2Bmd8X1LDNIhVmZvgIBEIA7bwqkB%2BHb7QeyXPP0GSi%2F2aAi54mTRNbniLN0VqKmdR7fNhWVj6qLE9dTBvOPsl4VXv3dZ7mutECCj6QAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFVjA%2F1MoMXYB9sTiCq7LknAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMKnx%2BQ%2B3CfOt3ekXqAgEQgDtx52OsN66C6lnAzOzLi%2BKQJVfqCoYO%2FTvLXOn9TuYv4wcpppofYrs6LrifIA5hVJHVUKi9fnQev0UCjgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAdQBccczRCPHZFrW%2Bii5JvMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwrdYP7%2BjC4lL3YfUQCARCAO%2F1Cu4N2Cwf1Dq4FkjuE%2FH48LqlQ5KjskynjLlHpYnHLM3aWbeT4mh%2FDvWegbjftfHpS0UT3dlbaDg9pAgAAAAAMAAAQAAAAAAAAAAAAAAAAALc5lChlDsRMVTsvDhVq5hn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJVt6aKI%2BMAjE2Ro4HXk9HNq1oTNhN07vCT8AAO6taJYTazlowcEaR0ghQAS7EkDyUyqzTN1HwEybdncIAdO3kF0vc%3D&product=jira&product=confluence)**.
2. Choose your site, keep **Confluence** ticked, and click **Install**.
3. Both Jira and Confluence should show **Installation successful**. If Confluence failed, add
   Confluence to the site, open the link again and click **Install** once more.

### 3. Add sample data
DevDNA needs a Jira space and a Confluence space with the **same key** (or a Confluence space whose URL
alias or name matches the Jira space). Our ready-made sample pack is in [`demo-data/`](demo-data/):

- **Jira:** import [`demo-data/kan-jira-import.csv`](demo-data/kan-jira-import.csv) into your space
  (*Settings → System → External system import → CSV*). Map Issue ID, Parent ID, Issue Type, Summary,
  Description, Status and both Labels columns.
- **Confluence:** open [`demo-data/adr-pages.html`](demo-data/adr-pages.html) in a browser and create the
  3 pages it contains in the Confluence space with the same key (copy the title, then paste the page body).
- Full steps: [`demo-data/HOW-TO-IMPORT.md`](demo-data/HOW-TO-IMPORT.md).

You can also use your own data: bugs are recognised by work type **Bug/Incident** or by a `bug` /
`incident` label; decisions are pages titled like `ADR-001: …` with a `Status` / `Date` / `Owner` /
`Supersedes / Superseded by` / `Related Jira` table and Context / Decision / Consequences sections.

### 4. Open DevDNA
Open the Jira space → **DevDNA** tab → refresh. With the sample pack you should see:
- **Decisions:** ADR-002 and ADR-003 apply, ADR-001 is *superseded by ADR-002*.
- **Knowledge Gaps:** a ticket relying on superseded ADR-001, a ticket citing missing ADR-009, and
  recurring timeout problems.
- **Bugs & changes:** 4 bugs or incidents, 1 open.

On an empty space DevDNA still loads, with empty states instead of errors.

---

## Troubleshooting

| What you see | What to do |
|---|---|
| Banner **"Confluence not connected – no Confluence space with key …"** | Create a Confluence space with the same key (or name) as the Jira space |
| Banner **"DevDNA cannot read Confluence yet"** | The app is not connected to Confluence: open the installation link again and install with Confluence ticked |
| No **DevDNA** tab | Hard refresh (Ctrl + Shift + R) and check under **More** in the space navigation |
| Onboarding Buddy not in Rovo | Rovo must be enabled on the site; the DevDNA page works without it |
| Data looks old | DevDNA reads live data when the page opens – refresh the page |

## Known limitations
- Findings come from clear, explainable rules (replaced or missing decisions, recurring problems); there is no AI conflict detection yet.
- DevDNA only reads data; it never changes Jira or Confluence.
