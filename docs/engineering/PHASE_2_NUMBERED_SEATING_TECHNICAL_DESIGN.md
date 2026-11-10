# التصميم التقني والهندسي لمنظومة المقاعد المرقمة ومخططات القاعات
# SHARRIFNA — Phase 2 Technical Design: Numbered Seating & Venue Map Engine

**التاريخ والتوثيق:** 31 أكتوبر 2026  
**المرجعية:** توجيهات المالك المعتمدة للمرحلة الثانية (Phase 2 Directive: Numbered Seating & Venue Maps)  
**سلطة التصميم:** المطور الرئيسي والمسؤول البرمجي المعتمد (Lead Developer & Sole Code-Writing Authority)  
**حالة الوثيقة:** **خطة هندسية وتصميم تقني مكتمل — في انتظار اعتماد المراجع المستقل للمرحلة الأولى وتفويض البدء بالتنفيذ**

---

## 1. ملخص تنفيذي ونطاق المنظومة (Executive Summary & Scope)

تهدف **المرحلة الثانية (Phase 2)** إلى تزويد منصة **شَرِّفنا (SHARRIFNA)** بمحرك متقدم وشامل لإدارة **المقاعد المرقمة ومخططات القاعات (Numbered Seating & Venue Maps)** يلبي متطلبات قطاعات:
- المسرح والفنون الأدائية (Theatres & Cultural Venues).
- فعاليات ودور السينما والعروض الأولى (Cinemas & Screenings).
- المؤتمرات والمنتديات وقاعات المحاضرات (Conferences & Auditoriums).
- المهرجانات والحفلات الحية ذات المناطق المتعددة (Multi-Zone Live Arenas).

### 1.1 المبدأ المعماري الحاكم (Guiding Architectural Invariant)
**الحفاظ التام على منظومة طاولات الزفاف والمناسبات الخاصة الحالية (`EventTable` و `TableSeatAssignment`) دون أي مساس أو كسر برمجي.**  
تعتمد المنصة بنية هجينة موحدة (Unified Hybrid Architecture) تمكن المنظم من اختيار أحد ثلاثة أنماط لتوزيع المقاعد:
1. **نمط الطاولات (TABLES_ONLY):** مخصص للأعراس والمناسبات العائلية وحفلات العشاء (المنظومة الحالية).
2. **نمط المقاعد المرقمة (NUMBERED_SEATS):** مخصص للمسارح، دور العرض السينمائي، والمدرجات (صفوف ومقاعد محددة).
3. **النمط الهجين (HYBRID):** مخصص للمؤتمرات الضخمة والاحتفالات الكبرى (يجمع بين طاولات كبار الشخصيات ومدرج المقاعد العامة).

---

## 2. تدقيق المنظومة الحالية وعناصر إعادة الاستخدام (Audit & Reusability Matrix)

أجرى الفريق تدقيقاً شاملاً لنماذج قاعدة البيانات الحالية ومكونات واجهة المستخدم والخدمات الخلفية:

### 2.1 النماذج الحالية في Prisma
- `EventTable`: جدول `event_tables` (معرف الطاولة، رقمها، اسمها، سعتها، شكلها الهندسي، المنطقة، الملاحظات).
- `TableSeatAssignment`: جدول `table_seat_assignments` (ربط الضيف `guestId` بالطاولة مع قيد فريد يمنع تكرار جلوس الضيف في طاولتين).

### 2.2 المكونات الخلفية القابلة لإعادة الاستخدام بنسبة 100%
- **التحقق من العزل وتعدد المستأجرين:** دالة `validateEventTenantAccess(eventId, organizationId)` تضمن عدم وصول أي مستأجر لبيانات مقاعد مستأجر آخر.
- **آلية العمليات الذرية ومنع التجاوز:** نمط المعاملات المالية في Prisma (`prisma.$transaction`) الذي يعزل الحجز ويمنع تجاوز السعة القصوى (`TABLE_CAPACITY_EXCEEDED`).
- **تحليل الجاهزية التشغيلية ومخاطر الفعالية:** فئة المخاطر `RiskCategory.SEATING` في مركز العمليات الذكي `EventIntelligenceHub` التي تنبه المنظم عند وجود مقاعد غير مسندة أو نقص في السعة مقارنة بعدد الحضور.
- **تشفير بطاقات الدخول وفحص البوابات:** جدول `AdmissionCredential` ومحرك الفحص اللحظي `processAtomicCheckIn` جاهزان لاستقبال تفاصيل المقعد والمنطقة وعرضها على أجهزة المسح.

