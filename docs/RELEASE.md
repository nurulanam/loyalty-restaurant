# Table Club · pilot release handbook

## Architecture and boundaries

Android Activity → Capacitor system WebView → wallet UI (`src/main.js`) → repository (`src/data.js`) → Supabase Auth and PostgREST. The repository returns `{id, counts}`; balances are keyed in storage by member and immutable item ID (0 cappuccino, 1 croissant, 2 matcha). Keep this contract when migrating to a backend. `src/progress.mjs` projects unspent stamps into visible marks and available rewards; earning beyond six retains the excess. Web preview deliberately uses a separate fixture adapter, never a fallback after live errors.

Only Wallet ships. Home and Invitations have disabled entries in `src/features/routes.js`, no dead-end tabs or eagerly loaded screens. Asset budget: three local WebP photographs, selected SVGs, no video, camera SDK, map, or embedded browser engine. Motion is short and disabled under reduced-motion preferences.

## Running the pilot counter

A trusted operator verifies a paid receipt and scans the displayed UUID using a separate counter device. From the protected SQL console call `select public.counter_event('unique-receipt-line-unit', 'scanned-member-uuid'::uuid, 0::smallint, false);` replacing sample values. Use one stable receipt/line/unit identifier per paid unit. To redeem, pass a new claim receipt and `true` with the same item ID. Redemption atomically consumes six unspent stamps. Duplicate receipt IDs fail rather than credit twice. Never give customers console access or embed a service key in the APK. Production staff should use an authenticated POS integration, not direct database access.

## Verification before real purchases

- Run `npm test`, `npm run build`, `npm run android`; then assemble, install and measure APK size on an Android build host. Inspect release artifact separately from debug size.
- On two devices, create independent memberships. Decode each QR; compare before/after restart. Verify a member sees only their own wallet and cannot write receipts or balances.
- Credit five coffees, then a pastry. Confirm pastry does not complete coffee. Add sixth coffee, redeem once; simultaneous or repeated claims must not consume below zero. Retry same receipt; verify unchanged balance. Reopen wallet after each counter update.
- Test first launch offline, expired session, retry after network restoration, system back, large text, TalkBack, reduced motion, and QR readability on a dim screen. Check the browser fixture separately from live data.

## Release gates and roadmap

1. **Internal pilot:** enable anonymous sign-in, validate RLS and POS transactions, rotate provisioning credentials, verify Android device behavior. Provide staff-assisted recovery guidance; do not promise portability yet.
2. **Before public Play release:** link a recoverable membership; provide in-app and web account deletion, privacy policy, retention rules, support contact, accurate Data Safety declarations and reviewer access. Verify current Play target SDK requirements, replace template launcher art, sign an AAB with managed upload credentials and run internal testing. No payments or subscriptions in this build.
3. **Backend migration:** introduce versioned `/v1/wallet` and staff transaction endpoints behind the repository. Require cashier authentication, receipt deduplication and an audit trail. Compare API and PostgREST read results in staging before switching clients.
4. **Home:** opt in to a lightweight summary and recent visits once history and empty states are ready. **Invitations:** add revocable, expiring invitation tokens with consent, abuse limits and separate permissions. Enable each route only when its full workflow passes accessibility and integration tests.
