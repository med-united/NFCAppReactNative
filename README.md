<div align="center">

# NFCAppReactNative

**Read an electronic health card (eGK) with a phone and redeem e-prescriptions through CardLink. One React Native codebase for iOS and Android.**

![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-555555)
![React Native](https://img.shields.io/badge/React%20Native-0.74-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-51-000020?logo=expo&logoColor=white)
![Language](https://img.shields.io/badge/language-TypeScript-3178C6?logo=typescript&logoColor=white)

<img src="docs/screenshots/1_connect.png" width="170" alt="Choose the CardLink WebSocket">
<img src="docs/screenshots/2_phone.png" width="170" alt="Verify phone number">
<img src="docs/screenshots/3_can.png" width="170" alt="Enter the CAN">
<img src="docs/screenshots/5_prescriptions.png" width="170" alt="List of prescriptions">
<img src="docs/screenshots/4_detail.png" width="170" alt="Prescription details">

</div>

## What this is

NFCAppReactNative is a reference app for the CardLink procedure of the German telematics infrastructure (TI), built with Expo and React Native. The phone acts as a contactless card reader: a CardLink service sends card commands (APDUs) over a WebSocket, the app forwards them to the eGK via NFC and returns the answers. The pharmacy system behind CardLink can then fetch the patient's open e-prescriptions, and the app displays them for redemption.

The user interface and the WebSocket communication are written once in TypeScript. Card access is native on each platform and exposed to JavaScript through a small native module.

The app is meant as a starting point for integrating CardLink into your own React Native app. It is not a finished product.

The same flow is available as native apps:

| Repository | Stack |
|---|---|
| **NFCAppReactNative** (this one) | React Native (Expo), iOS and Android |
| [NFCApp-iOS](https://github.com/med-united/NFCApp-iOS) | Swift, SwiftUI |
| [NFCApp-Android](https://github.com/med-united/NFCApp-Android) | Java, native Android |

## Demo

**iPhone**

https://github.com/user-attachments/assets/1915baf3-d04e-4553-bb2d-0589e3059e88

**Android**

https://github.com/user-attachments/assets/ddad5d7d-2dd9-4a57-bba8-725044dbf118

## How it works

```mermaid
flowchart LR
    subgraph JS["TypeScript (shared)"]
        UI["Screens<br/>expo-router"]
        WS["WebSocket context"]
    end
    subgraph Native["Native module CardlinkModule"]
        A["Android: Java<br/>gematik card reader provider"]
        I["iOS: Swift<br/>OpenHealthCardKit"]
    end
    UI --> WS
    WS <-->|"JSON messages"| CL["CardLink service"]
    UI <-->|"startCardInsertionActivity<br/>handleSendAPDU<br/>events"| Native
    Native <-->|"NFC, APDUs"| EGK["Health card"]
```

1. **Connect.** The user picks a CardLink WebSocket endpoint. A card session id (UUID) is generated for the connection.
2. **Verify the phone number.** The app sends `requestSMSCode`, the user receives a 6-digit code by SMS and the app confirms it with `confirmSMSCode`.
3. **Enter the CAN.** The 6-digit Card Access Number printed on the card is needed for the secure channel to the card.
4. **Scan the card.** The native module opens the NFC session, establishes the secure channel and reports the card data (`onEgkDataEvent`). The app sends `registerEGK`. CardLink then sends `sendAPDU` messages, which are passed to the card through `handleSendAPDU`; the answers come back as `onApduResponseEvent` and are returned as `sendAPDUResponse`.
5. **Show the prescriptions.** CardLink delivers the prescriptions over the WebSocket. They are listed with id and access code, and can be selected for redemption.

The message formats, with full examples, are documented in the [protocol reference of NFCApp-iOS](https://github.com/med-united/NFCApp-iOS/blob/main/Documentation/protocol.md).

## Getting started

### Requirements

- Node.js and npm
- A physical phone with NFC. Simulators and emulators cannot read cards, and Expo Go does not contain the native module.
- Android: the Android SDK and a JDK
- iOS: Xcode, CocoaPods and an Apple Developer Program membership (the NFC capability is not available without it)
- An eGK with NFC and its CAN
- A reachable CardLink endpoint

### Run on Android

1. Clone the project.

2. Install the project dependencies.

    ```bash
    npm install
    ```

3. Build and run the app on your connected Android device.

    ```bash
    npx --clear expo run:android
    ```

    > &#9432; If the Android SDK is not found, set `ANDROID_HOME` to its location, for example `ANDROID_HOME=$HOME/Android/Sdk npx --clear expo run:android`.

### Run on an iPhone

1. Clone the project.

2. Install the JavaScript dependencies listed in the package.json.

    ```bash
    npm install
    ```

3. Navigate to the iOS folder.

    ```bash
    cd ios
    ```

4. Install the native iOS dependencies specified in the Podfile.

    ```bash
    pod install
    ```

5. Open the .xcworkspace file (this opens Xcode and loads the project along with all its dependencies).

6. On Xcode add the _Near Field Communication Tag Reading_ capability to the project:
    
    a. Select the target.

    b. Select _Signing and Capabilities_.

    c. Choose an appropriate team and bundle identifier.

    d. Click on **+ Capability**, search for _Near Field Communication Tag Reading_ and double-click to add it. It will not appear if the user does not have an Apple Developer Program (ADP) or Apple Developer Enterprise Program (ADEP) membership.

    > &#9432; The NFC capability is only accessible to users with Apple Developer Program membership as can be seen [here](https://developer.apple.com/help/account/reference/supported-capabilities-ios#//apple_ref/doc/uid/TP40012582-CH38-SW1).

7. Open a terminal in the main directory of the project and start the Metro bundler.

    ```bash
    npx expo start
    ```

    > &#9432; The app will load JavaScript from the Metro bundler started.

8. In Xcode, choose the intented connected device, and click the &#9654; button.

### Configuration

The CardLink endpoints offered on the first screen are defined in [`src/features/cardlink/screens/websocketconnection.screen.tsx`](src/features/cardlink/screens/websocketconnection.screen.tsx). An endpoint has the form `wss://<host>:<port>/websocket/<card terminal id>`. The preset entries point to service·health test systems and local development machines; replace them with your own endpoint.

## Project layout

```
src/
├── app/                         routes (expo-router), one file per screen
├── features/cardlink/
│   ├── context/                 WebSocket connection and card session id
│   └── screens/                 connection, phone verification, CAN, card scan, prescriptions
└── shared/                      buttons, loading indicator, theme tokens
android/app/src/main/java/de/servicehealtherx/NFCAppReactNative/
├── CardlinkModule.java          native module called from JavaScript
├── CardInsertionActivity.java   NFC session
├── CardCommandHandler.java      secure channel and APDU relay
└── events/                      events sent back to JavaScript
android/project-repo/            local Maven repo with the patched gematik NFC card reader provider
ios/
├── CarlinkModule.swift          native module called from JavaScript
├── NFCScannerController.swift   NFC session, secure channel and APDU relay
└── CardReaderManager.swift
Videos/                          screen recordings of both platforms
```

### Native module

| Call or event | Direction | Purpose |
|---|---|---|
| `startCardInsertionActivity(can, cardSessionId)` | JS → native | Start the NFC session with the CAN |
| `handleSendAPDU(payload)` | JS → native | Forward a `sendAPDU` payload to the card |
| `finishCardInsertionActivity()` | JS → native | Close the card screen |
| `onEgkDataEvent` | native → JS | Card data for `registerEGK` |
| `onApduResponseEvent` | native → JS | Answer of the card for `sendAPDUResponse` |

## Third-party components

- Android: [gematik ref-CardReaderProvider-NFC-Android](https://github.com/gematik/ref-CardReaderProvider-NFC-Android) (Apache License 2.0). `SecureMessaging.java` and the AAR in `android/project-repo/` are modified versions of the gematik code.
- iOS: [OpenHealthCardKit](https://github.com/gematik/ref-OpenHealthCardKit) and [GemCommonsKit](https://github.com/gematik/ref-GemCommonsKit) by gematik (Apache License 2.0)
- JavaScript dependencies are listed in [`package.json`](package.json).

## License

No license has been chosen for this repository yet. Until a license file is added, the code is published for reading and evaluation only.

---

<div align="center">
Built by <a href="https://www.service-health.de">service·health erx GmbH</a>
</div>