### 2.3 مكونات الواجهة القابلة لإعادة الاستخدام
- شاشة إدارة المقاعد [`EventSeatingManager.tsx`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/components/EventSeatingManager.tsx): يُعاد استخدام هيكل الإحصائيات (السعة الإجمالية، المقاعد المحجوزة، الحضور غير المسندين)، والدرج الجانبي للبحث والفرز، ومربعات الحوار (`ConfirmationDialog`, `Badge`, `Alert`).

---

## 3. المعمارية الهندسية الموحدة للمقاعد (Unified Venue Seating Architecture)

تعتمد المنظومة بنية هرمية ثلاثية المستويات (Three-Tier Hierarchy) تحقق أعلى درجات المرونة والأداء:

```mermaid
classDiagram
    direction TB
    class Event {
        +String id
        +String organizationId
        +EventType eventType
        +AccessModel accessModel
    }
    class VenueMap {
        +String id
        +String eventId
        +VenueLayoutType layoutType
        +StagePosition stagePosition
        +Json canvasConfig
    }
    class VenueSection {
        +String id
        +String venueMapId
        +String nameAr
        +String nameEn
        +SectionCategory category
        +String colorCode
        +String gateId
        +String ticketTypeId
        +Int capacity
    }
    class VenueSeat {
        +String id
        +String sectionId
        +String rowLabel
        +Int seatIndex
        +String seatNumber
        +SeatCategory category
        +SeatStatus status
        +String ticketId
        +String guestId
    }
    class EventTable {
        +String id
        +String eventId
        +Int tableNumber
        +Int capacity
        +TableShape shape
    }
    class TableSeatAssignment {
        +String id
        +String tableId
        +String guestId
    }

    Event "1" --> "0..1" VenueMap : has
    Event "1" --> "*" EventTable : has (Weddings/Hybrid)
    VenueMap "1" --> "*" VenueSection : divides into
    VenueSection "1" --> "*" VenueSeat : contains rows of
    EventTable "1" --> "*" TableSeatAssignment : assigns guests to
    VenueSeat "0..1" --> "0..1" Ticket : bound to
    VenueSeat "0..1" --> "0..1" Guest : assigned to
```

### 3.1 تصنيف فئات المقاعد (Seat Categories)
1. `STANDARD`: مقعد قياسي للجمهور العام.
2. `VIP`: مقعد كبار الشخصيات مع أولوية دخول ومسار سريع.
3. `WHEELCHAIR_ACCESSIBLE`: مقعد مخصص ومجهز لذوي الإعاقة الحركية وفق كود البناء السعودي للمعايير الميسرة.
4. `COMPANION`: مقعد مخصص لمرافقي ذوي الإعاقة ومجاور لهم مباشرة.
5. `RESTRICTED_VIEW`: مقعد ذو رؤية جانبية أو جزئية (يظهر مع تنبيه صريح للمشتري).
6. `BLOCKED_PRODUCTION`: مقعد محجوب لفريق التصوير، الإخراج، التحكم بالصوت، أو فرق الأمن والسلامة.

### 3.2 دورة حياة المقعد والآلة المحددة للحالات (Seat State Machine)
- `AVAILABLE` (متاح): متاح للاختيار من المنظم أو الشراء عبر صفحة التذاكر.
- `HELD` (معلق مؤقتاً): محجوز في سلة الشراء لمدة **10 دقائق** لمنع تعارض الحجوزات المتزامنة مع مؤقت تنازلي.
- `BOOKED` (مؤكد): تم شراؤه وتأكيد دفعه أو تم إسناده رسمياً لضيف، ومربوط برمز تذكرة / بطاقة دخول.
- `CHECKED_IN` (تم الحضور): تم مسح بطاقة الدخول عند البوابة بنجاح.
- `BLOCKED` (محجوب): معطل من قِبل المنظم لأغراض تشغيلية.

---

## 4. مخطط قاعدة البيانات واستراتيجية الهجرة التزايدية (Database Models & Migration DDL)

سيتم تطبيق الهجرة رقم `13_numbered_seating_and_venue_maps` بصيغة غير هدامة تحافظ على الجداول السابقة بالكامل:

