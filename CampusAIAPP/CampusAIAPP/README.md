# CampusAIAPP

AI-powered beauty and cosmetics shopping app for the academic project **"A Study of Adoption of Chatbots in Customer Services"**.

## Stack

- React Native + Expo frontend
- Node.js + Express backend
- MongoDB Community Server (local Windows service)
- Google Gemini API (optional; catalog demo mode works without a key)
- JWT authentication

## Fastest setup

1. Install MongoDB Community Server and select **Install MongoD as a Service**.
2. Run `SETUP_FIRST_TIME.bat`.
3. Add a Gemini key in `backend\.env` only if you want live Gemini responses.
4. Run `START_CAMPUSAIAPP.bat`.
5. Open Expo/Expo Go.

For the full Windows instructions, read `SETUP_WINDOWS.md`.

## Manual commands

```cmd
cd backend
npm install
npm run seed
npm start
```

In a second terminal:

```cmd
cd frontend
npm install
npx expo start
```

## Backend URLs

- `http://localhost:5000/`
- `http://localhost:5000/api/health`

## Important

This version uses local MongoDB at:

`mongodb://127.0.0.1:27017/campusaiapp`

It does not require MongoDB Atlas.
