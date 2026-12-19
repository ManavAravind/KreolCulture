# KreolCulture — International Kreol Magazine

Full-stack MERN web application redesign for **KreolCulture** (International Kreol Magazine), supporting editorial story discovery, long-form reading, reader bookmarking, story sharing, a curated magazine shop, contact inquiries, and a role-gated Editor Desk across eight cultural categories: **Culture**, **People**, **Traditions**, **Food**, **Arts**, **Music**, **Community**, and **Travel**.

---

## Key Features

### Public Readers
- Editorial front page with lead featured cover story, secondary featured dispatches, live category story counts, and latest dispatches.
- Filterable and searchable archive (`/stories`) synced with URL parameters (`category`, `search`, `sort`, `page`) and server-side pagination.
- Distraction-free article reader (`/stories/:slug`) with read-time estimate, view & share counters, native/clipboard sharing, tag links, and related category recommendations.
- Magazine Shop (`/shop`) with category filtering, search, price/date sorting, product detail modal, and persistent slide-over shopping bag *(checkout is a demo client-side confirmation flow)*.
- Contact & Editorial Pitches page (`/contact`) with topic pre-fill and validated inquiry submission.

### Signed-in Readers
- JWT-authenticated reader registration and sign-in (`/register`, `/login`) with protected `/saved` route.
- Bookmark/unbookmark published stories from any story card or article page and manage a personal **Saved Stories** reading list.

### Editors / Admins (`/admin`)
- Role-protected **Editor Desk** (`role: "editor"`) with live overview metrics (total/published/draft stories, total views & shares, shop stock, unread inquiries, registered readers).
- Full Story CRUD: compose/edit stories, preview drafts via `/stories/:slug`, publish/unpublish (`PATCH /api/stories/:id/status`), and delete stories with automatic bookmark cleanup.
- Full Shop Product CRUD (`create`, `edit`, `delete`, stock & featured toggles).
- Contact Inbox management: filter by `new`, `read`, or `resolved`, update inquiry statuses, and remove messages.

---

## Tech Stack

- **Frontend (`client/`):** React `19` (functional components + hooks), Vite `8`, Tailwind CSS `v4` (`@tailwindcss/vite`), React Router `v7`, Context API (`AuthContext`, `CartContext`, `ToastContext`), Lucide React
- **Backend (`server/`):** Node.js (ES modules), Express `5`, Mongoose `9`, MongoDB Atlas, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`, `nodemon`

---

## Folder Structure

```text
Mern/
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── CartDrawer.jsx
│       │   ├── Footer.jsx
│       │   ├── Layout.jsx
│       │   ├── Navbar.jsx
│       │   ├── ProductFormModal.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── StatusFeedback.jsx
│       │   ├── StoryCard.jsx
│       │   └── StoryEditorModal.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   ├── CartContext.jsx
│       │   └── ToastContext.jsx
│       ├── pages/
│       │   ├── AdminDashboardPage.jsx
│       │   ├── ContactPage.jsx
│       │   ├── HomePage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── NotFoundPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── SavedStoriesPage.jsx
│       │   ├── ShopPage.jsx
│       │   ├── StoriesPage.jsx
│       │   └── StoryDetailPage.jsx
│       ├── services/
│       │   ├── adminService.js
│       │   ├── api.js
│       │   ├── authService.js
│       │   ├── contactService.js
│       │   ├── productService.js
│       │   ├── storyService.js
│       │   └── userService.js
│       └── utils/
│           └── formatters.js
└── server/
    ├── .env.example
    ├── package.json
    └── src/
        ├── app.js
        ├── server.js
        ├── config/
        │   ├── constants.js
        │   └── db.js
        ├── controllers/
        │   ├── adminController.js
        │   ├── authController.js
        │   ├── contactController.js
        │   ├── productController.js
        │   ├── storyController.js
        │   └── userController.js
        ├── middleware/
        │   ├── authMiddleware.js
        │   ├── dbGuard.js
        │   └── errorHandler.js
        ├── models/
        │   ├── ContactMessage.js
        │   ├── Product.js
        │   ├── Story.js
        │   └── User.js
        ├── routes/
        │   ├── adminRoutes.js
        │   ├── authRoutes.js
        │   ├── contactRoutes.js
        │   ├── healthRoutes.js
        │   ├── productRoutes.js
        │   ├── storyRoutes.js
        │   └── userRoutes.js
        ├── seed/
        │   └── seed.js
        └── utils/
            ├── helpers.js
            └── validators.js
