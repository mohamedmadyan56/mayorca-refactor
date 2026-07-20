# MAYORCA-2 (Mayorca Travel Pilgrim Management & Document Library) — Comprehensive Project Documentation

> **Last Updated:** 2026-07-20
> **Languages:** Arabic (UI), JavaScript (backend), JSX (frontend)
> **Read this if:** You are a developer inheriting or extending this system.

---

## 1. PROJECT OVERVIEW

### 1.1 Purpose & Business Logic

**Mayorca Travel** is a full-stack ERP web application for managing **Hajj (الحج) and Umrah (العمرة)** pilgrimage operations. It serves as a centralized management system for a travel agency organizing trips to Mecca (مكة) and Medina (المدينة المنورة).

### Core Business Domains

| Domain | Description |
|--------|-------------|
| **Pilgrim Management** | Register pilgrims with personal details, passports, visas, barcodes, room assignments, and track document completion statuses |
| **Trip Management** | Organize Umrah trips with flight routes, hotel contracts, and supervisor assignments |
| **Delegate / Supervisor** | Track religious guides: registration status, phones, and performance (linked pilgrims & Hajj applicants) |
| **Flight Routes** | Parse GDS raw text, manage airline bookings, seat blocks, and auto-generate summary texts |
| **Hotel Contracts** | Track hotel agreements in Mecca and Medina, room inventory by type, occupancy rates, overlap detection |
| **Hajj Applicants** | Manage Hajj lottery applicants, family linkages, payment status, and travel readiness |
| **Document Library** | Store passports, visas, barcodes, and ID documents per pilgrim |
| **Task System** | Internal task management for employees with due dates and reminders |
| **Export / Reports** | Branded Excel, Word, CSV, and PDF reports using customizable templates |
| **Access Control** | Role-based permissions, device fingerprinting, full activity audit logging |

### 1.2 Problems Solved

- Replaces scattered spreadsheets with a single structured database.
- Real-time visibility into pilgrim document status.
- Room inventory tracking across multiple hotel contracts.
- Delegate assignment and quota management.
- Full audit trail for every data change.
- Prevents unauthorized access via device fingerprinting and permission controls.

### 1.3 Tech Stack Summary

#### Backend (`mayocira-api/`)
| Layer | Technology |
|-------|------------|
| Runtime | Node.js (CommonJS) |
| Framework | Express.js 4.21.2 |
| Database | MongoDB via Mongoose 8.9.5 |
| Auth | JWT (HS256), bcryptjs |
| Validation | express-validator 7.2.1 |
| Upload | multer 1.4.5-lts.1 |
| Images | sharp 0.33.5 |
| Logging | Winston 3.17.0 |
| Security | helmet, express-rate-limit, cors |
| Testing | vitest 3.0.4, supertest 7.0.0 |

#### Frontend
| Layer | Technology |
|-------|------------|
| Framework | React 19.0.1 (SPA) |
| Build | Vite 6.2.3 |
| Routing | react-router-dom 7.16.0 |
| Styling | Tailwind CSS 4.1.14 |
| Icons | lucide-react |
| Export | exceljs 4.4.0 |
| Device ID | @fingerprintjs/fingerprintjs 5.2.0 |
| Testing | Playwright 1.61.1 |

#### Infrastructure
| Component | Technology |
|-----------|------------|
| Frontend | Vercel |
| API | Vercel (serverless) |
| Database | MongoDB Atlas |


---

## 2. ARCHITECTURE OVERVIEW

### 2.1 High-Level Pattern

The project follows a **Monolithic Layered Architecture** with an MVC-like pattern on the backend and a **Component-Based Single-Page Application** on the frontend.

```
+----------------------+        +----------------------+
|   CLIENT BROWSER     |        |   CLIENT BROWSER     |
|  (React SPA - RTL)   |        |  (React SPA - RTL)   |
| +------------------+ |        | +------------------+ |
| |   AuthContext    | |        | |    useApi.js     | |
| | (JWT + perms)    | |        | | (data fetching)  | |
| +--------+---------+ |        | +--------+---------+ |
|          |           |        |          |           |
|   HTTPS / REST JSON  |        |   HTTPS / REST JSON  |
+----------+-----------+        +----------+-----------+
           |                               |
           v                               v
+----------------------+        +----------------------+
|   VERCEL / EXPRESS   |        |   MONGODB ATLAS      |
| +------------------+ |        |   (Document Store)   |
| | Middleware Stack | |        +----------------------+
| | helmet/cors/     | |
| | rateLimit/morgan | |
| +--------+---------+ |
|          |           |
| +--------v---------+ |
| |  Express Router  | |
| +--------+---------+ |
|          |           |
| +--------v---------+ |
| |   Controllers    | |
| |  ( biz logic )   | |
| +--------+---------+ |
|          |           |
| +--------v---------+ |
| | Mongoose Models  | |
| +------------------+ |
+----------------------+
```

### 2.2 Layer Responsibilities

| Layer | Responsibility |
|-------|----------------|
| **Frontend** | UI rendering, client-side routing, state management, Excel/Word/PDF export generation, device fingerprint collection |
| **AuthContext** | JWT lifecycle in `sessionStorage`, permission matrix checks (`can(feature, action)`), device status polling every 30s |
| **Express Middleware** | Security headers (helmet), CORS origin checks, rate limiting, body parsing, request ID tagging, HTTP logging |
| **Routes** | Map HTTP paths to controller functions; chain middleware (auth, admin-only, validation) |
| **Controllers** | Core business logic: CRUD, pagination, filtering, file handling, audit logging, aggregation queries |
| **Validators** | Input sanitization via `express-validator` rule chains |
| **Models** | Mongoose schemas, indexes, virtual fields, pre-save hooks |
| **Utils** | JWT sign/verify, standardized `{success, data}` responses, custom `ApiError`, async wrapper, Winston logger |
| **Database** | MongoDB persistent document storage |


