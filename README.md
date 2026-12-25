# ✦ Brikday — Habits, Savings and Side Projects

**Build your life, brick by brick. Brikday keeps your daily habits, the things you are saving for and your side projects in one neo-brutalist app for iPhone and Android. Everything stays on the phone: no account, no server, no loading spinners.**

[![Expo](https://img.shields.io/badge/Expo-SDK_58-black?style=for-the-badge&logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.88-blue?style=for-the-badge&logo=react)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Legend State](https://img.shields.io/badge/State-Legend_State_v3-FBBF24?style=for-the-badge)](https://legendapp.com/open-source/state/)
[![Reanimated](https://img.shields.io/badge/Reanimated-4.7-7c3aed?style=for-the-badge)](https://docs.swmansion.com/react-native-reanimated/)
[![MMKV](https://img.shields.io/badge/Storage-MMKV_v4-4ADE80?style=for-the-badge)](https://github.com/mrousavy/react-native-mmkv)

---

![Brikday's screens standing behind a brick wall](https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-cover.png)

*Every finished habit lays a brick. The person and the numbers in these screenshots are made up.*

---

## 📋 Table of Contents

- [Screenshots](#-screenshots)
- [Key Features](#-key-features)
- [How Streaks Work](#-how-streaks-work)
- [Tech Stack](#️-tech-stack)
- [Architecture Overview](#️-architecture-overview)
- [Project Structure](#-project-structure)
- [Screens](#-screens)
- [Getting Started](#-getting-started)
- [Design System](#-design-system)
- [Data and Privacy](#-data-and-privacy)

---

## 📸 Screenshots

### ✅ Habits

| Today | Welcome | Pick your habits |
| :---: | :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-habits.png" alt="Today's habits by category under a wall of bricks" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-onboarding.png" alt="The first onboarding page" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-onboarding-habits.png" alt="Starter habits to choose from" width="260"> |
| *Tap a habit and a brick drops onto the wall. Any habit can carry a note for the day.* | *Five short pages set up your name, habits, theme and reminder.* | *Start from a list of ready-made habits, or write your own.* |

### 💵 Savings

| Goals | History | Simulate |
| :---: | :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-savings.png" alt="Four savings goals with progress bars" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-goal.png" alt="Every amount saved towards a goal" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-simulate.png" alt="The projected date for reaching a goal" width="260"> |
| *Save first, buy later.* | *Each amount remembers where it came from.* | *Move the sliders to see the date you get there.* |

### 📊 Analytics

| Week | Month | Year |
| :---: | :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-week.png" alt="Completion rates for each day of the week" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-month.png" alt="A month calendar coloured by completion" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-year.png" alt="A heatmap of the year with insights below it" width="260"> |
| *Share the week as a picture.* | *A calendar, then a breakdown for each habit.* | *The year as a heatmap, with insights from the last 30 days.* |

### 🧱 Projects, settings and dark mode

| Projects | Settings | Dark mode |
| :---: | :---: | :---: |
| <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-projects.png" alt="An ignored project above the active ones" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-settings.png" alt="Profile, appearance and currency settings" width="260"> | <img src="https://cdn.jsdelivr.net/gh/Priyanshu0007/CDN@8dc4cd6808a5db5b0f890c70c31339bd6c0d8ac0/brikday/brikday-dark.png" alt="The habits screen in dark mode" width="260"> |
| *Projects you ignore move to the top, in red.* | *Theme, currency, reminders and your data.* | *Charcoal surfaces, the same hard shadows.* |

---

## 🚀 Key Features

- **A wall for every day**: each finished habit lays a brick, from the bottom up. Finish them all for confetti.
- **Flexible schedules**: every day, every other day, or only the weekdays you choose, grouped by category.
- **Savings goals**: log each amount with its source and a comment, in dollars, rupees, pounds, euros or yen.
- **Savings simulator**: pick a weekly amount and an interest rate to see when you reach the target.
- **Side projects**: split a project into milestones, and mark the ones you are ignoring so they nag you.
- **Analytics**: week, month and year views. Tap any day to see what you did.
- **Insights**: your strongest day, a habit that is slipping, when you get things done, and your longest running habit.
- **Reminders**: a morning reminder and an evening recap at the times you pick, and a warning at 21:30 when your streak is at risk.
- **Haptics everywhere**: bricks land with a thud, and buttons press into their own shadow.
- **Light and dark**: follows the phone, or your choice in Settings.

---

## 🔥 How Streaks Work

A streak counts the days in a row on which you finished **every** scheduled habit.

- Today counts once it is complete, and never breaks the streak before it is over.
- Days with nothing scheduled are skipped.
- A scheduled day on which you did not open the app breaks the streak.
- Changing or deleting a habit does not rewrite the past: every day keeps its own list.

---

## 🛠️ Tech Stack

### Core Framework

| Technology | Version | Role |
|------------|---------|------|
| [Expo](https://expo.dev) | `SDK 58` | Development builds, native modules, prebuild |
| [React Native](https://reactnative.dev) | `0.88` | Mobile UI library |
| [React](https://react.dev) | `19.3` | UI library, with the React Compiler on |
| TypeScript | `6.x` | Strict typing |
| [Expo Router](https://docs.expo.dev/router/introduction/) | `58` | File-based, typed routes |

### Interface & Motion

| Technology | Version | Role |
|------------|---------|------|
| [Unistyles](https://www.unistyl.es) | `3.9` | Themes and stylesheets |
| [Reanimated](https://docs.swmansion.com/react-native-reanimated/) | `4.7` | Falling bricks, sliders and confetti |
| [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) | `3.3` | The simulator's sliders |
| [Pressto](https://github.com/enzomanuelmangano/pressto) | `0.8` | Buttons and cards that press into their shadow |
| [Pulsar](https://github.com/software-mansion/pulsar) | `1.7` | Haptic feedback |
| [True Sheet](https://github.com/lodev09/react-native-true-sheet) | `4.2` | Native bottom sheets |
| [Pager View](https://github.com/callstack/react-native-pager-view) | `9.0` | Swiping through onboarding and goal pages |

### State & Storage

| Technology | Version | Role |
|------------|---------|------|
| [Legend State](https://legendapp.com/open-source/state/) | `3.0 beta` | Observable state, saved as it changes |
| [MMKV](https://github.com/mrousavy/react-native-mmkv) | `4.3` | Fast, synchronous storage on the phone |
| [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) | `58` | Local reminders |

---

## 🏗️ Architecture Overview

```
     ┌────────────────────────────────────────────────┐
     │                    Screens                     │
     │   Habits · Savings · Projects · Analytics      │
     └───────┬────────────────────────────────▲───────┘
             │ appActions                     │ observer + .get()
             ▼                                │
     ┌────────────────────────────────────────┴───────┐
     │              Legend State observables          │
     │   habitTemplates$ · vaultState$ · todayLog$ …  │
     └───────┬────────────────────────────────┬───────┘
             │ sync plugin                    │ one key per day
             ▼                                ▼
     ┌────────────────────────────────────────────────┐
     │                MMKV, on the phone              │
     │   habits, goals, settings     log:2026-12-26   │
     └────────────────────────────────────────────────┘
```

### Key Architectural Decisions

- **One place for changes**: components read observables, but every mutation goes through `appActions` in `src/state/actions.ts`.
- **A log for every day**: starting a day copies the scheduled habits into its own record, so later edits leave history alone.
- **Two ways of saving**: habits, goals and settings are saved by Legend State's sync plugin. Daily logs are written to MMKV under their date, so the app only loads the days it needs.
- **Sample data stays deleted**: the first launch shows sample goals and projects. They are set once, not merged with saved data, so they do not come back.
- **Local dates**: days follow the phone's own time zone, and the app moves on to the new day if it is open at midnight.

---

## 📁 Project Structure

```
src/
├── app/                      # Routes only (Expo Router)
│   ├── _layout.tsx           # Fonts, theme, splash screen, startup work
│   ├── index.tsx             # Onboarding, login or the four tabs
│   ├── editor.tsx            # Add and edit habits, goals and projects
│   ├── settings.tsx
│   └── vault/[id].tsx        # One savings goal
├── components/
│   ├── screens/              # Habits, analytics, projects, settings
│   │   ├── onboarding/       # The five setup pages
│   │   ├── vault/            # Goals, history and the simulator
│   │   └── entity-editor/    # The habit, goal and project forms
│   └── ui/BrickWall.tsx      # The wall on the habits screen
├── ui/                       # Design system: cards, buttons, inputs, sheets, haptics
├── state/
│   ├── actions.ts            # Every mutation, streaks and insights
│   ├── store.ts              # One import for all state
│   ├── slices/               # An observable for each feature
│   └── migration.ts          # Moves data from older versions
├── constants/                # Colours, categories, currencies
├── unistyles/                # Themes and breakpoints
└── utils/                    # Dates, savings maths, notifications
```

In the code the tabs keep their first names: `engine` is Habits, `vault` is Savings and `blueprint` is Projects.

---

## 📱 Screens

| Screen | What it does |
|--------|--------------|
| Habits | Today's habits by category, notes, and the brick wall |
| Savings | Your goals, and how far along each one is |
| Goal | Its history, the simulator, and "Add money" |
| Projects | Ignored and active projects with their milestones |
| Analytics | Week, month and year, insights, "Share week" |
| Editor | Add, change and delete habits, goals and projects |
| Settings | Profile, appearance, currency, reminders, log out |
| Onboarding | Name and avatar, first habits, theme, reminder |

---

## 💻 Getting Started

### Prerequisites

- Node.js `22.13+` or `24.3+`
- [Bun](https://bun.sh)
- Xcode for iOS, or Android Studio for Android

The app uses native modules, so it needs a development build. Expo Go will not open it.

### Installation

```bash
# Clone the repository
git clone https://github.com/Priyanshu0007/brikday.git
cd brikday

# Install dependencies
bun install

# Build and open the app
bun run ios      # or: bun run android
```

After the first build, `bun start` is enough unless native packages change.

### Scripts

| Command | Description |
|---------|-------------|
| `bun start` | Start the development server |
| `bun run ios` | Build and run on iOS |
| `bun run android` | Build and run on Android |
| `bun run test` | Run the tests |
| `bun run lint` | Run ESLint |
| `bun run format` | Format the code with Prettier |
| `bun run prebuild` | Generate the native `ios` and `android` folders |
| `bun run build:android-apk` | Build a release APK |
| `bun run build:ios-release` | Build and run a release build on iOS |

In a development build, the developer menu can reset the app, restart the current day and send a test notification.

---

## 🎨 Design System

- **Neo-brutalist**: flat surfaces, 3px black outlines and hard shadows with no blur. Pressing a button moves it into its shadow.
- **Four signals**: amber for the current choice and main buttons, green for done, red for missed or ignored, black for structure.
- **Categories in colour**: each habit category has its own tag, the same in both themes.
- **Dark mode keeps the black**: depth comes from steps of charcoal, not from light borders.
- **Type**: Space Grotesk Bold for headings, Plus Jakarta Sans for reading, Space Mono for labels and numbers.

---

## 🔒 Data and Privacy

- Habits, daily logs, goals and projects are saved on the phone with MMKV. The app has no server and sends nothing.
- Reminders are local notifications. The app asks for permission only when you turn one on.
- "Log out" puts the app behind its login screen. It deletes nothing.
- There is no sync or export yet, so removing the app removes its data.
- Data is not encrypted by the app, and there is no passcode.

---

**Built with ♥ by [Priyanshu Gupta](https://priyanshu0007.vercel.app)**

[![GitHub](https://img.shields.io/badge/GitHub-Priyanshu0007-181717?style=flat-square&logo=github)](https://github.com/Priyanshu0007)
[![Portfolio](https://img.shields.io/badge/Portfolio-Live-22c55e?style=flat-square&logo=vercel)](https://priyanshu0007.vercel.app)
