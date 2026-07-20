# توثيق معمارية مشروع MAYORCA Travel - نظام إدارة رحلات العمرة والحج

---

## 1. نظرة عامة على المشروع

### الهدف والمنطق التجاري

**MAYORCA Travel** هو نظام تخطيط موارد المؤسسات (ERP) متخصص في إدارة رحلات **العمرة والحج** لشركة سياحة مصرية. الهدف الأساسي هو رقمنة وإدارة دورة حياة الرحلة بالكامل بدءاً من تسجيل المعتمرين والحجاج مروراً بإدارة المشرفين (المندوبين)، حجوزات الطيران، عقود الفنادق، وجداول السفر، وصولاً إلى تصدير التقارير والكشوفات.

النظام يحل مشكلة رئيسية: **غياب منصة موحدة** تربط بين جميع عناصر رحلة العمرة/الحج — المعتمر، المندوب (الوسيط)، الرحلة، مسار الطيران، والعقد الفندقي — في نظام واحد مع إمكانية تتبع الحالات (Status Tracking) لكل عنصر وتصدير تقارير احترافية متعددة الصيغ.

### التقنيات المستخدمة

| الطبقة | التقنية |
|--------|---------|
| **Frontend Framework** | React 19 مع Vite 6 |
| **Routing** | React Router v7 |
| **Styling** | Tailwind CSS v4 |
| **Icons** | Lucide React |
| **State Management** | React Context + Zustand-like `useApi` hook |
| **PWA** | vite-plugin-pwa |
| **Backend Framework** | Node.js + Express 4 |
| **Database** | MongoDB via Mongoose 8 |
| **Authentication** | JWT (HS256) + bcryptjs |
| **Validation** | express-validator |
| **File Upload** | Multer + Sharp (logo processing) |
| **Logging** | Winston + Morgan |
| **Security** | Helmet, CORS, express-rate-limit |
| **Export** | ExcelJS + Browser Blob based Word/CSV/PDF |
| **Device Fingerprinting** | @fingerprintjs/fingerprintjs |
| **Testing** | Vitest + Supertest |
| **Deployment** | Vercel (frontend + API proxy) |

---

## 2. نظرة عامة على المعمارية (Architecture)

### نمط المعمارية

يتبع المشروع نمط **Monolithic SPA + REST API**:

- **Frontend**: SPA (Single Page Application) من صفحة واحدة مع توجيه من جانب العميل (Client-side Routing) باستخدام React Router.
- **Backend**: خادم Express واحد (Monolith) متصل بقاعدة MongoDB واحدة.

ليس هناك Microservices ولا GraphQL — كل شيء REST مع معمارية طبقات كلاسيكية داخل الباك إند.

### مخطط المكونات الرئيسية (ASCII)

```
┌──────────────────────────────────────────────────────────────────────┐
│                          BROWSER (PWA)                              │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                    React SPA (Vite)                            │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │ │
│  │  │  Login   │ │  Layout  │ │  Pages   │ │   Components     │ │ │
│  │  │  Page    │ │(Sidebar+ │ │(15 page  │ │  (Can, Export,   │ │ │
│  │  │          │ │  Header) │ │ modules) │ │   Tables, Forms)  │ │ │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘ │ │
│  │  ┌──────────────────────────────────────────────────────────┐ │ │
│  │  │              Lib Layer                                   │ │ │
│  │  │  ┌───────┐ ┌─────┐ ┌────────┐ ┌──────┐ ┌─────────────┐ │ │ │
│  │  │  │ Store │ │Api  │ │Export  │ │Session│ │dataResolver │ │ │ │
│  │  │  │(useApi│ │Hook │ │(Word/  │ │Manager│ │ + tableSchema│ │ │ │
│  │  │  │)      │ │     │ │Excel/  │ │(JWT)  │ │             │ │ │ │
│  │  │  │       │ │     │ │CSV/PDF)│ │       │ │             │ │ │ │
│  │  │  └───────┘ └─────┘ └────────┘ └──────┘ └─────────────┘ │ │ │
│  │  └──────────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────────────┘ │
└────────────────────────────┬────────────────────────────────────────┘
                             │ HTTP (REST / JSON)
                             │ Bearer Token (JWT)
                             ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    Vercel Proxy (vercel.json)                        │
│         /api/*  ──→  https://mayorca-api.vercel.app/api/*          │
│         /*     ──→  /index.html                                    │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    Express.js Backend                               │
│                                                                     │
│  ┌──────────────┐    ┌────────────────┐    ┌────────────────────┐  │
│  │  Middleware    │───▶│   Router Layer  │───▶│  Controllers      │  │
│  │  Stack        │    │  16 route files │    │  15 controllers   │  │
│  │  (CORS,       │    │  /api/auth     │    │  (asyncHandler    │  │
│  │   Helmet,     │    │  /api/pilgrims │    │   wrapper)        │  │
│  │   RateLimit,  │    │  /api/trips    │    └────────┬───────────┘  │
│  │   Morgan,     │    │  ...           │             │              │
│  │   auth)       │    └────────────────┘             ▼              │
│  └──────────────┘                              ┌──────────────────┐ │
│                                                 │  Mongoose Models │ │
│  ┌──────────────┐    ┌────────────────┐         │  (14 models)    │ │
│  │  Utilities    │    │  Middleware     │         │  Pilgrim, Trip, │ │
│  │  ApiError     │    │  auth,         │         │  Delegate, ...  │ │
│  │  asyncHandler │    │  adminOnly,    │         └────────┬────────┘ │
│  │  jwt, logger  │    │  authorize,    │                  │          │
│  │  response     │    │  validate,     │                  ▼          │
│  │               │    │  upload,       │         ┌──────────────────┐│
│  │               │    │  rateLimiter   │         │    MongoDB       ││
│  └──────────────┘    └────────────────┘         │   (Atlas)        ││
│                                                  └──────────────────┘│
└──────────────────────────────────────────────────────────────────────┘
```

### طبقات المسؤولية

| الطبقة | المسؤولية |
|--------|-----------|
| **Middleware Stack** | أمان (Helmet, CORS)، تحديد معدل الطلبات (Rate Limiting)، تسجيل الطلبات (Morgan)، معالجة جسم الطلب (Body Parsing), إضافة Request ID |
| **Auth Middleware** | التحقق من JWT token، استخراج المستخدم والصلاحيات، منع الوصول غير المصرح به |
| **Validation Middleware** | التحقق من صحة المدخلات عبر `express-validator` قبل وصولها للـ Controller |
| **Routes** | ربط HTTP endpoints بالـ Controllers المناسبة وتطبيق الـ Middleware |
| **Controllers** | معالجة الطلب (Request Handling)، استدعاء Mongoose Models، تسجيل النشاطات (Activity Logging)، إرسال الرد الموحد |
| **Models** | تعريف Schemas، العلاقات، الفهارس، Virtuals، Validators |
| **DB Layer** | الاتصال بـ MongoDB عبر Mongoose مع connection pooling |
| **Utilities** | أدوات مساعدة: JWT signing/verification, Error classes, Response formatting, Winston logger |
| **Validation Rules** | قواعد تحقق مفصلة لكل Entity |

---

## 3. هيكل المجلدات