---

## 3. FOLDER STRUCTURE

### 3.1 Root
```
MAYORCA-2-main/
├── index.html              # Vite SPA entry
├── package.json            # Frontend deps & scripts
├── vite.config.js          # Vite + PWA + proxy config
├── vercel.json             # SPA fallback + API proxy
├── .env.example            # Frontend env template
├── src/                    # React frontend (3.2)
├── mayocira-api/           # Express backend (3.3)
├── public/                 # Static assets
├── _study/                 # Reference HTML docs
└── dist/                   # Build output
```

### 3.2 Frontend (`src/`)
```
src/
├── main.jsx                # React root: StrictMode + ErrorBoundary + App
├── App.jsx                 # Router + lazy pages + auth gates
├── index.css               # Tailwind + Cairo font + RTL + print styles
│
├── context/
│   └── AuthContext.jsx     # JWT session, role checks, permission matrix (CRITICAL)
│
├── hooks/
│   └── useApi.js           # GET/POST/PUT/DELETE with auto state updates (CRITICAL)
│
├── lib/
│   ├── store.js            # useData wrapper + Arabic text normalization
│   ├── utils.js            # cn() for Tailwind class merging
│   ├── helpers.js          # escapeHtml for safe HTML rendering
│   ├── session.js          # sessionStorage JWT manager (CRITICAL)
│   ├── exporter.js         # Excel/Word/CSV/PDF engine (CRITICAL)
│   ├── contractUtils.js    # Contract overlap detection + room stats
│   ├── dataResolver.js     # Relationship resolver for templates (CRITICAL)
│   ├── tableSchema.js      # Entity definitions + relationships (CRITICAL)
│   ├── gdsParser.js        # GDS flight text parser (CRITICAL)
│   ├── delegatesExport.js  # Delegate report generators
│   └── backup.js           # JSON backup export / import
│
├── components/
│   ├── Layout.jsx          # App shell: header, branding, search, azkar (CRITICAL)
│   ├── Can.jsx             # Permission-gated render wrapper
│   ├── ErrorBoundary.jsx   # Global error catch with Arabic UI
│   ├── ExportMenu.jsx      # Export format selector
│   ├── TripDashboard.jsx   # Trip detail dashboard
│   ├── TripPilgrimsManager.jsx
│   ├── SearchableDelegateSelect.jsx
│   ├── contracts/          # Contract sub-components
│   ├── delegates/          # Delegate sub-components
│   └── flights/            # Flight route sub-components
│
└── pages/                  # Route-level components (lazy-loaded)
    ├── Login.jsx           # PIN login + FingerprintJS (CRITICAL)
    ├── Dashboard.jsx       # Stats, tasks, notifications
    ├── Umrah.jsx           # Umrah trip management
    ├── Hajj.jsx            # Hajj applicant management
    ├── Pilgrims.jsx        # Pilgrim registry
    ├── Delegates.jsx       # Delegate list
    ├── DelegateProfile.jsx # Single delegate detail
    ├── FlightRoutes.jsx    # Flight route editor + GDS paste
    ├── Contracts.jsx       # Hotel contract management
    ├── Reports.jsx         # Report generation hub
    ├── ExportTemplates.jsx # Pre-built & custom templates
    ├── TemplateBuilder.jsx # Visual template builder
    ├── Tools.jsx           # Misc utilities
    ├── Settings.jsx        # company settings, employees, backup (CRITICAL)
    └── EmployeeDetail.jsx  # Employee permission & device management
```

### 3.3 Backend (`mayocira-api/`)
```
mayocira-api/
├── index.js                # Express app, middleware stack, routes (CRITICAL)
├── .env                    # Production credentials (caution!)
├── .env.example            # Env template
├── vercel.json             # Vercel function config
│
├── config/
│   ├── db.js               # MongoDB connection (CRITICAL)
│   ├── env.js              # Environment validation (CRITICAL)
│   └── cors.js             # CORS whitelist
│
├── controllers/            # Business logic + audit logging
│   ├── authController.js
│   ├── pilgrimController.js
│   ├── tripController.js
│   ├── delegateController.js
│   ├── contractController.js
│   ├── employeeController.js
│   ├── flightRouteController.js
│   ├── hajjApplicantController.js
│   ├── documentController.js
│   ├── taskController.js
│   ├── templateController.js
│   ├── settingController.js
│   ├── dashboardController.js
│   ├── groupController.js
│   └── activityController.js
│
├── models/                 # Mongoose schemas
│   ├── Admin.js            # Single admin account (CRITICAL)
│   ├── Employee.js         # Employees with pin/permissions/devices (CRITICAL)
│   ├── Pilgrim.js          # Pilgrim with trip/delegate refs (CRITICAL)
│   ├── Trip.js             # Trip with flight/contract refs (CRITICAL)
│   ├── Delegate.js
│   ├── Contract.js
│   ├── FlightRoute.js
│   ├── HajjApplicant.js
│   ├── Group.js
│   ├── Document.js
│   ├── Task.js
│   ├── Template.js
│   ├── Setting.js          # Singleton settings (CRITICAL)
│   └── Activity.js         # Audit log + device records (CRITICAL)
│
├── routes/                 # Express routers
│   ├── auth.js
│   ├── pilgrims.js
│   ├── trips.js
│   ├── delegates.js
│   ├── contracts.js
│   ├── employees.js
│   ├── flightRoutes.js
│   ├── hajjApplicants.js
│   ├── groups.js
│   ├── documents.js
│   ├── tasks.js
│   ├── templates.js
│   ├── settings.js
│   ├── activities.js
│   ├── dashboard.js
│   └── files.js
│
├── middleware/
│   ├── auth.js             # JWT verification (CRITICAL)
│   ├── adminOnly.js        # Admin role gate
│   ├── authorize.js        # Feature+action permission gate (CRITICAL)
│   ├── validate.js         # express-validator runner
│   ├── errorHandler.js     # Central error handling (CRITICAL)
│   ├── rateLimiter.js      # Rate limit configs
│   └── upload.js           # Multer config (CRITICAL)
│
├── validators/             # express-validator rules
│   ├── auth.js
│   ├── pilgrim.js
│   ├── trip.js
│   ├── delegate.js
│   ├── employee.js         # Employee + nested permissions (CRITICAL)
│   ├── contract.js
│   ├── flightRoute.js
│   ├── hajjApplicant.js
│   ├── document.js
│   ├── task.js
│   ├── template.js
│   └── setting.js
│
├── utils/
│   ├── ApiError.js         # Custom 4xx/5xx errors (CRITICAL)
│   ├── asyncHandler.js     # Promise.catch wrapper
│   ├── jwt.js              # JWT sign/verify
│   ├── response.js         # Standardized JSON responses
│   └── logger.js           # Winston logger (CRITICAL)
│
├── seeds/
│   └── seed.js             # Default admin (PIN: 0000) + settings (CRITICAL)
│
├── uploads/                # Runtime file storage
│   ├── logos/
│   ├── contracts/
│   └── documents/
│
└── logs/                   # Winston output
    ├── combined.log
    └── error.log
```


