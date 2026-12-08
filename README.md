# WEALTH EXCHANGE

Global Financial Market Intelligence Platform — initial development foundation.

## Requirements
- Node.js 18 or newer (Node 20 LTS recommended)
- VS Code

## Run locally

1. Open this folder in VS Code.
2. Open the integrated terminal.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` and edit it only when you have authorized provider credentials.
5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open http://localhost:3000

## API checks
- `GET /api/health`
- `GET /api/myanmar/mmp`
- `GET /api/myanmar/cbm`
- `GET /api/analytics/summary`

## Important data notes
- MMP prices are not fabricated. The MMP endpoint remains unavailable until authorized API access and the provider's response schema are supplied.
- CBM official reference rates are shown separately from Myanmar local market buying/selling prices.
- The currency list currently contains 20 starter entries; it is not yet the complete 198-country directory.
- Crypto, stock, news, historical charting, user accounts, and admin authentication are planned integrations, not implemented features yet.
- The JSONL visitor tracker is a starter implementation, not production analytics or a secure admin system.

## Project structure

```text
wealth-exchange/
├── .env.example
├── .gitignore
├── package.json
├── server.js
├── README.md
├── data/
│   ├── visitors.jsonl
│   └── cache/
├── services/
├── routes/
├── database/
└── public/
    ├── index.html
    ├── styles.css
    └── app.js
```
