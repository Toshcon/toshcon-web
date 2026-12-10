# Toshcon client web

Next.js 16 client with standard Tailwind PostCSS processing and NextAuth v5 (5.0.0-beta.32) and a Cognito-backed
Credentials provider. Uses the existing shadcn components and theme.

## Organisation workflow

Approved organisation admins can invite members from the dashboard, resend
pending invitations, and revoke them. The invitee signs up/verifies with Cognito
using the invited email, signs in, then accepts on `/invitations` or the
onboarding page. Unlinked existing users also see received invitations in their
dashboard. Acceptance adds member access without granting platform admin access
or automatically approving the user account.

Organisation approval, pending review, and rejection are displayed separately.
Rejection includes the admin's reason. Dealers can submit corrected GST
certificates to return a rejected organisation to pending review. The team UI
shows email delivery failures separately from saved invitations and offers a
resend action. Apply server migration `0003_organisation_workflows` before
running this version. Configure SES keys and the public client link origin in
the server environment; the client never receives mail credentials.

## Local setup

1. Run `npm install` in `client-web/` and `server/`.
2. Use `.env.example` as a reference for `client-web/.env.local`. A local
   `AUTH_SECRET` has been generated if no env file existed; keep it private and
   stable. For a new installation, generate it with `openssl rand -base64 32`.
3. Add Cognito settings to `server/.env`; use `client-web/.env.local` for the
   NextAuth secret, app URL, and backend URL.
   Missing backend Cognito settings return 503 when authentication is attempted. Never put secrets in `NEXT_PUBLIC_` variables.
4. From `server/`, run `npm run dev` (port 4000).
5. From `client-web/`, run `npm run dev` (port 3001). Admin uses port 3000.

The same settings are needed in the deployed environments. Use HTTPS and
the production application and backend origins in production.

## Cognito user pool and app client

All authentication screens are inside client-web. Cognito is called from the
backend through the AWS SDK; there are no hosted sign-in or logout redirects.
NextAuth's Credentials provider (named Cognito) validates credentials through
the backend and creates its encrypted session cookie.

Configure your app client in the Cognito console:

- Enable **ALLOW_USER_PASSWORD_AUTH** under authentication flows. The form uses
  Cognito `USER_PASSWORD_AUTH`. Keep token revocation enabled.
- Enable self-service sign-up and email sign-in. Prefer case-insensitive email
  usernames. Collect `email` and `name` and use email verification **codes**.
- Configure the desired password policy and email delivery.
- A confidential app client with a secret and a public client without a secret
  are both supported. Set the secret only in `server/.env` when present.
- Existing SMS, authenticator (TOTP), and email/SMS OTP sign-in challenges are
  handled locally. A new-password-required challenge is supported when Cognito
  does not require additional account attributes. Other enrollment/custom
  challenges fail closed and require support; no hosted fallback is used.
- Disable remembered-device tracking unless its enrollment flow is implemented.
  SDK token refresh uses `GetTokensFromRefreshToken`; if rotation is enabled,
  configure a retry grace period for concurrent refreshes.

Set `COGNITO_REGION`, `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID`, and (when
applicable) `COGNITO_CLIENT_SECRET` in `server/.env`. Set `CLIENT_ORIGIN` to
`http://localhost:3001`. No AWS IAM access keys are needed by these operations.

Client-web requires only `AUTH_SECRET`, `AUTH_URL`, and
`NEXT_PUBLIC_SERVER_BASE_URL`. Previous `AUTH_COGNITO_*` values can remain in the
env file but are no longer used for sign-in. A Cognito hosted domain, OAuth
callback URL, and browser-based OAuth scopes are no longer required by this app.
Use either `.env` or `.env.local`; duplicate entries in `.env.local` override
`.env`, including empty entries.

## Account flow

1. `/auth/signup`: enter name, email, and password. The backend calls Cognito
   SignUp. Passwords are sent only to Cognito, never saved in PostgreSQL or
   browser storage.
2. `/auth/verify`: confirm the emailed six-digit OTP, with a resend option.
3. `/auth/signin`: enter email and password in the local form. NextAuth calls
   the backend, Cognito validates the credentials, and NextAuth creates the
   session. MFA codes are entered on the same page when required. Login submits
   through the origin-checked `/api/auth/login` route, avoiding development
   server-action argument logging of credentials.
   `/auth/forgot-password` handles reset-code delivery and password reset locally.
