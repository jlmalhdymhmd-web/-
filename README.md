# JEDDAH RUN 3D (مغامرة الجري في جدة)

A 3D endless runner game inspired by Jeddah, Saudi Arabia — featuring Jeddah Corniche, King Fahd's Fountain, Historic Al-Balad, and Jeddah Tower, built with Three.js, React, TypeScript, Tailwind CSS, Firebase, and Capacitor Android.

## Developer
- **Developer / المطور:** جمال علم الهدى محمد البشير (Jamal Alam Al-Huda Mohammed Al-Bashir)
- **Nationality / الجنسية:** جمهورية السودان 🇸🇩 (Republic of Sudan)
- **Place of Birth / مكان الميلاد:** المملكة العربية السعودية 🇸🇦 (Kingdom of Saudi Arabia)
- **Role / الصفة:** مطور ومصمم اللعبة (Game Developer & Designer)

## Android APK Configuration
- **App Name:** JEDDAH RUN 3D
- **Package Name:** `com.jamal.jeddahrun3d`
- **Build System:** GitHub Actions (`.github/workflows/build-android-apk.yml`)
- **Output:** Signed Release APK (`JEDDAH-RUN-3D-v1.0.0-signed.apk`)

## How to Download the APK from GitHub Actions
1. Push this repository to GitHub (`main` or `master` branch).
2. Open the **Actions** tab in your GitHub repository.
3. Click the **Build Signed Android APK** workflow run (or trigger it manually with **Run workflow**).
4. Once complete, scroll down to **Artifacts** and download **JEDDAH-RUN-3D-Android-APK**.
5. Extract the ZIP and install `JEDDAH-RUN-3D-v1.0.0-signed.apk` on your Android phone.

> **Optional Custom Signing Secrets:** To sign with your own Play Store keystore, add `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` in GitHub Repository Settings → Secrets and variables → Actions. If omitted, the workflow automatically generates a valid release signing keystore.
