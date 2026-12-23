# HeritEase Backend

**HeritEase: Image-Based Heritage Structure Recognition and Digital Information Retrieval System**

This is the Node.js + Express + TypeScript backend API for **HeritEase**. It acts as the secure gateway between your frontend application, your existing **n8n** AI identification workflow, your **Supabase / PostgreSQL** monument database, and a configurable **Text-to-Speech (TTS)** provider.

---

## Architecture Overview

```
Frontend (React/Vite)
   │
   ├── POST /api/monuments/identify (image + language + locationHint)
   │        └──► HeritEase Backend (Multer + Magic-Byte Validation)
   │                  └──► n8n Webhook ("HeritEase – Monument Identification and Information Retrieval")
   │                           ├── AI Vision Identification
   │                           ├── Check / Save in Supabase PostgreSQL
   │                           └── Return structured JSON ──► Backend ──► Frontend
   │
   ├── GET /api/monuments/search?q=... ──► Supabase PostgreSQL (monuments table)
   ├── GET /api/monuments/:id         ──► Supabase PostgreSQL (monuments + monument_sources)
   └── POST /api/monuments/:id/audio  ──► Configurable TTS Provider (ElevenLabs / OpenAI / Google)
```

---

## Technology Stack

- **Runtime & Framework:** Node.js, Express.js, TypeScript
- **Database:** PostgreSQL (`pg`) connected to Supabase
- **File Uploads:** Multer v2 (10 MB limit, JPEG/PNG/WebP + binary magic-byte validation, automatic temp cleanup)
- **HTTP Client:** Axios + `form-data` (for forwarding binary files to n8n and calling TTS APIs)
- **Validation:** Zod
- **Security & Logging:** Helmet, CORS, `express-rate-limit`, Morgan, `dotenv`
- **Testing:** Vitest + Supertest

---

## Folder Structure

```text
backend/
├── sql/
│   └── 001_verify_tables.sql        # Safe IF NOT EXISTS schema verification script
├── src/
│   ├── config/
│   │   ├── database.ts              # PostgreSQL connection pool & parameterized query helper
│   │   └── env.ts                   # Environment configuration & integration status checks
│   ├── controllers/
│   │   ├── audio.controller.ts      # POST /api/monuments/:id/audio
│   │   ├── health.controller.ts     # GET /api/health
│   │   └── monument.controller.ts   # Identify, search, and get-by-ID handlers
│   ├── middleware/
│   │   ├── error.middleware.ts      # Global safe error handler & 404 handler
│   │   ├── upload.middleware.ts     # Multer storage, file size/type checks, magic-byte validation
│   │   └── validation.middleware.ts # Zod request validation middleware
│   ├── routes/
│   │   ├── audio.routes.ts
│   │   ├── health.routes.ts
│   │   └── monument.routes.ts
│   ├── schemas/
│   │   └── monument.schema.ts       # Zod request and n8n response schemas
│   ├── services/
│   │   ├── database.service.ts      # Parameterized SQL queries for monuments & sources
│   │   ├── monument.service.ts      # Business logic & n8n status handling
│   │   ├── n8n.service.ts           # Multipart webhook integration & response mapper
│   │   └── tts.service.ts           # Separate TTS narration service
│   ├── types/
│   │   └── monument.types.ts        # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── apiResponse.ts           # Consistent JSON response & AppError helpers
│   │   └── logger.ts                # Structured logger
│   ├── app.ts                       # Express app setup (security, routes, error handlers)
│   └── server.ts                    # HTTP server startup & graceful shutdown
├── tests/
│   └── api.test.ts                  # Automated API tests (mocked external services)
├── uploads/                         # Temporary upload directory (files deleted after processing)
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

---

## Installation & Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Fill in the variables in `.env`:

| Variable | Required? | Description |
| --- | --- | --- |
| `PORT` | Optional (default `5000`) | Port the Express server listens on |
| `NODE_ENV` | Optional (default `development`) | `development`, `production`, or `test` |
| `FRONTEND_URL` | Yes (default `http://localhost:5173`) | Allowed CORS origin for your frontend |
| `DATABASE_URL` | Required for DB endpoints | PostgreSQL connection URI from Supabase |
| `DATABASE_SSL` | Optional (default `true`) | Keep `true` for Supabase; set `false` only for local non-SSL Postgres |
| `N8N_WEBHOOK_URL` | Required for `/identify` | Production Webhook URL of your n8n workflow |
| `N8N_WEBHOOK_SECRET` | Recommended | Shared secret sent to n8n in the auth header |
| `N8N_AUTH_HEADER_NAME` | Optional (default `x-webhook-secret`) | Header name expected by your n8n Webhook node |
| `N8N_TIMEOUT_MS` | Optional (default `60000`) | Max wait time in ms for the n8n workflow |
| `TTS_PROVIDER` | Required for `/audio` | One of `elevenlabs`, `openai`, or `google` |
| `TTS_API_KEY` | Required for `/audio` | API key for the chosen TTS provider |
| `TTS_VOICE_ID` | Optional | Custom voice ID/name for the TTS provider |

