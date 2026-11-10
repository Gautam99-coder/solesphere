# SoleSphere

SoleSphere is a premium streetwear footwear storefront backed by the repository’s Express, MongoDB, cookie authentication, Cloudinary, email, and Razorpay integrations.

## Features

- Editorial ivory and black visual identity, responsive campaign homepage, custom monochrome S monogram and wordmark.
- Startup loading screen whose progress tracks auth, font and campaign-image readiness and exits on a timeout/error path.
- Asymmetric video hero and three lazy-loaded campaign videos, with poster fallbacks and reduced-motion handling.
- Product discovery backed by MongoDB: search, category, price filters, sorting, detail pages, variants, stock, and reviews.
- Cookie-based login plus Gmail ownership OTP for signup and password recovery; 10-minute, one-use OTPs with attempt limits.
- Customer profile contact number, persistent cart and wishlist, COD eligibility by product, COD checkout, Razorpay verification, order history, cancellation, return requests, and order tracking.
- Server-calculated ₹100 multi-pair offer on 2+ units at ₹1,500+ subtotal, ₹99 delivery below ₹1,999, and scheduled admin-managed homepage campaigns with optional automatic discounts.
- Customer order confirmation and payment emails, plus return-request updates through configured Gmail SMTP.
- Admin order status management, product CRUD, COD availability controls, customer returns review, and scheduled campaign/offer management behind the existing admin role.
- Responsive layout, reduced-motion support, loading/empty/error feedback, and accessible form labels/focus states.

## Stack

React 19, Vite, React Router, Axios, CSS motion, Sora and Inter typography, Express 5, MongoDB/Mongoose, JWT HTTP-only cookies, Razorpay, Cloudinary, Nodemailer, and Zod.

## Repository layout

```text
frontend/src/       React routes, styling, context, API and payment services
frontend/public/    favicon, icons, local product placeholder
backend/src/        Express routes, controllers, models, middleware, integrations
backend/scripts/    repeatable database seed script
```

## Setup

Requirements: Node.js 20.19+ (Vite 8), npm, and MongoDB. MongoDB transactions used by order placement/cancellation/payment verification require a replica set (Atlas provides one; a local single-node replica set also works).

1. Install dependencies in both folders:

   ```sh
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Copy `backend/.env.example` to `backend/.env`, then fill in your own values. Set `CLIENT_URL=https://solesphere-xvmu.onrender.com`, a long random `JWT_SECRET`, a separate random `OTP_HASH_SECRET`, `RETURN_WINDOW_DAYS=7`, MongoDB `MONGO_URI`, and `PORT=5000`. Configure Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`), Razorpay test credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`), and a Gmail sender plus Gmail app password (`EMAIL_USER`, `EMAIL_PASS`) for OTP, order, and return emails. Registration and recovery accept `@gmail.com` addresses and verify mailbox access with a six-digit code; they do not use a Google identity-provider API. Never commit `.env`.

3. Optionally create `frontend/.env.local`:

   ```dotenv
   VITE_API_URL=https://solesphere-tsuq.onrender.com/api
   ```

4. Start backend and frontend in separate terminals:

   ```sh
   cd backend && npm run dev
   cd frontend && npm run dev
   ```

The frontend defaults to the deployed API at `https://solesphere-tsuq.onrender.com/api`. To use a local backend, set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env.local`. The backend CORS allowlist includes `https://solesphere-xvmu.onrender.com`; `CLIENT_URL` can contain additional comma-separated origins. In production, auth cookies use `SameSite=None; Secure` for cross-origin requests.

## Database seeding

Register an account before seeding. The Product model requires `createdBy`; the script uses the earliest active admin account if one exists, otherwise the earliest active account. To ensure seeded products are owned by an admin, promote/create that admin using your trusted database administration process first.

```sh
cd backend
npm run seed:products
```

The script inserts 18 realistic records only when the same SoleSphere name/brand is missing. It never deletes or overwrites existing products. It uses the local `frontend/public/product-placeholder.svg` URL by default; if the site is deployed at another origin, set `SEED_PRODUCT_IMAGE_URL` to that deployed public asset URL before running the script. Replace these records’ image URLs through your product image workflow or update them with real Cloudinary-hosted images. Seed images use local placeholder public IDs and should be replaced before relying on Cloudinary deletion for those records.

## Routes

