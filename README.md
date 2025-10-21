## CodingHamsters URL Shortener – Frontend

Production-ready React + Vite + TypeScript application for the CodingHamsters URL shortener.

### Features
- URL shortening with client-side validation (RFC-3986, length guard, secure protocols only).
- HTTP Basic authentication stored locally per-browser and applied to every API request.
- Health monitoring with retry UI and automatic polling.
- Offline detection, accessible components, WCAG AA-friendly palette, QR code generation/download.
- Last five results persisted via `localStorage` with quick copy/open actions.
- Strict TypeScript, ESLint, Prettier, Vitest (unit) and Playwright (E2E) coverage.
- Dockerized static build served through Nginx with configurable `PORT`.

---

## Getting Started

### Install dependencies
```sh
npm install
```

### Environment configuration
- `VITE_API_BASE` (optional): Base URL for the backend (defaults to `http://localhost:7000`).
- `PORT` (optional): Port for both Vite dev server and Docker runtime (defaults to `5173` in dev, `8080` in Docker/Nginx).

You can create a `.env` file and place it in the project root if you need to override defaults.

---

## Development Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server (hot module replacement). |
| `npm run build` | Type-check the project and produce production assets under `dist/`. |
| `npm run preview` | Preview the production build locally. |

### Quality & Testing
| Command | Description |
| --- | --- |
| `npm run lint` | ESLint (strict React, TypeScript, Testing Library rules). |
| `npm run lint:fix` | Auto-fix lint issues where possible. |
| `npm run typecheck` | Standalone TypeScript type checking (`tsc --noEmit`). |
| `npm run format` / `npm run format:fix` | Check / rewrite formatting via Prettier (with Tailwind plugin). |
| `npm run test` | Run Vitest unit suite (jsdom environment). |
| `npm run test:watch` | Vitest in watch mode. |
| `npm run test:ui` | Vitest with UI runner. |
| `npm run test:e2e` | Execute Playwright end-to-end suite (requires browsers installed). |

#### Install Playwright browsers (one-time)
```sh
npx playwright install --with-deps
```

---

## Authentication Flow

1. Launch the app and provide your API username & password via the “Enter your API credentials” form.
2. Credentials are stored in `localStorage` and reused on page reloads.
3. Every backend request includes the `Authorization: Basic …` header derived from your saved credentials.
4. Use the “Sign out” button to wipe credentials from storage.

> Note: The client does not pre-validate the credentials against the server—back-end responses will surface authentication errors.

---

## Docker

### Build the image
```sh
docker build -t codinghamsters-url .
```

### Run the container
```sh
docker run -p 8080:8080 --env PORT=8080 codinghamsters-url
```

The container:
- Builds the static site using Node.js.
- Serves assets through Nginx (non-root user).
- Respects the `PORT` environment variable.
- Exposes a `/health` endpoint that returns `200 OK`.

---

## Project Structure Highlights
- `src/components/` – Reusable UI (forms, banners, modals, buttons, etc.).
- `src/hooks/` – Shared hooks (`useAuth`, `useHealth`, `useShorten`, `useOnline`).
- `src/lib/` – API client, validation, clipboard, storage, auth helpers.
- `src/providers/` – React context providers (auth + health).
- `tests/unit/` – Vitest unit suites.
- `tests/e2e/` – Playwright happy-path scenario.
- `docker/` – Nginx template and entrypoint script.

---

## Useful Tips
- Health polling and form interactions are disabled until valid credentials are saved.
- Offline state disables submission and surfaces an informational banner automatically.
- `localStorage` keys:
  - `codingHamsters.auth.credentials` – Basic auth credentials.
  - `codingHamsters.history` – Last five shortened URLs (original + short).

Happy shortening!