```prisma
// ==========================================
// Phase 2: Numbered Seating & Venue Maps
// ==========================================

enum VenueLayoutType {
  TABLES_ONLY      // زفاف، عشاء خاص، مناسبات اجتماعية
  NUMBERED_SEATS   // مسرح، سينما، مدرجات
  HYBRID           // مؤتمرات، مهرجانات كبرى تجمع طاولات ومدرج
}

enum StagePosition {
  NORTH   // أعلى المخطط
  SOUTH   // أسفل المخطط
  EAST    // يمين المخطط
  WEST    // يسار المخطط
  CENTER  // وسط القاعة (مسرح دائري)
}

enum SectionCategory {
  ORCHESTRA         // المقصورة الرئيسية / الصالة السفلية
  BALCONY           // الشرفة العلوية
  MEZZANINE         // طابق الميزانين
  BOX_TIER          // كبائن VIP خاصة
  AUDITORIUM        // مدرج رئيسي
  BANQUET_FLOOR     // أرضية طاولات
  VIP_LOUNGE        // صالة كبار الشخصيات
  GENERAL_ADMISSION // منطقة وقوف عامة
}

enum SeatCategory {
  STANDARD
  VIP
  WHEELCHAIR_ACCESSIBLE
  COMPANION
  RESTRICTED_VIEW
  BLOCKED_PRODUCTION
}

enum SeatStatus {
  AVAILABLE
  HELD
  BOOKED
  CHECKED_IN
  BLOCKED
}

model VenueMap {
  id             String          @id @default(uuid())
  eventId        String          @unique
  organizationId String
  name           String          @default("مخطط القاعة الرئيسي")
  layoutType     VenueLayoutType @default(NUMBERED_SEATS)
  stagePosition  StagePosition   @default(NORTH)
  stageLabelAr   String          @default("خشبة المسرح / شاشة العرض")
  stageLabelEn   String          @default("Stage / Screen")
  canvasWidth    Int             @default(1200)
  canvasHeight   Int             @default(800)
  canvasConfig   Json?           // إحداثيات الخلفية، خطوط الإرشاد، وأبعاد العرض
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt

  event    Event          @relation(fields: [eventId], references: [id], onDelete: Cascade)
  sections VenueSection[]

  @@index([eventId])
  @@index([organizationId])
  @@map("venue_maps")
}

model VenueSection {
  id             String          @id @default(uuid())
  venueMapId     String
  eventId        String
  organizationId String
  nameAr         String
  nameEn         String
  category       SectionCategory @default(ORCHESTRA)
  colorCode      String          @default("#BC9368") // لون المنطقة بالمخطط
  gateId         String?         // ربط المنطقة ببوابة دخول محددة
  ticketTypeId   String?         // الفئة الافتراضية للتذاكر لهذه المنطقة
  capacity       Int             @default(0)
  sortOrder      Int             @default(0)
  renderX        Float           @default(0)
  renderY        Float           @default(0)
  rotation       Float           @default(0)
  curveAngle     Float           @default(0) // تقوس الصفوف للمسارح الدائرية
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt

  venueMap   VenueMap    @relation(fields: [venueMapId], references: [id], onDelete: Cascade)
  gate       Gate?       @relation(fields: [gateId], references: [id], onDelete: SetNull)
  ticketType TicketType? @relation(fields: [ticketTypeId], references: [id], onDelete: SetNull)
  seats      VenueSeat[]

  @@index([venueMapId])
  @@index([eventId])
  @@map("venue_sections")
}

model VenueSeat {
  id                 String       @id @default(uuid())
  sectionId          String
  eventId            String
  organizationId     String
  rowLabel           String       // رمز الصف: e.g. "A", "B", "1", "2"
  seatIndex          Int          // تسلسل المقعد بالصف: 1..N
  seatNumber         String       // الرقم الكامل المعروض: e.g. "A-12" أو "12"
  category           SeatCategory @default(STANDARD)
  status             SeatStatus   @default(AVAILABLE)
  renderX            Float        // إحداثيات الرسم العرضية X
  renderY            Float        // إحداثيات الرسم الطولية Y
  priceMinorOverride Int?         // سعر مخصص للمقعد إن وجد
  
  // إدارة الحجز المؤقت
  currentHoldToken   String?      // رمز التعليق المؤقت (SHA-256)
  holdExpiresAt      DateTime?    // توقيت انتهاء مهلة الـ 10 دقائق
  holderIdentifier   String?      // جلسة الزائر أو معرف الضيف

  // الربط النهائي بتذكرة أو ضيف
  ticketId           String?      @unique
  guestId            String?      @unique
  createdAt          DateTime     @default(now())
  updatedAt          DateTime     @updatedAt

  section VenueSection @relation(fields: [sectionId], references: [id], onDelete: Cascade)
  ticket  Ticket?      @relation(fields: [ticketId], references: [id], onDelete: SetNull)
  guest   Guest?       @relation(fields: [guestId], references: [id], onDelete: SetNull)

  // قيد فريد صارم يمنع نهائياً تكرار نفس رقم المقعد داخل الصف بالمنطقة
  @@unique([sectionId, rowLabel, seatIndex])
  @@index([eventId, status])
  @@index([sectionId])
  @@index([holdExpiresAt])
  @@map("venue_seats")
}
```