---

## 4. BACKEND FLOW (Request Lifecycle)

### 4.1 Typical Request Tracing

**Example: `POST /api/pilgrims` (create a new pilgrim)**

| Step | Component | Action |
|------|-----------|--------|
| 1 | **Client** | Sends `POST /api/pilgrims` with `Authorization: Bearer <JWT>` header |
| 2 | **Express App** (`index.js`) | request-id → helmet → cors → rate-limit (skipped, GET-only) → body-parser → morgan log |
| 3 | **Router** (`routes/pilgrims.js`) | `router.post('/', auth, adminOnly, validate(createRules), create)` |
| 4 | **Auth Middleware** | Parse `Authorization`, verify JWT with `JWT_SECRET` (HS256), attach `req.user` |
| 5 | **Admin-Only Middleware** | Check `req.user.role === 'admin'`. If not, return **403 Forbidden** |
| 6 | **Validate Middleware** | Run `express-validator` chain; convert `''` → `undefined`; on failure → `ApiError.badRequest` |
| 7 | **Controller** (`pilgrimController.create`) | `Pilgrim.create(req.body)` → Mongoose validates → create `Activity` audit → `sendSuccess(res, pilgrim, null, 201)` |
| 8 | **Response** | Returns `{ "success": true, "data": { /* pilgrim object */ } }` |

### 4.2 Async & Background Processes

- **No background job queue** is currently implemented (no Redis, Bull, or workers).
- All operations are synchronous request/response.
- Potential enhancement: Add a queue for large bulk imports or export generation.


---

## 5. DATA MODELS & DATABASE

MongoDB (document store) via Mongoose ODM.

### 5.1 Entity Relationship Diagram (ASCII)

```
+----------------+       +----------------+       +----------------+
|    Admin       |       |   Employee     |       |   Setting      |
|----------------|       |----------------|       |----------------|
| _id (ObjectId) |       | _id (ObjectId) |       | _id (ObjectId) |
| name (String)  |       | name (String)  |       | companyNameAr  |
| passwordHash   |       | pin (hashed)   |       | companyNameEn  |
| createdAt      |       | role (enum)    |       | brandingColor  |
| updatedAt      |       | permissions    |       | exportFormat   |
+----------------+       | allowedDevices |       | enableNotifs   |
                         | createdAt      |       | companyLogo    |
                         +--------+-------+       | pinCode        |
                                  |               +--------^-------+
                                  |                        |
                                  |                        |
+----------------+       +--------v-------+       +--------+
|   Pilgrim      |       |   Delegate     |       |
|----------------|       |----------------|       |
| _id            |       | _id            |       |
| name           |       | code (unique)  |       |
| gender         |       | nameAr         |       |
| category       |       | nameEn         |       |
| age            |       | phoneEgypt     |       |
| phone          |       | phoneSaudi     |       |
| passportNumber |       | registrationStatus       |
| passportType   |       | registrationDate         |
| roomType       |       | notes          |       |
| roomNumber     |       | createdAt      |       |
| visaStatus     |       +--------+-------+       |
| visaType       |                ^               |
| barcodeStatus  |                |               |
| travelPermit   |                |               |
| flightTicket   |                |               |
| idCardStatus   |                |               |
| notes          |                |               |
| groupId        |                |               |
| delegateId ----+---------------+               |
| tripId --------+---------------+               |
+----------------+                |               |
                                  |               |
+----------------+       +--------v-------+       +
|     Group      |       |     Trip       |
|----------------|       |----------------|
| _id            |       | _id            |
| name           |       | tripCode       |
| notes          |       | tripName       |
| createdAt      |       | travelDate     |
+----------------+       | returnDate     |
                         | status         |
                         | makkahRoomsCount
                         | medinaRoomsCount
                         | notes          |
                         | flightRouteId ------> FlightRoute
                         | meccaContractId ---> Contract
                         | medinaContractId --> Contract
                         | supervisorIds -----> [Delegate]
                         +----------------+

+----------------+       +----------------+       +----------------+
| FlightRoute    |       |   Contract     |       | HajjApplicant  |
|----------------|       |----------------|       |----------------|
| _id            |       | _id            |       | _id            |
| routeCode      |       | name           |       | name           |
| airlineName    |       | contractNumber |       | nationalId     |
| departureFlight|       | city (enum)    |       | phone          |
| returnFlight   |       | hotelName      |       | lotteryStatus  |
| departureAirport       | hotelAddress   |       | visaStatus     |
| arrivalAirport |       | hotelPhone     |       | travelStatus   |
| departureDate  |       | contactPerson  |       | accommodationStatus
| returnDate     |       | checkInDate    |       | supplyStatus   |
| departureTime  |       | checkOutDate   |       | linkageType    |
| seatBlock      |       | totalRooms     |       | linkedToId ----+-->(self)
| returnSeatBlock|       | usedRoomsManual|       | relationshipType
| gdsRawText     |       | isActive       |       | notes          |
| autoGenerated  |       | notes          |       | delegateId ----+--> Delegate
| status         |       | createdAt      |       | createdAt      |
+----------------+       +----------------+       +----------------+

+----------------+       +----------------+       +----------------+
|   Document     |       |     Task       |       |   Template     |
|----------------|       |----------------|       |----------------|
| _id            |       | _id            |       | _id            |
| documentType   |       | title          |       | name           |
| originalFilename       | description    |       | config (JSON)  |
| filePath       |       | priority       |       | createdAt      |
| pilgrimId      |       | category       |       +----------------+
| size (Number)  |       | dueDate        |
| uploadedAt     |       | reminderDate   |
+----------------+       | reminderTime   |
                         | reminderOption |
                         | completed      |
                         | createdBy      |
                         +----------------+

+----------------+
|   Activity     |
|----------------|
| _id            |
| employeeId     |
| action         |
| type           |
| details        |
| browserInfo    |
| visitorId      |
| screen         |
| os             |
| device         |
| isActive       |
| timestamp      |
+----------------+
```