```

---

## Environment Variables

### `server/.env` (from `server/.env.example`)
| Variable | Description |
| :--- | :--- |
| `PORT` | HTTP port for the Express API (default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Strong random secret used to sign/verify JWT tokens |
| `CLIENT_URL` | Allowed CORS origin for the frontend (default `http://localhost:5173`) |
| `NODE_ENV` | `development` or `production` (hides stack traces in production) |
| `SEED_EDITOR_EMAIL` *(optional)* | Override email for the seeded demo editor account |
| `SEED_EDITOR_PASSWORD` *(optional)* | Override password for the seeded demo editor account |
| `SEED_READER_EMAIL` *(optional)* | Override email for the seeded demo reader account |
| `SEED_READER_PASSWORD` *(optional)* | Override password for the seeded demo reader account |

### `client/.env` (from `client/.env.example`)
| Variable | Description |
| :--- | :--- |
| `VITE_API_BASE_URL` | Base URL for backend API requests (default `http://localhost:5000/api`) |

---

## Local Setup & Run Commands

1. **Clone the repository and install dependencies:**
   ```bash
   cd server
   npm install

   cd ../client
   npm install
   ```

2. **Configure environment files:**
   ```bash
   # Backend
   cp server/.env.example server/.env
   # Edit server/.env with your MongoDB Atlas MONGO_URI and a strong generated JWT_SECRET

   # Frontend
   cp client/.env.example client/.env
   ```
   *(On Windows PowerShell, use `Copy-Item` instead of `cp`.)*

3. **Seed sample editorial, shop, and contact data (idempotent):**
   ```bash
   cd server
   npm run seed
   ```
   *(Populates 20 stories — 18 published across all 8 categories plus 2 drafts — 6 shop products, 3 contact inquiries, and 2 demo accounts.)*

4. **Start both development servers in separate terminals:**
   ```bash
   # Terminal 1 — Backend API (http://localhost:5000)
   cd server
   npm run dev

   # Terminal 2 — Frontend Vite App (http://localhost:5173)
   cd client
   npm run dev
   ```

---

## Demo Accounts (Local Seed Fixtures)

> **Important:** These credentials are **local/demo sample accounts only** created by `server/src/seed/seed.js`. Override them with `SEED_EDITOR_*` and `SEED_READER_*` environment variables (or replace/remove them) before any real deployment.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Editor** | `editor@kreolculture.demo` | `KreolEditor2026!` |
| **Reader** | `reader@kreolculture.demo` | `KreolReader2026!` |

---

## API Endpoint Overview

| Group | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | API status and Mongoose `dbState` |
| **Auth** | `POST /api/auth/register` | Public | Register reader account (`role: "reader"`) |
| | `POST /api/auth/login` | Public | Authenticate user and return JWT |
| | `GET /api/auth/me` | Authenticated | Current user profile + `savedCount` |
| **Users** | `GET /api/users/saved-stories` | Authenticated | Populated list of saved published stories |
| | `POST /api/users/saved-stories/:storyId` | Authenticated | Bookmark a published story |
| | `DELETE /api/users/saved-stories/:storyId` | Authenticated | Remove a bookmarked story |
| **Stories** | `GET /api/stories/categories` | Public | All 8 categories with published counts |
| | `GET /api/stories` | Public | Paginated published stories (`category`, `search`, `featured`, `sort`, `page`, `limit`) |
| | `GET /api/stories/:slug` | Public / Optional Editor | Fetch story (increments `views`; editors can preview drafts) |
| | `POST /api/stories/:slug/share` | Public | Increment story `shares` counter |
| | `GET /api/stories/admin/all` | Editor | List all stories (draft + published) with filters |
| | `GET /api/stories/admin/:id` | Editor | Fetch a story by ID |
| | `POST /api/stories` | Editor | Create a new story |
| | `PUT /api/stories/:id` | Editor | Update an existing story |
| | `PATCH /api/stories/:id/status` | Editor | Toggle `"draft"` / `"published"` |
| | `DELETE /api/stories/:id` | Editor | Delete story and clean user bookmarks |
| **Products** | `GET /api/products` | Public | Filter/sort shop products |
| | `GET /api/products/:slug` | Public | Fetch single product by slug |
| | `GET /api/products/admin/all` | Editor | List all shop products |
| | `POST /api/products` | Editor | Create a shop product |
| | `PUT /api/products/:id` | Editor | Update a shop product |
| | `DELETE /api/products/:id` | Editor | Delete a shop product |
| **Contact** | `POST /api/contact` | Public | Submit contact inquiry |
| | `GET /api/contact` | Editor | List inquiries (`?status=`) |
| | `PATCH /api/contact/:id/status` | Editor | Update inquiry status (`new`, `read`, `resolved`) |
| | `DELETE /api/contact/:id` | Editor | Delete inquiry |
| **Admin** | `GET /api/admin/stats` | Editor | Aggregated story, shop, contact, and reader counts |

---

## Security Note

All `.env` files (`server/.env`, `client/.env`, `.env.*`) are excluded in `.gitignore` and never committed to version control. Only sanitized `.env.example` templates are tracked in Git.