```
MAYORCA-2-main/
│
├── index.html                          # نقطة الدخول للـ SPA (RTL, Arabic)
├── package.json                        # Dependencies: React 19, Vite 6, Tailwind v4
├── vite.config.js                      # Vite config: PWA, Tailwind, API proxy (:5000)
├── vercel.json                         # Vercel rewrites: SPA + API proxy
├── .env.example                        # APP_URL فقط
├── .gitignore
├── README.md
│
├── public/
│   └── favicon.svg                     # أيقونة التطبيق
│
├── src/                                # ★ FRONTEND (React SPA)
│   ├── main.jsx                        # Bootstrap: ReactDOM + ErrorBoundary
│   ├── App.jsx                         # Router + Lazy-loaded pages + AuthProvider
│   ├── index.css                       # Tailwind v4 + CSS variables + dark theme + print
│   │
│   ├── context/
│   │   └── AuthContext.jsx             # ★ Core: إدارة حالة المصادقة (login, logout, can, 
│   │                                     device status polling كل 30s)
│   │
│   ├── hooks/
│   │   └── useApi.js                   # ★ Core: hook CRUD عام (get, create, update, delete)
│   │                                     مع auto-fetch و sessionStorage token
│   │
│   ├── lib/                            # ★ Core: مكتبات ومنطق الأعمال
│   │   ├── store.js                    # غلاف (wrapper) حول useApi — استخدام مبسط
│   │   ├── session.js                  # إدارة sessionStorage: token, user, expiry (24h)
│   │   ├── helpers.js                  # escapeHtml
│   │   ├── utils.js                    # useClipboard hook + cn()
│   │   ├── exporter.js                 # ★ Core: محرك التصدير (Word/HTML, Excel/ExcelJS, CSV)
│   │   ├── delegatesExport.js          # تصدير خاص بتقارير المندوبين
│   │   ├── backup.js                   # Backup/Restore كل الـ data كـ JSON
│   │   ├── contractUtils.js            # hasOverlap, getContractStats
│   │   ├── gdsParser.js                # ★ Core: محلل نصوص GDS (أنظمة حجز الطيران)
│   │   ├── tableSchema.js              # ★ Core: تعريف جميع الجداول والحقول والعلاقات
│   │   └── dataResolver.js             # ★ Core: محلل العلاقات بين الكيانات للتصدير
│   │
│   ├── pages/                          # صفحات التطبيق (15 صفحة)
│   │   ├── Login.jsx                   # PIN login + FingerprintJS
│   │   ├── Dashboard.jsx               # إحصائيات + غرف مكة/المدينة + مهام
│   │   ├── Umrah.jsx                   # إدارة رحلات العمرة + قوائم التفتيش
│   │   ├── Hajj.jsx                    # إدارة متقدمي الحج
│   │   ├── Pilgrims.jsx                # إدارة المعتمرين
│   │   ├── Delegates.jsx               # إدارة المندوبين
│   │   ├── DelegateProfile.jsx         # ملف مندوب + معتمرينه
│   │   ├── Contracts.jsx               # عقود الفنادق
│   │   ├── FlightRoutes.jsx            # مسارات الطيران + GDS Parser
│   │   ├── Reports.jsx                 # تشغيل قوالب التصدير
│   │   ├── Settings.jsx                # إعدادات الشركة
│   │   ├── Tools.jsx                   # لوحة المدير: موظفين + أجهزة + نسخ احتياطي
│   │   ├── EmployeeDetail.jsx          # تحرير موظف + صلاحياته
│   │   ├── ExportTemplates.jsx         # قائمة قوالب التصدير
│   │   └── TemplateBuilder.jsx         # ★ Core: منشئ قوالب التصدير (سحب وإفلات)
│   │
│   └── components/                     # مكونات مشتركة
│       ├── Layout.jsx                  # الهيكل الرئيسي: sidebar + header + search
│       ├── Can.jsx                     # مكون حماية الصلاحيات (Render Prop)
│       ├── ErrorBoundary.jsx           # مصيدة أخطاء React
│       ├── ExportMenu.jsx             # قائمة تصدير منسدلة
│       ├── SearchableDelegateSelect.jsx # اختيار مندوب مع بحث
│       ├── TripDashboard.jsx           # بطاقة الرحلة (حالة + checklist + flight route)
│       ├── TripPilgrimsManager.jsx     # إدارة معتمرين الرحلة
│       ├── contracts/                  # 7 مكونات فرعية للعقود
│       ├── delegates/                  # 4 مكونات فرعية للمندوبين
│       └── flights/                    # 3 مكونات فرعية لمسارات الطيران
│
├── mayocira-api/                       # ★ BACKEND (Express.js)
│   ├── index.js                        # ★ نقطة الدخول: Express setup + routes + error handler
│   ├── package.json                    # Express, Mongoose, JWT, bcrypt, winston, multer...
│   ├── .env.example                    # نموذج متغيرات البيئة (10 متغيرات)
│   ├── vercel.json                     # Vercel serverless config
│   ├── nodemon.json                    # Nodemon watch
│   │
│   ├── config/
│   │   ├── db.js                       # اتصال MongoDB: pool 10, timeout 5s
│   │   ├── env.js                      # التحقق من صحة المتغيرات البيئية
│   │   └── cors.js                     # CORS origins من env (مفصولة بفاصلة)
│   │
│   ├── middleware/
│   │   ├── auth.js                     # ★ JWT verification (HS256)
│   │   ├── adminOnly.js                # حماية مسارات المدير فقط
│   │   ├── authorize.js                # ★ التحقق من صلاحيات feature + action
│   │   ├── validate.js                 # تشغيل express-validator
│   │   ├── errorHandler.js             # ★ معالجة مركزية للأخطاء
│   │   ├── rateLimiter.js              # 3 limiters: عام، مصادقة، رفع ملفات
│   │   └── upload.js                   # Multer config: logos, contracts, documents
│   │
│   ├── models/                         # ★ 14 Mongoose Models
│   │   ├── Admin.js                    # مدير واحد فقط (singleton)
│   │   ├── Employee.js                 # موظف + صلاحيات + أجهزة مسموحة
│   │   ├── Pilgrim.js                  # معتمر (الحقول + العلاقات)
│   │   ├── Trip.js                     # رحلة عمرة
│   │   ├── Delegate.js                 # مندوب/مشرف
│   │   ├── Contract.js                 # عقد فندق
│   │   ├── FlightRoute.js              # مسار طيران
│   │   ├── HajjApplicant.js            # متقدم حج
│   │   ├── Group.js                    # مجموعة معتمرين
│   │   ├── Task.js                     # مهمة
│   │   ├── Document.js                 # مستند
│   │   ├── Template.js                 # قالب تصدير
│   │   ├── Setting.js                  # إعدادات الشركة (singleton)
│   │   └── Activity.js                 # سجل النشاطات + بصمات الأجهزة
│   │
│   ├── routes/                         # ★ 16 route files
│   │   ├── auth.js                     # POST /login, GET /verify, GET /me, POST /change-pin
│   │   ├── pilgrims.js                 # CRUD
│   │   ├── trips.js                    # CRUD
│   │   ├── delegates.js                # CRUD
│   │   ├── employees.js                # CRUD (admin only)
│   │   ├── groups.js                   # CRUD
│   │   ├── flightRoutes.js             # CRUD
│   │   ├── contracts.js                # CRUD + file upload
│   │   ├── documents.js                # CRUD + file upload
│   │   ├── hajjApplicants.js           # CRUD
│   │   ├── tasks.js                    # CRUD
│   │   ├── templates.js                # CRUD
│   │   ├── settings.js                 # GET + PUT
│   │   ├── activities.js               # GET + fingerprints + toggle device
│   │   ├── dashboard.js                # GET aggregated stats
│   │   └── files.js                    # GET serve uploaded files
│   │
│   ├── controllers/                    # ★ 15 controllers
│   │   ├── authController.js           # Login dual-model + device whitelist
│   │   ├── pilgrimController.js        # CRUD + populate relations
│   │   ├── tripController.js           # CRUD + virtual pilgrimCount
│   │   ├── delegateController.js       # CRUD + dependency checks
│   │   ├── employeeController.js       # CRUD + bcrypt + task dependency
│   │   ├── groupController.js          # CRUD + unlink pilgrims on delete
│   │   ├── flightRouteController.js    # CRUD + trip dependency
│   │   ├── contractController.js       # CRUD + file cleanup
│   │   ├── documentController.js       # CRUD + base64
│   │   ├── hajjApplicantController.js  # CRUD + linkedTo self-link protection
│   │   ├── taskController.js           # CRUD
│   │   ├── templateController.js       # CRUD + search by name
│   │   ├── settingController.js        # Get-or-create + update
│   │   ├── activityController.js       # List + fingerprint upsert + device toggle
│   │   └── dashboardController.js      # Aggregated counts
│   │
│   ├── validators/                     # 12 validator files
│   │   ├── auth.js, pilgrim.js, trip.js, delegate.js, employee.js
│   │   ├── contract.js, flightRoute.js, hajjApplicant.js
│   │   ├── document.js, setting.js, task.js, template.js
│   │
│   ├── utils/
│   │   ├── ApiError.js                 # ★ Custom error class + static factories
│   │   ├── asyncHandler.js             # ★ Express async error wrapper
│   │   ├── jwt.js                      # signToken + verifyToken (HS256)
│   │   ├── logger.js                   # Winston: file (error.log + combined.log) + console
│   │   └── response.js                 # sendSuccess + sendError موحد
│   │
│   └── seeds/
│       ├── seed.js                     # Admin default (0000) + Settings + device whitelist
│       └── seedTemplates.js            # 7 قوالب تصدير مسبقة
│
├── dist/                               # Build output (Vite)
│
└── _study/                             # ملاحظات دراسة غير رسمية
```

---

## 4. تدفق الباك إند (دورة حياة الطلب)

