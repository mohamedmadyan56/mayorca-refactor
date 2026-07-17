import { useState } from 'react';
import { Search, Download } from 'lucide-react';
import { useData } from '../lib/store';
import { buildExportHeader } from '../lib/exporter';
import { Can } from '../components/Can';

export const Pilgrims = () => {
  const [pilgrims] = useData('pilgrims', []);
  const [delegates] = useData('delegates', []);
  const [settings] = useData('settings', {
    companyNameAr: 'مايوركا للسياحة',
    companyNameEn: 'MAYORCA Travel',
    companyLogo: '',
    brandingColor: '#D90429'
  });
  const [search, setSearch] = useState('');

  const filteredPilgrims = pilgrims.filter(p => 
    p.name.includes(search) || 
    (p.passportNumber && p.passportNumber.includes(search)) ||
    (p.phone && p.phone.includes(search))
  );

  const getDelegateName = (dId) => {
    if (!dId) return 'مستقل';
    const d = delegates.find(d => d.id === dId);
    return d ? d.nameAr : 'مستقل';
  };

  const exportExcel = async () => {
    const ExcelJS = (await import('exceljs')).default;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('المعتمرين');
    ws.views = [{ showGridLines: false, rightToLeft: true }];
    const numCols = 7;
    ws.mergeCells(1, 1, 1, numCols);
    ws.getCell(1, 1).value = settings.companyNameEn || 'MAYORCA Travel';
    ws.getCell(1, 1).font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FF111111' } };
    ws.getCell(1, 1).alignment = { horizontal: 'center' };
    ws.mergeCells(2, 1, 2, numCols);
    ws.getCell(2, 1).value = settings.companyNameAr || 'مايوركا للسياحة';
    ws.getCell(2, 1).font = { name: 'Arial', size: 14, color: { argb: 'FF333333' } };
    ws.getCell(2, 1).alignment = { horizontal: 'center' };
    ws.mergeCells(3, 1, 3, numCols);
    ws.getCell(3, 1).value = 'سجل المعتمرين الشامل';
    ws.getCell(3, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFD32F2F' } };
    ws.getCell(3, 1).alignment = { horizontal: 'center' };
    ws.mergeCells(4, 1, 4, numCols);
    ws.getCell(4, 1).value = `تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}`;
    ws.getCell(4, 1).font = { name: 'Arial', size: 10, color: { argb: 'FF888888' } };
    ws.getCell(4, 1).alignment = { horizontal: 'center' };
    ['الاسم', 'النوع', 'الفئة', 'المندوب', 'رقم الهاتف', 'رقم الجواز', 'الحالة'].forEach((h, i) => {
      const cell = ws.getRow(6).getCell(i + 1);
      cell.value = h;
      cell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152238' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });
    filteredPilgrims.forEach((p, idx) => {
      const row = ws.getRow(7 + idx);
      [p.name, p.gender, p.category, getDelegateName(p.delegateId), p.phone || '', p.passportNumber || '', p.tripId ? 'رحلة' : (p.groupId ? 'مجموعة انتظار' : 'غير مسجل')].forEach((v, ci) => {
        const cell = row.getCell(ci + 1);
        cell.value = v;
        cell.font = { name: 'Arial', size: 11 };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });
    });
    ws.columns = [{ width: 20 }, { width: 10 }, { width: 10 }, { width: 20 }, { width: 15 }, { width: 15 }, { width: 15 }];
    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "سجل_المعتمرين_الشامل.xlsx";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">سجل المعتمرين الشامل</h2>
          <p className="text-gray-400">عرض جميع المعتمرين المسجلين في النظام (رحلات ومجموعات)</p>
        </div>
        
        <div className="flex gap-3">
          <Can feature="pilgrims" action="export">
            <button onClick={exportExcel} className="flex items-center gap-2 bg-[#152238] border border-[var(--color-secondary)]/50 text-[var(--color-secondary)] hover:bg-[var(--color-secondary)] hover:text-[#0A192F] px-4 py-2 rounded-xl transition font-bold text-sm">
              <Download size={18} />
              <span>تصدير Excel</span>
            </button>
          </Can>
        </div>
      </div>

      <div className="bg-[#152238] rounded-2xl p-6 shadow-2xl border border-white/5 flex-1 flex flex-col min-h-0">
        <div className="mb-6 flex gap-4">
          <div className="relative w-80">
            <input 
              type="text" 
              placeholder="بحث بالاسم، رقم الهاتف، رقم الجواز..." 
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#0A192F] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm focus:outline-none focus:border-[var(--color-secondary)] text-white text-right"
            />
            <Search className="absolute right-3 top-3.5 text-gray-400" size={18} />
          </div>
          
          <div className="flex items-center gap-2 bg-[#0A192F] px-4 rounded-xl border border-white/10 text-sm">
            <span className="text-gray-400">إجمالي السجلات:</span>
            <span className="font-bold text-[var(--color-secondary)]">{filteredPilgrims.length}</span>
          </div>
        </div>

        <div className="overflow-auto border border-white/10 rounded-xl flex-1">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0A192F]/80 text-[var(--color-secondary)] border-b border-white/10 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-bold">الاسم</th>
                <th className="px-4 py-3 font-bold">النوع/الفئة</th>
                <th className="px-4 py-3 font-bold">المشرف / المندوب</th>
                <th className="px-4 py-3 font-bold">رقم الهاتف</th>
                <th className="px-4 py-3 font-bold">رقم الجواز</th>
                <th className="px-4 py-3 font-bold">الحالة (رحلة/تجميع)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredPilgrims.map(p => (
                <tr key={p.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 font-bold text-white">{p.name}</td>
                  <td className="px-4 py-3 text-gray-300">{p.gender} - {p.category}</td>
                  <td className="px-4 py-3 text-gray-400 font-bold">{getDelegateName(p.delegateId)}</td>
                  <td className="px-4 py-3 text-gray-300 font-mono">{p.phone || '-'}</td>
                  <td className="px-4 py-3 text-gray-300 font-mono">{p.passportNumber || '-'}</td>
                  <td className="px-4 py-3">
                    {p.tripId ? (
                      <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded text-xs">مسجل برحلة</span>
                    ) : p.groupId ? (
                      <span className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded text-xs">مجموعة انتظار</span>
                    ) : (
                      <span className="bg-gray-500/20 text-gray-400 px-2 py-1 rounded text-xs">غير مسجل</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredPilgrims.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">لا يوجد معتمرين يطابقون بحثك.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