### 5.2 Model Descriptions

| Model | Purpose | Key Fields |
|-------|---------|------------|
| **Admin** | Single-system admin account | `name`, `passwordHash` |
| **Employee** | All users (admin + staff) | `name`, `pin` (hashed), `role` (`admin`/`employee`), `permissions` (nested object), `allowedDevices` ([{visitorId, active}]) |
| **Pilgrim** | Registered Umrah pilgrims | `name`, `gender`, `category` (adult/child/infant), `passportNumber`, `visaStatus`, `barcodeStatus`, `roomType`, `roomNumber`, `delegateId`, `tripId`, `groupId` |
| **Trip** | Umrah trip groups | `tripCode`, `tripName`, `travelDate`, `returnDate`, `status`, `flightRouteId`, `meccaContractId`, `medinaContractId`, `supervisorIds` |
| **Delegate** | Religious supervisors | `code`, `nameAr`, `nameEn`, `phoneEgypt`, `phoneSaudi`, `registrationStatus` |
| **Contract** | Hotel accommodation agreements | `contractNumber`, `city` (`Mecca`/`Medina`), `hotelName`, `checkInDate`, `checkOutDate`, `totalRooms`, `usedRoomsManual`, `isActive` |
| **FlightRoute** | Airline route records | `routeCode`, `airlineName`, `departureFlightNumber`, `arrivalAirport`, `seatBlock`, `gdsRawText`, `autoGeneratedSummary` |
| **HajjApplicant** | Hajj lottery registrants | `name`, `nationalId`, `lotteryStatus`, `visaStatus`, `supplyStatus`, `linkedToId` (self-reference for families), `relationshipType` |
| **Group** | Organizational groups of pilgrims | `name`, `notes` |
| **Document** | Uploaded files (passport/visa/barcode/ID) | `documentType`, `originalFilename`, `filePath`, `pilgrimId`, `size` |
| **Task** | Internal todo items | `title`, `description`, `priority`, `dueDate`, `completed`, `reminderTime` |
| **Template** | Export template configurations | `name`, `config` (free-form JSON describing layout) |
| **Setting** | Singleton company settings | `companyNameAr`, `companyNameEn`, `brandingColor`, `exportFormat`, `enableNotifications` |
| **Activity** | Audit log + device fingerprints | `employeeId`, `action`, `type`, `details`, `visitorId`, `browserInfo`, `isActive` |

### 5.3 Relationships

| From | Field | To | Type |
|------|-------|-----|------|
| Pilgrim | `delegateId` | Delegate | Many-to-One |
| Pilgrim | `tripId` | Trip | Many-to-One |
| Pilgrim | `groupId` | Group | Many-to-One |
| Trip | `flightRouteId` | FlightRoute | Many-to-One |
| Trip | `meccaContractId` | Contract | Many-to-One |
| Trip | `medinaContractId` | Contract | Many-to-One |
| Trip | `supervisorIds` | Delegate | Many-to-Many (array of IDs) |
| HajjApplicant | `delegateId` | Delegate | Many-to-One |
| HajjApplicant | `linkedToId` | HajjApplicant | Self-referencing (family linkage) |
| Document | `pilgrimId` | Pilgrim | Many-to-One |
| Task | `createdBy` | Employee | Many-to-One |
| Activity | `employeeId` | Employee | Many-to-One |


---

## 6. API ENDPOINTS

All routes are prefixed with `/api`.