4. `/onboarding`: select Normal user, Dealer, OEM, EPC, or Other.
   Other requires a description. Dealer/OEM/EPC require organisation name,
   email, phone, address, city, state, postal code, and country; GST is optional.
5. The backend saves the user and, if applicable, organisation atomically.
   The account page then shows the saved details and verification status.

The current database has no request-history table: business and account
verification remain pending until reviewed. Onboarding completion and account
verification are distinct. Registration does not grant verified status.

All pages except the sign-in, sign-up, and OTP pages require a NextAuth session.
`proxy.ts` handles the global sign-in gate. Put future application pages inside
`app/(protected)/` so its server layout also enforces completed onboarding and
active accounts. `/onboarding` requires authentication but permits incomplete
profiles. NextAuth routes and Next.js static assets are exempt from page redirects.
Sign-out clears the app session, attempts backend refresh-token revocation, and
returns to the local sign-in page even if Cognito is unavailable.

## API conventions and files

- `constants/apis.ts`: grouped `APIS.server.auth` endpoints.
- `env.ts` / `env.server.ts`: validated public and server-only configuration.
- `lib/axios/clients.ts`: shared Axios client, base URL, timeout, and Accept header.
- `services/server/auth.ts`: services use constants with Axios and validate
  responses with Zod. Authenticated requests carry a Cognito access token.
- `validations/`: input/response schemas and inferred types, exported via `index.ts`.
- `auth.ts`: Cognito-backed Credentials provider, JWT sessions, refresh, and safe session fields.
- `types/next-auth.d.ts`: session and JWT type extensions.
- `components/auth/`: form components, separate from route files.

API endpoints on the Express server:

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/v1/auth/login` | Public, rate limited |
| POST | `/api/v1/auth/refresh` | Refresh-token authorized, rate limited |
| POST | `/api/v1/auth/logout` | Refresh-token authorized, rate limited |
| POST | `/api/v1/auth/forgot-password` | Public, rate limited |
| POST | `/api/v1/auth/reset-password` | Email/code authorized, rate limited |
| POST | `/api/v1/auth/signup` | Public, rate limited |
| POST | `/api/v1/auth/confirm` | Public, rate limited |
| POST | `/api/v1/auth/resend` | Public, rate limited |
| GET | `/api/v1/auth/me` | Verified Cognito access token |
| POST | `/api/v1/auth/onboarding` | Verified Cognito access token |

Identity comes from a signed, unexpired, issuer/client-validated Cognito access
token and GetUser, never a submitted email or user ID. Refresh tokens remain in
NextAuth's encrypted HttpOnly cookie and are omitted from browser sessions.

The existing `users.authClientId` property (legacy SQL column `auth0_client_id`)
stores the Cognito `sub`. No tables or migrations were changed. Onboarding uses
a transaction-scoped advisory lock on that subject to prevent duplicate retries.
New organisation ownership applies only to a newly created organisation;
matching names/emails do not automatically join existing organisations.
Existing admin list endpoints retain their current access model; this change
adds authentication for client-web and its own profile APIs.

The public-auth rate limit uses per-process memory. For a multi-instance service,
configure a shared store before relying on it as a distributed limit.

## Product enquiries

Signed-in users can add multiple products from the catalog or product details.
`EnquiryProvider` uses React context and a reducer in the protected layout so
the selection survives navigation between products, the account and `/checkout`.
Selection is scoped to the signed-in user and resets on a full page reload.
Checkout supports quantity changes, removal, an optional phone number, a subject
and requirements. A successful submission clears the selection and displays the
saved enquiry ID; failures retain the products for retry.

The same-origin `POST /api/enquiries` proxy forwards the session token to the
server. Customer identity and product details are resolved on the server;
repeated submissions using the same request ID return the original enquiry.
Submissions appear in the admin Enquiries tab. Apply the server's
`0005_enquiry_items` migration before using this flow.

## Verification

```sh
# client-web/
npm run lint
npm test
npx next typegen
npx tsc --noEmit
npm run build

# server/
npm run build
npm test
```

Client tests cover onboarding validation and token refresh behavior. They use
Node 22.18+ (or Node 24). Backend tests mock Cognito verification and database access. They do not create
Cognito users, send OTPs, insert database records, or run migrations. A real
Cognito end-to-end test requires configured pool/client/email delivery settings.
