# Repair Passport

> **A Digital Repair History App** — Keep every product's repair history, service bills, and chronological maintenance timeline in one organized place, shared securely through a unique, owner-controlled QR code.

---

## 1. Overview

**Repair Passport** is a full-stack, **100% cloud-deployable** web application built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Prisma ORM**, and **managed online PostgreSQL** (Supabase, Neon, Railway, or Render).

It solves the everyday problem of scattered repair bills (paper receipts, phone galleries, emails, chat apps) by giving each registered product—mobile phones, laptops, tablets, refrigerators, air conditioners, washing machines, TVs, and more—a dedicated digital profile and QR-linked passport page.

---

## 2. Features Implemented

| Feature | Details |
| :--- | :--- |
| **Account Authentication** | Email/password signup & login using `bcryptjs` hashing and HS256 JWT `HttpOnly` session cookies (`jose`). Supports **Product Owner** and **Repairer / Shop** roles. |
| **Product Registration** | Register products with category, brand, model, optional nickname, serial number, purchase date, and private notes. |
| **Digital Repair History** | Log repair date, issue/problem, work performed, parts replaced, repair shop/technician name, and optional cost with currency (`USD`, `EUR`, `GBP`, `INR`). |
| **Chronological Repair Timeline** | Clean vertical timeline displaying all repairs in reverse-chronological order with status badges and attached bills. |
| **Unique QR Code Generation** | Auto-generates a cryptographically random ~192-bit token per product (`crypto.randomBytes(24).toString("base64url")`). Download QR codes as **PNG** or **SVG** directly from the product page. |
| **Cloud Document Support** | Upload repair bills/receipts (`PDF`, `PNG`, `JPG`, `WEBP`, up to 5 MB). Automatically switches between **Supabase Storage** (private bucket + short-lived signed URLs) and **PostgreSQL `bytea`** when only `DATABASE_URL` is configured. |
| **Controlled Sharing** | Master on/off toggle (`isActive`) + granular per-field visibility checkboxes (`showShopName`, `showDocuments`, `showCost`, `showSerialNumber`, `showNotes`) + one-click QR token rotation to revoke old links immediately. |
| **Public Read-Only Passport** | `/p/[token]` serves a clean, mobile-friendly view containing **only** the fields and documents the owner has allowed. |
| **Repair Record Status Labels** | Automatically distinguishes provenance: **Owner Reported**, **Document Supported** (auto-upgraded when a bill is attached), and **Repairer Confirmed** (when confirmed by a `REPAIRER` account). |
| **Health Check Endpoint** | `GET /api/health` verifies live connectivity to the online PostgreSQL database and reports the active document storage backend. |

### Repair Record Status Labels

- **Owner Reported** — Entered manually by the product owner.
- **Document Supported** — A supporting bill or receipt was attached. *Attachment does not automatically prove that the document is genuine.*
- **Repairer Confirmed** — Submitted or confirmed by an authorized `REPAIRER` account.

---

## 3. Tech Stack (Everything Deployable Online)

| Layer | Technology | Online Service | Why Chosen |
| :--- | :--- | :--- | :--- |
| **Full-Stack Framework** | Next.js 15 (App Router) + React 19 + TypeScript | **Vercel** | Single deployable repo with SSR, Route Handlers, and automatic HTTPS |
| **Styling & Icons** | Tailwind CSS v3 + `lucide-react` | Bundled | Responsive UI tailored for desktop dashboards and mobile QR scans |
| **Database** | **PostgreSQL** (SSL required) | **Supabase** / **Neon** / **Railway** | Managed online relational DB with pooling, backups, and zero local setup |
| **ORM & Migrations** | Prisma ORM v6 | — | Type-safe schema, migrations, and pooling-friendly queries |
| **Authentication** | `bcryptjs` + `jose` (HS256 JWT cookies) | Built-in (backed by PostgreSQL) | Zero external auth vendor required; works with any online PostgreSQL DB |
| **File / Bill Storage** | Dual-mode: **Supabase Storage** *(optional)* or **PostgreSQL `bytea`** | Supabase / Postgres | Private bucket with signed URLs when configured; instant zero-config online uploads otherwise |
| **QR Code Engine** | `qrcode` (npm) | Server-side | Generates crisp SVG & PNG QR codes pointing to `/p/[token]` |
| **Validation** | `zod` | Shared | Runtime validation for all API payloads and forms |

---

## 4. System Architecture

```mermaid
flowchart LR
    Owner["Product Owner (Browser)"]
    Repairer["Repairer / Technician (Browser)"]
    Viewer["Buyer / Scanner (Mobile QR)"]
    App["Next.js App & API Routes (Vercel)"]
    DB[("Online PostgreSQL (Supabase / Neon)")]
    Storage[("Supabase Storage (Optional Private Bucket)")]

    Owner -->|"HTTPS + HttpOnly Cookie"| App
    Repairer -->|"HTTPS + HttpOnly Cookie"| App
    Viewer -->|"GET /p/[token]"| App
    App -->|"Prisma ORM (TLS/SSL)"| DB
    App -->|"Signed URLs (if configured)"| Storage
```