---

## Connecting Supabase (PostgreSQL)

1. Open your **Supabase Dashboard** → **Project Settings** → **Database**.
2. Under **Connection string**, select **URI** (use the **Transaction pooler** or **Session pooler** URI if deploying on IPv4-only environments).
3. Copy the URI and replace `[YOUR-PASSWORD]` with your database password.
4. Paste it into `DATABASE_URL` in `backend/.env`.
5. Keep `DATABASE_SSL=true`.
6. *(Optional)* Run `backend/sql/001_verify_tables.sql` in the Supabase SQL Editor to verify that `monuments` and `monument_sources` match the expected columns without modifying or deleting any existing data.

---

## Connecting Your Existing n8n Workflow

Your existing workflow (**HeritEase – Monument Identification and Information Retrieval**) should start with a **Webhook** trigger node and end with a **Respond to Webhook** node.

1. In n8n, open your **Webhook** node:
   - **HTTP Method:** `POST`
   - **Authentication:** `Header Auth`
   - **Credential Header Name:** e.g. `x-webhook-secret` (must match `N8N_AUTH_HEADER_NAME` in `.env`)
   - **Credential Value:** a strong random secret (must match `N8N_WEBHOOK_SECRET` in `.env`)
   - **Binary Property / File Upload:** The backend sends the image file in the multipart field named **`image`**, along with optional text fields **`language`** and **`locationHint`**.
   - **Respond:** `Using 'Respond to Webhook' Node`
2. Activate the workflow and copy the **Production URL** (not the Test URL, unless you are actively clicking "Listen for Test Event") into `N8N_WEBHOOK_URL` in `backend/.env`.
3. If your n8n workflow returns a slightly different JSON field structure, edit `mapN8nResponse()` in `src/services/n8n.service.ts` — all response mapping is isolated in that single function.

---

## Running the Backend

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Type-Check & Build for Production

```bash
npm run typecheck
npm run build
npm start
```

### Run Automated Tests

```bash
npm test
```

> **Note on Tests:** The automated suite in `tests/api.test.ts` mocks external HTTP (`axios`) and PostgreSQL (`executeQuery`) boundaries so you can verify validation, routing, error handling, and file cleanup without external credentials. Live end-to-end integration tests require valid `DATABASE_URL`, `N8N_WEBHOOK_URL`, and `TTS_API_KEY` values in `.env`.

---

## API Reference & Examples

### 1. Health Check

- **Endpoint:** `GET /api/health`
- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": "HeritEase backend is running"
}
```

### 2. Identify a Monument

- **Endpoint:** `POST /api/monuments/identify`
- **Content-Type:** `multipart/form-data`
- **Form Fields:**
  - `image` *(file, required)* — JPEG, PNG, or WebP up to 10 MB
  - `language` *(string, optional)* — e.g. `en`, `hi`
  - `locationHint` *(string, optional)* — e.g. `Agra, India`

- **Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Monument identified successfully",
  "data": {
    "status": "identified",
    "source_type": "database",
    "monument": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "canonical_name": "Taj Mahal",
      "alternate_names": [],
      "city": "Agra",
      "region": "Uttar Pradesh",
      "country": "India",
      "overview": "An ivory-white marble mausoleum...",
      "history": "Commissioned in 1632...",
      "architecture": "Mughal architecture...",
      "cultural_significance": "UNESCO World Heritage Site...",
      "timeline": [],
      "verification_status": "unreviewed"
    },
    "sources": []
  }
}
```

