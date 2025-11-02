# نظام جدولة الحصص المدرسية

## نظرة عامة
تطبيق ويب عربي لإدارة جداول الحصص المدرسية. يسمح للمعلمين بإنشاء جداولهم الفردية، ويولد النظام تلقائياً جداول الصفوف بناءً على مدخلات المعلمين.

## الميزات الرئيسية
- **إدارة المعلمين**: إضافة، تعديل، وحذف المعلمين
- **جدولة الحصص**: 7 حصص × 5 أيام (الأحد-الخميس)
- **الصفوف**: الصفوف 10-12
- **الشعب**: الشعب 1-8
- **المواد**: 10 مواد دراسية (عربي، إنجليزي، رياضيات، كيمياء، فيزياء، أحياء، إسلامية وقرآن، اجتماعيات، جيولوجيا، دستور)
- **تصدير PDF**: 
  - جدول معلم فردي
  - جميع جداول المعلمين
  - جدول صف فردي
  - جميع جداول الصفوف (10/1 - 12/8)
- **عرض الجداول**: مع/بدون أسماء المعلمين
- **الواجهة**: RTL كامل، ثيم داكن، رسوم متحركة سلسة، خطوط عربية متعددة

## البنية التقنية

### Backend
- **Framework**: Express.js
- **التخزين**: In-memory (MemStorage)
- **API**: RESTful endpoints لجميع عمليات CRUD

### Frontend
- **Framework**: React + TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query (v5)
- **UI Components**: Shadcn/ui + Radix UI
- **Styling**: Tailwind CSS
- **PDF**: jsPDF + jsPDF-autotable

### الملفات الرئيسية
- `shared/schema.ts`: تعريفات الأنواع والثوابت
- `server/storage.ts`: واجهة التخزين وتنفيذ MemStorage
- `server/routes.ts`: API routes
- `client/src/lib/pdfGenerator.ts`: منطق تصدير PDF
- `client/src/pages/Home.tsx`: الصفحة الرئيسية
- `client/src/pages/Teachers.tsx`: إدارة المعلمين
- `client/src/pages/TeacherSchedule.tsx`: تعديل جدول معلم
- `client/src/pages/Classes.tsx`: عرض جداول الصفوف

## API Endpoints

### المعلمون
- `GET /api/teachers` - جميع المعلمين
- `GET /api/teachers/:id` - معلم واحد
- `POST /api/teachers` - إنشاء معلم
- `PUT /api/teachers/:id` - تحديث معلم
- `DELETE /api/teachers/:id` - حذف معلم

### الحصص
- `GET /api/schedule-slots` - جميع الحصص
- `GET /api/teachers/:id/schedule-slots` - حصص معلم
- `POST /api/teachers/:id/schedule-slots/batch` - حفظ جدول معلم كامل
- `GET /api/class-schedules/:grade/:section` - جدول صف محدد

## معلومات مهمة
- **staleTime**: Infinity في queryClient - يتطلب invalidation يدوي دقيق للذاكرة المؤقتة
- **Cache Invalidation**: عند حفظ/حذف جدول معلم، يتم invalidate جميع جداول الصفوف التي تعتمد عليه
- **التحديثات التلقائية**: جداول الصفوف تتولد تلقائياً من جداول المعلمين

## التشغيل
```bash
npm run dev
```

الخادم يعمل على المنفذ 5000
