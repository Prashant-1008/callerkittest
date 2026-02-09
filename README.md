# Spam Caller ID — Truecaller-like CallKit App (iOS)

Shows a **"Spam"** (or **"Fraud Number"**) label on the **native iPhone call screen** when receiving or making a call to known spam numbers, using **Apple CallKit** and **CXCallDirectoryExtension**. No popups, no private APIs, real device only.

---

## 1. High-level architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           iOS System (Phone app)                         │
│  When a call comes in or is placed, system asks Call Directory Extension  │
│  for identification → label appears under the number on the call UI.     │
└─────────────────────────────────────────────────────────────────────────┘
                    │
                    │ CallKit API
                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              Call Directory Extension (separate process)                  │
│  • CXCallDirectoryProvider subclass (CallDirectoryHandler.swift)         │
│  • beginRequest(with: context) → addIdentificationEntry( number, label ) │
│  • Static list: 917011175102 (7011175102) → "Spam"                       │
│  • blocking = false (identification only)                                │
└─────────────────────────────────────────────────────────────────────────┘
                    ▲
                    │ reloadExtension(withIdentifier:completion:)
                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                     Main App (React Native)                               │
│  • SpamCallerModule.reloadCallDirectory() → CXCallDirectoryManager       │
│  • "Enable Spam Protection" button triggers reload + guides user to      │
│    Settings → Phone → Call Blocking & Identification                     │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Main app**: React Native (TypeScript) + native module (Swift) that calls `CXCallDirectoryManager.sharedInstance.reloadExtension(...)`.
- **Extension**: Swift `CXCallDirectoryProvider` that in `beginRequest` adds identification entries (number + label). The system invokes the extension when it needs caller ID; the label is shown on the **native** call screen.

---

## 2. File / folder structure

```
spamtest/
├── App.tsx                          # RN root: home screen, Enable button, after-call card
├── index.js
├── app.json
├── package.json
├── tsconfig.json
├── metro.config.js
├── babel.config.js
├── src/
│   ├── components/
│   │   ├── EnableSpamButton.tsx     # "Enable Spam Protection" + Settings guidance
│   │   └── AfterCallCard.tsx        # "Possible Fraud Call Detected" card
│   └── types/
│       └── native.ts                # SpamCallerModule type + NativeModules link
├── ios/
│   ├── Podfile                      # Main app target only; extension added in Xcode
│   ├── SpamCaller/
│   │   ├── AppDelegate.swift        # RCTBridge + RCTRootView
│   │   ├── SpamCallerModule.swift   # reloadCallDirectory(), getExtensionEnabled()
│   │   ├── SpamCallerModule.m       # RCT_EXTERN_MODULE bridge
│   │   ├── Info.plist
│   │   ├── LaunchScreen.storyboard
│   │   └── main.m                   # Entry → AppDelegate
│   └── CallDirectoryExtension/
│       ├── CallDirectoryHandler.swift   # CXCallDirectoryProvider, spam list
│       └── Info.plist                   # NSExtensionPointIdentifier = call-directory
└── README.md                        # This file
```

After you run `react-native init` and add the extension in Xcode, you will also have:

- `ios/SpamCaller.xcodeproj/` (and optionally `SpamCaller.xcworkspace` after `pod install`)
- `ios/CallDirectoryExtension/` as a second target in the same project

---

## 3. Swift code (Call Directory Extension)

The extension is in **`ios/CallDirectoryExtension/CallDirectoryHandler.swift`**:

- Subclass of `CXCallDirectoryProvider`.
- In `beginRequest(with context: CXCallDirectoryExtensionContext)`:
  - **No blocking** (identification only).
  - Adds entries with `context.addIdentificationEntry(withNextSequentialPhoneNumber:label:)`.
  - Numbers **must** include country code (e.g. India 91 → `917011175102` for `7011175102`).
  - Numbers must be in **ascending order**.
- Spam list is currently a static array; you can later load from App Group / UserDefaults or JSON.

The label shown on the call screen is the string you pass (e.g. `"Spam"` or `"Fraud Number"` or `"Loan Scam"`).

---

## 4. React Native code (TypeScript)

- **`src/types/native.ts`**: Defines `SpamCallerModule` (from `NativeModules.SpamCallerModule`) with `reloadCallDirectory()` and `getExtensionEnabled()`.
- **`src/components/EnableSpamButton.tsx`**: Button "Enable Spam Protection" that:
  - Calls `SpamCallerModule.reloadCallDirectory()`.
  - Shows an alert with instructions to enable the app in **Settings → Phone → Call Blocking & Identification**.
- **`App.tsx`**: Home screen with the button, setup steps, and a demo **after-call** card: "⚠️ Possible Fraud Call Detected" (number + category). The demo card can be toggled; in a full app you’d hook this to actual call-end events.

---

## 5. Xcode configuration steps

Because the repo only contains the **source files** (no pre-built `.xcodeproj` with the extension target), do this once:

### 5.1 Create the React Native project (if not already)

From the repo root (e.g. `spamtest`), if you need a fresh RN app:

```bash
npx @react-native-community/cli@latest init SpamCaller --pm npm
```

Then copy the contents of this repo’s `ios/SpamCaller/` and `ios/CallDirectoryExtension/` over the new project’s `ios` folder (merge/replace), and replace `ios/Podfile` with the one from this repo if needed.

If you already have the `ios` folder from this repo, ensure it’s a valid React Native iOS app (with `SpamCaller.xcodeproj` and main app target). If you created the app with `init` elsewhere, merge the Swift/ObjC and extension folder as above.

