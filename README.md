# Chai or Coffee? ☕

Role-based office voting app. **Uncle (admin)** resets/opens voting, sees counts and names for chai & coffee, edits the times, removes people. **Everyone else** logs in and taps Yes/No for each drink.

## Deploy on Vercel
1. Push this folder to GitHub → Import in Vercel.
2. Vercel dashboard → Storage / Marketplace → add **Upstash Redis** and connect it to the project (adds the REST env vars).
3. Add env vars: `ADMIN_USERNAME` (default `uncle`), `ADMIN_PASSWORD`, `SESSION_SECRET` (long random string), `JOIN_CODE` (office code staff need to sign up).
4. Deploy. Uncle logs in with the admin name + password; staff sign up with the join code.

## Run locally
`npm install && npm run dev` (uses an in-memory store when Redis isn't configured; data resets on restart). Copy `.env.example` to `.env.local`.
