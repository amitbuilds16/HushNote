<div align="center">

<img src="./assets/icon.png" width="112" alt="HushNote icon" />

# HushNote

**A calm, offline-first tasks, notes & focus app — liquid-glass smoothness with a crisp pixel touch.**

Zero ads. Zero accounts. Zero tracking. Three curated themes (*Warm Paper*, *Sage Glass*, *Midnight Glass*).

[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Offline](https://img.shields.io/badge/Storage-100%25%20Offline-success?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-orange?style=flat-square)](#license)

[Download APK](https://github.com/amitbuilds16/HushNote/releases) · [Features](#features) · [Run Locally](#run-locally) · [Build APK](#build-android-apk)

</div>

---

## Screenshots

| Today (Midnight) | Notes (Midnight) | Focus (Midnight) | Today (Paper) |
| :---: | :---: | :---: | :---: |
| <img src="./screenshots/tasks-dark.jpg" width="210" alt="Today screen in Midnight theme" /> | <img src="./screenshots/notes-dark.jpg" width="210" alt="Notes screen in Midnight theme" /> | <img src="./screenshots/focus-dark.jpg" width="210" alt="Focus timer in Midnight theme" /> | <img src="./screenshots/tasks-light.jpg" width="210" alt="Today screen in Warm Paper theme" /> |

---

## What's New in v0.2.0

| Pixel Kitten Splash | Pixel PIN Vault | Custom Focus Timer |
| :---: | :---: | :---: |
| <img src="./screenshots/splash-kitten.jpg" width="220" alt="Animated pixel kitten launch splash" /> | <img src="./screenshots/pin-vault.jpg" width="220" alt="Pixel-aesthetic PIN dialer for hidden notes" /> | <img src="./screenshots/custom-timer.jpg" width="220" alt="Custom Focus Timer with presets and stepper" /> |

- **Custom Focus Timer** — Switch to **Custom** alongside `Focus · 25m` and `Break · 5m` to pick quick presets (`15m`, `30m`, `45m`, `60m`, `90m`), step by `−5`/`+5`, or type any duration (`1–180` min).
- **Edit Tasks** — Tap the pencil icon on any task to edit its text or move it to a different domain.
- **Custom Domains** — Tap **`+ New`** next to your domain pills to create custom categories with 6 theme-matched colors across Tasks and Notes (long-press a custom filter pill to remove it).
- **Hidden Notes Vault & Pixel PIN Dialer** — Lock private notes behind a 4-digit PIN using a retro pixel keypad with spring animations, wrong-PIN shake feedback, and local hashed storage.
- **Clean Fresh Start** — Starts clean with no pre-written sample tasks or notes and just the default **`Study`** domain.

---

## Features

- **Today (Tasks)** — Time-of-day pixel greeting, frosted progress card with animated fill & focus count, quick-add capsule with tags (`Study`, `Code`, `Life`), filter pills, and tactile checkboxes that switch completed tasks into a **pixel font with strikethrough**.
- **Notes** — Clean, distraction-free note cards with relative timestamps and an animated **floating sheet editor** that auto-saves locally as you type.
- **Focus Timer** — Calm Pomodoro timer (`25m` Focus / `5m` Break) with a smooth segmented toggle, circular SVG progress ring, pulsing status pill, and daily session dot tracker.
- **Liquid-Glass UI & Motion** — Floating frosted bottom dock with a spring-animated sliding pill, ambient radial light backdrop with a subtle dot grid, tactile press-scale animations, and a cute **animated pixel kitten** launch splash.
- **Haptic Feedback** — Native tactile responses via `expo-haptics` for task completion, tag/filter switches, theme cycling, tab navigation, and focus controls.
- **3 Curated Themes** — Switch anytime between **Warm Paper**, **Sage Glass**, and **Midnight Glass** with smooth transitions.
- **100% Offline & Private** — All tasks, notes, preferences, and focus counts stay on your device via `AsyncStorage`.

---

## Download APK

Grab the latest Android `.apk` from the [Releases](https://github.com/amitbuilds16/HushNote/releases) page, install it, and enjoy HushNote completely offline.

---

## Run Locally

```bash
git clone https://github.com/amitbuilds16/HushNote.git
cd HushNote
npm install
npx expo start
```

- Press **`w`** to open in the browser
- Scan the QR code with **Expo Go** on Android or iOS
- Run `npm run typecheck` to verify TypeScript types

---

## Build Android APK

HushNote is pre-configured with [`eas.json`](./eas.json) to produce a direct-installable `.apk`:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

---

## Tech Stack

- **Framework:** Expo SDK 58 + React Native 0.88 + TypeScript
- **UI & Graphics:** `react-native-svg` (icons, progress ring, ambient backdrop, pixel kitten splash)
- **Typography:** Pixelify Sans (`@expo-google-fonts/pixelify-sans`) & JetBrains Mono (`@expo-google-fonts/jetbrains-mono`)
- **Storage & Haptics:** `@react-native-async-storage/async-storage`, `expo-haptics`, `expo-splash-screen`

---

## License

MIT — Created by **Amit Kumar** ([@amitbuilds16](https://github.com/amitbuilds16)).
