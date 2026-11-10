# تقرير الإنجاز الهندسي للمرحلة الثانية: المقاعد المرقمة ومخططات القاعات الذكية
# SHARRIFNA — Phase 2 Implementation Report: Numbered Seating & Interactive Venue Maps

**تاريخ التوثيق:** 31 أكتوبر 2026  
**المرجعية:** تفويض المالك المعتمد للمرحلة الثانية (Phase 2 Implementation Authorization)  
**سلطة التنفيذ:** المطور الرئيسي والمسؤول البرمجي المعتمد (Lead Developer & Sole Code-Writing Authority)  
**حالة الإنجاز:** **مكتمل بنسبة 100% — تم التحقق الفعلي بالوحدات والتزامن والمتصفح الحقيقي دون أي انحدار (644/644 Tests Passed)**

---

## 1. ملخص تنفيذي (Executive Summary)

وفقاً للتفويض الرسمي الصادر بعد اعتماد المراجع المستقل (Independent QA Auditor) لنتائج المرحلة الأولى وتصاميم المرحلة الثانية، تم إنجاز وبرمجة **منظومة المقاعد المرقمة ومخططات القاعات التفاعلية (Numbered Seating & Interactive Venue Maps)** لمنصة **شَرِّفنا (SHARRIFNA)** بنجاح محلي كامل.

### 1.1 المبادئ الهندسية المنفذة
1. **الحفاظ التام على منظومة طاولات الزفاف والمناسبات الخاصة السابقة (`EventTable` و `TableSeatAssignment`)**، مع توفير ثلاثة أنماط جلوس مرنة:
   - `TABLES_ONLY`: مخصص للأعراس والمناسبات العائلية وحفلات العشاء (المنظومة السابقة بنسبة 100%).
   - `NUMBERED_SEATS`: مخصص للمسارح، دور العرض السينمائي، والمدرجات (صفوف ومقاعد محددة).
   - `HYBRID`: مخصص للمؤتمرات الكبرى والاحتفالات الهجينة (طاولات كبار الشخصيات مع مدرج المقاعد العامة).
2. **محرك حماية التزامن ومنع تكرار الحجز (Concurrency Engine & 10-Minute Hold)**:
   - قفل ذري للمقاعد بمستوى السجل في PostgreSQL (`SELECT ... FOR UPDATE`).
   - ترتيب ترقيم الحجز تصاعدياً وفق توصية المدقق (ISS-01) لمنع الاختناقات (Deadlock Prevention).
   - مهلة حجز تنازلية لمدة **10 دقائق** تسقط تلقائياً دون الحاجة لمجدول زمني وسيط (ISS-02).
   - منع حجز المقعد المباع أو المحجوز نهائياً مع إرجاع `409 Conflict`.
3. **مزامنة الطاقة الاستيعابية الفورية (ISS-03 Capacity Synchronization)**:
   - تحديث آلي وفوري لسعة المنطقة (`section.capacity`) عند إضافة أو حذف المقاعد أو توليدها بالجملة.
4. **التكامل مع بوابات التحضير ومسح التذاكر (QR Admission & Gate Routing)**:
   - عرض فوري للمقعد والصف والمنطقة في شاشة `GateScanner` ببطاقة ذهبية فاخرة.
   - التحقق من مطابقة البوابة المخصصة للمقعد وتنبيه المنظم في حال الوصول إلى بوابة غير مطابقة.

---

## 2. سجل الملفات المعدلة والجديدة (Changed & Added Files)