### 5.2 Add the Call Directory Extension target

1. Open **`ios/SpamCaller.xcworkspace`** in Xcode (after `cd ios && pod install`).
2. **File → New → Target…**
3. Choose **iOS → Call Directory Extension** → Next.
4. **Product Name**: `CallDirectoryExtension`.  
   **Bundle Identifier**: must match what the app uses in code, e.g. **`com.spamcaller.app.CallDirectoryExtension`** (or set the same in `SpamCallerModule.swift`).
5. Finish. If Xcode asks to activate the new scheme, click **Activate**.
6. **Replace** the generated `CallDirectoryHandler.swift` and `Info.plist` with the ones from this repo’s **`ios/CallDirectoryExtension/`** (so the spam list and `beginRequest` implementation are used).
7. In the **main app target**:
   - **Signing & Capabilities**: set your Team.
   - No extra capability is required for Call Directory; the extension runs in its own process.
8. In the **CallDirectoryExtension** target:
   - **Signing & Capabilities**: same Team as the main app.
   - **Bundle Identifier**: exactly `com.spamcaller.app.CallDirectoryExtension` (or the value you use in `SpamCallerModule.swift`).

### 5.3 Extension identifier in code

In **`ios/SpamCaller/SpamCallerModule.swift`** the constant is:

```swift
private let kCallDirectoryExtensionIdentifier = "com.spamcaller.app.CallDirectoryExtension"
```

This **must** match the extension target’s **Bundle Identifier** in Xcode.

### 5.4 Info.plist (main app)

No special CallKit keys are required in the main app’s `Info.plist` for identification-only Call Directory. Optional: add a usage description if you add other features later.

---

## 6. Step-by-step testing guide

### 6.1 Run on a real iPhone

- Call Directory **does not** work in the Simulator (no real telephony). Use a **physical device**.
- Connect the iPhone, select it as the run destination, then **Run** (Cmd+R).
- Install the app and allow any prompts.

### 6.2 Enable Call Directory

1. On the iPhone: open **Settings → Phone → Call Blocking & Identification**.
2. Under **Allow These Apps To Block Calls And Provide Caller ID**, enable **Spam Caller ID** (or whatever your extension’s display name is).
3. Open your app and tap **"Enable Spam Protection"** so the app calls `reloadCallDirectory()`.

### 6.3 Test the label

- **Receive a call** from `7011175102`, or **place a call** to `7011175102`.
- On the **native iOS call screen** (the system full-screen incoming/outgoing UI), you should see the phone number with **"Spam"** (or the label you set) **below** it.
- No popup; the label is part of the system call UI.

### 6.4 Country code

The number in the extension is stored with country code: **91** (India) + **7011175102** → **917011175102**. If your test number is from another country, change the number in `CallDirectoryHandler.swift` to use that country code (e.g. US +1, UK +44).

### 6.5 Why simulator cannot fully test

- The Simulator has no real cellular/SIM or Phone app behavior for CallKit identification.
- The extension may run, but the system will not show the native call screen with the label. **Always verify on a real device.**

---

## 7. Debug checklist (if the label does not appear)

- **Extension enabled in Settings**  
  Settings → Phone → Call Blocking & Identification → your app **ON**.

- **Reload after enabling**  
  In the app, tap **"Enable Spam Protection"** after turning the app on in Settings.

- **Bundle ID match**  
  Extension target’s Bundle Identifier in Xcode **exactly** matches `kCallDirectoryExtensionIdentifier` in `SpamCallerModule.swift`.

- **Number format**  
  Use full number **with country code**, no `+` or spaces (e.g. `917011175102`). Numbers must be in **ascending order** when adding multiple entries.

- **No duplicate numbers**  
  Each phone number can appear only once in the extension (identification and blocking).

- **Real device**  
  Test on a physical iPhone; Simulator will not show the label on the call screen.

- **Extension runs**  
  Add a breakpoint or `print` in `beginRequest(with:)` and trigger a reload; confirm the extension is invoked (e.g. after "Enable Spam Protection").

- **Clean build**  
  Product → Clean Build Folder, then build and run again.

- **Reinstall app**  
  Delete the app from the device, then install and run again; re-enable in Settings and tap "Enable Spam Protection".

---

## 8. Limitations (Apple restrictions)

- **No popup during ringing** — By design; only the system call UI shows the label. No custom overlay or alert.
- **No private API** — Only public CallKit (`CXCallDirectoryProvider`, `addIdentificationEntry`, etc.).
- **Real device only** — Simulator does not support real call UI with Call Directory labels.
- **User must enable** — The user must turn on the app under **Settings → Phone → Call Blocking & Identification**; the app cannot force this.
- **Extension runs in separate process** — No direct access to React Native or app memory; use App Groups if you need to share a dynamic spam list between app and extension.
- **Identification only** — This setup does not block calls; it only adds a label. Blocking would use `addBlockingEntry` (and may have different rules in some regions).

---

## 9. Success criteria

When you:

1. Install the app on a **real iPhone**  
2. Enable the app in **Settings → Phone → Call Blocking & Identification**  
3. Tap **"Enable Spam Protection"** in the app  
4. **Receive or make** a call to **7011175102**  

Then:

- The **native iOS call screen** shows **"Spam"** (or your chosen label) **under the phone number**.

---

## 10. Quick start (after Xcode is set up)

```bash
npm install
cd ios && pod install && cd ..
npx react-native run-ios --device
```

Then on the device: enable the app in **Settings → Phone → Call Blocking & Identification**, open the app, tap **Enable Spam Protection**, and test with a call to/from **7011175102**.
