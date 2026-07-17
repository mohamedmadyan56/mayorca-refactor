import React, { useMemo } from 'react';
import { getContractStats as getContractStatsUtil, hasOverlap } from '../../lib/contractUtils';

export const ContractsPrintReport = ({ contracts, trips, settings }) => {
  const getContractStats = (c) => getContractStatsUtil(c, trips);

  const sortedContracts = useMemo(() => [...contracts].sort((a, b) => {
    if (!a.checkInDate && !b.checkInDate) return 0;
    if (!a.checkInDate) return 1;
    if (!b.checkInDate) return -1;
    return a.checkInDate.localeCompare(b.checkInDate);
  }), [contracts]);

  const totalContracts = contracts.length;
  const activeContractsCount = useMemo(() => contracts.filter(c => c.isActive !== false).length, [contracts]);
  const meccaContracts = useMemo(() => contracts.filter(c => c.city === 'مكة').length, [contracts]);
  const medinaContracts = useMemo(() => contracts.filter(c => c.city === 'المدينة').length, [contracts]);
  const activeMecca = useMemo(() => contracts.filter(c => c.city === 'مكة' && c.isActive !== false).length, [contracts]);
  const activeMedina = useMemo(() => contracts.filter(c => c.city === 'المدينة' && c.isActive !== false).length, [contracts]);

  const printDate = new Date().toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return (
    <div className="hidden print:block text-black bg-white min-h-screen p-8 font-sans" dir="rtl">
      {/* Print Header */}
      <div className="flex justify-between items-center w-full border-b-2 pb-4 mb-6" style={{ borderColor: settings.brandingColor || '#C5A880' }}>
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold" style={{ color: settings.brandingColor || '#C5A880' }}>{settings.companyNameAr || 'مايوركا للسياحة'}</h1>
          <p className="text-lg font-bold uppercase tracking-widest text-gray-700">{settings.companyNameEn || 'MAYORCA'}</p>
        </div>
        <div className="w-20 h-20 rounded-xl flex items-center justify-center text-white text-4xl font-bold print-exact overflow-hidden" style={{ backgroundColor: settings.brandingColor || '#C5A880', WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
          {settings.companyLogo ? (
            <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            settings.companyNameEn ? settings.companyNameEn.charAt(0).toUpperCase() : 'M'
          )}
        </div>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold border-2 border-black inline-block px-10 py-2 rounded-full uppercase" style={{ borderColor: settings.brandingColor || '#C5A880', color: settings.brandingColor || '#C5A880' }}>تقرير الاتفاقيات والفنادق</h2>
        <p className="text-xs text-gray-600 mt-3 font-mono">تاريخ ووقت الطباعة: {printDate}</p>
      </div>

      {/* Summary Table */}
      <div className="mb-8">
        <h3 className="text-base font-bold mb-3 pr-3 text-gray-800" style={{ borderRight: `4px solid ${settings.brandingColor || '#C5A880'}` }}>ملخص العقود والاتفاقيات</h3>
        <table className="w-full border-collapse border border-gray-300 text-xs text-center">
          <thead>
            <tr className="bg-gray-150 font-bold" style={{ backgroundColor: '#f3f4f6' }}>
              <th className="border border-gray-300 p-3">إجمالي العقود</th>
              <th className="border border-gray-300 p-3">العقود النشطة</th>
              <th className="border border-gray-300 p-3">عقود مكة المكرمة</th>
              <th className="border border-gray-300 p-3">عقود المدينة المنورة</th>
            </tr>
          </thead>
          <tbody>
            <tr className="text-sm font-bold">
              <td className="border border-gray-300 p-3 font-mono">{totalContracts}</td>
              <td className="border border-gray-300 p-3 font-mono text-green-700" style={{ color: 'green' }}>{activeContractsCount}</td>
              <td className="border border-gray-300 p-3 font-mono text-yellow-700" style={{ color: '#b08f26' }}>{meccaContracts}</td>
              <td className="border border-gray-300 p-3 font-mono text-blue-700" style={{ color: '#2b6cb0' }}>{medinaContracts}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Sequential Operational Timeline Table in print layout */}
      <div className="mb-8 break-inside-avoid">
        <h3 className="text-base font-bold mb-3 pr-3 text-gray-800" style={{ borderRight: `4px solid ${settings.brandingColor || '#C5A880'}` }}>الجدول الزمني للتشغيل المتتابع (الترتيب الكرونولوجي لمسار السفر مكة ← المدينة)</h3>
        <table className="w-full border-collapse border border-gray-300 text-[11px]">
          <thead>
            <tr className="bg-gray-50 font-bold" style={{ backgroundColor: '#f9f9f9' }}>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '5%' }}>#</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '22%' }}>الفندق / الوجهة</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '8%' }}>المدينة</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '12%' }}>رقم الاتفاقية</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '10%' }}>تاريخ الدخول</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '10%' }}>تاريخ الخروج</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '18%' }}>الغرف (كلي/مستعمل/متاح)</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '7%' }}>الحالة</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '10%' }}>ملاحظات وتنبيهات الأخطاء</th>
            </tr>
          </thead>
          <tbody>
            {sortedContracts.length === 0 ? (
              <tr>
                <td colSpan={9} className="border border-gray-300 p-4 text-center text-gray-500">لا يوجد عقود مسجلة للتشغيل</td>
              </tr>
            ) : (
              sortedContracts.map((c, idx) => {
                const stats = getContractStats(c);
                const overlap = hasOverlap(c, contracts);
                return (
                  <tr key={c.id}>
                    <td className="border border-gray-300 p-2 text-center font-bold">{idx + 1}</td>
                    <td className="border border-gray-300 p-2 font-bold">{c.name}</td>
                    <td className="border border-gray-300 p-2">{c.city}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{c.contractNumber || '-'}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{c.checkInDate || '-'}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{c.checkOutDate || '-'}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{stats.total} / {stats.used} / {stats.available} ({stats.occupancyPercentage}%)</td>
                    <td className="border border-gray-300 p-2 text-center font-bold">
                      {c.isActive !== false ? 'نشط' : 'غير نشط'}
                    </td>
                    <td className="border border-gray-300 p-2 text-right">
                      {overlap && <span style={{ color: 'red', fontWeight: 'bold' }}>⚠️ تداخل في مواعيد العقود | </span>}
                      {c.notes || '-'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mecca Table Section */}
      <div className="mb-8 break-inside-avoid">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-base font-bold pr-3 text-gray-800" style={{ borderRight: `4px solid #b08f26` }}>اتفاقيات مكة المكرمة (مرتبة تاريخياً)</h3>
          <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded">
            إجمالي مكة: {meccaContracts} | النشط منها: {activeMecca}
          </span>
        </div>
        <table className="w-full border-collapse border border-gray-300 text-[11px]">
          <thead>
            <tr className="bg-gray-50 font-bold" style={{ backgroundColor: '#f9f9f9' }}>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '12%' }}>رقم الاتفاقية</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '20%' }}>الفندق</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '8%' }}>النوع</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '10%' }}>تاريخ الدخول</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '10%' }}>تاريخ الخروج</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>إجمالي الغرف</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>المستخدمة</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>المتبقية</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>نسبة الإشغال</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>الحالة</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '12%' }}>ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {sortedContracts.filter(c => c.city === 'مكة').length === 0 ? (
              <tr>
                <td colSpan={11} className="border border-gray-300 p-4 text-center text-gray-500">لا يوجد عقود مسجلة لمكة المكرمة</td>
              </tr>
            ) : (
              sortedContracts.filter(c => c.city === 'مكة').map(c => {
                const stats = getContractStats(c);
                const overlap = hasOverlap(c, contracts);
                return (
                  <tr key={c.id}>
                    <td className="border border-gray-300 p-2 font-mono font-semibold">{c.contractNumber || '-'}</td>
                    <td className="border border-gray-300 p-2 font-bold">{c.name}</td>
                    <td className="border border-gray-300 p-2">{c.city}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{c.checkInDate || '-'}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{c.checkOutDate || '-'}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{stats.total}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono text-yellow-700">{stats.used}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono text-green-700">{stats.available}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono font-bold">{stats.occupancyPercentage}%</td>
                    <td className="border border-gray-300 p-2 text-center font-bold">
                      {c.isActive !== false ? 'نشط' : 'غير نشط'}
                    </td>
                    <td className="border border-gray-300 p-2 text-gray-700">
                      {overlap && <span style={{ color: 'red', fontWeight: 'bold' }}>⚠️ تداخل | </span>}
                      {c.notes || '-'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Medina Table Section */}
      <div className="mb-8 break-inside-avoid">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-base font-bold pr-3 text-gray-800" style={{ borderRight: `4px solid #2b6cb0` }}>اتفاقيات المدينة المنورة (مرتبة تاريخياً)</h3>
          <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded">
            إجمالي المدينة: {medinaContracts} | النشط منها: {activeMedina}
          </span>
        </div>
        <table className="w-full border-collapse border border-gray-300 text-[11px]">
          <thead>
            <tr className="bg-gray-50 font-bold" style={{ backgroundColor: '#f9f9f9' }}>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '12%' }}>رقم الاتفاقية</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '20%' }}>الفندق</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '8%' }}>النوع</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '10%' }}>تاريخ الدخول</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '10%' }}>تاريخ الخروج</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>إجمالي الغرف</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>المستخدمة</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>المتبقية</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>نسبة الإشغال</th>
              <th className="border border-gray-300 p-2 text-center" style={{ width: '8%' }}>الحالة</th>
              <th className="border border-gray-300 p-2 text-right" style={{ width: '12%' }}>ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            {sortedContracts.filter(c => c.city === 'المدينة').length === 0 ? (
              <tr>
                <td colSpan={11} className="border border-gray-300 p-4 text-center text-gray-500">لا يوجد عقود مسجلة للمدينة المنورة</td>
              </tr>
            ) : (
              sortedContracts.filter(c => c.city === 'المدينة').map(c => {
                const stats = getContractStats(c);
                const overlap = hasOverlap(c, contracts);
                return (
                  <tr key={c.id}>
                    <td className="border border-gray-300 p-2 font-mono font-semibold">{c.contractNumber || '-'}</td>
                    <td className="border border-gray-300 p-2 font-bold">{c.name}</td>
                    <td className="border border-gray-300 p-2">{c.city}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{c.checkInDate || '-'}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{c.checkOutDate || '-'}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono">{stats.total}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono text-blue-700">{stats.used}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono text-green-700">{stats.available}</td>
                    <td className="border border-gray-300 p-2 text-center font-mono font-bold">{stats.occupancyPercentage}%</td>
                    <td className="border border-gray-300 p-2 text-center font-bold">
                      {c.isActive !== false ? 'نشط' : 'غير نشط'}
                    </td>
                    <td className="border border-gray-300 p-2 text-gray-700">
                      {overlap && <span style={{ color: 'red', fontWeight: 'bold' }}>⚠️ تداخل | </span>}
                      {c.notes || '-'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
