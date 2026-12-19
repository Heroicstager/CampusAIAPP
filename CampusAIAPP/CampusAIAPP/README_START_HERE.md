# CampusAIAPP — Local MongoDB + Expo SDK 57 + AI Chat Fix

## First time
1. Install MongoDB Community Server as a Windows service and make sure the MongoDB service is running.
2. Open this folder in PowerShell/CMD.
3. Run `SETUP_AND_RUN.bat`. This installs dependencies, seeds the 23-product catalog, and aligns Expo dependencies to SDK 57.
4. Put a Gemini API key in `backend/.env` under `GEMINI_API_KEY=` only if you want live Gemini responses.

## Every time you run the app
- `START_BACKEND.bat`
- `START_PHONE.bat` for a physical Android phone on the same Wi-Fi
- `START_WEB.bat` for browser

## AI behavior
The app always answers. With a valid Gemini key it uses Gemini. If Gemini is unavailable, over quota, or no key is configured, the catalog fallback still gives a contextual answer and product recommendations instead of the old “temporarily unavailable” message.

## Database
Local MongoDB only: `mongodb://127.0.0.1:27017/campusaiapp`

## Expo compatibility
This package targets Expo SDK 57 / React Native 0.86. After extraction, `SETUP_FIRST_TIME.bat` runs `npm install` and `npx expo install --fix` to align the installed packages with the SDK. Expo SDK 57 targets React Native 0.86.

## Session/authentication fix

If Cart/Wishlist previously showed `Invalid or expired token`, this build clears stale JWT sessions automatically. Restart the app with a clean Expo cache after updating:

```powershell
npx expo start --clear
```