### تدفق كامل: من الطلب إلى الرد

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Client  │────▶│ Vercel   │────▶│  Express  │────▶│  Morgan   │────▶│  Helmet  │
│  (React) │     │  Proxy   │     │  App      │     │  Logging  │     │  Security │
└──────────┘     └──────────┘     └──────────┘     └──────────┘     └──────────┘
                                                                          │
                                                                          ▼
                                    ┌──────────┐     ┌──────────┐     ┌──────────┐
                                    │  Error   │◀────│  Router  │◀────│  CORS +  │
                                    │  Handler │     │  Layer   │     │  Rate    │
                                    │          │     │          │     │  Limiter │
                                    └──────────┘     └──────────┘     └──────────┘
                                                           │
                                                           ▼
                                              ┌──────────────────────┐
                                              │  Middleware Chain     │
                                              │  ┌────────────────┐  │
                                              │  │ auth (JWT)     │  │
                                              │  ├────────────────┤  │
                                              │  │ adminOnly     │  │  (للـ CRUD)
                                              │  │ OR authorize  │  │
                                              │  ├────────────────┤  │
                                              │  │ validate      │  │
                                              │  └────────────────┘  │
                                              └──────────────────────┘
                                                           │
                                                           ▼
                                              ┌──────────────────────┐
                                              │  Controller          │
                                              │  ┌────────────────┐  │
                                              │  │ asyncHandler   │  │
                                              │  │ → Model.query  │  │
                                              │  │ → Activity.Log  │  │
                                              │  │ → sendSuccess  │  │
                                              │  └────────────────┘  │
                                              └──────────┬───────────┘
                                                         │
                                                         ▼
                                              ┌──────────────────────┐
                                              │  MongoDB             │
                                              └──────────────────────┘
```

### مثال عملي: إنشاء معتمر جديد (POST /api/pilgrims)

1. **الطلب**: الـ React frontend يرسل `POST /api/pilgrims` مع `Authorization: Bearer <token>` وجسم الطلب JSON.
2. **Vercel Proxy**: يعيد توجيه `/api/pilgrims` إلى `https://mayorca-api.vercel.app/api/pilgrims`.
3. **Express Middleware Stack**:
   - `helmet` يضبط headers أمنية
   - `cors` يتحقق من الأصل المسموح
   - `generalLimiter` يتحقق من معدل الطلبات
   - `express.json` يحلل جسم الطلب (limit 10mb)
   - `morgan` يسجل الطلب عبر Winston
   - `uuid` يضيف Request ID للـ req و response header
4. **Route**: `router.post('/', auth, adminOnly, validate(createRules), create)`
5. **Auth Middleware**: يتحقق من `Bearer token`، يفك تشفير JWT (HS256)، يضع `req.user` مع `{id, role, name, permissions}`.
6. **adminOnly Middleware**: يتحقق أن `req.user.role === 'admin'`.
7. **validate Middleware**: يشغل express-validator rules (name مطلوب، category enum، إلخ). لو فشل، يرمي `ApiError.badRequest` مع تفاصيل الأخطاء.
8. **Controller**: ينفذ `Pilgrim.create(req.body)`، ثم يسجل نشاط `create_pilgrim` في Activity model، ثم يرسل رد 201 مع `sendSuccess`.
9. **Error Handler**: لو أي خطأ يحدث في أي خطوة (ValidationError، CastError، duplicate key...)، الـ `asyncHandler` يلتقط الاستثناء ويمرره لـ `errorHandler` الذي يسجل في Winston ويعيد رد خطأ منظم.
10. **الرد**: يعود للـ Client كـ JSON موحد.

### العمليات غير المتزامنة (Background Jobs / Queues / Async)

**لا يوجد** نظام queues أو background jobs أو cron jobs. كل العمليات متزامنة (synchronous) ضمن دورة حياة الطلب.

العمليات غير المتزامنة الوحيدة:
- **Device status polling**: الـ frontend يفحص حالة الجهاز كل 30 ثانية (`setInterval` في AuthContext).
- **MongoDB connection**: غير متزامن طبعاً لكن يُنتظر عند بدء التشغيل.
- **Graceful Shutdown**: يستمع لـ SIGTERM/SIGINT ويغلق الاتصالات.
- **Activity TTL index**: MongoDB يحذف تلقائياً السجلات الأقدم من 90 يوماً.

---

## 5. نماذج البيانات وقاعدة البيانات

### قائمة الـ Models مع الحقول

#### Admin (مدير النظام)
```
Admin {
  _id: ObjectId
  name: String (default: "admin")
  passwordHash: String [مطلوب]
  role: String (enum: ["admin"], default: "admin")
  timestamps
}
• Singleton: pre-save hook يمنع إنشاء أكثر من Admin واحد
• passwordHash يُحذف من JSON تلقائياً via toJSON.transform
```

#### Employee (موظف)
```
Employee {
  _id: ObjectId
  name: String [مطلوب, unique]
  passwordHash: String [مطلوب]
  allowedDevices: [{ visitorId: String, active: Boolean }]
  permissions: {
    reports:       { export, print }
    manifest:      { export, print }
    contracts:     { export, print, download }
    delegates:     { export, print }
    delegateProfile: { export, print }
    flightRoutes:  { export, print }
    pilgrims:      { export }
    hajj:          { print }
    documents:     { download, upload }
  }
  timestamps
}
• passwordHash يُحذف من JSON
```

#### Pilgrim (معتمر)
```
Pilgrim {
  _id: ObjectId
  name: String [مطلوب]
  gender: "ذكر" | "أنثى"
  category: "بالغ" | "طفل" | "رضيع"
  phone: String
  passportNumber: String
  passportType: "لم يتم الاستلام" | "أصل" | "صورة" | ""
  hasImage: "لا" | "نعم"
  visaStatus: "مطلوب" | "تم" | "غير مطلوب" | "قيد التنفيذ"
  visaType: String
  travelPermit: "قيد التنفيذ" | "تم" | "غير مطلوب"
  barcodeStatus: "مطلوب" | "تم" | "غير مطلوب"
  flightTicket: String (default: "مع الرحلة")
  idCardStatus: "غير تم" | "تم"
  roomType: String
  roomNumber: String
  notes: String
  hotelNames: [String]
  groupId → Group (nullable)
  tripId → Trip (nullable)
  delegateId → Delegate (nullable)
  timestamps
}
• Indexed: name, passportNumber, phone, tripId, delegateId, createdAt
```

#### Delegate (مندوب/مشرف)
```
Delegate {
  _id: ObjectId
  code: String [مطلوب, unique]
  nameAr: String [مطلوب]
  phoneEgypt: String
  phoneSaudi: String
  registrationStatus: "غير مسجل" | "مسجل وغير مفعل" | "مسجل ومفعل"
  registrationDate: String
  notes: String
  timestamps
}
```

#### Trip (رحلة عمرة)
```
Trip {
  _id: ObjectId
  tripCode: String [مطلوب, unique]
  tripName: String [مطلوب]
  travelDate: Date
  returnDate: Date
  status: "مستقبلية" | "نشطة" | "مكتملة"
  flightRouteId → FlightRoute (nullable)
  meccaContractId → Contract (nullable)
  medinaContractId → Contract (nullable)
  makkahRoomsCount: Number (min: 0)
  medinaRoomsCount: Number (min: 0)
  supervisorIds: [Delegate]
  notes: String
  chkVisas, chkBarcodes, chkFlights, chkIdCards, chkFiles: Boolean
  timestamps
}
• Virtual: pilgrimCount (count of Pilgrims with this tripId)
```

#### Contract (عقد فندق)
```
Contract {
  _id: ObjectId
  name: String [مطلوب]
  city: "مكة" | "المدينة" [مطلوب]
  contractNumber: String
  checkInDate: Date
  checkOutDate: Date
  notes: String
  contractFile: String (stored filename)
  contractFileName: String (original filename)
  isActive: Boolean
  hotelName, hotelAddress, hotelPhone, contactPerson: String
  totalRooms: Number
  usedRoomsManual: Number
  singleRooms, doubleRooms, tripleRooms, quadRooms, quintupleRooms, sextupleRooms: Number
  timestamps
}
```

#### FlightRoute (مسار طيران)
```
FlightRoute {
  _id: ObjectId
  routeCode: String [مطلوب]
  gdsRawText: String (نص GDS خام لل Paste)
  provider: String
  operationalNotes: String
  airlineName, departureFlightNumber, departureAirport, arrivalAirport: String
  departureDate, departureTime: String
  seatBlock: String (مثلاً: "SV234")
  returnAirlineName, returnFlightNumber, returnDepartureAirport, returnArrivalAirport: String
  returnDate, returnDepartureTime: String
  returnSeatBlock: String
  autoGeneratedSummary: String (ملخص GDS المُنشأ تلقائياً)
  status: String (default: "Planned")
  timestamps
}
```

