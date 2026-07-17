import { BarChart2, Users } from 'lucide-react';

const DelegatesPrintReport = ({ delegates, filtered, resolveStatus, getUmrahCount, getHajjCount, activeTab, settings, topUmrah, topHajj }) => {
  const stats = {
    total: delegates.length,
    activated: delegates.filter(d => resolveStatus(d.registrationStatus) === 'مسجل ومفعل').length,
    notActivated: delegates.filter(d => resolveStatus(d.registrationStatus) === 'مسجل وغير مفعل').length,
    notRegistered: delegates.filter(d => resolveStatus(d.registrationStatus) === 'غير مسجل').length,
  };

  return (
    <div className="hidden print:block text-black bg-white p-8 w-full z-50 fixed inset-0 overflow-visible h-auto min-h-screen" dir="rtl">
      {activeTab === 'list' ? (
        <>
          <div className="text-center mb-8 border-b-2 border-gray-800 pb-6">
            <h2 className="text-3xl font-bold text-[#C5A880] mb-2 tracking-widest">MAYORCA ERP</h2>
            <h1 className="text-2xl font-bold text-[#1a2b47] mb-4">تقرير المشرفين التفصيلي</h1>
            <div className="flex justify-between items-center text-sm text-gray-600 px-4 font-bold">
              <span>تاريخ الإصدار: {new Date().toLocaleDateString('ar-EG')}</span>
              <span>إجمالي السجلات: {filtered.length}</span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="border border-gray-300 rounded-lg p-3 text-center bg-gray-50">
              <p className="text-xs text-gray-500 mb-1">إجمالي المشرفين</p>
              <p className="text-lg font-bold">{stats.total}</p>
            </div>
            <div className="border border-green-200 rounded-lg p-3 text-center bg-green-50">
              <p className="text-xs text-green-700 mb-1">مسجل ومفعل</p>
              <p className="text-lg font-bold text-green-800">{stats.activated}</p>
            </div>
            <div className="border border-yellow-200 rounded-lg p-3 text-center bg-yellow-50">
              <p className="text-xs text-yellow-700 mb-1">مسجل وغير مفعل</p>
              <p className="text-lg font-bold text-yellow-800">{stats.notActivated}</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-3 text-center bg-gray-100">
              <p className="text-xs text-gray-500 mb-1">غير مسجل</p>
              <p className="text-lg font-bold text-gray-700">{stats.notRegistered}</p>
            </div>
          </div>

          {[
            { key: 'مسجل ومفعل', title: 'مسجل ومفعل' },
            { key: 'مسجل وغير مفعل', title: 'مسجل وغير مفعل' },
            { key: 'غير مسجل', title: 'غير مسجل' }
          ].map(group => {
            const groupData = filtered.filter(d => resolveStatus(d.registrationStatus) === group.key);
            if (groupData.length === 0) return null;

            return (
              <div key={group.key} className="mb-8">
                <h3 className="text-lg font-bold bg-gray-100 p-2 border-r-4 border-gray-800 mb-4">{group.title} ({groupData.length})</h3>
                <table className="w-full border-collapse border border-gray-300 text-right text-sm">
                  <thead>
                    <tr className="bg-gray-50 italic">
                      <th className="border border-gray-300 p-2 text-center w-[60px]">الكود</th>
                      <th className="border border-gray-300 p-2">الاسم</th>
                      <th className="border border-gray-300 p-2 w-[110px]">هاتف مصر</th>
                      <th className="border border-gray-300 p-2 w-[110px]">هاتف السعودية</th>
                      <th className="border border-gray-300 p-2 w-[100px]">تاريخ التسجيل</th>
                      <th className="border border-gray-300 p-2 text-center w-[60px]">عمرة</th>
                      <th className="border border-gray-300 p-2 text-center w-[60px]">حج</th>
                      <th className="border border-gray-300 p-2">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupData.map(d => (
                      <tr key={d.id} className="border-b border-gray-200">
                        <td className="border border-gray-300 p-2 text-center font-bold">{d.code}</td>
                        <td className="border border-gray-300 p-2">{d.nameAr}</td>
                        <td className="border border-gray-300 p-2 font-mono whitespace-nowrap">{d.phoneEgypt}</td>
                        <td className="border border-gray-300 p-2 font-mono whitespace-nowrap">{d.phoneSaudi || '-'}</td>
                        <td className="border border-gray-300 p-2 font-mono text-xs">{d.registrationDate || '-'}</td>
                        <td className="border border-gray-300 p-2 text-center">{getUmrahCount(d.id)}</td>
                        <td className="border border-gray-300 p-2 text-center">{getHajjCount(d.id)}</td>
                        <td className="border border-gray-300 p-2 text-xs truncate max-w-[150px]">{d.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </>
      ) : (
        <>
          <div className="text-center mb-8 border-b-2 border-gray-800 pb-6">
            <h2 className="text-3xl font-bold text-[#C5A880] mb-2 tracking-widest">MAYORCA ERP</h2>
            <h1 className="text-2xl font-bold text-[#1a2b47] mb-4">إحصائيات المشرفين - الأداء</h1>
            <div className="flex justify-between items-center text-sm text-gray-600 px-4 font-bold">
              <span>تاريخ الإصدار: {new Date().toLocaleDateString('ar-EG')}</span>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold bg-gray-100 p-2 border-r-4 border-gray-800 mb-4">أكثر المشرفين تسجيلاً لمعتمري العمرة</h3>
            <table className="w-full border-collapse border border-gray-300 text-right text-sm">
              <thead>
                <tr className="bg-gray-50 italic">
                  <th className="border border-gray-300 p-2 text-center w-[60px]">الترتيب</th>
                  <th className="border border-gray-300 p-2">اسم المشرف</th>
                  <th className="border border-gray-300 p-2 text-center w-[120px]">إجمالي المعتمرين</th>
                </tr>
              </thead>
              <tbody>
                {topUmrah.map((d, index) => (
                  <tr key={d.id} className="border-b border-gray-200">
                    <td className="border border-gray-300 p-2 text-center font-bold">{index + 1}</td>
                    <td className="border border-gray-300 p-2">{d.nameAr}</td>
                    <td className="border border-gray-300 p-2 text-center font-bold">{d.umrahPilgrimsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold bg-gray-100 p-2 border-r-4 border-gray-800 mb-4">أكثر المشرفين تسجيلاً لحجاج الحج</h3>
            <table className="w-full border-collapse border border-gray-300 text-right text-sm">
              <thead>
                <tr className="bg-gray-50 italic">
                  <th className="border border-gray-300 p-2 text-center w-[60px]">الترتيب</th>
                  <th className="border border-gray-300 p-2">اسم المشرف</th>
                  <th className="border border-gray-300 p-2 text-center w-[120px]">إجمالي الحجاج</th>
                </tr>
              </thead>
              <tbody>
                {topHajj.map((d, index) => (
                  <tr key={d.id} className="border-b border-gray-200">
                    <td className="border border-gray-300 p-2 text-center font-bold">{index + 1}</td>
                    <td className="border border-gray-300 p-2">{d.nameAr}</td>
                    <td className="border border-gray-300 p-2 text-center font-bold">{d.hajjCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="mt-12 text-center text-xs text-gray-400 border-t pt-4">
        تم استخراج هذا التقرير من نظام MAYORCA ERP
      </div>
    </div>
  );
};

export default DelegatesPrintReport;