---

## 5. Database Schema (Online PostgreSQL)

Defined in [`prisma/schema.prisma`](./prisma/schema.prisma):

```mermaid
erDiagram
    USERS ||--o{ PRODUCTS : owns
    USERS ||--o{ REPAIR_ENTRIES : confirms
    PRODUCTS ||--o{ REPAIR_ENTRIES : has
    PRODUCTS ||--o{ SHARE_LINKS : exposes
    REPAIR_ENTRIES ||--o{ REPAIR_DOCUMENTS : attaches

    USERS {
        string id PK
        string email UK
        string name
        string passwordHash
        enum role "OWNER | REPAIRER"
        string businessName "nullable"
        datetime createdAt
    }
    PRODUCTS {
        string id PK
        string ownerId FK
        enum category "PHONE | LAPTOP | ..."
        string brand
        string model
        string nickname "nullable"
        string serialNumber "nullable"
        datetime purchaseDate "nullable"
        string notes "nullable"
    }
    REPAIR_ENTRIES {
        string id PK
        string productId FK
        datetime repairDate
        string problem
        string workPerformed
        string partsReplaced "nullable"
        string technicianOrShop "nullable"
        decimal cost "nullable"
        string currency "default USD"
        enum status "OWNER_REPORTED | DOCUMENT_SUPPORTED | REPAIRER_CONFIRMED"
        string confirmedById FK "nullable"
    }
    REPAIR_DOCUMENTS {
        string id PK
        string repairEntryId FK
        string fileName
        string mimeType
        int sizeBytes
        enum storageProvider "DATABASE | SUPABASE"
        string storagePath "nullable"
        bytes fileData "nullable"
    }
    SHARE_LINKS {
        string id PK
        string productId FK
        string token UK
        boolean isActive
        boolean showCost
        boolean showShopName
        boolean showDocuments
        boolean showSerialNumber
        boolean showNotes
        datetime expiresAt "nullable"
    }
```

---

## 6. Project Structure

```text
.
├── prisma/
│   ├── schema.prisma                    # Online PostgreSQL schema
│   └── seed.ts                          # Demo owner, repairer, products & repair history
├── src/
│   ├── app/
│   │   ├── globals.css                  # Tailwind styles & shared button/input utilities
│   │   ├── layout.tsx                   # Root HTML layout & metadata
│   │   ├── page.tsx                     # Marketing / overview landing page
│   │   ├── login/page.tsx               # Sign-in page
│   │   ├── signup/page.tsx              # Registration page (Owner / Repairer)
│   │   ├── dashboard/page.tsx           # Authenticated product dashboard & metrics
│   │   ├── products/[id]/page.tsx       # Product profile, timeline, QR & sharing panel
│   │   ├── p/[token]/page.tsx           # Public controlled-access QR passport page
│   │   └── api/
│   │       ├── health/route.ts          # GET DB & storage health check
│   │       ├── auth/                    # signup, login, logout, me
│   │       ├── products/                # list/create products
│   │       │   └── [id]/                # get/update/delete, repairs, share, qr
│   │       ├── repairs/[repairId]/      # update/delete repair & upload documents
│   │       ├── documents/[docId]/       # authorized download (owner or share token)
│   │       └── public/[token]/          # filtered public JSON passport endpoint
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── LogoutButton.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── AddProductModal.tsx
│   │   ├── AddRepairModal.tsx
│   │   ├── ShareSettingsPanel.tsx
│   │   └── ProductTimelineClient.tsx
│   └── lib/
│       ├── db.ts                        # Prisma client singleton
│       ├── auth.ts                      # bcrypt + JWT HttpOnly cookie helpers
│       ├── validation.ts                # Zod schemas & file upload constraints
│       ├── storage.ts                   # Dual-mode Supabase Storage / PostgreSQL storage
│       ├── qr.ts                        # Token & SVG/PNG QR generator
│       └── utils.ts                     # Formatting & status/category labels
├── .env.example                         # Environment variable template
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
└── package.json
```

---