#### HajjApplicant (متقدم حج)
```
HajjApplicant {
  _id: ObjectId
  name: String [مطلوب]
  nationalId: String
  phone: String
  lotteryStatus: "قيد الانتظار" | "مقبول" | "مرفوض"
  visaStatus: String (default: "لم تبدأ")
  travelStatus: String (default: "لم تبدأ")
  accommodationStatus: String (default: "لم يتم التسكين")
  supplyStatus: "لم يتم الدفع" | "تم الدفع"
  relationshipType: "مقدم الطلب" | "اب" | "ام" | ... (13 قيمة)
  linkageType: String
  notes: String
  delegateId → Delegate (nullable)
  linkedToId → HajjApplicant (nullable, self-reference مع validator يمنع self-link)
  timestamps
}
```

#### Group (مجموعة)
```
Group {
  _id: ObjectId
  name: String [مطلوب]
  notes: String
  timestamps
}
• Virtual: pilgrimCount
```

#### Task (مهمة)
```
Task {
  _id: ObjectId
  title: String [مطلوب]
  description: String
  priority: String (default: "medium")
  category: String (default: "عام")
  dueDate, reminderDate, reminderTime, reminderOption: String
  completed: Boolean
  notified: Boolean
  createdBy → Employee (nullable)
  timestamps
}
```

#### Document (مستند)
```
Document {
  _id: ObjectId
  documentType: "Passport" | "Visa" | "Barcode" | "ID" | "General"
  storedFilename: String [مطلوب]
  originalFilename: String [مطلوب]
  fileExtension: String
  size: Number
  pilgrimId → Pilgrim (nullable)
  timestamps
}
```

#### Template (قالب تصدير)
```
Template {
  _id: ObjectId
  name: String [مطلوب]
  config: Mixed (أي JSON - مرن بالكامل)
  timestamps
}
• config يحتوي على تعريف القالب: columns, headers, grid, متغيرات...
```

#### Setting (إعدادات - Singleton)
```
Setting {
  _id: ObjectId
  companyNameAr: String (default: "مايوركا للسياحة")
  companyNameEn: String (default: "MAYORCA Travel")
  companyLogo: String (base64)
  brandingColor: String (Hex, default: "#D90429")
  exportFormat: "PDF" | "Excel"
  enableNotifications: Boolean
  timestamps
}
• Singleton: pre-save hook
```

#### Activity (نشاط + بصمة جهاز)
```
Activity {
  _id: ObjectId
  employeeId → Employee (nullable)
  action: String [مطلوب]
  details: String
  browserInfo: String
  visitorId: String
  type: "activity" | "fingerprint"
  screen: String
  isActive: Boolean
  os: String
  device: String
  timestamp: Date (default: now)
  timestamps
}
• TTL Index: expiresAfterSeconds: 90 days
• يُستخدم مزدوجاً: لتسجيل النشاطات ولتخزين بصمات الأجهزة
```

### العلاقات بين النماذج (ERD)

```
┌─────────────┐          ┌──────────────┐         ┌────────────────┐
│   Pilgrim   │─────────▶│    Trip      │         │  FlightRoute   │
│  (معتمر)    │   N:1    │  (رحلة)      │   1:1   │  (مسار طيران)  │
│             │          │              │◀────────│                │
│ delegateId  │───┐      │ flightRouteId│         └────────────────┘
│ tripId      │   │      │ meccaContractId──┐
│ groupId     │   │      │ medinaContractId─┤──┐
└─────────────┘   │      └──────────────────┘  │  │
                  │      ┌──────────────┐       │  │
                  └─────▶│   Delegate   │       │  │
                   N:1   │  (مندوب)     │       │  │
                         │              │       │  │
                         │ supervisorIds│──┐    │  │
                         └──────────────┘  │    │  │
                                           │    │  │
                         ┌─────────────────┘    │  │
                         │   ┌──────────────────┘  │
                         ▼   ▼                     ▼
                  ┌──────────────────────────────────────┐
                  │            Contract                   │
                  │        (عقد فندق - مكة/المدينة)      │
                  └──────────────────────────────────────┘

┌────────────────┐       ┌──────────────┐
│ HajjApplicant  │   N:1 │   Delegate   │
│ (متقدم حج)     │──────▶│  (مندوب)     │
│                │       └──────────────┘
│ linkedToId     │──┐
└────────────────┘  │  (self-reference)
                    ▼
            ┌────────────────┐
            │ HajjApplicant  │
            │ (self: N:1)    │
            └────────────────┘

┌──────────────┐       ┌──────────────┐
│   Pilgrim    │   N:1 │    Group     │
│  (معتمر)     │──────▶│  (مجموعة)    │
└──────────────┘       └──────────────┘

┌──────────────┐       ┌──────────────┐
│   Pilgrim    │   N:1 │   Document   │
│  (معتمر)     │◀──────│  (مستند)    │
└──────────────┘       └──────────────┘

┌──────────────┐       ┌──────────────┐
│    Task      │   N:1 │   Employee   │
│  (مهمة)     │──────▶│  (موظف)      │
└──────────────┘       └──────────────┘

┌──────────────┐
│   Activity   │── employeeId → Employee (nullable)
│  (نشاط)     │
└──────────────┘
```

### ملاحظات على قواعد البيانات

- **Singletons**: كل من `Admin` و `Setting` لديهما pre-save hook يمنع إنشاء أكثر من مستند واحد.
- **Self-reference**: `HajjApplicant.linkedToId` يشير إلى `HajjApplicant` آخر مع validator يمنع self-link.
- **Soft delete**: غير موجود في أي Model — الحذف فعلي (hard delete) مع فحص التبعيات.
- **Virtuals**: `Trip.pilgrimCount` و `Group.pilgrimCount` محسوبان dynamically عبر Mongoose virtuals (count).
- **TTL Index**: `Activity.timestamp` لديه `expireAfterSeconds: 7776000` (90 يوم) للحذف التلقائي.
- **Authentication**: `Employee.allowedDevices` يسمح بتقييد الدخول بأجهزة محددة.

---

## 6. الـ API Endpoints

جميع الـ endpoints تتبع النمط: `/api/{resource}`. **لا يوجد versioning** (لا v1/v2).

### المصادقة (Auth)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| POST | `/api/auth/login` | ❌ | ❌ | تسجيل الدخول (name + pin + fingerprintId) |
| GET | `/api/auth/verify` | ✅ | ❌ | التحقق من صحة التوكن |
| GET | `/api/auth/me` | ✅ | ❌ | جلب بيانات المستخدم الحالي |
| POST | `/api/auth/change-pin` | ✅ | ❌ | تغيير كلمة المرور |

### لوحة المعلومات (Dashboard)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/dashboard` | ✅ | ❌ | إحصائيات مجمعة (معتمرين، رحلات، مندوبين، مهام...) |

### المعتمرين (Pilgrims)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/pilgrims` | ✅ | ❌ | قائمة مع تمرير (page, limit, sort, search, filters) |
| GET | `/api/pilgrims/:id` | ✅ | ❌ | تفاصيل معتمر مع populate relations |
| POST | `/api/pilgrims` | ✅ | ✅ | إنشاء معتمر جديد |
| PUT | `/api/pilgrims/:id` | ✅ | ✅ | تحديث معتمر |
| DELETE | `/api/pilgrims/:id` | ✅ | ✅ | حذف معتمر (يمنع إن كان له مستندات مرتبطة) |

### الرحلات (Trips)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/trips` | ✅ | ❌ | قائمة رحلات |
| GET | `/api/trips/:id` | ✅ | ❌ | تفاصيل رحلة مع populate + pilgrimCount |
| POST | `/api/trips` | ✅ | ✅ | إنشاء رحلة |
| PUT | `/api/trips/:id` | ✅ | ✅ | تحديث رحلة |
| DELETE | `/api/trips/:id` | ✅ | ✅ | حذف رحلة (يمنع إن كان لها معتمرين) |

### المندوبون (Delegates)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/delegates` | ✅ | ❌ | قائمة مندوبين |
| GET | `/api/delegates/:id` | ✅ | ❌ | تفاصيل مندوب |
| POST | `/api/delegates` | ✅ | ✅ | إنشاء مندوب |
| PUT | `/api/delegates/:id` | ✅ | ✅ | تحديث مندوب |
| DELETE | `/api/delegates/:id` | ✅ | ✅ | حذف (يمنع إن له معتمرين أو متقدمي حج) |

