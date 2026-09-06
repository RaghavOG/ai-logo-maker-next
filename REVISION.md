## Project Revision Notes

### What the app does (current state)
- Logo creation wizard (`/create-logo`) collects brand info, style, colors, provider choice.
- Logo generation page (`/logogen`) generates prompt (OpenAI) and image (OpenAI DALL-E 3 or Hugging Face) then saves result.
- Dashboard (`/dashboard`) lists saved logos per user with download.
- Clerk for auth, Convex for storage and user/credits, Next.js frontend.

### Data and backend flow
1) User signs in (Clerk).
2) StyleProvider now syncs user into Convex (`api.user.syncUser`) to ensure `users` table exists (avoids “User not found” on save).
3) Prompt generation: server route `/api/generate-prompt` → OpenAI Chat Completions (JSON response).
4) Image generation: server route `/api/generate-image` → provider switch (OpenAI DALL-E 3 or Hugging Face).
5) Save logo: `saveLogo` Convex mutation stores base64, name, description, styles; decrements credits if not pro.
6) Dashboard uses `getUserLogos` Convex query to list per-user logos.

### Convex usage
- Schema (`convex/schema.ts`):
  - `users`: userId, email, name, creditsLeft, isPro, proSince; index `by_user_id`.
  - `logos`: userId, name, description, base64, createdAt, styles; index `by_user_id`.
- Mutations/queries (`convex/logo.ts`):
  - `saveLogo` inserts logo and decrements credits for non-pro.
  - `getUserLogos` lists user logos by `by_user_id`.
- User management (`convex/user.ts`):
  - `syncUser` upserts user with default credits; `getUser`, `updateUser`, `deleteUser`.
- Webhooks (`convex/http.ts`):
  - Clerk webhook handler processes user.created/updated/deleted to sync Convex users (optional safety net).

### Dev commands
- Install deps: `npm install`
- Run dev (Next + Convex dev): `npm run dev` (Next) and `npx convex dev` (if running Convex locally)
- Type check/lint: `npm run lint`
- Playwright test (mocked image/prompt): `npx playwright test tests/logogen.spec.ts`  
  - With auto dev server from config: just run the test  
  - If server already running: `set PLAYWRIGHT_NO_SERVER=1 && npx playwright test tests/logogen.spec.ts`
- Convex deploy: `npx convex deploy`
- Convex functions/test locally: `npx convex dev`

### Notes on API keys
- Use server-side env vars (no `NEXT_PUBLIC_`): `OPENAI_API_KEY`, `HUGGING_FACE_API_KEY`, `GEMINI_API_KEY`.
- Network to OpenAI must be reachable; ECONNRESET indicates network block/VPN/firewall.

### Recent fixes
- Added user auto-sync in `StyleProvider` to prevent missing user in Convex.
- Fixed provider selector type error.
- Switched to `next.config.mjs` (Next 14 requires JS/ MJS config).
- Added Playwright test for logo generation (mocked routes).

