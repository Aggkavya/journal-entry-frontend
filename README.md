# Daybook — Frontend for journall-App

A minimalist, calendar-first daily journal UI built for the `journall-App` Spring Boot backend. React + TypeScript + Tailwind CSS, with light/dark mode, a month calendar, and full create/edit/delete/PDF-export for journal entries.

## Setup

```bash
npm install
cp .env.example .env      # set VITE_API_BASE_URL if your backend isn't on localhost:8004
npm run dev
```

The backend must be running (default `http://localhost:8004`) with CORS already allowing `http://localhost:5173` (it does, per `SpringSecurityConfig`).

## What's implemented

- **Login / Signup** — `/public/login`, `/public/create-user`. Signup logs the user in immediately after registering.
- **JWT auth** — token stored in `localStorage`, attached to every request via an axios interceptor, auto-logout + redirect on `401`.
- **Calendar dashboard** — month grid with a dot marker on any day that has entries, a streak/total/this-month stat strip, prev/next/today navigation.
- **Day panel** — clicking a day lists that day's entries (title, time, content).
- **Create** — only enabled on **today's** cell (see note below on why).
- **Edit** — full title/content edit on any existing entry, any day.
- **Delete** — confirm dialog before deleting.
- **Download as PDF** — calls the new `GET /journal/id/{id}/pdf` endpoint and saves the file client-side.
- **Dark / light mode** — toggle in the navbar and on auth pages, persisted to `localStorage`, respects OS preference on first load.

### Why "New entry" only works on today's date

`JournalEntry.date` is a `@CreationTimestamp` and `@Column(updatable = false)` — the server always stamps the current time on create and never changes it on update. There's no field in `JournalEntryRequest` for a custom date. So the frontend can't honestly let you "add an entry for last Tuesday" — it would just get filed under today anyway. I designed around this rather than around it (see suggestion #1 below for the fix).

## Suggested backend changes

These aren't required for the app to work, but they're the gaps I ran into building a *daily* journal UI around this API.

### 1. Let entries be written for a specific day (backdating)
**Problem:** Calendar-style journals need to support "I forgot to write yesterday — let me add it now." Currently impossible: `date` is server-stamped and immutable.

**Workflow:**
- Add `private LocalDate entryDate;` to `JournalEntry` (separate from the existing `date` timestamp, which can stay as an audit "created at" field).
- Add `private LocalDate entryDate;` (optional) to `JournalEntryRequest`.
- In `JournalEntryService.saveEntry`: `entry.setEntryDate(request.getEntryDate() != null ? request.getEntryDate() : LocalDate.now());`
- Add `entryDate` to `JournalEntryResponse` and its mapper.
- Frontend change: calendar's "New entry" becomes available on any day, sending `{ title, content, entryDate: "2026-07-10" }`; grouping switches from `date` to `entryDate`.
- Migration: since `ddl-auto=update`, the column gets added automatically; backfill existing rows with `entryDate = date::date` in a one-off SQL update.

### 2. One-entry-per-day enforcement (optional, if you want a strict "daily" journal)
**Problem:** Right now a user can create unlimited entries per day, which is fine for a "notes" app but not a classic single-page-per-day journal.

**Workflow (only if desired):**
- Add a unique constraint on `(user_id, entry_date)` in `JournalEntry`.
- `saveEntry` becomes upsert-like: check `journalEntryRepository.findByUserIdAndEntryDate(userId, date)` first; if it exists, return 409 Conflict with the existing entry's id so the frontend can redirect to edit instead of create.
- Frontend: "New entry" button becomes "Edit today's entry" once one exists for the selected day.
- I did **not** build the frontend around this assumption since the current schema allows multiple entries/day — flagging it as a design decision for you to confirm before I wire it up.

### 3. Track edited-at separately from created-at
**Problem:** `JournalEntryResponse` only exposes `date` (creation time). After an edit, there's no way to show "last edited 3 hours ago."

**Workflow:**
- Add `@UpdateTimestamp private LocalDateTime updatedAt;` to `JournalEntry`.
- Add `updatedAt` to `JournalEntryResponse` + mapper.
- Frontend: show a small "edited" timestamp under entries where `updatedAt != date` (already scaffolded to slot in — just needs the field).

### 4. Pagination / date-range query on `GET /journal`
**Problem:** `GET /journal` returns the user's entire history in one call. Fine at low volume, but it means the frontend currently fetches everything to build the calendar client-side.

**Workflow:**
- Add `GET /journal?from=2026-07-01&to=2026-07-31` (optional query params) to `JournalEntryControllerV2`, backed by a new repository method `findByUserIdAndEntryDateBetween`.
- Frontend would fetch per-month instead of once, which scales much better for users with years of entries.

### 5. Password confirmation on account changes
**Problem:** `PUT /user` lets you change `userName` or `password` without re-supplying the current password. Anyone with a valid (e.g. stolen but not-yet-expired) token can lock the real owner out by changing the password.

**Workflow:**
- Add `currentPassword` to `UpdateUserRequest` (required whenever `password` is being changed).
- In `UserService.updateUser`, verify `encoder.matches(request.getCurrentPassword(), user.getPassword())` before applying a new password; throw 401/403 otherwise.

### 6. Forgot-password flow
**Problem:** No `email` field on `User` at all, and no reset mechanism — if a user forgets their password, the account is unrecoverable.

**Workflow (bigger lift):**
- Add `email` (unique, nullable initially for existing users) to `User`.
- `POST /public/forgot-password { email }` → generates a short-lived reset token (store hashed, with expiry, in a new `password_reset_tokens` table), emails a reset link.
- `POST /public/reset-password { token, newPassword }` → validates token, updates password, invalidates the token.
- Needs an email-sending dependency (e.g. Spring Mail) which isn't in `pom.xml` currently.

### 7. Token refresh
**Problem:** JWT expiry is 10 hours (`jwt.expiration=36000000`ms) with no refresh mechanism — users get hard-logged-out mid-session with no warning.

**Workflow:**
- Add `POST /public/refresh` accepting the current (still-valid) token, returning a new one with an extended expiry.
- Frontend: silently call this a few minutes before expiry, or on `401` before falling back to a full logout.

### 8. PDF export ✅ (already added, wired up)
This one's done — `GET /journal/id/{id}/pdf` is now called from the entry list's download button, using a blob response and a client-side `<a download>` trigger. One note: consider adding a `GET /journal/pdf` (all entries, or by month) for a "export my month" use case later, since right now it's one entry at a time.

## Notes on the API contract as built
- `POST /public/login` returns a **raw** `LoginResponse` (not wrapped in `ApiResponse<T>`) — the frontend's `login()` in `api/auth.ts` accounts for this; everything else *is* wrapped.
- `GET /journal` returns **404** (not an empty `200` array) when the user has zero entries — the frontend treats that 404 as "no entries" rather than an error.