### الموظفون (Employees)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/employees` | ✅ | ✅ | قائمة موظفين |
| GET | `/api/employees/:id` | ✅ | ✅ | تفاصيل موظف |
| POST | `/api/employees` | ✅ | ✅ | إنشاء موظف + صلاحيات |
| PUT | `/api/employees/:id` | ✅ | ✅ | تحديث موظف + صلاحيات |
| DELETE | `/api/employees/:id` | ✅ | ✅ | حذف (يمنع إن له مهام مرتبطة) |

### المجموعات (Groups)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/groups` | ✅ | ❌ | قائمة مجموعات |
| GET | `/api/groups/:id` | ✅ | ❌ | تفاصيل مجموعة |
| POST | `/api/groups` | ✅ | ✅ | إنشاء مجموعة |
| PUT | `/api/groups/:id` | ✅ | ✅ | تحديث مجموعة |
| DELETE | `/api/groups/:id` | ✅ | ✅ | حذف (يفصل المعتمرين المرتبطين) |

### مسارات الطيران (Flight Routes)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/flight-routes` | ✅ | ❌ | قائمة |
| GET | `/api/flight-routes/:id` | ✅ | ❌ | تفاصيل |
| POST | `/api/flight-routes` | ✅ | ✅ | إنشاء |
| PUT | `/api/flight-routes/:id` | ✅ | ✅ | تحديث |
| DELETE | `/api/flight-routes/:id` | ✅ | ✅ | حذف (يمنع إن له رحلات مرتبطة) |

### العقود (Contracts)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/contracts` | ✅ | ❌ | قائمة عقود |
| GET | `/api/contracts/:id` | ✅ | ❌ | تفاصيل عقد |
| POST | `/api/contracts` | ✅ | ✅ | إنشاء عقد (مع رفع ملف اختياري) |
| PUT | `/api/contracts/:id` | ✅ | ✅ | تحديث عقد |
| DELETE | `/api/contracts/:id` | ✅ | ✅ | حذف (يمنع إن له رحلات مرتبطة) |

### المستندات (Documents)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/documents` | ✅ | ❌ | قائمة مستندات |
| GET | `/api/documents/:id` | ✅ | ❌ | تفاصيل |
| POST | `/api/documents` | ✅ | ✅ | رفع مستند (مع ملف) |
| PUT | `/api/documents/:id` | ✅ | ✅ | تحديث |
| DELETE | `/api/documents/:id` | ✅ | ✅ | حذف (مع حذف الملف) |

### متقدمو الحج (Hajj Applicants)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/hajj-applicants` | ✅ | ❌ | قائمة |
| GET | `/api/hajj-applicants/:id` | ✅ | ❌ | تفاصيل |
| POST | `/api/hajj-applicants` | ✅ | ✅ | إنشاء |
| PUT | `/api/hajj-applicants/:id` | ✅ | ✅ | تحديث |
| DELETE | `/api/hajj-applicants/:id` | ✅ | ✅ | حذف |

### المهام (Tasks)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/tasks` | ✅ | ❌ | قائمة |
| GET | `/api/tasks/:id` | ✅ | ❌ | تفاصيل |
| POST | `/api/tasks` | ✅ | ❌ | إنشاء (أي مستخدم) |
| PUT | `/api/tasks/:id` | ✅ | ❌ | تحديث |
| DELETE | `/api/tasks/:id` | ✅ | ❌ | حذف |

### قوالب التصدير (Templates)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/templates` | ✅ | ❌ | قائمة |
| GET | `/api/templates/:id` | ✅ | ❌ | تفاصيل |
| POST | `/api/templates` | ✅ | ❌ | إنشاء |
| PUT | `/api/templates/:id` | ✅ | ❌ | تحديث |
| DELETE | `/api/templates/:id` | ✅ | ❌ | حذف |

### الإعدادات (Settings)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/settings` | ❌ | ❌ | جلب الإعدادات (عام) |
| PUT | `/api/settings` | ✅ | ✅ | تحديث الإعدادات |

### النشاطات (Activities)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/activities` | ✅ | ❌ | قائمة النشاطات (مع filters: employeeId, action, type, search) |
| POST | `/api/activities/fingerprints` | ✅ | ❌ | تسجيل/تحديث بصمة جهاز |
| PATCH | `/api/activities/fingerprints/:id/status` | ✅ | ✅ | تفعيل/تعطيل جهاز |

