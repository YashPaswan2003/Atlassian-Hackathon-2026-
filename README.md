# Dev_Dna 🧬

A Jira app built using [Atlassian Forge](https://developer.atlassian.com/platform/forge) for **Atlassian Hackathon 2026**.

Dev_Dna is a Forge application designed to extend Jira with a dedicated administration page. The project is built using JavaScript and Atlassian's UI Kit, with a backend resolver handling communication between the frontend and backend.

> 🚧 **Current Status:** The project is in its early development stage. At the moment, it has a working admin page that communicates with the backend and displays the response. We're building on this foundation and adding the core features as development progresses.

---

## ✨ Features

- **Jira Admin Page:** Adds a dedicated Dev_Dna page to Jira administration, accessible through the `jira:adminPage` module.
- **Native Jira UI:** Uses Atlassian's UI Kit (`@forge/react`) to keep the interface consistent with Jira's look and feel.
- **Backend Integration:** Connects the frontend to backend resolver functions using `invoke` from `@forge/bridge`.
- **Serverless Architecture:** Runs backend logic through Atlassian Forge, without needing to maintain a separate server.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Platform | Atlassian Forge (Jira Cloud) |
| Frontend | React 18 + Forge UI Kit (`@forge/react`) |
| Bridge | `@forge/bridge` (`invoke`) |
| Backend | `@forge/resolver` on Node.js 24.x (arm64) |
| Language | JavaScript |
| Linting | ESLint + `eslint-plugin-react-hooks` |

---

## 📁 Project Structure

Here's how the project is currently organised:

```text
.
├── manifest.yml            # Forge app configuration and module definitions
├── package.json            # Project dependencies and npm scripts
├── src/
│   ├── index.js            # Exports the resolver handler
│   ├── resolvers/
│   │   └── index.js        # Backend resolver functions
│   └── frontend/
│       └── index.jsx       # Jira admin page UI
├── AGENTS.md               # Guidelines for AI coding assistants
└── .eslintrc               # ESLint configuration
```

### How the application works

The application follows a simple frontend-to-backend flow:

1. When a user opens Dev_Dna from Jira administration, Jira loads the frontend defined in the app configuration.
2. The frontend calls the backend using `invoke('getText')`.
3. The resolver in `src/resolvers/index.js` receives the request and processes it.
4. The backend sends a response back, which the frontend displays using UI Kit components.

This gives us a basic working connection between Jira, the frontend, and the backend.

---

## ✅ Prerequisites

Before getting started, make sure you have:

- [Node.js](https://nodejs.org/) (LTS version)
- [Forge CLI](https://developer.atlassian.com/platform/forge/cli-reference/)
- An Atlassian Cloud account with a Jira site where you can install apps.

If you don't already have a development site, you can create a free one through [Atlassian's developer program](http://go.atlassian.com/cloud-dev).

---

## 🚀 Getting Started

Follow these steps to run the project locally and deploy it to your Jira site.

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
forge deploy
```

### 5. Install it on your Jira site

```bash
forge install
```

Choose Jira when prompted and follow the installation steps.

Once installed, open **Jira → Settings → Apps** and look for **Dev_Dna** in the sidebar.

---

## 🛠️ Development

Most of the development work happens inside the `src` directory.

| Task | File / Command |
|---|---|
| Update the frontend | `src/frontend/index.jsx` |
| Add or modify backend functions | `src/resolvers/index.js` |
| Configure app modules and permissions | `manifest.yml` |
| Start the development tunnel | `forge tunnel` |
| Check JavaScript code | `npm run lint` |
| Validate the Forge configuration | `forge lint` |
| Check application logs | `forge logs` |

### A few things to keep in mind

- After making code changes, use `forge deploy` to deploy the updated application.
- You don't need to run `forge install` every time you make changes. Installation is generally a one-time step for each Jira site.
- If you add or modify permissions or scopes in `manifest.yml`, deploy the changes and upgrade the existing installation using `forge install --upgrade`.
- While `forge tunnel` is running, frontend and backend code changes can be tested through the development tunnel.
- Changes to `manifest.yml` require a redeployment and a restart of the tunnel.
- The frontend uses Atlassian UI Kit, so components should come from `@forge/react` rather than standard HTML elements.

For more information, check the [Forge resolver documentation](https://developer.atlassian.com/platform/forge/runtime-reference/custom-ui-resolver/).

---

## 🗺️ Roadmap

We're currently working on the foundation of Dev_Dna. Here's what's completed and what's still ahead:

- [x] Set up the Forge application and Jira admin page.
- [x] Connect the frontend with a backend resolver.
- [ ] Develop the main Dev_Dna features.
- [ ] Improve the UI and overall user experience.
- [ ] Add project documentation and screenshots.
- [ ] Prepare and submit the application for Atlassian Hackathon 2026.

---

## 👥 Team

Developed as part of **Atlassian Hackathon 2026**.

---

## 📚 Useful Resources

- [Atlassian Forge Documentation](https://developer.atlassian.com/platform/forge)
- [Forge UI Kit Components](https://developer.atlassian.com/platform/forge/ui-kit/components/)
- [Jira Admin Page Module](https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-admin-page/)