---

## 5. محرك التزامن ومنع تكرار الحجز (Concurrent Reservation & Hold Engine)

لحماية المقاعد من التضارب عند الشراء المتزامن في الفعاليات الجماهيرية ذات الكثافة العالية:

### 5.1 بروتوكول الحجز المؤقت (10-Minute Hold & Lock Protocol)
1. **طلب التعليق المؤقت (Seat Hold):**
   - عند نقر الحاضر على المقعد في المتصفح، يُرسل طلب إلى `POST /api/v1/public/events/[slug]/seats/hold`.
   - يتم قفل سجل المقعد عبر معاملة قاعدة بيانات ذرية:
     ```sql
     SELECT id, status, "holdExpiresAt" FROM venue_seats 
     WHERE id = :seatId 
     FOR UPDATE;
     ```
   - التحقق من الشرط: `status = 'AVAILABLE' OR (status = 'HELD' AND "holdExpiresAt" < NOW())`.
   - إذا تحقق الشرط، يتم تحديث الحالة إلى `HELD` وتعيين `holdExpiresAt = NOW() + INTERVAL '10 minutes'` وتوليد رمز أمان عشوائي `holdToken`.
   - إذا لم يتحقق الشرط، يُعاد خطأ فوري برمز `409 Conflict` ورسالة `SEAT_ALREADY_RESERVED`.
2. **انتهاء الصلاحية التلقائي (TTL Expiration):**
   - في حال مرور 10 دقائق دون استكمال الدفع، تعتبر قاعدة البيانات المقعد متاحاً تلقائياً في الاستعلامات اللحظية دون انتظار مهمة تنظيف دورية (Lazy Evaluation + Background Sweeper).
3. **تثبيت الحجز والربط بالتذكرة (Atomic Commitment):**
   - عند نجاح عملية الدفع (Webhook أو بطاقة معتمدة)، تنتقل المعاملة في خطوة واحدة لتحديث المقعد إلى `BOOKED`، وربط `ticketId`، وتوليد بطاقة الدخول `AdmissionCredential`.

---

## 6. تكامل بوابات التحضير ومسح التذاكر (QR Gate Check-in Integration)

