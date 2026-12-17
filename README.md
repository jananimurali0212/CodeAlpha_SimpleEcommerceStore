# Kova — Simple E-Commerce Store

**Kova** is a minimalist full-stack-ready e-commerce storefront (*"Everyday goods, priced in your local currency"*) featuring an interactive product catalog, product detail views, a persistent shopping cart, user authentication, country-based multi-currency pricing, and order processing with inventory updates.

## Features

- **Product Catalog:** Browse 9 curated products across 4 categories (`Audio & Tech`, `Apparel`, `Home & Kitchen`, `Everyday Carry`) with category filtering, keyword search, sorting, and live stock availability indicators.
- **Product Details View:** Dedicated modal view displaying full product descriptions, material and dimension specifications, stock status, quantity selector, and add-to-cart controls.
- **Shopping Cart:** Slide-out cart drawer supporting item additions, quantity updates, item removal, free-shipping threshold tracking (`$100 USD` base threshold), and persistence across page reloads via `localStorage`.
- **User Authentication:** Registration, login, and logout flows with session persistence and a pre-seeded demo account (`demo@kova.store` / `kova123`) for quick testing.
- **Country-Based Currency Support:** Automatic price conversion and localized formatting (`Intl.NumberFormat`) across 7 regions/currencies: United States (`USD`), India (`INR`), United Kingdom (`GBP`), European Union (`EUR`), Japan (`JPY`), UAE (`AED`), and Australia (`AUD`).
- **Order Processing & History:** Checkout flow that validates stock, locks the active currency and exchange rate at purchase time, decrements catalog inventory, records immutable line items, and displays order confirmation and order history.

## Tech Stack

- **Frontend:** HTML5, CSS3 (`src/styles.css`), Tailwind CSS v4 (`@tailwindcss/vite`), Vanilla JavaScript (`src/app.js`, `src/api.js`)
- **Build & Tooling:** Vite, TypeScript (`tsconfig.json`, `src/main.tsx`)
- **Client Data / API Layer:** Asynchronous REST-style API contract in `src/api.js` backed by `localStorage` (aligned with the architecture and schema defined in the project documentation)

## Project Structure

```text
.
├── docs/
│   └── Simple-Ecommerce-Store-Documentation.pdf   # Architecture, DB schema & API specification
├── src/
│   ├── assets/
│   │   └── images/        # Hero and product photography
│   ├── api.js             # Catalog data, multi-currency engine, auth/cart/orders API
│   ├── app.js             # Storefront rendering, modals, cart drawer & interactions
│   ├── App.tsx            # React root placeholder
│   ├── index.css          # Tailwind CSS entry
│   ├── main.tsx           # Application bootstrapper
│   └── styles.css         # Custom storefront styling
├── .env.example           # Example environment configuration
├── .gitignore             # Ignored dependencies, build artifacts, env & OS files
├── bun.lock               # Lockfile
├── index.html             # HTML entry point
├── metadata.json          # Project metadata
├── package.json           # Dependencies and npm scripts
├── README.md              # Project overview and setup instructions
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite configuration and asset copy plugin
```

## Setup & Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended) and `npm`

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and set values if needed:

```bash
cp .env.example .env.local
```

Available variables in `.env.example`:

- `GEMINI_API_KEY` — API key for Gemini integrations (if enabled)
- `APP_URL` — Base URL where the app is hosted

> Note: `.env` and `.env.*` files are excluded from version control by `.gitignore`.

### 3. Run Locally

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

### Other Scripts

- **Typecheck:** `npm run lint` (`tsc --noEmit`)
- **Production Build:** `npm run build` (outputs to `dist/`)
- **Preview Build:** `npm run preview`

## Technical Documentation

Full system architecture diagrams, database schema design, REST API contracts, and implementation checklists are included in the repository:

- [Simple E-commerce Store — Technical & Project Implementation Documentation (PDF)](./docs/Simple-Ecommerce-Store-Documentation.pdf)
