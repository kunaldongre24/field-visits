# Field Visits — works without signal

A small Expo / React Native app for a field agent logging shop visits where
the network comes and goes.

- **Today's visits** — today's logged visits, each showing whether it has
  synced (✓ Synced / ● Pending · attempt N · retries HH:MM).
- **Log a visit** — shop name, outcome (Purchased / Interested / Closed /
  No decision-maker / Not interested), a note, and an optional photo of the
  shop front.
- **Nothing is lost offline** — a visit is saved on the phone before any
  network attempt, survives app restarts, and syncs later with retry and
  backoff when signal returns.

## Run it

**Live demo:** https://kunaldongre24.github.io/field-visits/ — no install
needed (redeploy with `./scripts/deploy-pages.sh`). Note visits are stored
in each visitor's own browser, exactly as on a device.

Or run it locally:

```bash
npm install
npm start
```

Then press `w` in the terminal to open it in a browser, or scan the QR code
with Expo Go on a phone. That's the whole setup — no emulator account,
backend, or API key needed. (Verified here via the web build:
`npx expo export --platform web`.)

Scripts: `npm start` · `npm run web` · `npm run android` · `npm run ios` ·
`npm test` · `npx tsc --noEmit`

## Try the offline flow

1. On **Today's visits**, turn on **Simulate no signal**.
2. Log a visit (bottom tab → shop name, outcome, note, optional photo → Save).
   It appears immediately as **Pending sync**, saved on the device.
3. Restart the app (close/reopen, or refresh the web page). The visit is
   still there, still pending.
4. Turn **Simulate no signal** off. The visit syncs automatically and its
   badge flips to **✓ Synced**. **Sync now** (or pull-to-refresh) forces an
   immediate retry.

## How it works

The one rule everything hangs off: **persist first, network second.**
`useVisits.addVisit` writes the visit to AsyncStorage before attempting
sync, and every sync outcome is written back immediately (per visit, not
just at the end of a batch), so being killed at any moment loses nothing.

- `src/storage.ts` — visits in AsyncStorage (`localStorage` on web).
  Corrupt data loads as an empty list instead of crashing; a visit left
  mid-sync (`syncing`) is normalised back to `pending` on load.
- `src/sync.ts` — pure sync/retry engine (no RN imports, unit-tested):
  sequential sync in log order; on failure the visit stays `pending` with
  exponential backoff (2s → 4s → 8s …, capped at 30s) before its next
  automatic attempt.
- `src/fakeServer.ts` — local stub endpoint. It dedupes by idempotency key
  (= visit id), so the nasty case — server stored the visit but the response
  was lost — retries safely without creating a duplicate. A real backend
  would replace `transport()` with a `fetch` carrying the same key.
- `src/useVisits.ts` — wiring: load on launch → flush pending; NetInfo
  connectivity plus the on-screen "Simulate no signal" toggle; automatic
  retry when connectivity returns; a 5s timer that flushes visits whose
  backoff has elapsed.
- Photos are picked with `expo-image-picker` and stored as a compressed
  data URI so they survive restarts on every platform, including web.

Only today's visits are listed (earlier days stay on the device and are
counted in the header line, so you can see nothing was dropped).

### Project map

```
App.tsx                     header (connectivity pill) + two-tab shell
src/screens/TodayScreen.tsx today's visits, offline banner, sync now
src/screens/LogVisitScreen.tsx  shop name / outcome / note / photo form
src/components/VisitCard.tsx    visit row + sync badge
src/useVisits.ts            state, persistence ordering, auto-retry triggers
src/sync.ts                 backoff + syncPending (pure, tested)
src/fakeServer.ts           idempotent stub endpoint (tested)
src/storage.ts              AsyncStorage load/save (tested)
src/types.ts                Visit model, outcomes, today filtering
```

## Tests

```bash
npm test
```

13 Jest tests over the parts that can actually lose data: backoff growth and
cap, synced-only-after-success, failure keeps the visit pending with a
scheduled retry, due/not-due windows, forced vs. backoff-respecting sync,
idempotent retry after a lost response, one failure not blocking a batch,
mid-batch persistence callbacks, today's-visits filtering, and storage
round-trip / corrupt-data / mid-sync normalisation.

## What I'd do next

**The one thing I'd change first: replace AsyncStorage + base64 photos with
a real outbox.** As soon as photos get big or visit history grows,
AsyncStorage's size limits and base64-in-JSON storage become the problem.
I'd move visits to SQLite (`expo-sqlite`) with photo files on disk and a
proper outbox row per visit — the sync engine in `src/sync.ts` would barely
change, since it already works on plain `Visit` objects.

After that, in order:

1. **Real endpoint** — authenticated `POST /visits` with the idempotency
   key, and a server-side dedupe window; acknowledge with a server id.
2. **Background sync** — `expo-background-fetch` / WorkManager so retries
   continue with the app closed (today the retry timer only runs while the
   app is open).
3. **Housekeeping** — archive or delete visits some days after confirmed
   sync, edit/delete a just-logged visit, and a "this week" view.
4. **Hardening** — encrypted storage for notes/photos, conflict policy if a
   visit is edited on two devices, and an end-to-end test driving the
   offline → restart → online flow.

## Known limitations (honest list)

- The "server" is an in-memory stub per app launch; by design it resets on
  restart. Only the device-side copy is durable — which is the point.
- Retry timers run only while the app is in use; there is no background
  fetch yet.
- Photo data URIs inflate AsyncStorage usage; fine for this demo, replaced
  by files in the SQLite move above.
