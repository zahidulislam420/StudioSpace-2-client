# StudioSpace

**StudioSpace — Peer-to-Peer Creative Workspace & Studio Sharing Platform**

Discover, book, and share creative studios, with tools for hosts to manage listings and reservations.

| Resource | Link |
| --- | --- |
| Live site | `<VERCEL_URL>` |
| Server repository | `<SERVER_REPO_URL>` |

## Features

- Create, view, edit, and delete studio listings.
- Explore studios with filters that stay synchronized with the URL, plus paginated results.
- View studio details, image galleries, and reviews.
- Book studios with live price calculations.
- Prevent double-booking of time slots that are already **Confirmed**.
- Manage reservations in the host dashboard, including confirming or declining requests.
- Authenticate with BetterAuth and issue JWTs in HTTPOnly cookies.
- Switch between light and dark themes.
- Save and manage favorite studios in a wishlist.
- Download booking invoices as PDFs.
- Get toast notifications and modal feedback for important actions.
- Use the platform on mobile, tablet, and desktop with a fully responsive layout.

## Tech stack

| Area | Technologies |
| --- | --- |
| Client framework | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS, DaisyUI |
| Authentication and data | BetterAuth, MongoDB |
| API server | Express |
| UI and interaction | Swiper, react-hot-toast |
| Invoices | jsPDF |

## Local setup

### Client

1. Clone the client repository and enter its directory:

   ```bash
   git clone https://github.com/zahidulislam420/StudioSpace-2-client.git
   cd StudioSpace-2-client
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local`:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   On macOS or Linux, use `cp .env.example .env.local`.

4. Set the required values in `.env.local`. Keep private credentials out of source control.

   | Variable | Purpose |
   | --- | --- |
   | `NEXT_PUBLIC_API_URL` | Base URL of the Express API used for client requests and rewrites. |
   | `MONGODB_URI` | MongoDB connection string used by BetterAuth for authentication data. |
   | `BETTER_AUTH_SECRET` | Secret used by BetterAuth to protect authentication sessions. |
   | `BETTER_AUTH_URL` | Base URL where BetterAuth is served by this client. |
   | `JWT_SECRET` | Secret used to sign the JWT placed in the HTTPOnly cookie. |
   | `GOOGLE_CLIENT_ID` | OAuth client ID for Google sign-in. |
   | `GOOGLE_CLIENT_SECRET` | OAuth client secret for Google sign-in. |
   | `NEXT_PUBLIC_IMGBB_KEY` | ImgBB API key used by the browser for studio image uploads. |

5. Start the development server:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

### Server

The client needs the Express API running as well. Open the [server repository](<SERVER_REPO_URL>), clone it, and follow its README to install dependencies and configure its environment. Start the API using the development command defined by that repository's `package.json` (commonly `npm run dev`). Set `NEXT_PUBLIC_API_URL` in the client to the API's base URL.

## Examiner test accounts

Use the provided examiner accounts to test the host and guest experiences:

| Role | Email | Password |
| --- | --- | --- |
| Host | `<HOST_EMAIL>` | `<HOST_PASSWORD>` |
| Guest | `<GUEST_EMAIL>` | `<GUEST_PASSWORD>` |

### Test the booking flow

1. Sign in with the **Guest** account and open **Explore**.
2. Find a studio, review its gallery and details, then choose an available date and time.
3. Review the live price and submit the booking request.
4. Sign out, sign in with the **Host** account, and confirm the request from the host dashboard.
5. Return to the Guest account to verify the confirmed booking and download its PDF invoice. A confirmed time slot should no longer be bookable by another guest.