## 7. API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Checks online PostgreSQL connectivity and active storage mode |
| `POST` | `/api/auth/signup` | Public | Creates account (`OWNER` or `REPAIRER`) and sets session cookie |
| `POST` | `/api/auth/login` | Public | Verifies credentials and sets session cookie |
| `POST` | `/api/auth/logout` | Public | Clears session cookie |
| `GET` | `/api/auth/me` | Required | Returns currently authenticated user |
| `GET` | `/api/products` | Required | Lists all products owned by the signed-in user |
| `POST` | `/api/products` | Required | Registers a product and creates an initial share link |
| `GET` | `/api/products/:id` | Owner | Fetches product details, repair timeline, and share link |
| `PATCH` | `/api/products/:id` | Owner | Updates product metadata |
| `DELETE` | `/api/products/:id` | Owner | Deletes product, repairs, documents, and share links |
| `POST` | `/api/products/:id/repairs` | Owner | Adds a repair entry (auto-marks `REPAIRER_CONFIRMED` if allowed) |
| `GET` | `/api/products/:id/share` | Owner | Retrieves current QR sharing settings |
| `PATCH` | `/api/products/:id/share` | Owner | Updates visibility flags or pauses/enables sharing |
| `POST` | `/api/products/:id/share` | Owner | Rotates QR token (revokes old QR code immediately) |
| `GET` | `/api/products/:id/qr?format=svg\|png&download=1` | Owner | Renders or downloads the product's QR code |
| `PATCH` | `/api/repairs/:repairId` | Owner | Updates a repair entry |
| `DELETE` | `/api/repairs/:repairId` | Owner | Deletes a repair entry and cleans up attached documents |
| `POST` | `/api/repairs/:repairId/documents` | Owner | Uploads a receipt (`multipart/form-data`, max 5 MB) |
| `GET` | `/api/documents/:docId` | Owner or valid `?token=` | Streams document or redirects to signed Supabase URL |
| `GET` | `/api/public/:token` | Public (if active) | Returns filtered read-only Repair Passport JSON |

---

## 8. Environment Variables

Copy `.env.example` to `.env`:

```env
# Online PostgreSQL (Supabase, Neon, Railway, or Render)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true&sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres?sslmode=require"

# Session signing secret (minimum 32 random chars)
SESSION_SECRET="replace-with-a-strong-64-char-random-secret"

# Public URL encoded inside QR codes
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional: Supabase Storage (private bucket for receipts)
# Leave blank to store uploaded receipts inside online PostgreSQL (bytea).
SUPABASE_URL=""
SUPABASE_SERVICE_ROLE_KEY=""
SUPABASE_STORAGE_BUCKET="repair-documents"
```

Generate a secure `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## 9. Local Setup (Connected to Online PostgreSQL)

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure `.env`** with your online PostgreSQL `DATABASE_URL` and `DIRECT_URL` (from Supabase or Neon) and a `SESSION_SECRET`.
3. **Push the schema to your online PostgreSQL database:**
   ```bash
   npm run db:push
   ```
   *(Or use `npm run db:migrate` to create versioned Prisma migrations.)*
4. **(Optional) Seed demo data:**
   ```bash
   npm run db:seed
   ```
   Demo login created by the seed script:
   - **Email:** `demo@repairpassport.app`
   - **Password:** `DemoPass123!`
5. **Start the development server:**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000` (and check `http://localhost:3000/api/health`).

---

## 10. Deploying Online (Vercel + Supabase / Neon)

### Option A: Vercel + Supabase (Recommended — DB + Storage)
1. Create a new project on [Supabase](https://supabase.com/).
2. In **Project Settings → Database**, copy:
   - **Transaction Pooler** connection string → `DATABASE_URL`
   - **Direct Connection** string → `DIRECT_URL`
3. *(Optional)* In **Storage**, create a **private** bucket named `repair-documents`, then add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET`.
4. Push this repository to **GitHub**.
5. Import the repo into [Vercel](https://vercel.com/), add all environment variables from `.env.example`, and set `NEXT_PUBLIC_APP_URL` to your Vercel domain (e.g. `https://repair-passport.vercel.app`).
6. Run `npm run db:push` (or `npm run db:deploy`) once against your production database.
7. Visit `/api/health` on your live URL to verify `database: "connected"`.

### Option B: Vercel + Neon (Minimal — Single Database Service)
1. Create a PostgreSQL database on [Neon](https://neon.tech/).
2. Copy the pooled URL to `DATABASE_URL` and the direct URL to `DIRECT_URL`.
3. Leave `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` empty — uploaded receipts are automatically stored inside your Neon PostgreSQL database.
4. Deploy to Vercel and run `npm run db:push`.

---

## 11. Security, Privacy & Trust Notes

- Passwords are hashed with `bcryptjs` (cost factor 12).
- Session cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- Every private API route verifies ownership (`ownerId: user.id`) server-side.
- Share tokens use 24 cryptographically random bytes (~192 bits of entropy) and can be paused or rotated at any time.
- Uploaded files are restricted by MIME type (`PDF`, `PNG`, `JPEG`, `WEBP`) and size (5 MB), and are only accessible to the product owner or through an active share link with `showDocuments: true`.
- **Disclaimer:** *Repair Passport is a digital record-keeping platform, not a guarantee or certification that every repair entry is genuine. A QR code does not prove a repair occurred, and an uploaded bill is not automatically authenticated.*

---

## 12. Future Roadmap

- Mobile app (React Native / Expo) with in-app QR scanning and receipt camera capture.
- Formal repair-shop verification workflow and multi-technician teams.
- Service and warranty expiration reminders (email / push notifications).
- Product ownership transfer with the current owner's explicit consent.
- Downloadable PDF repair-history report export.
- Integrations with manufacturers and authorized service centers.
