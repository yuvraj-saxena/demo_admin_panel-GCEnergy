# Battery passport prototype (part 1). Sample data only.

## Run locally (Node 20.9+)
1. Create a Neon project. Copy `.env.example` to `.env` and fill it in.
2. `npm install`
3. `npm run db:push`
4. `npm run db:seed`
5. `npm run dev`, then open http://localhost:3000

## Deploy to Vercel
1. Push to a private GitHub repo and import it in Vercel.
2. Add DATABASE_URL, DIRECT_URL, AUTH_SECRET and APP_URL (your production URL, not localhost).
3. Deploy. The database is already set up if you used the same Neon project.

## Test it
- Wrong password five times locks the account for 15 minutes.
- Visiting /batteries while signed out goes to /login.
- Duplicate serial numbers and product names are rejected.
- The public page shows no staff emails or locations.
- Scanning needs the deployed URL: a phone cannot open your laptop's localhost.
