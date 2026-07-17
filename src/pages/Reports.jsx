import { useState } from 'react';
import { FileText, FileSpreadsheet, Printer, Users, Plane, Tent, AlertCircle, DownloadCloud } from 'lucide-react';
import { useData } from '../lib/store';
import { exportToWord, exportToCSV, buildExportHeader } from '../lib/exporter';
import { Can } from '../components/Can';
import { ExportMenu } from '../components/ExportMenu';

export const Reports = () => {
  const [trips] = useData('trips', []);
  const [pilgrims] = useData('pilgrims', []);
  const [delegates] = useData('delegates', []);
  const [hajjApplicants] = useData('hajj-applicants', []);
  const [flightRoutes] = useData('flight-routes', []);
  
  const [settings] = useData('settings', {
    companyNameAr: 'مايوركا للسياحة',
    companyNameEn: 'MAYORCA Travel',
    brandingColor: '#D90429',
    pinCode: '0000',
    exportFormat: 'PDF',
    enableNotifications: true
  });

  const [printMode, setPrintMode] = useState(null);

  const getSupervisorNames = (ids) => {
    if (!ids || ids.length === 0) return '-';
    return ids.map(id => delegates.find(d => d.id === id)?.nameAr || 'مستقل').join(', ');
  };

  const handlePrint = (mode) => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
      setPrintMode(null);
    }, 500);
  };

  const handleExportCSV = (mode) => {
    if (mode === 'trip') {
      const headers = ['م', 'كود الرحلة', 'اسم الرحلة', 'تاريخ السفر', 'تاريخ العودة', 'المشرفين', 'عدد الرحاب'];
      const data = trips.map((t, i) => [i + 1, t.tripCode, t.tripName, t.travelDate || '-', t.returnDate || '-', getSupervisorNames(t.supervisorIds), pilgrims.filter(p => p.tripId === t.id).length]);
      exportToCSV('trips_report', headers, data);
    } else if (mode === 'pilgrims') {
      const headers = ['م', 'الاسم', 'المندوب', 'التسكين', 'ملاحظات'];
      const data = pilgrims.map((p, i) => [i + 1, `${p.name} ${p.category === 'رضيع' ? '(رضيع)' : ''}`, delegates.find(d => d.id === p.delegateId)?.nameAr || 'مستقل', `${p.roomType || '-'} ${p.roomNumber ? `(${p.roomNumber})` : ''}`, p.notes || '-']);
      exportToCSV('pilgrims_report', headers, data);
    } else if (mode === 'delegates') {
      const headers = ['الكود', 'الاسم', 'هاتف مصري', 'هاتف سعودي', 'عدد الرحاب'];
      const data = delegates.map((d) => [d.code, d.nameAr, d.phoneEgypt || '-', d.phoneSaudi || '-', pilgrims.filter(p => p.delegateId === d.id).length]);
      exportToCSV('delegates_report', headers, data);
    } else if (mode === 'flights') {
      const headers = ['م', 'كود المسار', 'شركة الطيران', 'المقاعد', 'تفاصيل GDS'];
      const data = flightRoutes.map((f, i) => [i + 1, f.routeCode, f.airlineName, f.seatBlock, (f.gdsRawText || 'مستقل').substring(0, 30)]);
      exportToCSV('flights_report', headers, data);
    }
  };

  const handleExportWord = async (mode) => {
    if (mode === 'trip') {
      let html = `<div dir="rtl" style="font-family: Arial; padding: 20px;">
        ${buildExportHeader(settings, 'تقرير الرحلات')}
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="background: #1a2b47; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd;">م</th>
            <th style="padding: 10px; border: 1px solid #ddd;">كود الرحلة</th>
            <th style="padding: 10px; border: 1px solid #ddd;">اسم الرحلة</th>
            <th style="padding: 10px; border: 1px solid #ddd;">تاريخ السفر</th>
            <th style="padding: 10px; border: 1px solid #ddd;">تاريخ العودة</th>
            <th style="padding: 10px; border: 1px solid #ddd;">المشرفين</th>
            <th style="padding: 10px; border: 1px solid #ddd;">إجمالي الرحاب</th>
          </tr>`;
      trips.forEach((t, i) => {
        html += `<tr>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${i + 1}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${t.tripCode}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${t.tripName}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${t.travelDate || '-'}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${t.returnDate || '-'}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${getSupervisorNames(t.supervisorIds)}</td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${pilgrims.filter(p => p.tripId === t.id).length}</td>
        </tr>`;
      });
      html += `</table></div>`;
      await exportToWord('trips_report', 'تقرير الرحلات', html, settings);
    } else if (mode === 'pilgrims') {
      let html = `<div dir="rtl" style="font-family: Arial; padding: 20px;">
        ${buildExportHeader(settings, 'تقرير المعتمرين')}
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="background: #1a2b47; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd;">م</th>
            <th style="padding: 10px; border: 1px solid #ddd;">الاسم</th>
            <th style="padding: 10px; border: 1px solid #ddd;">المندوب</th>
            <th style="padding: 10px; border: 1px solid #ddd;">التسكين</th>
            <th style="padding: 10px; border: 1px solid #ddd;">ملاحظات</th>
          </tr>`;
      pilgrims.forEach((p, i) => {
        html += `<tr>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${i + 1}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${p.name}${p.category === 'رضيع' ? ' (رضيع)' : ''}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${delegates.find(d => d.id === p.delegateId)?.nameAr || 'غير محدد'}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${p.roomType || '-'}${p.roomNumber ? ` (${p.roomNumber})` : ''}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${p.notes || '-'}</td>
        </tr>`;
      });
      html += `</table></div>`;
      await exportToWord('pilgrims_report', 'تقرير المعتمرين', html, settings);
    } else if (mode === 'flights') {
      let html = `<div dir="rtl" style="font-family: Arial; padding: 20px;">
        ${buildExportHeader(settings, 'تقرير مسارات الطيران')}
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="background: #1a2b47; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd;">م</th>
            <th style="padding: 10px; border: 1px solid #ddd;">كود مسار الطيران</th>
            <th style="padding: 10px; border: 1px solid #ddd;">الخطوط</th>
            <th style="padding: 10px; border: 1px solid #ddd;">المقاعد</th>
          </tr>`;
      flightRoutes.forEach((f, i) => {
        html += `<tr>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${i + 1}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${f.routeCode}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${f.airlineName}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${f.seatBlock}</td>
        </tr>`;
      });
      html += `</table></div>`;
      await exportToWord('flights_report', 'تقرير مسارات الطيران', html, settings);
    }
  };

  const renderPrintHeader = (title) => (
    <div className="hidden print:flex flex-col mb-8 border-b-2 pb-4" style={{ borderColor: settings.brandingColor }}>
      <div className="flex justify-between items-center w-full">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold font-['Changa']" style={{ color: settings.brandingColor }}>{settings.companyNameAr}</h1>
          <p className="text-lg font-bold uppercase tracking-widest text-gray-700">{settings.companyNameEn}</p>
        </div>
        <div className="w-20 h-20 rounded-xl flex items-center justify-center text-white text-4xl font-bold print-exact overflow-hidden" style={{ backgroundColor: settings.brandingColor, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
          {settings.companyLogo ? (
            <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" />
          ) : (
            settings.companyNameEn ? settings.companyNameEn.charAt(0).toUpperCase() : 'M'
          )}
        </div>
      </div>
      <div className="text-center mt-6">
        <h2 className="text-2xl font-bold border-2 border-black inline-block px-10 py-2 rounded-full uppercase" style={{ borderColor: settings.brandingColor, color: settings.brandingColor }}>{title}</h2>
        <p className="text-sm mt-3 text-gray-600">تاريخ التصدير: {new Date().toLocaleDateString('ar-EG')}</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Hidden print layouts */}
      {printMode === 'trip' && (
        <div className="hidden print:block text-black bg-white min-h-screen p-8" dir="rtl">
           {renderPrintHeader('كشف تشغيلي للرحلات')}
           <table className="w-full border-collapse border border-gray-400 mt-4 text-sm">
             <thead>
               <tr className="bg-gray-100 print-exact" style={{ backgroundColor: '#f3f4f6', WebkitPrintColorAdjust: 'exact' }}>
                 <th className="border border-gray-400 p-2">م</th>
                 <th className="border border-gray-400 p-2">الكود</th>
                 <th className="border border-gray-400 p-2">اسم الرحلة</th>
                 <th className="border border-gray-400 p-2">تاريخ السفر</th>
                 <th className="border border-gray-400 p-2">تاريخ العودة</th>
                 <th className="border border-gray-400 p-2">المشرفين</th>
                 <th className="border border-gray-400 p-2">إجمالي الرحاب</th>
               </tr>
             </thead>
             <tbody>
               {trips.map((t, index) => (
                 <tr key={t.id}>
                   <td className="border border-gray-400 p-2 text-center">{index + 1}</td>
                   <td className="border border-gray-400 p-2 text-center font-mono">{t.tripCode}</td>
                   <td className="border border-gray-400 p-2">{t.tripName}</td>
                   <td className="border border-gray-400 p-2 text-center">{t.travelDate || '-'}</td>
                   <td className="border border-gray-400 p-2 text-center">{t.returnDate || '-'}</td>
                   <td className="border border-gray-400 p-2 text-center">{getSupervisorNames(t.supervisorIds)}</td>
                   <td className="border border-gray-400 p-2 text-center">{pilgrims.filter(p => p.tripId === t.id).length}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      )}

      {printMode === 'pilgrims' && (
        <div className="hidden print:block text-black bg-white min-h-screen p-8" dir="rtl">
           {renderPrintHeader('كشف المعتمرين')}
           <table className="w-full border-collapse border border-gray-400 mt-4 text-sm">
             <thead>
               <tr className="bg-gray-100 print-exact" style={{ backgroundColor: '#f3f4f6', WebkitPrintColorAdjust: 'exact' }}>
                 <th className="border border-gray-400 p-2">م</th>
                 <th className="border border-gray-400 p-2">الاسم</th>
                 
                 <th className="border border-gray-400 p-2">المندوب</th>
                 <th className="border border-gray-400 p-2">التسكين</th>
                 <th className="border border-gray-400 p-2">ملاحظات</th>
                 
               </tr>
             </thead>
             <tbody>
               {pilgrims.map((p, index) => (
                 <tr key={p.id}>
                   <td className="border border-gray-400 p-2 text-center">{index + 1}</td>
                   <td className="border border-gray-400 p-2 font-bold">{p.name} {p.category === 'رضيع' ? '(رضيع)' : ''}</td>
                   <td className="border border-gray-400 p-2 text-center">{delegates.find(d => d.id === p.delegateId)?.nameAr || 'مستقل'}</td>
<td className="border border-gray-400 p-2 text-center" dir="ltr">{p.roomType || '-'} {p.roomNumber ? `(${p.roomNumber})` : ''}</td>
<td className="border border-gray-400 p-2 text-xs text-center">{p.notes || '-'}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      )}

      {printMode === 'delegates' && (
        <div className="hidden print:block text-black bg-white min-h-screen p-8" dir="rtl">
           {renderPrintHeader('دليل المندوبين')}
           <table className="w-full border-collapse border border-gray-400 mt-4 text-sm">
             <thead>
               <tr className="bg-gray-100 print-exact" style={{ backgroundColor: '#f3f4f6', WebkitPrintColorAdjust: 'exact' }}>
                 <th className="border border-gray-400 p-2">الكود</th>
                 <th className="border border-gray-400 p-2">الاسم</th>
                 <th className="border border-gray-400 p-2">هاتف المصري</th>
                 <th className="border border-gray-400 p-2">هاتف السعودي</th>
                 <th className="border border-gray-400 p-2">الرحاب</th>
               </tr>
             </thead>
             <tbody>
               {delegates.map((d) => (
                 <tr key={d.id}>
                   <td className="border border-gray-400 p-2 text-center font-mono">{d.code}</td>
                   <td className="border border-gray-400 p-2">{d.nameAr}</td>
                   <td className="border border-gray-400 p-2 text-center font-mono">{d.phoneEgypt || '-'}</td>
                   <td className="border border-gray-400 p-2 text-center font-mono">{d.phoneSaudi || '-'}</td>
                   <td className="border border-gray-400 p-2 text-center">{pilgrims.filter(p => p.delegateId === d.id).length}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      )}

      {printMode === 'flights' && (
        <div className="hidden print:block text-black bg-white min-h-screen p-8" dir="rtl">
           {renderPrintHeader('تقرير مسارات الطيران')}
           <table className="w-full border-collapse border border-gray-400 mt-4 text-sm">
             <thead>
               <tr className="bg-gray-100 print-exact" style={{ backgroundColor: '#f3f4f6', WebkitPrintColorAdjust: 'exact' }}>
                 <th className="border border-gray-400 p-2">م</th>
                 <th className="border border-gray-400 p-2">الكود</th>
                 <th className="border border-gray-400 p-2">الخطوط</th>
                 <th className="border border-gray-400 p-2">تفاصيل GDS</th>
               </tr>
             </thead>
             <tbody>
               {flightRoutes.map((f, index) => (
                 <tr key={f.id}>
                   <td className="border border-gray-400 p-2 text-center">{index + 1}</td>
                   <td className="border border-gray-400 p-2 font-bold font-mono">{f.routeCode}</td>
                   <td className="border border-gray-400 p-2 text-center">{f.airlineName} ({f.seatBlock})</td>
                   <td className="border border-gray-400 p-2 text-xs" dir="ltr">{f.autoGeneratedSummary}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      )}

      {printMode === 'alerts' && (
        <div className="hidden print:block text-black bg-white min-h-screen p-8" dir="rtl">
           {renderPrintHeader('تقرير التنبيهات التشغيلية')}
           <table className="w-full border-collapse border border-gray-400 mt-4 text-sm">
             <thead>
               <tr className="bg-gray-100 print-exact" style={{ backgroundColor: '#f3f4f6', WebkitPrintColorAdjust: 'exact' }}>
                 <th className="border border-gray-400 p-2">المعتمر</th>
                 <th className="border border-gray-400 p-2">المندوب</th>
                 <th className="border border-gray-400 p-2">التنبيه (نوع التنبيه)</th>
               </tr>
             </thead>
             <tbody>
               {pilgrims.filter(p => p.barcodeStatus === 'مستوى التأشيرة' || p.idCardStatus === 'مستوى التأشيرة' || (p.gender === 'ذكر' && p.travelPermit === 'مستوى التأشيرة')).map((p) => (
                 <tr key={p.id}>
                   <td className="border border-gray-400 p-2 font-bold">{p.name}</td>
                   <td className="border border-gray-400 p-2">{delegates.find(d => d.id === p.delegateId)?.nameAr || 'مستقل'}</td>
                   <td className="border border-gray-400 p-2 text-red-600 font-bold text-center">
                     {(p.barcodeStatus === 'مستوى التأشيرة' && p.category !== 'رضيع') ? ' - الباركود ' : ''}
                     {p.idCardStatus === 'مستوى التأشيرة' ? ' - البطاقة ' : ''}
                     {(p.gender === 'ذكر' && p.travelPermit === 'مستوى التأشيرة') ? ' - تصريح سفر ' : ''}
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      )}

      <div className={`space-y-6 text-white h-full flex flex-col pt-4 ${printMode ? 'hidden' : ''}`}>
        <div className="flex justify-between items-center print:hidden">
          <div>
            <h2 className="text-2xl font-bold">مركز التقارير والكشوفات</h2>
            <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">نماذج تصدير مختلفة وإحصائيات فورية</p>
          </div>
          <ExportMenu location="reports" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center border-b-4 border-b-blue-500">
              <Plane size={24} className="mx-auto mb-2 text-blue-400" />
              <p className="text-xs opacity-60">رحلات العمرة</p>
              <p className="text-2xl font-bold mt-1 text-white">{trips.length}</p>
            </div>
            <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center border-b-4 border-b-green-500">
              <Users size={24} className="mx-auto mb-2 text-green-400" />
              <p className="text-xs opacity-60">معتمري العمرة</p>
              <p className="text-2xl font-bold mt-1 text-white">{pilgrims.length}</p>
            </div>
            <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center border-b-4 border-b-purple-500">
              <Tent size={24} className="mx-auto mb-2 text-purple-400" />
              <p className="text-xs opacity-60">متقدمي الحج</p>
              <p className="text-2xl font-bold mt-1 text-white">{hajjApplicants.length}</p>
            </div>
            <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center border-b-4 border-b-[var(--color-secondary)]">
              <Users size={24} className="mx-auto mb-2 text-[var(--color-secondary)]" style={{ color: settings.brandingColor }} />
              <p className="text-xs opacity-60">المندوبين</p>
              <p className="text-2xl font-bold mt-1 text-white">{delegates.length}</p>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 lg:grid-cols-3 gap-6 print:hidden">
          
          <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#0A192F] rounded-2xl flex items-center justify-center mb-4 border border-[var(--color-secondary)]/30 text-[var(--color-secondary)]">
              <FileText size={32} />
            </div>
            <h3 className="text-lg font-bold mb-2">تقرير الرحلات</h3>
            <p className="text-sm text-gray-400 mb-6">الرحلات التشغيلية.</p>
            <div className="flex gap-2 mt-auto w-full">
              <Can feature="reports" action="print">
                <button onClick={() => handlePrint('trip')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <Printer size={14} className="text-blue-400" /> طباعة
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button onClick={() => handleExportWord('trip')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <FileText size={14} className="text-blue-400" /> Word
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button onClick={() => handleExportCSV('trip')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <FileSpreadsheet size={14} className="text-blue-400" /> Excel
                </button>
              </Can>
            </div>
          </div>

          <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#0A192F] rounded-2xl flex items-center justify-center mb-4 border border-[var(--color-secondary)]/30 text-[var(--color-secondary)]">
              <Users size={32} />
            </div>
            <h3 className="text-lg font-bold mb-2">تقرير المعتمرين</h3>
            <p className="text-sm text-gray-400 mb-6">كشف المعتمرين التفصيلي.</p>
            <div className="flex gap-2 mt-auto w-full">
              <Can feature="reports" action="print">
                <button onClick={() => handlePrint('pilgrims')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <Printer size={14} className="text-blue-400" /> طباعة
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button onClick={() => handleExportWord('pilgrims')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <FileText size={14} className="text-blue-400" /> Word
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button onClick={() => handleExportCSV('pilgrims')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <FileSpreadsheet size={14} className="text-blue-400" /> Excel
                </button>
              </Can>
            </div>
          </div>

          <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#0A192F] rounded-2xl flex items-center justify-center mb-4 border border-[var(--color-secondary)]/30 text-[var(--color-secondary)]">
              <Users size={32} />
            </div>
            <h3 className="text-lg font-bold mb-2">تقرير المندوبين</h3>
            <p className="text-sm text-gray-400 mb-6">التواصل مع المندوبين البيانات.</p>
            <div className="flex gap-2 mt-auto w-full">
              <Can feature="reports" action="print">
                <button onClick={() => handlePrint('delegates')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <Printer size={14} className="text-blue-400" /> طباعة
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button disabled className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm opacity-50 cursor-not-allowed transition">
                  <FileText size={14} className="text-blue-400" /> Word
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button onClick={() => handleExportCSV('delegates')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <FileSpreadsheet size={14} className="text-blue-400" /> Excel
                </button>
              </Can>
            </div>
          </div>

          <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#0A192F] rounded-2xl flex items-center justify-center mb-4 border border-red-500/30 text-red-500">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-lg font-bold mb-2 text-red-400">التنبيهات (Alerts)</h3>
            <p className="text-sm text-gray-400 mb-6">الجراءات التأشيرية والباركود.</p>
            <div className="flex gap-2 mt-auto w-full">
              <Can feature="reports" action="print">
                <button onClick={() => handlePrint('alerts')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-red-900/40 transition">
                  <Printer size={16} className="text-red-400" /> طباعة التنبيهات
                </button>
              </Can>
            </div>
          </div>

          <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-[#0A192F] rounded-2xl flex items-center justify-center mb-4 border border-[var(--color-secondary)]/30 text-[var(--color-secondary)]">
              <Plane size={32} />
            </div>
            <h3 className="text-lg font-bold mb-2">تقرير الطيران</h3>
            <p className="text-sm text-gray-400 mb-6">مسارات تحركات الطيران والرحلات.</p>
            <div className="flex gap-2 mt-auto w-full">
              <Can feature="reports" action="print">
                <button onClick={() => handlePrint('flights')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <Printer size={14} className="text-blue-400" /> طباعة
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button onClick={() => handleExportWord('flights')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <FileText size={14} className="text-blue-400" /> Word
                </button>
              </Can>
              <Can feature="reports" action="export">
                <button onClick={() => handleExportCSV('flights')} className="flex-1 flex items-center justify-center gap-2 bg-[#152238] border border-white/10 py-2 rounded-xl text-sm hover:bg-blue-900/40 transition">
                  <FileSpreadsheet size={14} className="text-blue-400" /> Excel
                </button>
              </Can>
            </div>
          </div>

        </div>

        <div className="bg-[#0A192F] border border-[var(--color-secondary)] p-4 rounded-xl mt-auto select-none print:hidden">
          <h4 className="font-bold text-[var(--color-secondary)] mb-2 flex items-center gap-2" style={{ color: settings.brandingColor }}>
            <Printer size={18} />
            استعداد التصدير التلقائي بلا
          </h4>
          <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
            <li>التصدير يدعم العربية بصيغة RTL بشكل أساسي.</li>
             <li>الترميز الاستهلالي المستخدم ديناميكي في الإعدادات: "{settings.companyNameAr} - {settings.companyNameEn}" الإعدادات ({settings.brandingColor}).</li>
          </ul>
        </div>
      </div>
    </>
  );
};

