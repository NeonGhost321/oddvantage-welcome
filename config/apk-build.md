# APK Build (installable bundle)

## Prepared in this workspace
- Web build: `npm run build` (output `.output/`)
- App icon source (ODD mark): `public/odd-mark.png`
- PWA icons/manifest: `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/manifest.webmanifest`
- Capacitor config scaffold: `capacitor.config.ts` (appId `app.oddvantage.mobile`)

## Blocker (VERIFIED in this environment)
- Present: java, javac, aapt2, apksigner, d8, node/npm.
- Missing: Android SDK, Gradle, android.jar/framework.jar, Bubblewrap, Capacitor CLI/packages.
Result: cannot compile/sign an installable APK locally here.

## Build on an Android-SDK machine/CI
```sh
npm install
npm install -D @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
# Replace android/app/src/main/res/mipmap-*/ic_launcher*.png with ODD mark exports
cd android
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

For release: configure keystore, then `./gradlew assembleRelease` / `bundleRelease`.
