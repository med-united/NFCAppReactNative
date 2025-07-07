# NFCAppReactNative

## Table of Contents
- [NFCAppReactNative](#nfcappreactnative)
  - [Table of Contents](#table-of-contents)
  - [Introduction](#introduction)
  - [Steps to run the app in an Android](#steps-to-run-the-app-in-an-android)
  - [Steps to run the app in an iPhone](#steps-to-run-the-app-in-an-iphone)

## Introduction

This repository implements an Expo-managed React Native application that uses the NFC capabilities of the phone to establish communication between electronic health cards (eGK) and [Cardlink](https://github.com/med-united/virtual-nfc-card-terminal) allowing users to see the prescriptions on their cards and order their medication.

### Execution flow in iPhone

https://github.com/user-attachments/assets/1915baf3-d04e-4553-bb2d-0589e3059e88

### Execution flow in Android phone

https://github.com/user-attachments/assets/ddad5d7d-2dd9-4a57-bba8-725044dbf118

## Steps to run the app in an Android

1. Clone the project.

2. Install the project dependencies.

    ```bash
    npm install
    ```

3. Build and run the app on your connected Android device.

    ```bash
    npx --clear expo run:android
    ANDROID_HOME=/home/manuel/Android/Sdk npx --clear expo run:android
    ```

## Steps to run the app in an iPhone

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