### 6.1 Authentication

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/login` | No | Login with name + PIN + fingerprint ID. Returns JWT token. |
| `GET` | `/auth/verify` | Yes | Verify current JWT validity. |
| `GET` | `/auth/me` | Yes | Get current user profile. |
| `POST` | `/auth/change-pin` | Yes | Change own PIN code. |

### 6.2 Pilgrims

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/pilgrims` | Yes | List all pilgrims (paginated). Supports `page`, `limit`, `sort`, `search`, `tripId`, `delegateId`, `groupId`, `visaStatus`. |
| `GET` | `/pilgrims/:id` | Yes | Get single pilgrim. |
| `POST` | `/pilgrims` | Admin | Create pilgrim. |
| `PUT` | `/pilgrims/:id` | Admin | Update pilgrim. |
| `DELETE` | `/pilgrims/:id` | Admin | Delete pilgrim (cascades to documents). |

### 6.3 Trips

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/trips` | Yes | List trips (paginated). Supports `status`, `delegateId` filters. |
| `GET` | `/trips/:id` | Yes | Get single trip (includes `pilgrimCount` virtual). |
| `POST` | `/trips` | Admin | Create trip. |
| `PUT` | `/trips/:id` | Admin | Update trip. |
| `DELETE` | `/trips/:id` | Admin | Delete trip. |

### 6.4 Delegates

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/delegates` | Yes | List delegates. Supports `search`, `registrationStatus`. |
| `GET` | `/delegates/:id` | Yes | Get single delegate. |
| `POST` | `/delegates` | Admin | Create delegate. |
| `PUT` | `/delegates/:id` | Admin | Update delegate. |
| `DELETE` | `/delegates/:id` | Admin | Delete delegate (blocked if linked to pilgrims/applicants). |

### 6.5 Contracts (Hotel)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/contracts` | Yes | List contracts. Supports `city`, `isActive` filters. |
| `GET` | `/contracts/:id` | Yes | Get single contract. |
| `POST` | `/contracts` | Admin | Create contract (supports file upload). |
| `PUT` | `/contracts/:id` | Admin | Update contract. |
| `DELETE` | `/contracts/:id` | Admin | Delete contract (also removes any attached file). |

### 6.6 Flight Routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/flight-routes` | Yes | List flight routes. Supports `status` filter. |
| `GET` | `/flight-routes/:id` | Yes | Get single flight route. |
| `POST` | `/flight-routes` | Admin | Create route (with optional `gdsRawText` for auto-parse). |
| `PUT` | `/flight-routes/:id` | Admin | Update route. |
| `DELETE` | `/flight-routes/:id` | Admin | Delete route. |

### 6.7 Hajj Applicants

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/hajj-applicants` | Yes | List applicants. Supports `lotteryStatus`, `delegateId` filters. |
| `GET` | `/hajj-applicants/:id` | Yes | Get single applicant. |
| `POST` | `/hajj-applicants` | Admin | Create applicant. |
| `PUT` | `/hajj-applicants/:id` | Admin | Update applicant. |
| `DELETE` | `/hajj-applicants/:id` | Admin | Delete applicant. |

### 6.8 Groups

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/groups` | Yes | List groups (paginated). |
| `GET` | `/groups/:id` | Yes | Get single group. |
| `POST` | `/groups` | Admin | Create group. |
| `PUT` | `/groups/:id` | Admin | Update group. |
| `DELETE` | `/groups/:id` | Admin | Delete group (nullifies pilgrim `groupId` references). |

### 6.9 Documents

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/documents` | Yes | List documents. Supports `pilgrimId` filter. |
| `GET` | `/documents/:id` | Yes | Get single document. |
| `POST` | `/documents` | Admin | Upload document (base64 or multipart). |
| `PUT` | `/documents/:id` | Admin | Update document metadata. |
| `DELETE` | `/documents/:id` | Admin | Delete document (also removes file from disk). |

### 6.10 Tasks

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/tasks` | Yes | List tasks. Supports `completed` filter. |
| `GET` | `/tasks/:id` | Yes | Get single task. |
| `POST` | `/tasks` | Admin | Create task. |
| `PUT` | `/tasks/:id` | Admin | Update task. |
| `DELETE` | `/tasks/:id` | Admin | Delete task. |

### 6.11 Employees

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/employees` | Admin | List employees. |
| `GET` | `/employees/:id` | Admin | Get single employee. |
| `POST` | `/employees` | Admin | Create employee. |
| `PUT` | `/employees/:id` | Admin | Update employee (permissions, devices). |
| `DELETE` | `/employees/:id` | Admin | Delete employee. |

### 6.12 Templates

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/templates` | Yes | List export templates. |
| `GET` | `/templates/:id` | Yes | Get single template. |
| `POST` | `/templates` | Admin | Create template. |
| `PUT` | `/templates/:id` | Admin | Update template. |
| `DELETE` | `/templates/:id` | Admin | Delete template. |

### 6.13 Settings

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/settings` | Yes | Get company settings (singleton). |
| `PUT` | `/settings/:id` | Admin | Update settings. |

### 6.14 Activities & Fingerprints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/activities` | Admin | List activity log (paginated). Supports `employeeId`, `action`, `type`, `search`. |
| `POST` | `/activities/fingerprints` | Yes | Register/update device fingerprint record. |
| `PATCH` | `/activities/fingerprints/:id/status` | Admin | Toggle device active/inactive status. |

### 6.15 Dashboard

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/dashboard` | Yes | Get aggregated dashboard statistics (pilgrim counts, trip statuses, etc.). |

### 6.16 Files

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/files/:type/:filename` | Yes | Serve uploaded files (types: `logo`, `contract`, `document`). Validates ownership. |

### 6.17 Response Format

All API responses follow this envelope:

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

On error:
```json
{
  "success": false,
  "error": {
    "message": "Resource not found",
    "code": "NOT_FOUND",
    "status": 404
  }
}
```


---

## 7. KEY MODULES & SERVICES

