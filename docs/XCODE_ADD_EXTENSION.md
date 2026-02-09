# Xcode: Add Call Directory Extension (checklist)

Do this **once** after you have a working React Native iOS app (e.g. created with `npx @react-native-community/cli@latest init SpamCaller`).

## 1. Merge this repo’s iOS code into your project

- Copy **all** files from this repo’s `ios/SpamCaller/` into your app’s `ios/SpamCaller/` (or equivalent main app folder), **overwriting** where they exist.
- Ensure **SpamCallerModule.swift** and **SpamCallerModule.m** are in the **main app target** (check in Xcode: select each file → Target Membership → main app checked).
- Copy the **entire** folder `ios/CallDirectoryExtension/` into your `ios/` directory (you will add it as a new target in the next step).
- Replace your `ios/Podfile` with this repo’s if you prefer (it only configures the main app target).

## 2. Add the Call Directory Extension target

1. Open **`ios/SpamCaller.xcworkspace`** in Xcode (after `pod install`).
2. **File → New → Target…**
3. Select **iOS** tab → **Call Directory Extension** → **Next**.
4. **Product Name**: `CallDirectoryExtension`.  
   **Bundle Identifier**: **`com.spamcaller.app.CallDirectoryExtension`** (must match `kCallDirectoryExtensionIdentifier` in `SpamCallerModule.swift`).
5. Click **Finish**. If prompted to activate the new scheme, choose **Activate**.
6. In the Project Navigator, **delete** the default `CallDirectoryHandler.swift` and `Info.plist` that Xcode generated inside the new extension group.
7. **Right‑click** the extension group → **Add Files to "SpamCaller"…** → select the **CallDirectoryExtension** folder from this repo (with `CallDirectoryHandler.swift` and `Info.plist`) → **Copy items if needed** → **Add**.
8. In the **CallDirectoryExtension** target’s **Build Phases → Compile Sources**, ensure **CallDirectoryHandler.swift** is listed.
9. Set **Signing & Capabilities** for the **CallDirectoryExtension** target (same Team as the main app).

## 3. Confirm extension identifier

In **SpamCallerModule.swift** you should have:

```swift
private let kCallDirectoryExtensionIdentifier = "com.spamcaller.app.CallDirectoryExtension"
```

The extension target’s **Bundle Identifier** in Xcode must be **exactly** this string.

## 4. Build and run

- Select the **main app** scheme and your **physical iPhone** as destination.
- Build and run. Then enable the app in **Settings → Phone → Call Blocking & Identification** and tap **Enable Spam Protection** in the app.
