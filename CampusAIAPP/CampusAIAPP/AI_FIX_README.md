# CampusAIAPP AI Chat

The chat endpoint now always returns a useful response.

- With a valid `GEMINI_API_KEY`, the backend uses Gemini (`GEMINI_MODEL`).
- With no key, an invalid key, quota/rate-limit failure, or another Gemini error, the backend falls back to a catalog-aware assistant response.
- The fallback uses the real MongoDB catalog and includes matching product cards.
- The UI no longer converts a successful fallback into the old “CampusAI is temporarily unavailable” message.

Run `backend/TEST_AI.bat` while the backend is running to test the endpoint locally.