### 6.1 تدفق المسح اللحظي
عند مسح رمز الاستجابة السريعة (QR) في محطة البوابات [`GateScanner.tsx`](file:///c:/Users/nasser%20hassoun/OneDrive/المستندات/Desktop/SHARRAFNA/apps/web/src/components/GateScanner.tsx):
- ترجع دالة `processAtomicCheckIn` كائناً غنياً بتفاصيل المقعد:
  ```json
  {
    "status": "VALID_CHECKED_IN",
    "guestName": "عبدالعزيز بن محمد السالم",
    "ticketType": "VIP Premier Pass",
    "seat": {
      "sectionName": "المقصورة الرئيسية (Orchestra)",
      "rowLabel": "A",
      "seatNumber": "A-07",
      "seatCategory": "VIP",
      "gateName": "بوابة كبار الشخصيات VIP 1",
      "isCorrectGate": true
    }
  }
  ```
- تظهر واجهة الماسح فوراً بطاقة ذهبية فخمة تعرض: **"المقصورة الرئيسية — صف A — مقعد 7"**.
- في حال حضر الضيف إلى بوابة غير مخصصة لمنطقته، تُظهر الشاشة تنبيهاً ذكياً بلون كهرماني لتوجيهه إلى بوابته المعتمدة.

---

## 7. واجهات المستخدم: محرر المخطط وشاشة اختيار المقاعد للمشتري

### 7.1 محرر مخطط القاعات الذكي للمنظم (Visual Seat-Map Studio)
- **موقع الأداة:** تبويب مساحة العمل `/events/[id]?tab=seating`.
- **المميزات التشغيلية:**
  - شريط أدوات علوي: إضافة منطقة (Section)، توليد صفوف تلقائي (Row Generator)، إضافة طاولات دائرية/مستطيلة.
  - إمكانية تحديد اتجاه خشبة المسرح أو الشاشة (أعلى، أسفل، وسط).
  - التحديد المتعدد (Multi-select) لتغيير فئة المقاعد دفعة واحدة (VIP، كراسي متحركة، مقاعد محجوبة).
  - خريطة حرارية حية (Occupancy Heatmap): تُظهر المقاعد الشاغرة (رمادي داكن)، المعلقة (برتقالي)، المحجوزة (ذهبي)، والذين حضروا فعلياً (أخضر زمردي).

### 7.2 شاشة اختيار المقاعد للمشتري والضيف (Attendee Seat Picker)
- **موقع الأداة:** مدمجة في صفحة التذاكر العامة `/e/[slug]` وصفحة تأكيد الحضور لضيوف الدعوات الخاصة `/e/[slug]/invitation/[token]`.
- **المميزات التشغيلية:**
  - خريطة تفاعلية باللمس والتقريب (Pinch & Zoom) متوافقة 100% مع الجوال واللغة العربية RTL.
  - تمييز بصري فوري لمقاعد ذوي الإعاقة ومقاعد الـ VIP.
  - مؤقت تنازلي واضح يوضح مدة بقاء المقعد في السلة (10:00 دقائق).
  - إمكانية إتمام الحجز بدون مقعد للفعاليات التي لا تتطلب جلوساً محدداً (Backward Compatible).

---

## 8. تدقيق الأسعار وباقات الاشتراك (Pricing & Entitlements Audit)

تلتزم المنظومة بنسبة 100% بعدم تغيير أي سعر معتمد:
- **أسعار الأفراد (B2C):** 49، 149، 449، 899 ريال للفعالية.
- **أسعار الشركات (B2B):** 499، 1499، 3499 ريال للفعالية.
- **توزيع الصلاحيات (Entitlement Mapping):**
  - باقات الأفراد الاقتصادية والأساسية: تشمل إدارة طاولات الزفاف والمناسبات الحالية حتى الحد الأقصى للضيوف.
  - باقات الأفراد المتقدمة (Pro/VIP): تشمل المقاعد المرقمة لمنطقة واحدة (مناسب للأفلام والعروض العائلية المصغرة).
  - باقات الشركات (B2B Business & Enterprise): تتيح المخططات المتعددة للمناطق (Multi-Zone) وسعة مقاعد غير محدودة.

---

## 9. خطة الاختبار والتحقق الشامل للمرحلة الثانية (Testing Strategy)

| نوع الاختبار | مسار الاختبار المقترح | الهدف والتحقق |
|---|---|---|
| **اختبارات الوحدات والنماذج** | `tests/unit/phase18-numbered-seating.test.ts` | التحقق من صحة توليد الصفوف، ترقيم المقاعد، قيود عدم التكرار، وحساب السعات |
| **اختبارات التزامن والتنافس** | `tests/unit/phase18-seating-concurrency.test.ts` | إطلاق 50 طلباً متزامناً لنفس المقعد والتأكد من فوز عميل واحد ورفض 49 بدون تكرار |
| **اختبارات انتهاء المهلة (TTL)** | `tests/unit/phase18-seat-hold-ttl.test.ts` | التحقق من تحرر المقعد المعلق تلقائياً بعد انقضاء 10 دقائق |
| **اختبارات مسح البوابات** | `tests/unit/phase18-seat-checkin-integration.test.ts` | التحقق من ظهور بيانات المقعد والمنطقة في نتيجة المسح اللحظي |
| **فحص المتصفح الحقيقي (E2E)** | `scripts/verify_phase2_seating_browser.mjs` | فحص حقيقي عبر Microsoft Edge CDP لتوليد مخطط 150 مقعداً، اختياره بالجوال، ومسحه بالبوابة |

---

## 10. بروتوكول التجميد والجاهزية للتنفيذ (Stand-by Protocol)

وفقاً لتوجيهات المالك الصارمة:
1. **تم تجميد كتابة أي كود للمرحلة الثانية حالياً.**
2. **نحن بانتظار تقرير المراجع المستقل (Independent QA Auditor) واعتماده الرسمي للمرحلة الأولى.**
3. فور صدور إذن المالك، سنباشر فوراً تنفيذ المرحلة الثانية وفق المعمارية المعتمدة أعلاه بأعلى معايير الدقة والسرعة.

---
**الجهة:** الفريق الهندسي المستقل — منصة شَرِّفنا (SHARRIFNA Lead Engineering Team)