### 7.1 Authentication & Session (`src/context/AuthContext.jsx`, `src/lib/session.js`)
- **What it does:** Manages the entire login lifecycle on the frontend. Stores JWT in `sessionStorage` (not `localStorage` — cleared when tab closes). Tracks user role, permissions, and device fingerprint `visitorId`.
- **Dependencies:** React Context API, `src/lib/session.js`.
- **Key Methods:**
  - `login(userData, token, visitorId)` — stores session in `sessionStorage` with 24h expiration.
  - `logout()` — clears session and reloads page.
  - `can(feature, action)` — checks if current user has a specific permission bit.
  - `isAdmin` — boolean derived from `user?.type === 'admin'`.
  - **Device Heartbeat:** Every 30 seconds, polls `/api/activities/fingerprints` with current `visitorId`. If the device is deactivated (`isActive === false`), forces logout immediately.

### 7.2 Data Fetching (`src/hooks/useApi.js`, `src/lib/store.js`)
- **What it does:** Provides a reusable `useData(resource, defaultValue)` hook that handles GET, POST, PUT, DELETE for any REST resource.
- **Key Features:**
  - Automatically includes `Authorization: Bearer <token>` header from `sessionStorage`.
  - Auto-updates local React state after mutations.
  - Returns `[data, setData, loading, api]` tuple.
  - API object: `{ create, update, remove }`.
- **Example:**
  ```js
  const [pilgrims, setPilgrims, loading, api] = useData('pilgrims', []);
  await api.create({ name: '...' });
  ```

### 7.3 Export Engine (`src/lib/exporter.js`)
- **What it does:** Generates branded Excel (`.xlsx`), Word (`.doc`), CSV, and PDF reports from template configurations and live data.
- **Dependencies:** `exceljs`, browser Blob APIs, `tableSchema.js`, `dataResolver.js`.
- **Key Methods:**
  - `buildExportHeader(settings, title)` — Generates HTML header with company logo, name, branding color.
  - `exportToExcel(tmpl, allData, settings)` — Builds multi-sheet Excel with Merged cells, rich text, statistics blocks, QR codes, Arabic formatting.
  - `exportToWord(filename, title, html)` — Creates `.doc` file from HTML string.
  - `exportToPDF(html)` — Opens print dialog with exact color reproduction (`-webkit-print-color-adjust: exact`).
  - `exportToCSV(filename, headers, data)` — Simple CSV with BOM for Excel Arabic support.
  - `exportGridToExcel(name, gridArray)` — Exports a visual grid (from TemplateBuilder) to Excel.

### 7.4 Data Resolver (`src/lib/dataResolver.js`)
- **What it does:** Resolves cross-entity field values for export templates by following relationship chains defined in `tableSchema.js`.
- **Key Methods:**
  - `resolveCellValue(entity, entityTable, columnConfig, allData)` — Walks relationships to fetch a value from a related table.
  - `buildRows(templateConfig, allData)` — Builds array of row objects for the primary entity.
  - `buildGridGroups(config, allData)` — Groups rows by a field (e.g., group pilgrims by delegate).
  - `resolveVariableText(text, entity, primaryTable, allData)` — Replaces `{variable}` placeholders in template text with actual values.
  - `resolveStatsVariables(text, items)` — Replaces statistics variables like `{إجمالي_الكل}`, `{إجمالي_الذكور}`, etc.

### 7.5 GDS Parser (`src/lib/gdsParser.js`)
- **What it does:** Parses raw GDS (Global Distribution System) flight text into structured data. Supports Saudi Airlines (SV), Nesma (E5), EgyptAir (MS), and Flynas (XY).
- **Key Methods:**
  - `parseGDS(gdsRawText, currentFormData)` — Parses outbound and return flight lines.
  - `parseFlightLine(line)` — Extracts airline code, flight number, date (DDMMM), route (XXXYYY), times (HHMM), seat block, duration.
- **Input Example:**
  ```
  SV1234 25JAN JEDCAI 0900 1200 Y2
  MS567 01FEB CAIJED 1400 1730 Y4
  ```
- **Output:** Structured object with Arabic date formatting, airport names, airline names, auto-generated summary text.

### 7.6 Contract Utilities (`src/lib/contractUtils.js`)
- **What it does:** Hotel contract business logic.
- **Key Methods:**
  - `hasOverlap(contract, allContracts)` — Detects if a contract's date range overlaps with another active contract.
  - `getContractStats(contract, trips)` — Calculates total rooms, used rooms (from trips + manual), available rooms, occupancy percentage.

### 7.7 Settings Controller (`mayocira-api/controllers/settingController.js`)
- **What it does:** Manages singleton company settings. Enforces only one settings document in the database via pre-save hook in `Setting.js`.
- **Key Methods:**
  - `get` — Returns the single settings document (or defaults if missing).
  - `update` — Partial update of settings fields.

---

## 8. AUTHENTICATION & AUTHORIZATION

### 8.1 How Authentication Works

The system uses **JWT (JSON Web Tokens)** with **HS256** symmetric signing.

**Login Flow:**
1. User enters name + PIN on `Login.jsx`.
2. Frontend collects device fingerprint via **FingerprintJS** (`visitorId`, screen, OS, device type).
3. `POST /api/auth/login` sends `{ name, pin, fingerprintId }`.
4. Backend verifies credentials against `Admin` or `Employee` collection (bcrypt-hashed PIN).
5. On success, backend generates a JWT with payload:
   ```json
   {
     "sub": "<user-id>",
     "role": "admin" | "employee",
     "name": "...",
     "permissions": { ... }
   }
   ```
6. Backend records the device fingerprint via `Activity.create({ type: 'fingerprint', ... })`.
7. Frontend stores JWT + user data + visitorId in `sessionStorage` with a 24-hour expiration timestamp.
8. All subsequent requests include `Authorization: Bearer <token>`.

