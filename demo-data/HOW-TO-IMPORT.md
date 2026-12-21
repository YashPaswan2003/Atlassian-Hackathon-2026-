# DevDNA demo pack for devdna.atlassian.net (space KAN)

Two parts: **Jira** (15 work items) and **Confluence** (3 decision pages). About 10 minutes.

## Part 1 – Jira: import `kan-jira-import.csv`

1. In Jira (devdna.atlassian.net), open **My Software Team** (key KAN).
2. Open the importer:
   - **Settings (gear, top right) → System → External system import → CSV**, or
   - **Filters → View all work items → ••• (top right) → Import work items from CSV**.
3. Upload `kan-jira-import.csv` (encoding UTF-8, delimiter comma) and choose the space **My Software Team (KAN)**.
4. Map the columns:

| CSV column | Jira field |
|---|---|
| Issue ID | Issue Id |
| Parent ID | Parent Id |
| Issue Type | Issue Type (Epic / Task) |
| Summary | Summary |
| Description | Description |
| Status | Status (To Do / In Progress / Done) |
| Labels (both columns) | Labels |

5. Run the import. You get 2 epics and 13 tasks; bugs and incidents are Tasks with the label `bug` or `incident`.

## Part 2 – Confluence: 3 decision pages

1. Open `adr-pages.html` in your browser (double-click it).
2. In Confluence space **KAN**: **+ Create → Page** for each block:
   - copy the **title** exactly (e.g. `ADR-001: Charge the card synchronously before shipping`),
   - select and copy everything under "Page body", paste into the page, **Publish**.

## Part 3 – Check DevDNA

Jira → **My Software Team** → **DevDNA** tab → hard refresh (Ctrl + Shift + R).

You should see:
- the banner names the Confluence space instead of "Confluence not connected";
- **Decisions**: ADR-002 and ADR-003 active, ADR-001 *Superseded by ADR-002*;
- **Knowledge Gaps**:
  - "Raise checkout-to-payment timeout to 30 seconds" relies on ADR-001, which was superseded by ADR-002,
  - "Cache payment responses for 5 minutes" cites ADR-009, which does not exist,
  - **Timeout problems reported 3 times** (recurring bug);
- **Start here → Bugs & changes**: 4 bugs/incidents, 1 open.

If the banner says **"DevDNA cannot read Confluence yet"**, the app is not connected to Confluence: open the
installation link again, pick devdna.atlassian.net, keep Confluence ticked and click Install.
