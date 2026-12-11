# AURELIS — The Residences
A fictional luxury property explorer built with Next.js, React Three Fiber, Three.js, Bun and Elysia. All geometry is original procedural geometry; no external models, textures or panorama assets are used. The room tour is a real-time 3D interior, not a photographic panorama. Apartment layouts are conceptual diagrams, not architectural drawings.

## Local setup
Install Node.js 22+ and Bun. In frontend, run `npm install`, copy `.env.example` to `.env.local`, then `npm run dev`. In backend, run `bun install`, copy `.env.example` to `.env`, fill the SMTP settings, then `bun run dev`. Visit http://localhost:3000.

## Email
Enable two-step verification on a Gmail account and generate an app password at https://myaccount.google.com/apppasswords. Set SMTP_USER to the Gmail address, SMTP_PASS to the app password, BOOKING_TO to the receiving address. Never commit these values. The browser sends JSON to POST /book; Elysia validates the payload and Nodemailer sends a plain-text email over TLS SMTP. A success response is returned only after SMTP accepts the message. The demo uses a process-local global rate limit; production should use durable per-client limits and bot protection. Optional visitor confirmation is controlled by CONFIRMATION_EMAIL.

## Deployment
Push the root to a public GitHub repository. Import it in Vercel with root directory frontend and set NEXT_PUBLIC_API_URL to the deployed API HTTPS URL. Deploy backend on a Bun-compatible host with root backend, install command `bun install`, start command `bun run start`, and the environment variables above. Choose a host permitting outbound SMTP port 465. Set FRONTEND_URL to the exact Vercel origin (no trailing slash). Redeploy if environment variables change. Check /health, then submit a booking and verify receipt in the destination inbox.

## Architecture
The client keeps tower, level, unit, lighting and navigation state in React. Three.js renders procedural towers and interior rooms. The backend is stateless apart from a basic rate limit and has no database. No secret is exposed to the browser.

## Verification checklist
Orbit both towers, select floors by clicking or slider, inspect each unit, open a plan, drag in both rooms, switch lighting, test mobile layout, submit a valid booking, confirm actual email receipt, test invalid payloads and missing SMTP configuration. Build with `npm run build` before submitting. This package has not been browser-tested or deployed in its generation environment.

## Deployment-ready package notes
The updated version adds balcony detailing, a furnished SVG conceptual apartment plan, fixed-position first-person 360-degree room viewing, Docker deployment and optional confirmation emails. Set `CONFIRMATION_EMAIL=true` to enable visitor confirmation after testing; confirmation failure does not invalidate a successful booking. The public demo has a global in-memory rate limit; add CAPTCHA and durable per-client limits before commercial use. No camera interpolation is implemented. The floor layouts and inventory are fictional and illustrative.

### Railway + Vercel deployment
1. Create a public GitHub repository and push this directory (not its parent). Never add real .env files.
2. Create a Railway service from the repository, set its root directory to `/backend`, and use the included Dockerfile. Select a hosting plan that permits outbound SMTP to Gmail port 465; SMTP availability varies by provider and plan. Generate a public HTTPS domain. Set SMTP_USER, SMTP_PASS, BOOKING_TO, and CONFIRMATION_EMAIL. Set FRONTEND_URL after deploying the frontend. PORT can be supplied by the platform.
3. Import the same repository in Vercel, select Next.js and root directory `frontend`. Set NEXT_PUBLIC_API_URL to the backend HTTPS origin without a trailing slash. Deploy.
4. Set FRONTEND_URL on the backend to the exact Vercel HTTPS origin and redeploy the backend. Test /health and a real booking. Verify both inboxes if confirmation is enabled.
5. If SMTP fails, check hosting outbound port access, Gmail two-step verification, app password and backend logs. Do not submit until email is received.

### Walkthrough outline (5–7 minutes)
Introduce the fictional brand; orbit the towers and switch lighting; select a floor and inspect units; open a furnished plan; demonstrate both first-person room tours; submit a booking and show receipt with personal details hidden; explain React state, procedural Three.js geometry, Elysia validation, SMTP and environment variables; show mobile view and deployment.

### Verification status
Backend JavaScript syntax checked with Node. Dependency installation and browser/build tests could not be completed in the packaging environment because dependencies were unavailable in the offline cache. No deployment or SMTP delivery has been verified. Run the local tests above before submission.

## Signature edition changes
Includes premium tower geometry, floor hover selection, camera presets with interpolation, availability filter, furnished conceptual plans and enhanced procedural interiors. Booking responses now include a random reference and pending status; the frontend displays a receipt and reports whether the acknowledgement email was sent. This is a request acknowledgement, not automatic appointment approval. No admin dashboard or persistent booking database is included; staff confirm appointments manually by replying to the visitor. Set CONFIRMATION_EMAIL=true to enable acknowledgements. The older notes about camera interpolation are superseded. Browser and SMTP tests remain required.

## Administrator dashboard (v5)
Create a MongoDB Atlas cluster, database user and network access rule for your backend host. Set MONGODB_URI to its connection string (database used: aurelis). Set ADMIN_EMAIL, ADMIN_PASSWORD (at least 12 characters) and JWT_SECRET (at least 32 random characters) in backend/.env or hosting secrets. Never expose these in frontend variables. Run bun install again. Visit /admin on the frontend, sign in, then confirm/reject pending requests. Times are IST. JWT expires after one hour; sign out and sign in again. Tokens are held in memory. Existing emailed requests are not imported. Booking records are saved even if SMTP fails; dashboard flags failed administrator notifications. Decision emails can be retried; SMTP acceptance does not guarantee inbox delivery. A crash between SMTP acceptance and database update or concurrent retry may cause duplicate mail. Rate limits are in-memory and global; production should use shared rate limiting and a durable email outbox. Dashboard lists latest 200 bookings. No automatic slot conflict prevention. Verify both emails before submitting.
