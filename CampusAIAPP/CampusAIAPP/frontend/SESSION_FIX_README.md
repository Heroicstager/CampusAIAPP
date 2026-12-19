# CampusAIAPP - Stale Session Fix

The app can retain a JWT token from an older installation. If the backend JWT secret changed, Cart/Wishlist may return `Invalid or expired token`.

This version fixes that automatically:

- The app validates any saved token on startup with `/api/auth/profile`.
- A `401` response clears the saved token and user.
- Cart and Wishlist stop retrying with the expired session.
- Users can continue as a guest or log in again.

## After replacing this version

Restart Expo with a clean cache:

```powershell
npx expo start --clear
```

Restart the backend as well:

```powershell
npm start
```

You do not need to reseed MongoDB for this change.