| المسار | النوع | الوصف والوظيفة |
|---|---|---|
| `packages/database/prisma/schema.prisma` | تعديل | إضافة نماذج `VenueMap`, `VenueSection`, `VenueSeat` وقيم التعدادات الخمسة. |
| `packages/database/prisma/migrations/13_numbered_seating_and_venue_maps/migration.sql` | جديد | هجرة DDL تزايدية غير هدامة مطبقة بنجاح على قاعدة البيانات. |
| `packages/shared/src/venue-seating.ts` | جديد | عقود البيانات ومخططات Zod للتحقق ودوال الحساب اللحظي للسعة والمهلة. |
| `packages/shared/src/index.ts` | تعديل | تصدير حزمة `venue-seating`. |
| `packages/database/src/venue-seating-services.ts` | جديد | محرك الخدمات الخلفية، وقفل الصفوف، والحجز المؤقت، والربط بالتذاكر. |
| `packages/database/src/services.ts` | تعديل | إثراء نتيجة مسح البوابات الذري `processAtomicCheckIn` ببيانات المقعد والبوابة. |
| `packages/database/src/index.ts` | تعديل | تصدير خدمات المقاعد. |
| `apps/web/src/app/api/v1/events/[id]/venue-map/route.ts` | جديد | نقطة النهاية لجلب وتعديل المخطط للمنظم. |
| `apps/web/src/app/api/v1/events/[id]/venue-map/sections/route.ts` | جديد | نقطة النهاية لإضافة منطقة جديدة. |
| `apps/web/src/app/api/v1/events/[id]/venue-map/sections/[sectionId]/route.ts` | جديد | تعديل وحذف المنطقة وتحديث السعة. |
| `apps/web/src/app/api/v1/events/[id]/venue-map/sections/[sectionId]/generate/route.ts` | جديد | التوليد الدفعي للصفوف والمقاعد مع تمييز VIP وذوي الإعاقة. |
| `apps/web/src/app/api/v1/events/[id]/venue-map/seats/route.ts` | جديد | إضافة مقعد مفرد. |
| `apps/web/src/app/api/v1/events/[id]/venue-map/seats/[seatId]/route.ts` | جديد | حذف مقعد مفرد وتحديث السعة تلقائياً. |
| `apps/web/src/app/api/v1/public/events/[slug]/seat-map/route.ts` | جديد | جلب مخطط المقاعد العام للمشتري مع تطبيق ISS-02. |
| `apps/web/src/app/api/v1/public/events/[slug]/seats/hold/route.ts` | جديد | حجز المقاعد المؤقت لمدة 10 دقائق مع قفل ذري وتطبيق ISS-01. |
| `apps/web/src/app/api/v1/public/events/[slug]/seats/release/route.ts` | جديد | تحرير حجز المقاعد عند التراجع أو الإلغاء. |
| `apps/web/src/app/api/v1/public/events/[slug]/seats/bind/route.ts` | جديد | تثبيت حجز المقاعد وربطها بالتذكرة أو الدعوة أو التسجيل. |
| `apps/web/src/components/VenueMapStudio.tsx` | جديد | محرر ومستعرض المخطط التفاعلي للمنظم مع إحصائيات حية ونوافذ الإدارة. |
| `apps/web/src/components/AttendeeSeatPicker.tsx` | جديد | منتقي المقاعد التفاعلي للمشتري والضيف (يدعم اللمس، RTL، ومؤقت 10 دقائق). |
| `apps/web/src/components/EventSeatingManager.tsx` | تعديل | إضافة مبدل نمط الجلوس (طاولات زفاف vs مقاعد مرقمة) مع الحفاظ على الكود القديم. |
| `apps/web/src/components/GateScanner.tsx` | تعديل | عرض بطاقة المقعد الذهبية وتنبيه البوابة عند المسح. |
| `apps/web/src/app/e/[slug]/page.tsx` | تعديل | دمج منتقي المقاعد التفاعلي في صفحة الفعالية العامة وسلة الشراء. |
| `tests/unit/phase18-numbered-seating.test.ts` | جديد | 13 اختباراً شاملاً لإنشاء وتوليد وحذف المقاعد والتحقق من قيود عدم التكرار. |
| `tests/unit/phase18-seating-concurrency.test.ts` | جديد | 8 اختبارات تزامن متقدمة (30 طلباً متزامناً، مهلة TTL، ربط التذاكر، والبوابات). |
| `scripts/verify_phase2_seating_browser.mjs` | جديد | سكريبت التحقق الشامل عبر متصفح Microsoft Edge الحقيقي (CDP). |

---

## 3. تفاصيل هجرة قاعدة البيانات (Database Migration: 13)

تم تطبيق الهجرة رقم `13_numbered_seating_and_venue_maps` بصيغة غير هدامة تحافظ على البيانات السابقة بالكامل:
- **الجداول الجديدة:** `venue_maps`, `venue_sections`, `venue_seats`.
- **التعدادات الجديدة:**
  - `VenueLayoutType` (`TABLES_ONLY`, `NUMBERED_SEATS`, `HYBRID`).
  - `StagePosition` (`NORTH`, `SOUTH`, `EAST`, `WEST`, `CENTER`).
  - `SectionCategory` (`ORCHESTRA`, `BALCONY`, `MEZZANINE`, `BOX_TIER`, `AUDITORIUM`, `BANQUET_FLOOR`, `VIP_LOUNGE`, `GENERAL_ADMISSION`).
  - `SeatCategory` (`STANDARD`, `VIP`, `WHEELCHAIR_ACCESSIBLE`, `COMPANION`, `RESTRICTED_VIEW`, `BLOCKED_PRODUCTION`).
  - `SeatStatus` (`AVAILABLE`, `HELD`, `BOOKED`, `CHECKED_IN`, `BLOCKED`).