### الملفات (Files)
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/files/:type/:filename` | ✅ | ❌ | تحميل ملف مرفوع (مع حماية Path Traversal) |

### Health Check
| Method | Path | Auth | Admin Only | Description |
|--------|------|------|------------|-------------|
| GET | `/api/health` | ❌ | ❌ | حالة الخادم وقاعدة البيانات |

### ملاحظات على API Design

- **استجابة موحدة**: كل الـ endpoints ترجع `{ success: true/false, data: ..., pagination?: ... }` أو `{ success: false, error: { code, message, details? } }`.
- **Pagination**: كل قوائم GET تدعم `page`, `limit`, `sort` (مثال: `?page=1&limit=50&sort=-createdAt`).
- **Search**: معظم القوائم تدعم `search` parameter للبحث النصي.
- **Filtering**: كل resource له حقول filtering خاصة به.
- **Admin-only mutations**: POST/PUT/DELETE تتطلب `adminOnly` ما عدا Tasks و Templates.

---

## 7. الموديولات والسيرفيسات الرئيسية

### 7.1 Auth Module (المصادقة)

| المكون | الملف | الوظيفة |
|--------|-------|---------|
| AuthController | `controllers/authController.js` | منطق المصادقة |
| Auth Middleware | `middleware/auth.js` | التحقق من JWT |
| AdminOnly Middleware | `middleware/adminOnly.js` | حماية مسارات المدير |
| Authorize Middleware | `middleware/authorize.js` | التحقق من صلاحيات feature+action |
| JWT Utils | `utils/jwt.js` | sign/verify tokens |
| Session Manager | `src/lib/session.js` | إدارة sessionStorage للـ frontend |
| AuthContext | `src/context/AuthContext.jsx` | حالة المصادقة في React |

**تدفق المصادقة**:
1. المستخدم يدخل name + PIN في صفحة Login.
2. الـ frontend يجمع بصمة الجهاز عبر FingerprintJS.
3. `POST /api/auth/login` مع `{ name, pin, fingerprintId }`.
4. الـ backend يبحث أولاً في Admin، ثم في Employee.
5. يقارن PIN مع bcrypt hash.
6. (للموظفين فقط) يتحقق من أن بصمة الجهاز موجودة في `allowedDevices` ونشطة.
7. يسجل نشاط الدخول (نجاح/فشل) في Activity model.
8. يصدر JWT token مع `{ sub, role, name, permissions }` للموظفين.
9. الـ frontend يخزن `{ user, token, visitorId }` في sessionStorage مع expiry 24h.
10. الـ AuthContext يفحص حالة الجهاز كل 30 ثانية — لو عطل المدير الجهاز، يُسجل خروج تلقائي.

**ملاحظة**: "PIN" هو كلمة مرور رقمية — لا يوجد username/password تقليدي. نظام الأدوار بسيط: `admin` (صلاحية كاملة) أو `employee` (صلاحيات محددة لكل زر).

### 7.2 Export Module (التصدير)

**مكان:** `src/lib/exporter.js` + `src/lib/delegatesExport.js` + `src/lib/dataResolver.js` + `src/lib/tableSchema.js`

**هذا أكثر جزء تعقيداً في الـ frontend.**

| الوظيفة | الملف | الشرح |
|---------|-------|-------|
| tableSchema | `src/lib/tableSchema.js` | تعريف كل الجداول، الحقول، العلاقات بين الكيانات |
| dataResolver | `src/lib/dataResolver.js` | محلل علاقات: يقرأ entity رئيسي ويتبع العلاقات عبر الـ foreign keys ليحل قيمة حقل من جدول آخر |
| exporter | `src/lib/exporter.js` | 3 صيغ تصدير: Word (HTML Blob), Excel (ExcelJS), CSV |
| delegatesExport | `src/lib/delegatesExport.js` | تقارير متخصصة للمندوبين (إحضار معتمرين/حجاج) |
| Template | `models/Template.js` | تخزين config القالب في MongoDB (حقل Mixed) |
| TemplateBuilder | `src/pages/TemplateBuilder.jsx` | واجهة بناء القوالب المرئية (سحب وإفلات) |

**العلاقات المعقدة في التصدير**: `dataResolver.js` يتبع سلاسل العلاقات. مثلاً، لو template يريد اسم المندوب من سجل Pilgrim:
```
Pilgrim.delegateId → Delegate
```
dataResolver يبحث في `allData.delegates` عن السجل المطابق ويعيد `nameAr`.

أما السلاسل الأطول:
```
HajjApplicant.delegateId → Delegate
```
مدعومة أيضاً من خلال `getRelationshipChain` في tableSchema التي تبحث بشكل متكرر عن مسار بين جدولين.

### 7.3 GDS Parser Module

**مكان:** `src/lib/gdsParser.js`

يحلل نصوص أنظمة حجز الطيران (GDS) الخام. يقبل سطرين (ذهاب وعودة) بالصيغة:
```
SV345 12JAN CAIJED 1230 1445 SV20K
```
ويستخرج: شركة الطيران، رقم الرحلة (SV345)، التاريخ (12 يناير)، المطارين (القاهرة ← جدة)، أوقات الإقلاع والوصول، المدة، عدد المقاعد (20). يدعم ترجمة رموز المطارات وشركات الطيران للعربية.

### 7.4 Dashboard Controller

**مكان:** `controllers/dashboardController.js`

بسيط: يجري 7 `countDocuments` متوازية عبر `Promise.all`:
- Pilgrims, Trips, Delegates, HajjApplicants, Employees
- Tasks pending (`completed: false`) و Tasks completed (`completed: true`)

### 7.5 Activity & Device Management

**مكان:** `controllers/activityController.js` + `models/Activity.js`

نظام مزدوج:
1. **Activity Log**: يسجل كل عملية (login, CRUD) مع employeeId, action, details, browserInfo.
2. **Device Whitelist**: يستخدم نفس الـ Model مع `type: 'fingerprint'`. كل جهاز يُسجل بـ visitorId فريد من FingerprintJS.
   - على login: يُنشأ أو يُحدّث سجل الجهاز مع metadata (OS, screen, device).
   - الـ admin يمكنه تعطيل/تفعيل جهاز عن بعد.
   - الـ frontend يفحص حالة الجهاز كل 30 ثانية ويسجل خروج تلقائي لو عُطل.

### 7.6 Contract Utilities

**مكان:** `src/lib/contractUtils.js`

`hasOverlap`: يكتشف تعارض التواريخ بين العقود النشطة في نفس المدينة.
`getContractStats`: يحسب إشغال الغرف (محجوزة من الرحلات + يدوية) مقابل السعة الإجمالية.

### 7.7 Backup Module

**مكان:** `src/lib/backup.js`

`exportAllData`: يجلب كل البيانات من كل API endpoint وينزل JSON.
`importAllData`: يرفع JSON ويحاول إعادة إنشاء كل سجل عبر POST لكل API.

---

## 8. المصادقة والصلاحيات (Auth & Authorization)

### آلية المصادقة

```
1. المستخدم → يدخل الاسم وكلمة المرور (PIN)
2. FingerprintJS → يجمع بصمة الجهاز (visitorId)
3. POST /api/auth/login → { name, pin, fingerprintId }
4. البحث: Admin.findOne(name) → Employee.findOne(name)
5. bcrypt.compare(pin, passwordHash)
6. (للموظفين) allowedDevices.some(d => d.visitorId === fingerprintId && d.active)
7. JWT.sign({ sub, role, name, permissions }, JWT_SECRET, { algorithm: 'HS256', expiresIn: '24h' })
8. الرد: { token, user: { id, name, role, permissions } }
9. الـ frontend → sessionStorage.setItem('mayocira_session', { user, token, visitorId, exp })
```

### تفاصيل JWT

| الخاصية | القيمة |
|---------|--------|
| **Algorithm** | HS256 |
| **Secret** | `JWT_SECRET` من env (يجب ≥ 32 حرفاً) |
| **Expiry** | `JWT_EXPIRES_IN` (default: 24h) |
| **Payload** | `{ sub: userId, role: 'admin'|'employee', name, permissions?: {...} }` |

### نظام الصلاحيات (للموظفين)

الصلاحيات معرفة في `Employee.permissions` بهيكل:
```js
{
  reports:       { export: false, print: false },
  manifest:      { export: false, print: false },
  contracts:     { export: false, print: false, download: false },
  delegates:     { export: false, print: false },
  delegateProfile: { export: false, print: false },
  flightRoutes:  { export: false, print: false },
  pilgrims:      { export: false },
  hajj:          { print: false },
  documents:     { download: false, upload: false }
}
```

**الـ Admin** يتجاوز كل الصلاحيات (`req.user.role === 'admin'` → `next()` في adminOnly و authorize).

أماكن تطبيق الـ auth:
- `middleware/auth.js` — على كل route عدا `/api/auth/login` و `/api/health` و `/api/settings` (GET).
- `middleware/adminOnly.js` — على كل POST/PUT/DELETE عدا tasks و templates.
- `middleware/authorize.js` — يستخدم في بعض الـ routes المتعلقة بالتصدير (غير نشط حالياً بشكل كامل).
- `src/components/Can.jsx` — مكون React يخفي/يظهر UI بناءً على `can(feature, action)`.
- `src/context/AuthContext.jsx` — `can()` function تستخدم من قبل Can component.

### Device Whitelist (القائمة البيضاء للأجهزة)

للموظفين فقط:
- الـ admin يحدد أجهزة معينة مسموح لكل موظف (عن طريق `allowedDevices.visitorId`).
- لو قائمة الأجهزة فارغة → أي جهاز مسموح.
- البصمة تجمع من `@fingerprintjs/fingerprintjs` v5.
- الجهاز يُخزن في Activity model ويمكن تعطيله عن بعد (isActive: false).
- الـ frontend يفحص كل 30 ثانية لو عطل الجهاز → logout تلقائي.

---

## 9. الإعدادات والبيئات

### متغيرات البيئة (Backend: mayocira-api/.env)

| المتغير | مطلوب | القيمة الافتراضية | الوصف |
|---------|-------|-------------------|-------|
| `NODE_ENV` | ✅ | — | `development`, `production`, أو `test` |
| `PORT` | ✅ | 5000 | منفذ الخادم |
| `MONGODB_URI` | ✅ | — | رابط اتصال MongoDB Atlas |
| `MONGODB_URI_TEST` | ❌ | — | رابط قاعدة بيانات الاختبارات |
| `JWT_SECRET` | ✅ | — | مفتاح JWT (≥ 32 حرفاً) |
| `JWT_EXPIRES_IN` | ❌ | `24h` | مدة صلاحية التوكن |
| `CORS_ORIGIN` | ✅ | `http://localhost:3000` | الأصول المسموح بها CORS (مفصولة بفاصلة) |
| `UPLOAD_DIR` | ❌ | `./uploads` | مجلد رفع الملفات |
| `MAX_FILE_SIZE_MB` | ❌ | `20` | الحد الأقصى لحجم الملف المرفوع (MB) |
| `LOG_LEVEL` | ❌ | `debug` | مستوى التسجيل (winston) |

### متغيرات البيئة (Frontend: .env.example)

| المتغير | الوصف |
|---------|-------|
| `APP_URL` | رابط التطبيق (يُستخدم فقط في vercel.json للـ rewrites) |

### البيئات المختلفة

| البيئة | الغرض | الأمر |
|--------|-------|-------|
| **Development** | تطوير محلي | `npm run dev` (Vite :3000 → Express :5000) |
| **Production** | إنتاج (Vercel) | `npm run build` + deploy |
| **Test** | اختبارات | `npm run test` (Vitest) |

ملاحظة: البيئة الحالية لا تحتوي على staging منفصل — يمكن إعداده عبر تغيير `CORS_ORIGIN` و `NODE_ENV`.

---

## 10. التكاملات الخارجية

