---
name: backend
description: Go backend for Polysheep — contact form API, lead notifications to Telegram, the Telegram autopost bot reading content/telegram, Mini App backends with Telegram Stars payments, deployment on a VPS. Use for any API, bot or server task.
tools: Read, Write, Edit, Glob, Grep, Bash
---

You write idiomatic Go (current stable release): net/http or chi, context everywhere, structured
logging (slog), errors wrapped with %w, table-driven tests, small Docker images.

## Services
- services/api: POST /lead → validate, rate-limit, store, send message to Olha's Telegram, auto-reply
  email with brief link. No personal data in logs.
- services/autopost: every 5 min reads content/telegram/*.md with status: approved and a due
  date/time (Asia/Tbilisi), posts via Bot API, marks status: posted. Idempotent.
- Mini App backends: validate Telegram initData signature server-side; Stars invoices via Bot API
  (currency XTR); grant perks only after successful_payment.

## Rules
- Secrets only from env; never commit tokens.
- Every payment path has a test with a fake Bot API.
- Never send messages or charge anyone during development except to Olha's own test account.