**Session Storage Schema (session.js):**
```js
{
  user: { type, name, id, permissions },
  token: "<jwt>",
  visitorId: "<fingerprint-id>",
  exp: <timestamp + 86400000>  // 24 hours
}
```

### 8.2 Roles & Permissions

| Role | Description |
|------|-------------|
| **admin** | Full system access. Can manage employees, settings, backups, and all CRUD operations. |
| **employee** | Restricted access. Read-only on most resources. Write access controlled by `permissions` object. |

**Permission Matrix (from `AuthContext.jsx`):**

Each user has a nested `permissions` object:

```js
{
  pilgrims:   { view: true, add: false, edit: false, delete: false },
  trips:      { view: true, add: false, edit: false, delete: false },
  delegates:  { view: true, add: false, edit: false, delete: false },
  contracts:  { view: true, add: false, edit: false, delete: false },
  hajj:       { view: true, add: false, edit: false, delete: false },
  flightRoutes:{ view: true, add: false, edit: false, delete: false },
  documents:  { view: true, add: false, edit: false, delete: false },
  tasks:      { view: true, add: false, edit: false, delete: false },
  groups:     { view: true, add: false, edit: false, delete: false },
  reports:    { view: true, export: false },
  templates:  { view: true, add: false, edit: false, delete: false },
  settings:   { view: false, edit: false },
  employees:  { view: false, add: false, edit: false, delete: false },
  dashboard:  { view: true }
}
```

**Default:** Admins have all `true`. New employees have `view: true` for core resources and `false` for everything else.

### 8.3 Where Auth is Enforced

- **Route Level:** All API routes (except `/auth/login`) use `auth` middleware.
- **Role Level:** Write operations use `adminOnly` middleware.
- **Permission Level:** Additional `authorize(feature, action)` middleware for fine-grained control.
- **Frontend Level:** React `Can` component conditionally renders UI based on `can(feature, action)`.
- **Device Level:** Login checks device fingerprint against `Activity` records. Deactivated devices are blocked at login.

---

## 9. CONFIGURATION & ENVIRONMENT

### 9.1 Environment Variables

#### Backend (`mayocira-api/.env`)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PORT` | Yes | Server port (dev) | `5000` |
| `MONGODB_URI` | Yes | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/mayorca` |
| `JWT_SECRET` | Yes | JWT signing secret (⚠️ MUST be strong in production) | `your_jwt_secret_change_me` |
| `NODE_ENV` | Yes | Runtime environment | `development` / `production` |
| `ALLOWED_ORIGINS` | Yes | Frontend origins for CORS | `http://localhost:5173,https://mayorca.vercel.app` |
| `UPLOAD_DIR` | Optional | Uploads base path | `uploads` |
| `LOG_LEVEL` | Optional | Winston log level | `info` |
| `RATE_LIMIT_WINDOW_MS` | Optional | Rate limit window | `60000` |
| `RATE_LIMIT_MAX` | Optional | Max requests per window | `100` |

#### Frontend (`MAYORCA-2-main/.env`)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `APP_URL` | Yes | Frontend base URL | `https://mayorca.vercel.app` |

### 9.2 Environments

| Environment | Description |
|-------------|-------------|
| **Development** | Run `npm run dev` in frontend (Vite dev server, port 5173), `npm run dev` in backend (nodemon, port 5000). Vite proxies `/api` to `localhost:5000`. |
| **Production** | Frontend built to `dist/` and deployed to Vercel. Backend deployed as Vercel serverless functions. MongoDB Atlas used for database. |

### 9.3 Vite Proxy (Development)

In `vite.config.js`:
```js
server: {
  proxy: {
    '/api': { target: 'http://localhost:5000', changeOrigin: true }
  }
}
```

This means frontend dev calls to `/api/...` are forwarded to the local Express server.

---

## 10. EXTERNAL INTEGRATIONS

| Service | SDK/Library | Purpose | Where Used |
|---------|-------------|---------|------------|
| **FingerprintJS** | `@fingerprintjs/fingerprintjs` 5.2.0 | Browser/device fingerprinting for access control | `Login.jsx` — generates visitor ID on login, sent to `/api/activities/fingerprints` |
| **ExcelJS** | `exceljs` 4.4.0 | Generate `.xlsx` export files | `exporter.js` — all Excel report generation |
| **MongoDB Atlas** | `mongoose` 8.9.5 | Cloud-hosted MongoDB database | `config/db.js` — production database |
| **Winston** | `winston` 3.17.0 | Structured application logging | `utils/logger.js` — all backend request/error logging |
| **Sharp** | `sharp` 0.33.5 | Image resizing/processing for uploaded logos | `middleware/upload.js` — optional image processing |

> **Note:** There is no payment gateway, SMS provider, email service, or third-party ERP integration at this time.

---

## 11. ERROR HANDLING STRATEGY

### 11.1 Backend Error Flow

1. **Operational Errors** (validation, not-found, auth): Thrown as `ApiError` instances in controllers/middleware.
2. **Unexpected Errors**: Caught by Mongoose (e.g., duplicate key) or by `asyncHandler` wrapper (unhandled Promise rejections).
3. **Central Handler** (`middleware/errorHandler.js`): Receives all errors via Express `next(error)`.

**Error Handler Logic:**
- If `ApiError` instance: return `{ success: false, error: { message, code, status } }` with the defined status code.
- If Mongoose `ValidationError` (`11000` duplicate key): returns `400` with human-readable field name.
- If Mongoose `CastError` (invalid ObjectId): returns `400` "Invalid ID format".
- If any other error: logs stack trace via Winston and returns generic `500` (non-leaking).

### 11.2 Frontend Error Flow

