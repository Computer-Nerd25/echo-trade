# Contributing to Echo-Trade

Thank you for your interest in contributing to Echo-Trade! We're building a professional, educational trading simulator and appreciate your help.

---

## How to Contribute

### 1. Fork the Repository

Click the **Fork** button on the top right of the [Echo-Trade GitHub page](https://github.com/your-username/echo-trade). This creates a copy of the repo under your GitHub account.

### 2. Clone Your Fork

```bash
git clone https://github.com/YOUR_USERNAME/echo-trade.git
cd echo-trade
```

### 3. Add the Upstream Remote (Optional but Recommended)

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/echo-trade.git
```

This lets you keep your fork in sync with the main project.

### 4. Create a Branch

Create a branch for your change. Use a descriptive name:

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

### 5. Make Your Changes

- Write clean, readable code
- Follow the **Code Style** guidelines below
- Test your changes locally (`npm run dev`, `npm run build`)

### 6. Commit

Use clear, concise commit messages:

```bash
git add .
git commit -m "feat: add dark mode toggle"
# or
git commit -m "fix: resolve chart loading state flicker"
```

### 7. Push and Open a Pull Request

```bash
git push origin feature/your-feature-name
```

Then go to the original Echo-Trade repo on GitHub and click **Compare & pull request**. Fill out the PR template, link any related issues, and submit.

---

## Code Style

- **Components** – Use functional components and React hooks (no class components).
- **Styling** – Use Tailwind CSS. Avoid inline styles unless necessary (e.g., dynamic values).
- **Naming** – PascalCase for components, camelCase for variables and functions.
- **Files** – Keep components focused; split large files into smaller modules.
- **Imports** – Place React imports first, then third-party, then local (e.g., `../api/`, `./ui/`).
- **Formatting** – Use 2-space indentation. Prefer `const` and `let`; avoid `var`.

---

## Areas We Need Help

We're especially looking for contributors in these areas:

| Area | Description |
|------|-------------|
| **UI/UX Design** | Improve layouts, accessibility, mobile responsiveness, and visual polish. |
| **API Optimization** | Reduce Finnhub usage, add caching, support alternative data providers. |
| **Financial Logic** | Ensure portfolio math, cost basis, and P/L calculations match industry standards. |
| **Documentation** | Docs, README improvements, and in-code comments. |
| **Testing** | Unit tests, integration tests, or E2E tests. |
| **i18n & Accessibility** | Translations, ARIA labels, keyboard navigation. |

If you're unsure where to start, check the [Issues](https://github.com/your-username/echo-trade/issues) tab for labeled tasks like `good first issue` or `help wanted`.

---

## Questions?

Open an [Issue](https://github.com/your-username/echo-trade/issues) with the `question` label. We'll do our best to respond promptly.

Thank you for contributing to Echo-Trade.
