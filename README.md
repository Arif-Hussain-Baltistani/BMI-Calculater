# BMI Health Pro — React Native & Expo

A modern, high-performance Body Mass Index (BMI) calculator and health analytics mobile application built with **React Native** and **Expo**.

---

## 🌟 Key Features

1. **Dual Unit Measurement System**:
   - **Metric**: Height in centimeters (`cm`), weight in kilograms (`kg`).
   - **Imperial**: Height in feet & inches (`ft`/`in`), weight in pounds (`lbs`).
   - Automatic bi-directional conversions with instant live feedback.

2. **Interactive Controls & Input**:
   - **Gender Selection**: Male / Female cards with Mifflin-St Jeor BMR offset calculation.
   - **Height Selector**: Direct numeric text input, quick ±1 and ±5 cm adjustment buttons, and real-time feet/inch approximation.
   - **Weight & Age Steppers**: Ergonomic increment/decrement controls with direct input capability.

3. **Visual BMI Spectrum Gauge**:
   - Visual colored spectrum bar across all standard categories:
     - 🟦 **Underweight** (< 18.5)
     - 🟩 **Normal weight** (18.5 – 24.9)
     - 🟨 **Overweight** (25.0 – 29.9)
     - 🟧 **Obese Class I** (30.0 – 34.9)
     - 🟥 **Obese Class II & III** (35.0+)
   - Floating pointer indicating exactly where the user's BMI lands.

4. **In-Depth Health & Calorie Blueprint**:
   - **Healthy Weight Range**: Automatically computes the ideal min and max weight for the user's specific height.
   - **Target Weight Difference**: Suggests the exact amount of weight to gain or lose to reach the healthy BMI threshold.
   - **Basal Metabolic Rate (BMR)**: Computed via the scientifically validated **Mifflin-St Jeor** equation.
   - **Daily Calorie Needs**: Interactive activity level selector (Sedentary, Light, Moderate, Very Active) calculating maintenance calories.
   - **Tailored Health & Nutrition Advice**: Category-specific dietary, lifestyle, and exercise tips.

5. **Calculation History & Persistence**:
   - Uses `@react-native-async-storage/async-storage` for local on-device persistence.
   - Review past calculation logs with timestamps, category tags, and input parameters.
   - Tap any record to inspect or reload it into the calculator.
   - Individual deletion or one-tap "Clear All" with confirmation dialogs.

6. **WHO Reference Health Guide**:
   - Built-in educational guide detailing World Health Organization classification thresholds.
   - Overview of BMI limitations (muscle mass density, bone structure, athlete considerations, and visceral fat).
   - Practical daily wellness tips for nutrition, hydration, exercise, and sleep.

---

## 🚀 Running the App & Backend

### 1. Start the Backend Server
```bash
npm run backend
```
The Express REST API listens on `http://0.0.0.0:4000` by default (override with `PORT=4000`).

Run backend tests:
```bash
npm run backend:test
```

### 2. Start the Expo Dev Server
```bash
npx expo start
```

### 3. Run on Target Platforms
- **Android**: Scan the terminal QR code using the **Expo Go** app on your Android device, or press `a` to launch an Android Emulator.
- **iOS**: Scan the QR code using the iOS Camera app to open in **Expo Go**, or press `i` to launch in the iOS Simulator.
- **Web**: Press `w` in the terminal to open the app directly in your web browser, or run:
  ```bash
  npx expo start --web
  ```

> **Offline-First Sync**: If the backend server is offline, the app seamlessly saves records locally in `AsyncStorage` and syncs them automatically when the backend becomes reachable (or via the **API / Local** status pill in the header).

---

## 🌐 Backend REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health, uptime, and record count |
| `POST` | `/api/bmi/calculate` | Validate metrics and compute BMI, BMR, ideal weight, calories, and tips |
| `GET` | `/api/bmi/records` | Fetch saved records (`?gender=`, `?limit=`) and aggregate stats |
| `GET` | `/api/bmi/stats` | Fetch summary statistics (average, latest, min, max, trend delta) |
| `POST` | `/api/bmi/records` | Validate, compute authoritative BMI/BMR, and persist a record |
| `POST` | `/api/bmi/records/sync` | Merge and deduplicate offline-queued client records |
| `DELETE` | `/api/bmi/records/:id` | Delete a specific record |
| `DELETE` | `/api/bmi/records` | Clear all saved records |

---

## 📁 Project Architecture

```
BMI/
├── App.js                         # Root application with safe areas, tabs, and state
├── app.json                       # Expo application configuration
├── package.json                   # Frontend dependencies and convenience scripts
├── backend/
│   ├── package.json               # Express backend dependencies and test scripts
│   ├── src/
│   │   ├── app.js                 # Express app factory with CORS & error handling
│   │   ├── server.js              # HTTP server entrypoint (port 4000)
│   │   ├── routes/bmiRoutes.js    # REST API routes for calculation, records & stats
│   │   ├── storage/fileStore.js   # Atomic JSON-file persistence store
│   │   └── utils/bmiLogic.js      # Server-side validation, BMI/BMR & stats logic
│   └── tests/
│       └── bmiBackend.test.js     # Automated API & persistence integration tests
└── src/
    ├── constants/
    │   └── theme.js               # Dark-mode color palette, typography & sizes
    ├── utils/
    │   └── bmiCalculator.js       # WHO categories, BMR, calorie, & unit formulas
    ├── services/
    │   ├── apiClient.js           # Cross-platform REST client & server URL settings
    │   └── storageService.js      # Online backend sync + offline AsyncStorage fallback
    └── components/
        ├── Header.js              # Top navigation bar, API status pill & tab switcher
        ├── BackendSettingsModal.js# Configure & test backend server URL and sync
        ├── UnitToggle.js          # Metric / Imperial segmented switch
        ├── GenderSelector.js      # Male / Female card components
        ├── HeightCard.js          # Interactive height card with steppers and conversions
        ├── WeightCard.js          # Weight stepper and direct input
        ├── AgeCard.js             # Age stepper and direct input
        ├── BMIGauge.js            # Visual color spectrum bar and dynamic pointer
        ├── ResultModal.js         # Full-screen modal with BMR, calories, & recommendations
        ├── HistoryList.js         # Saved calculation records, stats & offline sync bar
        └── HealthGuideView.js     # WHO guide, BMI formula explanation, & lifestyle advice
```