| الخدمة | المكتبة | الاستخدام | أين |
|--------|---------|-----------|-----|
| **MongoDB Atlas** | mongoose | قاعدة البيانات الأساسية | `config/db.js` |
| **FingerprintJS** | `@fingerprintjs/fingerprintjs` | بصمة الجهاز للمصادقة | `src/pages/Login.jsx`, `context/AuthContext.jsx` |
| **ExcelJS** | `exceljs` | تصدير Excel (.xlsx) | `src/lib/exporter.js` |
| **Winston** | `winston` | تسجيل الأخطاء والنشاطات | `utils/logger.js` |
| **Morgan** | `morgan` | تسجيل طلبات HTTP | `mayocira-api/index.js` |
| **Helmet** | `helmet` | أمان HTTP headers | `mayocira-api/index.js` |
| **express-rate-limit** | `express-rate-limit` | تحديد معدل الطلبات | `middleware/rateLimiter.js` |
| **express-validator** | `express-validator` | التحقق من صحة المدخلات | 12 ملف validators |
| **Multer** | `multer` | رفع الملفات | `middleware/upload.js` |
| **Sharp** | `sharp` | معالجة الصور (مثبت لكن غير مستخدم بكثافة) | `package.json` |
| **bcryptjs** | `bcryptjs` | تشفير كلمات المرور (12 rounds) | `controllers/*` |
| **jsonwebtoken** | `jsonwebtoken` | إنشاء والتحقق من JWT | `utils/jwt.js`, `middleware/auth.js` |
| **uuid** | `uuid` | معرفات فريدة للملفات المرفوعة و request IDs | `middleware/upload.js`, `index.js` |

لا يوجد تكاملات مع خدمات خارجية مثل Google, Facebook, SMS gateways, أو Payment gateways — كل شيء داخلي.

---

## 11. استراتيجية معالجة الأخطاء

### الـ Error Handler المركزي (`middleware/errorHandler.js`)

كل الأخطاء تُمرر إلى Express error handler (الـ middleware الأخير في السلسلة). 

#### صيغة الخطأ المرتجعة للـ Client:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      { "field": "name", "message": "Pilgrim name is required", "value": "" }
    ]
  }
}
```

#### أنواع الأخطاء المعالجة:

| نوع الخطأ | HTTP Status | Code | ملاحظة |
|-----------|-------------|------|--------|
| `ApiError` (مخصص) | كود مخصص | مخصص | يمرر مباشرة |
| Mongoose ValidationError | 400 | `VALIDATION_ERROR` | مع تفاصيل الحقل + الرسالة |
| Mongoose CastError (ObjectId) | 400 | `INVALID_ID` | `"Invalid ID: 'xyz'"` |
| Duplicate Key (11000) | 409 | `DUPLICATE_KEY` | `"value already exists in field"` |
| Multer: File too large | 400 | `FILE_TOO_LARGE` | مع الحد الأعلى |
| Multer: Unexpected file | 400 | `UNEXPECTED_FILE` | |
| JSON parse error | 400 | `INVALID_JSON` | |
| غير معروف (500) | 500 | `INTERNAL_ERROR` | في production: رسالة عامة؛ في dev: الرسالة الفعلية |

#### ApiError Class (`utils/ApiError.js`):
```js
new ApiError(statusCode, code, message, details?)
// Static factories:
ApiError.badRequest(code, message)        // 400
ApiError.unauthorized(message)             // 401
ApiError.forbidden(message)                // 403
ApiError.notFound(message)                 // 404
ApiError.conflict(message)                 // 409
ApiError.tooMany(message)                  // 429
```

#### الـ asyncHandler (`utils/asyncHandler.js`):
يلف كل دوال الـ Controllers لتلتقط أي `throw` أو `Promise.reject` وتمرره لـ `next(err)`.

#### تسجيل الأخطاء (Logging):
- كل الأخطاء تُسجل عبر Winston مع: requestId, message, stack, method, url, ip.
- أخطاء الـ error level ← `logs/error.log` (max 5MB, 5 files)
- كل الأخطاء ← `logs/combined.log` (max 10MB, 3 files)
- في غير الـ production ← Console output مع تلوين.

### معالجة الأخطاء في الـ Frontend:
- `ErrorBoundary.jsx`: مصيدة أخطاء React مع زر إعادة محاولة وتسجيل في الـ console.
- `window.onerror` و `window.onunhandledrejection`: تسجيل عالمي في `main.jsx`.
- `useApi.js`: errors في الطلبات ترجع `{ success: false, error: { message } }` بدون throw.

---

## 12. المنطق التجاري المهم (Business Logic)

### 12.1 إدارة حالة المعتمر (Pilgrim Status Tracking)

المعتمر يمر بعدة حالات متوازية (ليست متسلسلة):
- **Visa**: `مطلوب` → `قيد التنفيذ` → `تم` / `غير مطلوب`
- **Barcode**: `مطلوب` → `تم` / `غير مطلوب`
- **ID Card**: `غير تم` → `تم`
- **Travel Permit**: `قيد التنفيذ` → `تم` / `غير مطلوب`
- **Passport Type**: `لم يتم الاستلام` → `أصل` / `صورة`

هذه الحالات **غير مرتبطة** ببعض — يمكن أن يكون للشخص Visa = `تم` و Barcode = `مطلوب` في نفس الوقت.

### 12.2 الـ GDS Parser — أداة تحليل نصوص الحجوزات

في `src/lib/gdsParser.js`، يوجد محلل لنصوص أنظمة حجز الطيران (GDS). يأخذ نصاً خاماً مثل:
```
MS123 15MAR CAIJED 2200 2330 MS30K
```
ويستخرج منه حقول منظمة. يدعم:
- 4 شركات طيران: السعودية (SV), نسما (E5), مصر للطيران (MS), طيران ناس (XY)
- 4 مطارات: القاهرة (CAI), جدة (JED), المدينة (MED), برج العرب (HBE)
- كشف اليوم التالي للوصول (لو وقت الوصول أقل من وقت الإقلاع)
- حساب مدة الرحلة تلقائياً
- ترجمة كل شيء للعربية
- هذا التكامل محلي بالكامل (لا يستدعي API خارجي)

### 12.3 كشف تعارض العقود (Contract Overlap Detection)

في `src/lib/contractUtils.js`:
```js
hasOverlap(c, allContracts) — date range overlap detection
```
يستخدم لاكتشاف عقود الفندق المتداخلة في نفس المدينة — يمنع حجز نفس الغرفة في عقدين متداخلين.

### 12.4 الـ Template Builder — منشئ القوالب المرنة

في `src/pages/TemplateBuilder.jsx`، يوجد محرك قوالب مرئي يسمح:
- بإضافة أعمدة من أي Entity (Pilgrims, Trips, Delegates, إلخ)
- بسحب وترتيب الأعمدة
- بإضافة merge rules (دمج الخلايا المتكررة)
- بتعريف Grid layouts (توزيع البيانات في شبكة)
- بإضافة متغيرات ثابتة ونصوص ديناميكية
- بحفظ القالب في MongoDB كـ JSON config (حقل Mixed)

قوالب التصدير الجاهزة (seeds):
1. كشف المندوبين
2. كشف معتمرين العمرة
3. كشف تسكين العمرة
4. كشف الحج
5. كشف مندوبين الحج
6. مسارات الطيران
7. كشف جرد متقدمي الحج

### 12.5 قيود الحذف (Referential Integrity)

الـ backend يمنع حذف سجلات لها تبعيات:

| الـ Entity | يمنع حذفه إن كان له |
|------------|---------------------|
| Pilgrim | Documents مرتبطة |
| Trip | Pilgrims مرتبطة |
| Delegate | Pilgrims أو HajjApplicants مرتبطة |
| Employee | Tasks مرتبطة |
| FlightRoute | Trips مرتبطة |
| Contract | Trips مرتبطة |
| Group | Pilgrims مرتبطة (unlink بدلاً من منع) |
| HajjApplicant | HajjApplicants مرتبطة via linkedToId |

### 12.6 الـ Data Resolver — تتبع العلاقات عبر الكيانات

في `src/lib/dataResolver.js` — قلب نظام التصدير.

يحل قيمة حقل من Entity مختلف عبر العلاقات. مثال:
- في قالب Pilgrims، تريد اسم Delegate → يتبع `pilgrim.delegateId` → يبحث في `allData.delegates` → يرجع `nameAr`.
- لو العلاقة غير مباشرة (A → B → C)، يبحث بشكل متكرر (recursive).

عملياً، كل الـ data تُجلب دفعة واحدة من API وتُمرر لـ dataResolver الذي يربطها في الذاكرة (in-memory join).

### 12.7 ملاحظات على ديون تقنية / TODOs / حلول مؤقتة

1. **لا يوجد TypeScript** — رغم أن المشروع حديث (React 19, Vite 6)، لكنه مكتوب بـ JavaScript (JSX). `lint` في package.json يقول `"echo No TypeScript linter configured"`.
2. **لا يوجد اختبارات حقيقية** — vitest و supertest في dependencies لكن لا توجد test files (إلا Playwright e2e في الـ frontend كـ devDependency).
3. **خيار `sharp` غير مستخدم بكثافة** — مثبت في package.json لكن لا يوجد use case واضح (الـ logo upload يخزن كـ webp عبر multer مباشرة).
4. **استخدام `window.print()` للـ PDF** — لا يوجد مكتبة PDF حقيقية مثل jsPDF أو pdfmake. PDF يتم عبر فتح نافذة جديدة واستخدام `window.print()`.
5. **تصدير Excel للـ delegates** في `delegatesExport.js` يستخدم HTML table مع `application/vnd.ms-excel` (وليس ExcelJS) — صيغة قديمة.
6. **Session expiry frontend-only** — `session.js` يتحقق من expiry أمامي فقط (client-side). التوكن نفسه له expiry 24h حقيقي في JWT.
7. **لا يوجد Refresh Tokens** — التوكن منتهي الصلاحية يعني تسجيل خروج إجباري.
8. **Comment مكرر في `useApi.js`** — `const BASE_URL = '/api'` مع سطر `// const BASE_URL = 'https://mayorca-api.vercel.app/api'` مُعلق — يُظهر أن الـ URL تغير أثناء التطوير.
9. **لا يوجد Pagination في الجلب الكامل للتصدير** — `backup.js` و `exporter.js` يجلبون كل البيانات دفعة واحدة بدون pagination — قد يسبب مشكلة مع كميات كبيرة.
10. **`FingerprintJS` في `Login.jsx`** — يُستخدم لمرة واحدة فقط عند عرض صفحة الـ Login (useEffect). لو فشل، يستمر بدون fingerprint.
11. **Device whitelist غير إجباري** — لو `allowedDevices` فارغ، أي جهاز يسمح. هذا مقصود لكنه قد يسبب التباس.
12. **Hardcoded device ID في seed.js** — `DEVICE_VISITOR_ID = '1fc23c6080d7008bd08129d0ecf1df5f'` — يأتي من بيئة التطوير.

