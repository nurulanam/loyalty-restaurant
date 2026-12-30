# Table Club

Android café loyalty wallet. Every six paid purchases on **one item’s card** earn another of that item. No camera, ordering, ads, or invitation permissions.

## First device test: Ubuntu + USB

1. Install Node 22, JDK 21, Android SDK Platform 35 and Build Tools 35.0.0 (Android Studio SDK Manager). Set `ANDROID_HOME` to your SDK directory and `JAVA_HOME` to your JDK. Install USB tooling with `sudo apt install adb android-sdk-platform-tools-common`.
2. Enable Developer options and **USB debugging** on your phone. Connect one phone with a data cable, unlock it and approve the USB debugging prompt. `adb devices -l` should show `device` rather than `unauthorized` or `no permissions`. For permission errors, check Ubuntu plugdev membership/udev rules, log in again and reconnect.
3. From this checkout run `npm ci` once, then `npm run test:usb`. Re-run the latter after edits. It tests the wallet, bundles the **offline practice** UI, runs Android unit tests, installs and launches the debug APK. Internet is needed on the computer for the initial dependency downloads, not on the phone.
4. Check the three photo cards (4/6 cappuccino, 2/6 croissant, 6/6 matcha), filter for Reward ready, then open the matcha card and its practice QR. Repeat in airplane mode. The practice package installs alongside the real wallet without changing its membership.

For a real backend test use `npm run android` before building the normal package. When live sign-in or balance loading fails, the fixed menu remains browsable; real stamps and QR stay unavailable until retry succeeds. Check network connectivity and anonymous sign-in configuration rather than treating sample balances as real purchases.

## Download the Android pilot

[Download Table-Club.apk](https://github.com/nurulanam/loyalty-restaurant/releases/latest/download/Table-Club.apk) · [Release history and SHA-256 checksums](https://github.com/nurulanam/loyalty-restaurant/releases)

The link becomes available after the first successful **Test and release Android pilot** workflow on `main`. Open it on an Android test phone and allow installation from your browser if prompted. This is a debug-signed pilot, not a Play Store release. Use test balances: CI runners use temporary signing keys, so a later APK may not update in place. Uninstalling loses the anonymous membership.

Pull requests build and test the APK without publishing a release. Merging to `main` publishes the tested APK as a release asset. To rebuild manually, use **Actions → Test and release Android pilot → Run workflow → main**. Publication requires GitHub Actions to be allowed to write repository contents.

## Run

Use Node 22 and `npm ci`. `npm run dev` opens the browser demo with sample balances (4/2/6); demo QR identities are local and cannot earn real rewards. `npm test` runs the stamp boundary tests.

## Build the Android pilot

1. In the `loyalbyte` Supabase project, enable **Authentication → Sign In / Providers → Anonymous Sign-Ins**. The two migrations in `supabase/migrations` were applied to this project. For a different project, apply them in order and replace the public settings in `.env.android`.
2. Run `npm run android` (do not sync a demo build). Open `android/` in Android Studio with JDK 21 and Android SDK 35, or run `cd android && ./gradlew assembleDebug`. Install `app/build/outputs/apk/debug/app-debug.apk` on a device.
3. Launch online. An anonymous signed-in member starts with zero stamps. Show the member QR to a trusted operator. Return to the wallet after a counter transaction to refresh, or relaunch.

**Pilot limits:** one anonymous membership per installation, not verified identity across phones. Clearing storage loses access. QR identifies a wallet; it does not authorize a balance change. No public cashier app is bundled.

See [architecture, counter workflow, roadmap and release tests](docs/RELEASE.md).

[Café menu, WooCommerce theme and checkout setup](docs/COMMERCE.md)