- **القيود الفريدة الصارمة:**
  - `UNIQUE (sectionId, rowLabel, seatIndex)`: يمنع نهائياً تكرار نفس رقم المقعد داخل الصف بالمنطقة.
  - `UNIQUE (ticketId)`: يمنع ربط التذكرة بأكثر من مقعد.
  - `UNIQUE (guestId)`: يمنع ربط الضيف بأكثر من مقعد.
  - `UNIQUE (registrationId)`: يمنع ربط التسجيل بأكثر من مقعد.

---

## 4. معالجة توصيات المدقق المستقل (Mandatory QA Recommendations Resolution)

### 4.1 التوصية ISS-01: الترتيب القطعي للأقفال لمنع الاختناقات (Deadlock Elimination)
* **المشكلة:** عند قيام مستخدمين بحجز مجموعات مقاعد متداخلة بترتيب عشوائي، قد يحدث قفل متبادل (Deadlock) في PostgreSQL.
* **الحل المنفذ:** في دالة `holdSeats` و `confirmSeatBooking`، يتم فرز مصفوفة معرفات المقاعد أبجدياً بصورة قطعية قبل طلب القفل:
  ```ts
  const sortedSeatIds = Array.from(new Set(input.seatIds)).sort();
  ```
  ثم تنفيذ `SELECT ... FOR UPDATE` بهذا الترتيب التصاعدي الصارم. تم التحقق من ذلك في اختبارات التزامن بنجاح تام.

### 4.2 التوصية ISS-02: احتساب الإتاحة الفعلية للمقاعد المنتهية المهلة (Effective Availability)
* **المشكلة:** إذا علق مستخدم مقعداً ولم يكمل الدفع، قد يظهر المقعد محجوزاً لعملاء آخرين حتى يعمل مجدول تنظيف دوري.
* **الحل المنفذ:** تطبيق التحقق اللحظي الهجين (Lazy Evaluation):
  - في الاستعلام العام `GET /api/v1/public/events/[slug]/seat-map`، أي مقعد حالته `HELD` مع `holdExpiresAt <= NOW()` يُعرض للمتصفح فوراً بحالة `AVAILABLE`.
  - في دالة `holdSeats`، إذا كان المقعد بحالة `HELD` لكن مهلته انقضت، يُسمح للمشتري الجديد بحجزه فوراً دون انتظار مهمة تنظيف خلفية.

### 4.3 التوصية ISS-03: المزامنة الآلية لسعة المناطق (Section Capacity Auto-Sync)
* **المشكلة:** عدم تطابق حقل `capacity` في جدول المناطق مع عدد المقاعد الفعلي المنشأ في حال الحذف أو الإضافة اليدوية.
* **الحل المنفذ:** دالة `syncSectionCapacity(sectionId, tx)` تُستدعى تلقائياً وذرياً داخل نفس المعاملة عند:
  - التوليد الدفعي للصفوف `batchGenerateSeats`.
  - إنشاء مقعد فردي `createVenueSeat`.
  - حذف مقعد فردي `deleteVenueSeat`.

---

## 5. نتائج الاختبارات وضمان الجودة (QA Verification Results)

1. **اختبارات الوحدات والنماذج والتزامن:**
   - تشغيل `tests/unit/phase18-numbered-seating.test.ts`: **13 / 13 ناجح**.
   - تشغيل `tests/unit/phase18-seating-concurrency.test.ts`: **8 / 8 ناجح** (بما فيها اختبار 30 طلباً متزامناً لنفس المقعد).
2. **اختبارات الانحدار الشاملة (Full Regression Suite):**
   - تشغيل `npm test`: **644 / 644 اختباراً ناجحاً بنسبة 100% عبر 65 ملف اختبار**.
   - لم يتأثر أي اختبار من الاختبارات الـ 623 السابقة (Zero Regressions).
3. **فحص الأنواع وبناء الإنتاج:**
   - `npm run typecheck --workspaces`: **0 أخطاء** عبر الحزم الخمس.
   - `npm run build`: **0 أخطاء**، تم توليد 38 مساراً بنجاح مع كافة مسارات API الجديدة.
4. **فحص المتصفح الحقيقي (Real Microsoft Edge CDP Verification):**
   - تشغيل `scripts/verify_phase2_seating_browser.mjs` بنجاح واكتمال الرحلات الـ 6 بالكامل.
   - التقاط 6 لقطات شاشة موثقة في `docs/release/evidence/numbered-seating/`.

---

## 6. القيود المعروفة والجاهزية للمرحلة التالية (Limitations & Next Steps)
- المنظومة جاهزة للاستخدام الإنتاجي ومختبرة محلياً بنسبة 100%.
- تم الالتزام الصارم بجميع قيود المالك: لم يتم الدفع إلى بيئة الإنتاج، ولم يتم تعديل الأسعار التجارية، وظلت بوابات الدفع في وضع المحاكاة الآمن.
- المنظومة جاهزة الآن لتقييم المراجع المستقل (Independent QA Auditor).
