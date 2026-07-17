import React from 'react';
import {
  Building2, FileText, Printer, Edit3, Compass, AlertTriangle,
  Home, Eye, Activity, ArrowRight
} from 'lucide-react';
import { Can } from '../Can';
import { hasOverlap } from '../../lib/contractUtils';
import { exportToWord, buildExportHeader } from '../../lib/exporter';
import { useAuth } from '../../context/AuthContext';

export const ContractDetailView = ({
  contract, trips, allContracts, settings, onBack, onEdit, onDelete, onPreviewFile, getContractStats
}) => {
  const { isAdmin } = useAuth();
  const c = contract;
  const stats = getContractStats(c);
  const overlap = hasOverlap(c, allContracts);
  const isActive = c.isActive !== false;
  settings = settings || { companyNameAr: 'مايوركا للسياحة', companyNameEn: 'MAYORCA', brandingColor: '#D32F2F', companyLogo: '' };

  const handleSingleExportWord = () => {
    const singleContent = `
      <div dir="rtl" style="font-family:'Arial',sans-serif;padding:20px;color:#000;background-color:#fff;">
        ${buildExportHeader(settings, 'تقرير عقد: ' + c.name)}

        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13px;">
          <tr><td style="padding:8px 12px;font-weight:bold;color:#555;width:30%;">رقم العقد</td><td style="padding:8px 12px;font-weight:bold;">${c.contractNumber || '-'}</td></tr>
          <tr><td style="padding:8px 12px;font-weight:bold;color:#555;">اسم الفندق</td><td style="padding:8px 12px;font-weight:bold;">${c.name}</td></tr>
          <tr><td style="padding:8px 12px;font-weight:bold;color:#555;">المدينة</td><td style="padding:8px 12px;">${c.city}</td></tr>
          <tr><td style="padding:8px 12px;font-weight:bold;color:#555;">تاريخ الدخول</td><td style="padding:8px 12px;">${c.checkInDate || '-'}</td></tr>
          <tr><td style="padding:8px 12px;font-weight:bold;color:#555;">تاريخ الخروج</td><td style="padding:8px 12px;">${c.checkOutDate || '-'}</td></tr>
          <tr><td style="padding:8px 12px;font-weight:bold;color:#555;">الحالة</td><td style="padding:8px 12px;font-weight:bold;">${c.isActive !== false ? 'نشط' : 'غير نشط'}</td></tr>
        </table>

        <h3 style="border-right:4px solid ${settings.brandingColor || '#C5A880'};padding-right:10px;margin:20px 0 10px;font-size:14px;">بيانات الفندق</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:12px;">
          <tr><td style="padding:6px 10px;color:#555;width:30%;">اسم الفندق الرسمي</td><td style="padding:6px 10px;font-weight:bold;">${c.hotelName || c.name || '-'}</td></tr>
          <tr><td style="padding:6px 10px;color:#555;">عنوان الفندق</td><td style="padding:6px 10px;">${c.hotelAddress || '-'}</td></tr>
          <tr><td style="padding:6px 10px;color:#555;">هاتف الفندق</td><td style="padding:6px 10px;">${c.hotelPhone || '-'}</td></tr>
          <tr><td style="padding:6px 10px;color:#555;">مسؤول التواصل</td><td style="padding:6px 10px;">${c.contactPerson || '-'}</td></tr>
        </table>

        <h3 style="border-right:4px solid ${settings.brandingColor || '#C5A880'};padding-right:10px;margin:20px 0 10px;font-size:14px;">مخزون وتوزيع الغرف</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:12px;text-align:center;">
          <thead><tr style="background:#f3f4f6;font-weight:bold;">
            <th style="border:1px solid #ccc;padding:8px;">فردي</th>
            <th style="border:1px solid #ccc;padding:8px;">ثنائي</th>
            <th style="border:1px solid #ccc;padding:8px;">ثلاثي</th>
            <th style="border:1px solid #ccc;padding:8px;">رباعي</th>
            <th style="border:1px solid #ccc;padding:8px;">خماسي</th>
            <th style="border:1px solid #ccc;padding:8px;">سداسي</th>
            <th style="border:1px solid #ccc;padding:8px;">الإجمالي</th>
          </tr></thead>
          <tbody>
            <tr>
              <td style="border:1px solid #ccc;padding:8px;font-weight:bold;">${c.singleRooms || 0}</td>
              <td style="border:1px solid #ccc;padding:8px;font-weight:bold;">${c.doubleRooms || 0}</td>
              <td style="border:1px solid #ccc;padding:8px;font-weight:bold;">${c.tripleRooms || 0}</td>
              <td style="border:1px solid #ccc;padding:8px;font-weight:bold;">${c.quadRooms || 0}</td>
              <td style="border:1px solid #ccc;padding:8px;font-weight:bold;">${c.quintupleRooms || 0}</td>
              <td style="border:1px solid #ccc;padding:8px;font-weight:bold;">${c.sextupleRooms || 0}</td>
              <td style="border:1px solid #ccc;padding:8px;font-weight:bold;background:#f9f9f9;">${stats.total}</td>
            </tr>
          </tbody>
        </table>

        <h3 style="border-right:4px solid ${settings.brandingColor || '#C5A880'};padding-right:10px;margin:20px 0 10px;font-size:14px;">إحصائيات الإشغال</h3>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:12px;">
          <tr><td style="padding:6px 10px;color:#555;width:50%;">إجمالي سعة الغرف</td><td style="padding:6px 10px;font-weight:bold;">${stats.total} غرف</td></tr>
          <tr><td style="padding:6px 10px;color:#555;">إجمالي الغرف المستخدمة</td><td style="padding:6px 10px;font-weight:bold;color:#b08f26;">${stats.used} غرف</td></tr>
          <tr><td style="padding:6px 10px;color:#555;">الغرف المتبقية المتاحة</td><td style="padding:6px 10px;font-weight:bold;color:green;">${stats.available} غرف</td></tr>
          <tr><td style="padding:6px 10px;color:#555;">نسبة الإشغال</td><td style="padding:6px 10px;font-weight:bold;">${stats.occupancyPercentage}%</td></tr>
        </table>

        <h3 style="border-right:4px solid ${settings.brandingColor || '#C5A880'};padding-right:10px;margin:20px 0 10px;font-size:14px;">ملاحظات</h3>
        <div style="border:1px solid #ddd;border-radius:6px;padding:12px;font-size:12px;color:#555;">${c.notes || 'لا توجد ملاحظات إضافية مسجلة.'}</div>

        <div style="margin-top:40px;text-align:center;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:15px;">
          تم تصدير هذا التقرير من نظام MAYORCA لإدارة موارد السفر
        </div>
      </div>
    `;
    exportToWord('contract_' + c.contractNumber + '_report', 'تقرير_عقد_' + c.name, singleContent);
  };

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4 pb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
        <div className="flex flex-col gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl border border-white/10 transition-colors text-sm font-semibold w-fit"
          >
            <ArrowRight size={16} />
            <span>رجوع</span>
          </button>
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${c.city === 'مكة' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'}`}>{c.city === 'مكة' ? '🕋 مكة المكرمة' : '🕌 المدينة المنورة'}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isActive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>{isActive ? 'نشط' : 'غير نشط'}</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold mt-1">{c.name}</h2>
            <p className="text-xs text-gray-400 font-mono mt-0.5">رقم العقد: {c.contractNumber}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Can feature="contracts" action="export">
            <button
              onClick={handleSingleExportWord}
              className="bg-[#152238] border border-blue-400 text-blue-400 px-4 py-2.5 rounded-xl font-bold hover:bg-blue-400 hover:text-[#0A192F] transition-all flex items-center gap-2 text-xs shadow-md"
              title="تصدير بيانات العقد كملف Word"
            >
              <FileText size={16} /> تصدير Word
            </button>
          </Can>
          <Can feature="contracts" action="print">
            <button
              onClick={() => window.print()}
              className="bg-[#152238] border border-[#C5A880] text-[#C5A880] px-4 py-2.5 rounded-xl font-bold hover:bg-[#C5A880] hover:text-[#0A192F] transition-all flex items-center gap-2 text-xs shadow-md"
              title="طباعة تفاصيل العقد"
            >
              <Printer size={16} /> طباعة
            </button>
          </Can>
          {isAdmin && (
          <button
            onClick={onEdit}
            className="bg-[var(--color-secondary)] text-[#0A192F] px-4 py-2.5 rounded-xl font-bold hover:bg-opacity-90 transition-all flex items-center gap-2 text-xs shadow-md"
          >
            <Edit3 size={16} /> تعديل البيانات
          </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2 space-y-6">

          <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-[#C5A880] pb-2 border-b border-white/5 flex items-center gap-2">
              <Building2 size={18} />
              بيانات ومعلومات الفندق بالتفصيل
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <span className="text-xs text-gray-400 block">اسم الفندق الرسمي:</span>
                <span className="text-white font-bold">{c.hotelName || c.name || '-'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-400 block">عنوان الفندق:</span>
                <span className="text-white">{c.hotelAddress || '-'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-400 block">هاتف الفندق:</span>
                <span className="text-white font-mono">{c.hotelPhone || '-'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-400 block">مسؤول التواصل:</span>
                <span className="text-white">{c.contactPerson || '-'}</span>
              </div>
            </div>
            <div className="pt-2 border-t border-white/5 space-y-1">
              <span className="text-xs text-gray-400 block">ملاحظات تشغيلية وبنود إضافية:</span>
              <p className="text-gray-300 text-sm leading-relaxed bg-[#0A192F]/50 p-3 rounded-xl border border-white/5">{c.notes || 'لا توجد ملاحظات إضافية مسجلة.'}</p>
            </div>
          </div>

          <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-[#C5A880] pb-2 border-b border-white/5 flex items-center gap-2">
              <Home size={18} />
              مخزون وتوزيع الغرف المتوفر (Room Inventory)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center">
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                <span className="text-xs text-gray-400 block mb-1">غرف فردية</span>
                <span className="text-lg font-bold text-white font-mono">{c.singleRooms || 0}</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                <span className="text-xs text-gray-400 block mb-1">غرف ثنائية</span>
                <span className="text-lg font-bold text-white font-mono">{c.doubleRooms || 0}</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                <span className="text-xs text-gray-400 block mb-1">غرف ثلاثية</span>
                <span className="text-lg font-bold text-white font-mono">{c.tripleRooms || 0}</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                <span className="text-xs text-gray-400 block mb-1">غرف رباعية</span>
                <span className="text-lg font-bold text-white font-mono">{c.quadRooms || 0}</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                <span className="text-xs text-gray-400 block mb-1">غرف خماسية</span>
                <span className="text-lg font-bold text-white font-mono">{c.quintupleRooms || 0}</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-3 rounded-2xl">
                <span className="text-xs text-gray-400 block mb-1">غرف سداسية</span>
                <span className="text-lg font-bold text-white font-mono">{c.sextupleRooms || 0}</span>
              </div>
            </div>
            <div className="flex justify-between items-center bg-[#C5A880]/5 border border-[#C5A880]/15 p-4 rounded-2xl mt-2">
              <span className="text-sm text-gray-300 font-bold">إجمالي سعة مخزون الغرف (تلقائي):</span>
              <span className="text-xl font-black text-[var(--color-secondary)] font-mono">{stats.total} غرف</span>
            </div>
          </div>

          <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <h3 className="text-lg font-bold text-[#C5A880] flex items-center gap-2">
                <Compass size={18} />
                الرحلات التشغيلية المرتبطة بهذا العقد (Used By)
              </h3>
              <span className="bg-[#152238] text-xs font-bold font-mono text-[var(--color-secondary)] px-2.5 py-1 rounded-lg">
                {stats.associatedTrips.length} رحلة مسجلة
              </span>
            </div>

            <div className="space-y-3">
              {stats.associatedTrips.length > 0 ? (
                stats.associatedTrips.map(t => {
                  const roomsRes = c.city === 'مكة' ? t.makkahRoomsCount : t.medinaRoomsCount;
                  return (
                    <div key={t.id} className="flex flex-col sm:flex-row justify-between sm:items-center p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition gap-3">
                      <div className="space-y-1">
                        <div className="font-bold text-base text-white flex items-center gap-2">
                          <span>{t.tripName}</span>
                          <span className="text-xs font-mono text-[var(--color-secondary)] bg-[#152238] px-2 py-0.5 rounded">
                            {t.tripCode}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 flex flex-wrap gap-x-4 gap-y-1 font-mono">
                          <span>📅 الذهاب: {t.travelDate || '-'}</span>
                          <span>📅 العودة: {t.returnDate || '-'}</span>
                          <span>الحالة: {t.status}</span>
                        </div>
                      </div>
                      <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-white/5">
                        <span className="text-xs text-gray-400">الغرف المحجوزة للرحلة:</span>
                        <span className="text-base font-black text-amber-400 font-mono mt-0.5">
                          {roomsRes || 0} غرف
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10 text-gray-500 text-sm">
                  لا توجد رحلات حالية مرتبطة بهذه الاتفاقية. يمكنك ربط هذه الاتفاقية بأي رحلة من خلال شاشة "إدارة العمرة".
                </div>
              )}
            </div>
          </div>

        </div>

        <div className="space-y-6">

          <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-[#C5A880] pb-2 border-b border-white/5 flex items-center gap-2">
              <FileText size={18} />
              بيانات وتواريخ الاتفاقية
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">رقم العقد:</span>
                <span className="font-bold font-mono text-white">{c.contractNumber}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">تاريخ الدخول بالفندق:</span>
                <span className="font-bold font-mono text-green-400">{c.checkInDate || '-'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-white/5">
                <span className="text-gray-400">تاريخ الخروج بالفندق:</span>
                <span className="font-bold font-mono text-red-400">{c.checkOutDate || '-'}</span>
              </div>
              {overlap && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-xs space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <AlertTriangle size={14} /> تداخل في المواعيد ⚠️
                  </span>
                  <p className="opacity-90">يوجد تداخل بين تواريخ هذا العقد وعقد آخر نشط في نفس الفترة.</p>
                </div>
              )}

              {c.contractFile ? (
                <Can feature="contracts" action="download">
                  <button
                    onClick={() => onPreviewFile({ content: c.contractFile, name: c.contractFileName || 'contract', hotel: c.name, number: c.contractNumber || '' })}
                    className="w-full mt-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Eye size={14} className="text-[var(--color-secondary)]" />
                    عرض وتحميل ملف العقد المرفق
                  </button>
                </Can>
              ) : (
                <div className="text-center py-2 text-xs text-gray-500">لا يوجد ملف عقد مرفق حالياً.</div>
              )}
            </div>
          </div>

          <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl space-y-5">
            <h3 className="text-lg font-bold text-[#C5A880] pb-2 border-b border-white/5 flex items-center gap-2">
              <Activity size={18} />
              إحصائيات الإشغال والقدرة
            </h3>

            <div className="flex flex-col items-center justify-center py-2 space-y-2">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
                  <circle cx="50" cy="50" r="40" stroke={stats.occupancyPercentage >= 100 ? '#EF4444' : stats.occupancyPercentage >= 80 ? '#F59E0B' : '#10B981'} strokeWidth="8" fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - Math.min(100, stats.occupancyPercentage) / 100)}`}
                    strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black font-mono">{stats.occupancyPercentage}%</span>
                  <span className="text-[10px] text-gray-400">نسبة الإشغال</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-gray-400">إجمالي سعة الغرف:</span>
                <span className="font-bold text-white font-mono">{stats.total} غرف</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-gray-400">حجوزات الرحلات بالنظام:</span>
                <span className="font-bold text-amber-400 font-mono">{stats.used - (c.usedRoomsManual || 0)} غرف</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-gray-400">الحجوزات الخارجية يدوياً:</span>
                <span className="font-bold text-purple-400 font-mono">{c.usedRoomsManual || 0} غرف</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-gray-400">إجمالي الغرف المستخدمة:</span>
                <span className="font-bold text-red-400 font-mono">{stats.used} غرف</span>
              </div>
              <div className="flex justify-between items-center py-1.5 bg-green-500/10 border border-green-500/20 px-3 rounded-xl">
                <span className="text-green-300 font-bold">الغرف المتبقية المتاحة للحجز:</span>
                <span className="font-black text-green-400 font-mono text-sm">{stats.available} غرف</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
