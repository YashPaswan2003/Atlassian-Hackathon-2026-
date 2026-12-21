# Dev_Dna 🧬

> A Jira app built on [Atlassian Forge](https://developer.atlassian.com/platform/forge) for **Atlassian Hackathon 2026**.

Dev_Dna is a Forge app written in JavaScript. It adds a **Dev_Dna admin page** to Jira. The page uses Atlassian UI Kit (`@forge/react`) for the frontend and a Forge resolver for the backend.

> 🚧 **Status:** early stage. The app currently renders a starter admin page that calls the backend and displays its response. Features are being added during the hackathon.

---

## ✨ Features

- **Jira admin page:** a dedicated *Dev_Dna* page in Jira administration (`jira:adminPage` module).
- **Native UI Kit frontend:** built with `@forge/react`, so it looks and feels like native Jira.
- **Serverless backend:** Forge resolver functions run on Atlassian's Node.js 24 runtime. The frontend calls them through `@forge/bridge`'s `invoke`.

---

## 🧱 Tech stack

| Layer    | Technology                                   |
| -------- | -------------------------------------------- |
| Platform | Atlassian Forge (Jira Cloud)                 |
| Frontend | React 18 + Forge UI Kit (`@forge/react`)     |
| Bridge   | `@forge/bridge` (`invoke`)                   |
| Backend  | `@forge/resolver` on Node.js 24.x (arm64)    |
| Linting  | ESLint + `eslint-plugin-react-hooks`         |

---

## 📁 Project structure

```
.
├── manifest.yml            # Forge app definition: modules, resources, runtime
├── package.json            # Dependencies and scripts
├── src/
│   ├── index.js            # Exports the resolver handler
│   ├── resolvers/
│   │   └── index.js        # Backend resolver functions (e.g. getText)
│   └── frontend/
│       └── index.jsx       # UI Kit frontend for the admin page
├── AGENTS.md               # Guidelines for AI coding assistants
└── .eslintrc               # Lint configuration
```

### How it works

1. Jira loads the **Dev_Dna admin page** defined in `manifest.yml`.
2. The frontend (`src/frontend/index.jsx`) calls the backend with `invoke('getText')`.
3. The resolver (`src/resolvers/index.js`) handles the call and returns data.
4. The frontend renders the result with UI Kit components.

---

## ✅ Requirements

- [Node.js](https://nodejs.org/) (LTS)
- The Forge CLI: `npm install -g @forge/cli`
- An Atlassian Cloud site where you can install apps (a free [developer site](http://go.atlassian.com/cloud-dev) works)

See [Set up Forge](https://developer.atlassian.com/platform/forge/set-up-forge/) for full setup instructions.

---

## 🚀 Getting started

```bash
# 1. Clone the repository
git clone https://github.com/YashPaswan2003/Atlassian-Hackathon-2026-.git
cd Atlassian-Hackathon-2026-

# 2. Install dependencies
npm install

# 3. Log in to Forge
forge login

# 4. Deploy the app
forge deploy

# 5. Install the app on your Atlassian site (choose Jira when prompted)
forge install
```

After installing, open **Jira → Settings → Apps** and select **Dev_Dna** in the sidebar.

---

## 🛠️ Development

| Task                                   | Where / command                    |
| -------------------------------------- | ---------------------------------- |
| Change the UI                          | `src/frontend/index.jsx`           |
| Add or change backend logic            | `src/resolvers/index.js`           |
| Add modules, scopes or permissions     | `manifest.yml`                     |
| Run locally with hot reload            | `forge tunnel`                     |
| Check code and manifest for problems   | `npm run lint` and `forge lint`    |
| View logs of the deployed app          | `forge logs`                       |

See [Forge resolvers](https://developer.atlassian.com/platform/forge/runtime-reference/custom-ui-resolver/) for how resolver functions work.

### Notes

- Run `forge deploy` to persist code changes.
- Run `forge install` only when installing on a **new** site. Once installed, the site picks up new deployments automatically.
- If you change **scopes or permissions** in `manifest.yml`, redeploy and then run `forge install --upgrade`.
- While `forge tunnel` is running, code changes reload automatically. Changes to `manifest.yml` need a redeploy and a tunnel restart.
- The frontend must only use components from `@forge/react`. Standard HTML elements such as `<div>` will not render.

---

## 🗺️ Roadmap

- [x] Scaffold the Forge app with a Jira admin page
- [x] Connect the frontend to a backend resolver
- [ ] Build the core Dev_Dna features
- [ ] Polish the UI and add documentation and screenshots
- [ ] Submit for Atlassian Hackathon 2026

---

## 👥 Team

Built for **Atlassian Hackathon 2026**.

---

## 📚 Resources

- [Forge documentation](https://developer.atlassian.com/platform/forge)
- [UI Kit components](https://developer.atlassian.com/platform/forge/ui-kit/components/)
- [Jira admin page module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-admin-page/)
