# Changelog

## 2.0.0
- Transaction details open in a left-sliding drawer only when a transaction is chosen (history and dashboard); full-width, organised transaction list
- Hover highlight and lift on transaction rows
- Receipts: "Download receipt (JPEG)" in the transaction side panel
- "Chat with us" button (bottom right) showing an unavailable notice until the bot is connected
- New design: flatter, compact bank-style interface; emoji only in side panels
- New dashboard banner with a real balance trend line, and account cards
- New Transaction History page (filters, search, paging, details side panel)
- Phones: navigation moves to a scrollable row under the logo, leaving the bottom of the screen free
- New logo, tab icon and wordmark everywhere
- Demo balances: Everyday Checking $212,580.00 (ending 4827), Savings $162,229.00 (ending 6021), with a long transaction history
- Clickable account cards with an account details panel
- Transfers to other banks and other EICI customers; bill pay with new payees and full history
- Debit card with show/hide details, freeze, Mastercard tag
- Show/hide password on sign-in and register
- Footer and information pages
- Demo customer created automatically on a new database
- Sample identities renamed (Marcus Donato, Thomas Korenek) with example.com logins; accounts opened 2016-07-23 with a dated ledger through 2025-11-27 (see `src/lib/history.ts`)
- More tolerant database connection (ignores stray spaces/quotes in pasted values)

## 1.x
- Accounts, transfers, bill pay, cards, statements, login rate limiting
