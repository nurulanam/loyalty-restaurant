# Table Club

Android café loyalty wallet. Every six paid purchases on **one item’s card** earn another of that item. No camera, ordering, ads, or invitation permissions.

## Run

Use Node 22 and `npm ci`. `npm run dev` opens the browser demo with sample balances (4/2/6); demo QR identities are local and cannot earn real rewards. `npm test` runs the stamp boundary tests.

## Build the Android pilot

1. In the `loyalbyte` Supabase project, enable **Authentication → Sign In / Providers → Anonymous Sign-Ins**. The two migrations in `supabase/migrations` were applied to this project. For a different project, apply them in order and replace the public settings in `.env.android`.
2. Run `npm run android` (do not sync a demo build). Open `android/` in Android Studio with JDK 21 and Android SDK 35, or run `cd android && ./gradlew assembleDebug`. Install `app/build/outputs/apk/debug/app-debug.apk` on a device.
3. Launch online. An anonymous signed-in member starts with zero stamps. Show the member QR to a trusted operator. Return to the wallet after a counter transaction to refresh, or relaunch.

**Pilot limits:** one anonymous membership per installation, not verified identity across phones. Clearing storage loses access. QR identifies a wallet; it does not authorize a balance change. No public cashier app is bundled.

See [architecture, counter workflow, roadmap and release tests](docs/RELEASE.md).