---

## 13. ملخص للمذاكرة

### أهم 5 مفاهيم يجب فهمها لاستيعاب هذا المشروع

1. **النظام هو ERP مخصص للعمرة والحج** — ليس مجرد CRUD بسيط. كل Entity له حالات (Statuses) متعددة ومستقلة. العلاقات بين المعتمر، الرحلة، المندوب، وعقد الفندق تشكل قلب النظام.

2. **الـ JWT Authentication + Device Fingerprinting** — المصادقة مزدوجة: (PIN + bcrypt) و (Device Fingerprint + whitelist). الموظفون مقيدون بأجهزة محددة، والمدير يمكنه تعطيل أي جهاز عن بعد.

3. **محرك التصدير (Export Engine) هو أكثر جزء تعقيداً** — يربط بين Entities مختلفة عبر `dataResolver`، يدعم 4 صيغ، ويسمح ببناء قوالب مخصصة عبر Template Builder. بدون هذا المحرك، النظام مجرد CRUD عادي.

4. **الـ GDS Parser** — محلل نصي متخصص لفهم نصوص حجوزات الطيران. هذا تكامل فريد ومخصص لصناعة السياحة.

5. **المعمارية Monolithic SPA + REST** — بسيطة ومباشرة. لا Microservices، لا GraphQL، لا Message Queues. كل شيء في Express app واحد مع React SPA واحدة.

### 10 أسئلة وأجوبة تختبر فهم المشروع

**س1: ما الفرق بين Admin و Employee في النظام؟**
ج: Admin لديه صلاحية كاملة (bypass لكل القيود) ولا يمكن إنشاء أكثر من Admin واحد. Employee له صلاحيات محددة لكل feature/action (مثلاً: pilgrims.export فقط) ويمكن تقييد أجهزته. الـ Admin هو "مدير النظام"، الـ Employee هو "موظف" بصلاحيات محدودة.

**س2: كيف تعمل مصادقة الجهاز (Device Authentication)؟**
ج: في login، يرسل الـ frontend `fingerprintId` من FingerprintJS. الـ backend يبحث عن هذا الـ visitorId في `Employee.allowedDevices`. لو موجود ونشط → يسمح بالدخول. لو غير موجود لكن القائمة فارغة → يسمح. لو موجود ومعطل → يرفض. بعد login، الـ frontend يفحص حالة الجهاز كل 30 ثانية ويسجل خروج تلقائي لو عُطل.

**س3: لماذا لا يمكن حذف Trip إذا كان له Pilgrims مرتبطة؟**
ج: لسلامة البيانات (Referential Integrity). حذف رحلة مع بقاء معتمرين يشيرون إليها يسبب orphan records. الـ controller يفحص `Pilgrim.countDocuments({ tripId })` قبل الحذف.

**س4: ما الفرق بين Umrah و Hajj في النظام؟**
ج: Umrah تدير رحلات عمرة (Trip model) مع معتمرين (Pilgrim model). Hajj تدير متقدمي الحج (HajjApplicant model) مع تتبع حالات القرعة والتأشيرة والسفر والإقامة والتوريد. النظامان منفصلان تماماً لكن يشتركان في Delegate (المندوب).

**س5: كيف يعمل محرك التصدير لدمج بيانات من Entities مختلفة؟**
ج: `dataResolver.js` يحوي `resolveCellValue(entity, primaryTable, columnConfig, allData)`. عندما يريد عمود في التقرير جلب بيانات من Entity مختلف، يتبع الـ foreign keys عبر `RELATIONSHIPS` في `tableSchema.js` بشكل متكرر حتى يصل للبيانات المطلوبة. كل هذا في الذاكرة (in-memory) بدون JOINs في قاعدة البيانات.

**س6: ما هو GDS Parser وماذا يفعل؟**
ج: GDS (Global Distribution System) Parser هو محلل نصوص في `src/lib/gdsParser.js`. يحول نصوص حجوزات الطيران الخام (مثل `SV345 12JAN CAIJED 1230 1445 SV20K`) إلى حقول منظمة: شركة طيران، رقم رحلة، تاريخ، مطارات، أوقات، مقاعد. يستخدم عند لصق نص GDS في نموذج إضافة مسار طيران.

**س7: كيف تتم معالجة تعارض العقود الفندقية؟**
ج: في `src/lib/contractUtils.js`، دالة `hasOverlap(c, allContracts)` تكتشف العقود المتداخلة في نفس المدينة. تتحقق من `checkInDate < other.checkOutDate && checkOutDate > other.checkInDate`. تُستخدم في `Contracts.jsx` لإظهار timeline مع كشف التعارض.

**س8: كيف يعمل نظام الـ Rate Limiting؟**
ج: ثلاثة limiters في `middleware/rateLimiter.js`:
- **General**: 200 طلب/دقيقة للطلبات غير GET
- **Auth**: 10 طلبات/دقيقة لـ `/api/auth`
- **Upload**: 10 طلبات/15 دقيقة للملفات

**س9: ما هي Singletons في قاعدة البيانات؟**
ج: `Admin` و `Setting`. كلاهما لديه pre-save hook يتحقق من `countDocuments()` قبل إنشاء مستند جديد. لو وجد مستنداً موجوداً، يمنع الإنشاء ويرمي خطأ 409. هذا يضمن وجود Admin واحد وإعدادات شركة واحدة فقط.

**س10: كيف يتم إدارة المهام (Tasks) في النظام؟**
ج: الـ Task model بسيط: title, description, priority, category, dueDate, completed. أي مستخدم (حتى الموظف) يمكنه إنشاء/تحديث/حذف المهام (ليس Admin-only). Dashboard يعرض عداد المهام pending/completed. الـ Task له optional createdBy يشير إلى Employee.

---

## ملخص ختامي

**MAYORCA Travel** نظام متكامل ومُنتَج في مجاله — يغطي دورة حياة كاملة لإدارة رحلات العمرة والحج. قوته في:
1. الربط بين الكيانات المتعددة (معتمر → رحلة → مندوب → عقد → طيران)
2. محرك التصدير المرن مع قوالب مخصصة
3. المصادقة المزدوجة (PIN + بصمة جهاز)
4. دعم اللغة العربية الكامل (RTL)
5. جاهزية الـ PWA للتثبيت على الأجهزة

نقاط الضعف المعروفة:
- نقص الاختبارات الآلية
- عدم استخدام TypeScript
- الـ PDF يعتمد على print()
- لا يوجد refresh tokens
- بعض الحلول مؤقتة (seed IDs ثابتة، comment مُعلق)

النظام مناسب تماماً للاستخدام الداخلي لشركة سياحة متوسطة الحجم تدير رحلات العمرة والحج.
