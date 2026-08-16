# ShoeSavvy — E-commerce Shoe Store

A responsive single-page shoe storefront built with React. Users can browse men’s, women’s, and sports collections, inspect a product, select its colour and size, authenticate with Appwrite, and maintain their own cloud-backed cart.

> **Portfolio note:** This is currently a product discovery and cart application. Checkout, order placement/history, payment processing, an admin dashboard, and advanced search are planned improvements—not existing features.

## Highlights

- Browse curated shoe collections for men, women, and sports.
- View product details, switch product images/colours, and select a size.
- Add unique product variants to a per-user cart stored in Appwrite.
- Update cart quantities, remove products, and see subtotal/discount/total calculations.
- Register and sign in with email and password.
- Sign in with configured OAuth providers (Google, Facebook, and LinkedIn).
- Recover and reset a forgotten password through Appwrite.
- Persist lightweight authentication state locally with Redux Toolkit.
- Send contact-form emails through EmailJS.

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | React 18, Vite |
| Routing | React Router DOM |
| State | Redux Toolkit, React Redux, localStorage |
| Backend services | Appwrite (Account and Databases) |
| Notifications | React Toastify |
| Contact form | EmailJS |
| Styling | CSS |

## Architecture

```text
React + React Router
├── Layout (navigation + footer)
├── Pages: Home / Men / Women / Sports / Contact
├── Product detail → Appwrite cart collection
├── Cart → reads, updates locally, and deletes Appwrite cart documents
├── Signup/Login → Appwrite Account
└── Redux store → auth status + Appwrite user ID
```

Product catalogue data and image paths live in the `src/components/**/**Products.js` modules and `public/` directory. Appwrite is used for identity and cart persistence; it is not currently the product catalogue source.

## Authentication flow

1. A visitor registers with `account.create()` or signs in with `account.createEmailPasswordSession()`.
2. The app requests the authenticated user with `account.get()`.
3. Redux stores `{ status, userData }`, where `userData` is the Appwrite user ID; this state is mirrored in `localStorage` for browser refreshes.
4. OAuth returns to `/signup?form=login`; the app checks the Appwrite session and updates Redux.
5. Logout deletes the current Appwrite session and clears Redux/local storage.
6. Password recovery uses Appwrite’s recovery email and the `userId`/`secret` callback parameters to set a new password.

## Appwrite integration

The app initialises an Appwrite `Client`, `Account`, and `Databases` instance in `src/appwrite/appwriteConfig.js`.

Create a database and a cart collection, then set the IDs in `.env`. The current cart implementation writes these attributes:

| Attribute | Purpose |
| --- | --- |
| `id` | Source catalogue product ID |
| `image`, `name`, `price` | Product snapshot displayed in the cart |
| `color`, `size` | Chosen product variant |
| `userid` | Appwrite user ID used to load that user’s cart |

Configure appropriate Appwrite collection permissions so signed-in users can create, read, and delete their own cart documents. Also add your local and production URLs under **Platforms** in Appwrite. For OAuth and recovery, register the same redirect URL used by `VITE_APP_BASE_URL`/the deployed application.

## Redux state management

The Redux store has one `auth` slice:

```js
{
  auth: {
    status: Boolean,
    userData: "appwrite-user-id" | null
  }
}
```

`login(userId)` stores the active Appwrite user ID, while `logout()` clears it. Components use this state to conditionally show sign-in actions, protect cart additions, and query cart documents belonging to the current user.

## Screenshots

Add real product screenshots before sharing this repository with recruiters. Store them in `docs/screenshots/` and replace the placeholders below after capturing the running app:

| Home | Product details | Cart |
| --- | --- | --- |
| `docs/screenshots/home.png` | `docs/screenshots/product-details.png` | `docs/screenshots/cart.png` |

Suggested captures: the home hero/category grid, a product with a selected variant, and an authenticated cart with totals. Do not commit environment files or personal user data in screenshots.

## Getting started

### Prerequisites

- Node.js 18 or later
- An Appwrite project with Email/Password authentication enabled
- An Appwrite database and cart collection
- EmailJS credentials if you want the contact form to send mail

### Installation

```bash
git clone <your-repository-url>
cd E-commerce-shoe-website
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Environment variables

Create `.env` from `.env.example`:

```env
VITE_APPWRITE_URL=https://<region>.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=
VITE_APPWRITE_DATABASE_ID=
VITE_APPWRITE_COLLECTION_ID=
VITE_APP_BASE_URL=http://localhost:5173
EMAILJS_SERVICE_ID=
EMAILJS_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
```

`VITE_APP_BASE_URL` is the fallback callback base URL for OAuth and password recovery. In the browser, the deployed site origin is used automatically. Restart Vite after changing environment variables.

## Available commands

```bash
npm run dev      # Start the Vite development server
npm run build    # Build the production bundle
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

## Live demo

**Not deployed yet.** Deploy the Vite frontend to Vercel or Netlify, add the production environment variables, and register the deployment URL in Appwrite before publishing a demo link here.

## Testing

There are currently no automated tests in this repository. The previous Jest script was removed because Jest and test files were not configured. Before representing this project as tested, add a runner such as Vitest and cover at least the auth reducer, cart total calculations, and product-variant/cart behaviour.

## Future improvements

- Admin dashboard for product CRUD, user management, and order management.
- Complete order journey: cart → checkout → payment → order confirmation → order history.
- Stripe or Razorpay sandbox integration, with payment status persisted server-side.
- Server-backed product catalogue and inventory management.
- Search and filters for brand, price, size, category, rating, and sorting by price/popularity.
- Route guards, improved Appwrite document-level permissions, and stronger error/loading states.
- Unit/component tests plus end-to-end checkout tests.
- Vercel or Netlify deployment with a production live-demo URL.

## Resume-ready project summary

> Built ShoeSavvy, a React/Vite e-commerce shoe storefront with category browsing, product variants, Appwrite authentication (email/password, OAuth, recovery), Redux-managed session state, and an Appwrite-backed per-user shopping cart.