- **Uncertain / Non-Monument Response (`422 Unprocessable Entity`):**

```json
{
  "success": false,
  "message": "Unable to identify the monument with certainty",
  "error": "The monument in the image could not be identified confidently. Try a clearer angle or provide a location hint."
}
```

### 3. Search Stored Monuments

- **Endpoint:** `GET /api/monuments/search?q=Taj&limit=20&offset=0`
- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Monuments retrieved successfully",
  "data": {
    "monuments": [ ... ],
    "total": 1,
    "limit": 20,
    "offset": 0
  }
}
```

### 4. Get Monument by ID

- **Endpoint:** `GET /api/monuments/:id`
- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Monument retrieved successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "canonical_name": "Taj Mahal",
    "sources": [ ... ]
  }
}
```

### 5. Generate Audio Narration (TTS)

- **Endpoint:** `POST /api/monuments/:id/audio`
- **Body (`application/json`):**

```json
{
  "language": "en",
  "section": "overview"
}
```

*(Optional fields: `section` can be `overview`, `history`, `architecture`, `cultural_significance`, or `full`; you may also pass a custom `text` string.)*

- **Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Audio narration generated successfully",
  "data": {
    "monumentId": "550e8400-e29b-41d4-a716-446655440000",
    "canonicalName": "Taj Mahal",
    "section": "overview",
    "provider": "openai",
    "language": "en",
    "contentType": "audio/mpeg",
    "audioBase64": "//uQxAAAAAANIAAAAAExBTUUzLjEw...",
    "characterCount": 142
  }
}
```

- **When TTS is not configured (`503 Service Unavailable`):**

```json
{
  "success": false,
  "message": "Text-to-speech provider is not configured",
  "error": "TTS_PROVIDER and TTS_API_KEY must be configured in your .env file before generating audio."
}
```

---

## Testing in Postman

1. **Health Check:** `GET http://localhost:5000/api/health` → Send.
2. **Identify Monument:**
   - Method: `POST`, URL: `http://localhost:5000/api/monuments/identify`
   - Body → `form-data` → Key `image` (change type from `Text` to `File`) → select a `.jpg` or `.png` photo.
   - Optional text keys: `language` = `en`, `locationHint` = `Agra, India`.
3. **Search Monuments:** `GET http://localhost:5000/api/monuments/search?q=Taj`
4. **Get by ID:** `GET http://localhost:5000/api/monuments/<monument-uuid>`
5. **Generate Audio:** `POST http://localhost:5000/api/monuments/<monument-uuid>/audio` with JSON body `{ "language": "en", "section": "overview" }`.

---

## Frontend Integration Examples (`fetch`)

### Upload Image for Identification

```ts
const formData = new FormData();
formData.append('image', selectedFile);
formData.append('language', 'en');
if (locationHint) formData.append('locationHint', locationHint);

const response = await fetch('http://localhost:5000/api/monuments/identify', {
  method: 'POST',
  body: formData, // Do NOT manually set Content-Type; the browser sets the boundary
});
const result = await response.json();
```

### Search & Fetch Details

```ts
const searchRes = await fetch(
  `http://localhost:5000/api/monuments/search?q=${encodeURIComponent(query)}`
);
const detailsRes = await fetch(`http://localhost:5000/api/monuments/${monumentId}`);
```

### Play TTS Audio Narration

```ts
const audioRes = await fetch(`http://localhost:5000/api/monuments/${monumentId}/audio`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ language: 'en', section: 'overview' }),
});
const { data } = await audioRes.json();

const audio = new Audio(`data:${data.contentType};base64,${data.audioBase64}`);
await audio.play();
```