- `/` home
- `/shop` catalogue, search, category, price, size and sort filters
- `/new-arrivals` latest products
- `/product/:id` details, size/quantity, wishlist, reviews and related pairs
- `/collections`, `/about`, `/contact`
- `/login`, `/register` (Gmail OTP), `/forgot-password` (Gmail OTP)
- `/cart`, `/checkout`, `/wishlist`
- `/order-success/:id?`, `/payment-failure`, `/orders`, `/orders/:id` (status timeline and eligible return request), `/profile` (edit contact number), and a catch-all 404 page
- `/admin` admin order status and product CRUD, including per-product COD eligibility
- `/admin/campaigns` scheduled homepage ad/offer management
- `/admin/returns` approve or decline return requests

## API integration

The frontend uses `/api/auth`, `/api/products`, `/api/cart`, `/api/wishlist`, `/api/orders`, `/api/payments`, and `/api/promotions` through one Axios instance with `withCredentials: true`. Auth OTP routes are `/auth/register/request-otp`, `/auth/register/verify-otp`, `/auth/forgot-password/request-otp`, and `/auth/forgot-password/verify-otp`; account creation only occurs after a valid one-time Gmail code. `PATCH /auth/profile` updates the customer name and phone. Auth tokens remain in the existing HTTP-only cookie. Razorpay order creation and signature verification remain server-side; the frontend does not treat checkout completion as successful until the existing verification endpoint responds. Reviews can be submitted only after the backend marks an order delivered. The admin view uses existing product/order APIs plus `/orders/admin/returns` and `/promotions/admin`. Product `cashOnDeliveryAvailable` is checked by the COD order endpoint and Razorpay verification/payment logic remains server-side. Promotion eligibility and basket totals are recalculated on the server for both COD and Razorpay.

## Offers, delivery, and returns

- A cart with at least 2 total units and a ₹1,500+ subtotal gets ₹100 off. It is not stacked with a campaign discount.
- Delivery is ₹99 below ₹1,999 and free at or above ₹1,999.
- Admins can schedule campaigns with active dates, banner image URL, CTA, discount amount, and minimum basket conditions; active campaigns appear on the homepage. Use an HTTPS image URL from an asset host you control.
- Products support a COD availability checkbox. If any cart product disallows COD, the customer must pay online.
- Return requests are available for 7 days after delivery by default (`RETURN_WINDOW_DAYS`); admins approve or decline them and emails notify the customer. Refunds are not automatically issued; an approved return requires manual support/refund handling.
- Order confirmation email is sent after COD order creation; online payment email is sent after Razorpay signature/payment verification. Delivery requires valid Gmail SMTP app-password configuration.

## Brand assets and imagery

- Homepage logo: `frontend/public/solesphere-mark.svg` plus the reusable wordmark in `frontend/src/components/BrandLogo.jsx`. Use the inline mark for monochrome favicon/app icon treatments.
- Video files were present in `frontend/src/video/` (the requested `frontend/public/videos/` directory was not present). Current usage maps the existing files without renaming: `Luxury_streetwear_sneaker_commer…_6d815637.mp4` for the hero, `Person_walking_wearing_streetwea…_2a56a1fa.mp4` for the street campaign, `Sneaker_product_showcase_054f1cd4.mp4` for craftsmanship, and `Footwear_collection_commercial_s…_746e574b.mp4` for the new-arrivals campaign. Each below-the-fold video loads near the viewport and falls back to a poster image.
- The previous `frontend/src/video/sneaker-rotation.mp4` remains in the repository and is not used by the current campaign layout.
- Database seed placeholder: `frontend/public/product-placeholder.svg`. Replace product images by uploading through the existing Cloudinary-backed admin product API and updating image records. Do not use fabricated Cloudinary URLs.
- Editorial/collection photography uses remote Unsplash image URLs; replace with licensed brand photography for production.

## Checks

```sh
cd frontend && npm run build
cd frontend && npm run lint
```

For end-to-end checkout verification, run the backend against a transaction-capable MongoDB replica set, sign in, seed products, add an item, and exercise COD and Razorpay test credentials. The Razorpay checkout cannot be fully validated without configured credentials and a reachable backend/database.

## Current limitations

- The backend now supports OTP account registration/recovery and profile name/phone updates. Newsletter subscriptions and contact-form submissions still have no endpoint and remain UI-only.
- There is no standalone collections endpoint; the collection links are category/featured filters on the existing products API. Return handling is a request/review workflow; shipping labels and automatic refunds are not integrated.
- Admin UI supports order status changes and product add/edit/delete through existing endpoints. Image writes require configured Cloudinary.
- No approved reviews or product records appear until the database is populated. The homepage does not invent customer testimonials or sales claims.
- There is no separate bestseller endpoint or flag; the homepage ranks the products endpoint’s existing `totalSold` values.
- Product image seed placeholders use one local SVG for all seeded catalog entries until real product photography is added.