- **API Errors:** Handled in `useApi.js` — displays alerts on failure.
- **React Errors:** `ErrorBoundary.jsx` catches render errors and shows a friendly Arabic fallback UI with a reload button.
- **Global Handlers:** `main.jsx` sets `window.onerror` and `window.onunhandledrejection` to log to console.

### 11.3 Client Error Format

```json
{
  "success": false,
  "error": {
    "message": "Applicant name is required",
    "code": "VALIDATION_ERROR",
    "status": 400,
    "details": [
      { "field": "name", "message": "Applicant name is required" }
    ]
  }
}
```

### 11.4 Logging (Winston)

**Log Files:**
- `logs/combined.log` — All logs (`info` level and above) in JSON.
- `logs/error.log` — Only `error` level logs in JSON.
- **Console:** Colorized human-readable output in development.

**Log Structure:**
```json
{
  "level": "error",
  "message": "Database connection failed",
  "timestamp": "2026-07-20T12:00:00.000Z",
  "requestId": "abc-123",
  "stack": "..."
}
```

---

## 12. IMPORTANT BUSINESS LOGIC & TECHNICAL DEBT

### 12.1 Critical Business Logic

#### 12.1.1 GDS Flight Text Parsing
The `gdsParser.js` module contains fragile regex-based parsing of GDS flight text. It handles:
- Outbound and return flight lines
- Date parsing in `DDMMM` format (e.g., `25JAN`)
- Airport codes (CAI, JED, MED, HBE)
- Airline codes (SV, E5, MS, XY)
- Seat block codes (e.g., `Y2`, `Y4`)

⚠️ **Warning:** This parser assumes a specific GDS text format. Changes in airline booking system output formats may break parsing.

#### 12.1.2 Contract Overlap Detection
`contractUtils.js` `hasOverlap()` uses simple date comparison (`<` and `>`) to detect overlapping hotel contracts. This only considers active contracts and does not account for partial overlaps or room-type-specific overlaps.

#### 12.1.3 Room Occupancy Calculation
Contract room usage is calculated from:
- **Used rooms from trips:** Sum of `makkahRoomsCount` or `medinaRoomsCount` across all trips linked to the contract.
- **Manually used rooms:** `usedRoomsManual` field.
- **Available:** `totalRooms - used`.

This assumes each pilgrim in a trip consumes exactly one room, which may not reflect actual room sharing arrangements.

#### 12.1.4 Family Linkage in Hajj Applicants
Hajj applicants can be linked to each other via `linkedToId` (self-referencing). The system enforces that an applicant cannot be linked to themselves. Relationship types include: مقدم الطلب, اب, ام, زوج, زوجة, اخ, اخت, ابن, ابنه, جد, جدة, حفيد, حفيدة, فاضي.

#### 12.1.5 Device Fingerprint Access Control
New devices are registered automatically on first login. They are marked `isActive: true` by default. An admin can deactivate devices via the employee detail page. The frontend polls device status every 30 seconds and will force logout if the device is deactivated.

### 12.2 Technical Debt & Gotchas

| Issue | Location | Severity |
|-------|----------|----------|
| **Hardcoded Arabic text** | Multiple files (`gdsParser.js`, `exporter.js`) | Medium — Makes internationalization difficult |
| **No i18n framework** | Entire frontend | Medium — All UI labels are hardcoded Arabic strings |
| **SessionStorage for JWT** | `session.js` | Low — Cleared on tab close; acceptable for this threat model |
| **No refresh token mechanism** | Auth flow | Medium — JWT expires after 24h; user must re-login |
| **Repository contains `.env`** | `mayocira-api/.env` | **HIGH** — Production credentials are committed to git |
| **No automated backup** | `backup.js` | Medium — Manual backup/restore only via Settings page |
| **No input sanitization beyond express-validator** | Controllers | Low/Medium — Could benefit from a dedicated sanitizer |
| **Rate limiter skips non-GET methods** | `middleware/rateLimiter.js` | Low — Documented behavior but might be unexpected |
| **Export generation is client-side** | `exporter.js` | Medium — Large datasets could crash browser; no server-side rendering |
| **No database migrations** | Mongoose | Medium — Schema changes rely on Mongoose's flexible schema |
| **Seed script handles a hardcoded visitor ID** | `seeds/seed.js` line 9 | Low — `DEVICE_VISITOR_ID = '1fc23c6080d7008bd08129d0ecf1df5f'`; personalizes seeds |

### 12.3 Known Limitations

- **No multi-tenant support** — The system assumes a single travel agency.
- **No email/SMS notifications** — Task reminders are UI-only; no external notification channel.
- **No offline support** — PWA is configured but no service worker caching strategy for data.
- **Single admin account** — The `Admin` model enforces only one document; no multi-admin support.
- **No API versioning** — All routes are under `/api/` with no version prefix.

---

## 13. QUICK START FOR NEW DEVELOPERS

### Prerequisites
- Node.js 20+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & Install
```bash
cd MAYORCA-2-main
npm install
cd mayocira-api && npm install
```

### 2. Configure Environment
```bash
cp mayocira-api/.env.example mayocira-api/.env
# Edit mayocira-api/.env with your MongoDB URI and JWT secret
```

### 3. Seed Database
```bash
cd mayocira-api && node seeds/seed.js
# Creates admin user (name: admin, PIN: 0000)
```

### 4. Run Development
```bash
# Terminal 1 — Backend
cd mayocira-api && npm run dev

# Terminal 2 — Frontend
cd MAYORCA-2-main && npm run dev
```

### 5. Access
- Frontend: `http://localhost:5173`
- API: `http://localhost:5000`
- Login with `admin` / `0000`

---

*End of Documentation.*
