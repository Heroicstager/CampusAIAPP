# CampusAIAPP — Windows + MongoDB Community Server Setup

This package is configured to use **local MongoDB Community Server** instead of MongoDB Atlas. That means the app can run on the same Windows PC without Atlas IP whitelisting.

## 1. Install MongoDB Community Server

Run the MongoDB Windows installer.

When the installer asks about the service, select:

- **Install MongoD as a Service**
- **Run service as Network Service user**
- Keep the default data and log directories unless you have a reason to change them.

Finish the installation.

## 2. Confirm the MongoDB Windows service

Press `Win + R`, type:

`services.msc`

Look for a service named **MongoDB** (or **MongoDB Server** depending on the installer). Its status should be **Running**.

You can also run the included `START_MONGODB.bat` file. If Windows refuses to start the service, right-click the BAT file and use **Run as administrator** once.

## 3. MongoDB connection used by this project

The backend `.env` is already configured for:

`mongodb://127.0.0.1:27017/campusaiapp`

No Atlas password is required.

## 4. First-time project setup

From the CampusAIAPP folder, double-click:

`SETUP_FIRST_TIME.bat`

It will:

1. Check/start the MongoDB Windows service.
2. Run `npm install` in the backend.
3. Run `npm run seed` and insert the beauty product catalog.
4. Run `npm install` in the frontend.

### Manual version

Open Command Prompt in the project folder and run:

```cmd
cd backend
npm install
npm run seed
npm start
```

Then open another Command Prompt:

```cmd
cd frontend
npm install
npx expo start
```

## 5. Start the app after first setup

The easiest method is:

`START_CAMPUSAIAPP.bat`

It checks MongoDB and opens two windows:

- Backend: `http://localhost:5000`
- Expo frontend: Metro/Expo developer server

## 6. Test the backend

Open this in your browser:

`http://localhost:5000/`

Then:

`http://localhost:5000/api/health`

The health response should show `status: "ok"`.

## 7. Open the mobile app

### Android Emulator

Run Expo and press:

`a`

The frontend is configured to call:

`http://10.0.2.2:5000/api`

### Physical Android phone

Your phone and Windows PC must be on the same Wi-Fi network.

Find your PC IPv4 address:

```cmd
ipconfig
```

Find the **IPv4 Address** under your active Wi-Fi/Ethernet adapter, for example:

`192.168.1.10`

Then edit:

`frontend\utils\constants.js`

and change the Android URL from:

`http://10.0.2.2:5000/api`

to:

`http://192.168.1.10:5000/api`

Replace the example IP with your real IPv4 address.

Start Expo again and scan the QR code using Expo Go.

## 8. Gemini AI key (optional)

The app works without a Gemini key using catalog-based demo responses.

For the full Gemini-powered chatbot, edit:

`backend\.env`

and set:

```env
GEMINI_API_KEY=YOUR_KEY_HERE
GEMINI_MODEL=gemini-2.5-flash
```

Do not put the API key in the React Native frontend.

## 9. If products are empty

Run:

```cmd
cd backend
npm run seed
```

The seed script clears the local product collection and inserts the included catalog again.

## 10. If `npm` is not recognized

Install Node.js and reopen Command Prompt/PowerShell.

Check:

```cmd
node --version
npm --version
```

## 11. If MongoDB does not connect

Check the Windows service first:

```cmd
sc query MongoDB
```

If it is stopped:

```cmd
net start MongoDB
```

If the service name is `MongoDB Server`, use:

```cmd
net start "MongoDB Server"
```

Then run:

```cmd
cd backend
npm run seed
```

## 12. Security note

This ZIP intentionally does **not** contain any real MongoDB password or Gemini API key. Put your own Gemini key in `backend\.env` on your machine if you want the live AI mode.
