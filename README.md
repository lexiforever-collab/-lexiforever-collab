# ETHOS INSURANCE Cooperative Investment 2.0

Next.js 14 + SQLite/Turso (libSQL) + cookie-JWT auth. No Prisma, no external binary downloads.

## Run it locally
    npm install
    cp .env.example .env      # then set SESSION_SECRET to a long random string
    npm run dev               # http://localhost:3000

Both fictional demo identities are created automatically on an empty database.
Demo logins (fictional example.com addresses):
- Marcus Donato: marcusdnt@example.com / Medhurst21!
- Thomas Korenek: thomaskorenek@example.com / ThomThomas231!

Both sample accounts were opened on 23 July 2016 and their history runs through 27 November 2025.
`npm run setup` resets and recreates both demo identities and their sample balances.

## What is in 2.0
- New interface: calm navy-and-white styling, compact on laptops and phones
- Dashboard banner with total balance and a real 30-day balance trend line
- Transaction history page: filters, search, paging, CSV download and a details side panel
- Click any transaction (history or dashboard) to open its details in a drawer that slides in from the left; nothing opens by default
- Dashboard activity rows highlight and lift as the pointer passes over them
- Download any transaction receipt as a branded JPEG image
- "Chat with us" button on signed-in pages (shows an unavailable notice until the live chat is connected)
- EICI logo and tab icon; sign-in and register with show/hide password
- Accounts: clickable Everyday Checking and Savings cards with a full details panel
- Transfers: sample transfer form; submission blocked in the demo
- Bill pay: sample bill-payment form; submission blocked in the demo
- Cards: show/hide card details, freeze/unfreeze, Mastercard-style debit card
- Statements: CSV download for each account
- Footer on every page, plus Help, Contact, Security, Accessibility, About, Privacy, Terms and Cookie pages
- Both demo identities are auto-created on a fresh database, each with the same sample balances

## Settings (.env locally, Environment Variables on Vercel)
| Name | Needed | Purpose |
|---|---|---|
| DATABASE_URL | yes online | `file:./dev.db` locally, your `libsql://...` Turso address online |
| DATABASE_AUTH_TOKEN | online | Turso token |
| SESSION_SECRET | yes | long random string, different online and locally |
| SEED_DEMO | optional | `false` stops both demo identities being created |

## Things to personalise
- Demo names, emails and passwords: `src/lib/seed.ts`; the dated ledger (opening day, end date, large 2024-2025 movements): `src/lib/history.ts`
- Support email on the Contact/Help pages: first line of `src/app/info/[slug]/page.tsx`
- Privacy and Terms are short placeholders: have them replaced before offering the service publicly

## Updating the live site
    git add .
    git commit -m "Describe the change"
    git push        # Vercel redeploys automatically

DEMONSTRATION ONLY: ETHOS INSURANCE Cooperative Investment (EICI) is a fictional sample portal, not a bank, insurer, investment provider, or custodian. All displayed balances and tax-status content are illustrative; no real funds or liabilities exist. Legacy `@priole.bank` email strings are retained solely as local demo login IDs.


### EICI demo figures
- Checking: $708,420.00
- Savings: $1,729,580.00
- Total: $2,438,000.00
- Illustrative tax-status amount: $15,800.00
- Transfers and bill payments are disabled in this demo for both demo logins.
