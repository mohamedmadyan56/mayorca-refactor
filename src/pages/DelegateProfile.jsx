import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, UserCircle, Phone, Calendar, CheckCircle2, XCircle, AlertCircle, FileText, Download, ChevronDown, FileDown, FileOutput } from 'lucide-react';
import { useData } from '../lib/store';
import { exportToWord, buildExportHeader } from '../lib/exporter';
import { escapeHtml } from '../lib/helpers';
import { Can } from '../components/Can';

export const DelegateProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [delegates] = useData('delegates', []);
  const [trips] = useData('trips', []);
  const [pilgrims] = useData('pilgrims', []);
  const [hajjApplicants] = useData('hajj-applicants', []);
  const [settings] = useData('settings', {
    companyNameAr: 'مايوركا للسياحة',
    companyNameEn: 'MAYORCA Travel',
    companyLogo: '',
    brandingColor: '#D90429',
    pinCode: '0000',
    exportFormat: 'PDF',
    enableNotifications: true
  });
  
  const [activeTab, setActiveTab] = useState('umrah');
  const [showKeshfDropdown, setShowKeshfDropdown] = useState(false);
  const keshfDropdownRef = useRef(null);
  const [showHasrDropdown, setShowHasrDropdown] = useState(false);
  const hasrDropdownRef = useRef(null);
  const [openTripExportId, setOpenTripExportId] = useState(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (keshfDropdownRef.current && !keshfDropdownRef.current.contains(e.target)) {
        setShowKeshfDropdown(false);
      }
      if (hasrDropdownRef.current && !hasrDropdownRef.current.contains(e.target)) {
        setShowHasrDropdown(false);
      }
      if (!e.target.closest('[data-trip-export]')) {
        setOpenTripExportId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const delegate = delegates.find(d => d.id === id);

  if (!delegate) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">المشرف غير موجود</h2>
        <button onClick={() => navigate('/delegates')} className="text-[#C5A880] hover:underline">
          العودة للقائمة
        </button>
      </div>
    );
  }

  const assignedTrips = trips.filter(t => t.supervisorIds?.includes(delegate.id));
  const assignedPilgrims = pilgrims.filter(p => p.delegateId === delegate.id);
  const assignedHajj = hajjApplicants.filter(p => p.delegateId === delegate.id);

  const resolveStatus = (status) => {
    if (!status || status === 'Not Registered' || status === 'غير مسجل') return 'غير مسجل';
    if (status === 'Registered - Not Activated' || status === 'مسجل وغير مفعل') return 'مسجل وغير مفعل';
    if (status === 'Registered - Activated' || status === 'مسجل ومفعل') return 'مسجل ومفعل';
    return 'غير مسجل';
  };

  const statusLabel = resolveStatus(delegate.registrationStatus);

  // Group Umrah pilgrims by trip
  // Find trips that have pilgrims assigned to this delegate
  const umrahGroups = assignedTrips.map(trip => {
    const tripPilgrims = assignedPilgrims.filter(p => p.tripId === trip.id);
    return {
      trip,
      pilgrims: tripPilgrims
    };
  });

  // Also catch any assigned pilgrims that might not have a matching trip ID in assignedTrips
  // (just in case they are assigned to the delegate but the trip doesn't explicitly link the delegate)
  // Actually, let's just group by whatever trips we have in pilgrims
  const allTripsWithPilgrimsForDelegate = Array.from(new Set(assignedPilgrims.map(p => p.tripId)));
  const comprehensiveUmrahGroups = allTripsWithPilgrimsForDelegate.map(tripId => {
    const trip = trips.find(t => t.id === tripId);
    const pilgrimsInTrip = assignedPilgrims.filter(p => p.tripId === tripId);
    return {
      trip,
      pilgrims: pilgrimsInTrip
    };
  });

  // We actually probably just want to show "Umrah Records" matching pilgrims for this delegate, grouped by trip
  // Wait, let's just use comprehensiveUmrahGroups if it exists, or assignedTrips.
  const umrahTripsToShow = comprehensiveUmrahGroups.length > 0 ? comprehensiveUmrahGroups : umrahGroups;

  const keshfExport = async (format) => {
    const rows = [
      ...assignedPilgrims.map(p => ({ name: p.nameAr || p.name, type: 'عمرة' })),
      ...assignedHajj.map(p => ({ name: p.name, type: 'حج' })),
    ];
    const rowsHtml = rows.map((r, i) => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${i + 1}</td>
        <td style="border: 1px solid #ddd; padding: 10px;">${r.name}</td>
      </tr>
    `).join('');
    const exportTitle = `كشف حساب - ${delegate.nameAr}`;
    const html = `
      ${buildExportHeader(settings, exportTitle)}
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <thead>
          <tr style="background-color: #f1f1f1;">
            <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center; width: 40px;">م</th>
            <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: right;">الاسم</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || '<tr><td colspan="2" style="border: 1px solid #ddd; padding: 20px; text-align: center; color: #777;">لا يوجد بيانات</td></tr>'}
        </tbody>
      </table>
    `;
    if (format === 'word') {
      exportToWord('Keshf_Hesab', exportTitle, html, settings);
    } else if (format === 'excel') {
      const ExcelJS = (await import('exceljs')).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('كشف حساب');
      ws.views = [{ showGridLines: false, rightToLeft: true }];
      ws.columns = [
        { width: 8 },
        { width: 40 },
      ];
      ws.mergeCells(1, 1, 1, 2);
      ws.getCell(1, 1).value = settings.companyNameEn || 'MAYORCA Travel';
      ws.getCell(1, 1).font = { name: 'Arial', size: 18, bold: true };
      ws.getCell(1, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(2, 1, 2, 2);
      ws.getCell(2, 1).value = settings.companyNameAr || 'مايوركا للسياحة';
      ws.getCell(2, 1).font = { name: 'Arial', size: 14, color: { argb: 'FF333333' } };
      ws.getCell(2, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(3, 1, 3, 2);
      ws.getCell(3, 1).value = exportTitle;
      ws.getCell(3, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFD32F2F' } };
      ws.getCell(3, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(4, 1, 4, 2);
      ws.getCell(4, 1).value = `تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}`;
      ws.getCell(4, 1).font = { name: 'Arial', size: 10, color: { argb: 'FF888888' } };
      ws.getCell(4, 1).alignment = { horizontal: 'center' };
      const headerRow = ws.getRow(6);
      ['م', 'الاسم'].forEach((h, i) => {
        const cell = headerRow.getCell(i + 1);
        cell.value = h;
        cell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0A192F' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });
      rows.forEach((r, i) => ws.addRow([i + 1, r.name]));
      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `كشف حساب - ${delegate.nameAr}.xlsx`;
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
    } else if (format === 'pdf') {
      const w = window.open('', '_blank');
      if (w) { w.document.write(html); w.document.close(); w.print(); }
    }
  };

  const hasrExport = async (format, customPilgrims = null, customTitle = null) => {
    const pilgrims = customPilgrims || assignedPilgrims;
    const title = customTitle || delegate.nameAr;
    const sorted = [...pilgrims].sort((a, b) => (a.roomNumber || '').localeCompare(b.roomNumber || ''));

    const roomTypeNames = { 1: 'فردي', 2: 'ثنائي', 3: 'ثلاثي', 4: 'رباعي', 5: 'خماسي' };
    const getRoomTypeName = (count) => roomTypeNames[count] || 'سداسي';

    if (format === 'word' || format === 'pdf') {
      const roomCount = {};
      sorted.forEach(p => { if (p.roomNumber) roomCount[p.roomNumber] = (roomCount[p.roomNumber] || 0) + 1; });
      const groupColors = ['#1a237e', '#b71c1c', '#1b5e20', '#e65100', '#4a148c', '#006064', '#3e2723', '#37474f'];
      let colorIndex = -1, lastRoomKey = null;
      const roomColorMap = {};
      const rowSpans = {};
      sorted.forEach(p => {
        const key = p.roomNumber || '__noroom__';
        if (!p.roomNumber || roomCount[p.roomNumber] < 2) { roomColorMap[p.id] = '#fff'; return; }
        if (key !== lastRoomKey) { colorIndex++; lastRoomKey = key; }
        roomColorMap[p.id] = groupColors[colorIndex % groupColors.length];
      });
      const isOmitted = {};
      Object.keys(roomCount).forEach(rn => {
        if (roomCount[rn] < 2) return;
        const pilgrimsInRoom = sorted.filter(p => p.roomNumber === rn);
        pilgrimsInRoom.forEach((p, i) => { if (i === 0) rowSpans[p.id] = pilgrimsInRoom.length; else isOmitted[p.id] = true; });
      });

      const cellBdr = 'border: 3px solid #000';
      const cellPad = 'padding: 5px 8px';

      let rowsHtml = '';
      sorted.forEach((p, idx) => {
        const showRoomCell = !isOmitted[p.id];
        const spanNum = rowSpans[p.id] || 1;
        const bg = roomColorMap[p.id] || '#fff';
        const isDark = bg !== '#fff';
        const txtColor = isDark ? '#fff' : '#000';
        const cnt = roomCount[p.roomNumber] || 0;
        const roomText = p.roomNumber ? getRoomTypeName(cnt) + ' - ' + p.roomNumber : '';
        const roomCellHtml = showRoomCell ? `<td rowspan="${spanNum}" style="${cellBdr}; ${cellPad}; text-align: center; font-weight: bold; background-color: ${bg}; color: ${txtColor};">${roomText}</td>` : '';
        rowsHtml += `<tr style="background-color: ${bg}; color: ${txtColor};"><td style="${cellBdr}; ${cellPad}; text-align: center; font-weight: bold; font-size: 17px; color: ${txtColor};">${idx + 1}</td><td style="${cellBdr}; ${cellPad}; font-weight: bold; font-size: 17px; color: ${txtColor};">${escapeHtml(p.name)}</td><td style="${cellBdr}; ${cellPad}; text-align: center; font-size: 17px; color: ${txtColor};">${p.hasImage === 'نعم' ? 'نعم' : 'لا'}</td><td style="${cellBdr}; ${cellPad}; text-align: center; font-size: 17px; color: ${txtColor};">${p.passportType === 'أصل' ? 'أصل' : p.passportType === 'صورة' ? 'صورة' : p.passportType || '-'}</td>${roomCellHtml}<td style="${cellBdr}; ${cellPad}; font-size: 17px; color: ${txtColor}; white-space: pre-line;">${escapeHtml(p.notes || '-')}</td></tr>`;
      });

      const noDataRow = '<tr><td colspan="6" style="padding:20px;text-align:center;color:#777;">لا يوجد معتمرين</td></tr>';
      const tableRows = rowsHtml || noDataRow;

      const exportHtml = `${buildExportHeader(settings, `حصر استلام - ${title}`)}<table style="width: 80%; margin: 20px auto 0; border-collapse: collapse; font-size: 14px; border: 5px solid #000;"><thead><tr style="background-color: #f1f1f1; text-align: right;"><th style="border: 3px solid #000; padding: 8px 10px; text-align: center; width: 40px; color: #000; font-size: 17px;">م</th><th style="border: 3px solid #000; padding: 8px 10px; text-align: right; color: #000; font-size: 17px;">الاسم</th><th style="border: 3px solid #000; padding: 8px 10px; text-align: center; width: 80px; color: #000; font-size: 17px;">الصورة</th><th style="border: 3px solid #000; padding: 8px 10px; text-align: center; width: 100px; color: #000; font-size: 17px;">الجوزات</th><th style="border: 3px solid #000; padding: 8px 10px; text-align: center; width: 180px; color: #000; font-size: 17px;">التسكين</th><th style="border: 3px solid #000; padding: 8px 10px; color: #000; font-size: 17px;">ملاحظات</th></tr></thead><tbody>${tableRows}</tbody></table>`;

      if (format === 'word') {
        exportToWord(`Hasr-Istlam-${title}`, `حصر استلام - ${title}`, exportHtml, settings);
      } else {
        const pdfHtml = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>حصر استلام</title><style>*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Arial,sans-serif;padding:20px;margin:0;direction:rtl}</style></head><body>${exportHtml}</body></html>`;
        const w = window.open('', '_blank');
        if (w) { w.document.write(pdfHtml); w.document.close(); setTimeout(() => w.print(), 400); }
      }
    } else if (format === 'excel') {
      const ExcelJS = (await import('exceljs')).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('حصر استلام');
      ws.views = [{ showGridLines: false, rightToLeft: true }];
      const roomCount2 = {};
      sorted.forEach(p => { if (p.roomNumber) roomCount2[p.roomNumber] = (roomCount2[p.roomNumber] || 0) + 1; });
      ws.mergeCells(1, 1, 1, 5);
      ws.getCell(1, 1).value = settings.companyNameEn || 'MAYORCA Travel';
      ws.getCell(1, 1).font = { name: 'Arial', size: 18, bold: true };
      ws.getCell(1, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(2, 1, 2, 5);
      ws.getCell(2, 1).value = settings.companyNameAr || 'مايوركا للسياحة';
      ws.getCell(2, 1).font = { name: 'Arial', size: 14, color: { argb: 'FF333333' } };
      ws.getCell(2, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(3, 1, 3, 5);
      ws.getCell(3, 1).value = `حصر استلام - ${title}`;
      ws.getCell(3, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFD32F2F' } };
      ws.getCell(3, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(4, 1, 4, 5);
      ws.getCell(4, 1).value = `تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}`;
      ws.getCell(4, 1).font = { name: 'Arial', size: 10, color: { argb: 'FF888888' } };
      ws.getCell(4, 1).alignment = { horizontal: 'center' };
      const headerRow = ws.getRow(6);
      ['م', 'الاسم', 'الصورة', 'الجوزات', 'التسكين'].forEach((h, i) => {
        const cell = headerRow.getCell(i + 1);
        cell.value = h;
        cell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152238' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });
      const groupColors2 = ['1a237e', 'b71c1c', '1b5e20', 'e65100', '4a148c', '006064', '3e2723', '37474f'];
      let colorIdx2 = -1, lastRoomKey2 = null;
      sorted.forEach((p, idx) => {
        const key = p.roomNumber || '__noroom__';
        if (key !== lastRoomKey2 && p.roomNumber && roomCount2[p.roomNumber] >= 2) { colorIdx2++; lastRoomKey2 = key; }
        const bgColor = (!p.roomNumber || roomCount2[p.roomNumber] < 2) ? 'FFFFFF' : groupColors2[colorIdx2 % groupColors2.length];
        const isDark2 = bgColor !== 'FFFFFF';
        const cnt = roomCount2[p.roomNumber] || 0;
        const roomText = p.roomNumber ? getRoomTypeName(cnt) + ' - ' + p.roomNumber : '';
        const row = ws.getRow(6 + idx);
        [idx + 1, p.name, p.hasImage === 'نعم' ? 'نعم' : 'لا', p.passportType === 'أصل' ? 'أصل' : p.passportType === 'صورة' ? 'صورة' : p.passportType || '-', roomText].forEach((v, ci) => {
          const cell = row.getCell(ci + 1);
          cell.value = v;
          cell.font = { name: 'Arial', size: 11, color: isDark2 ? { argb: 'FFFFFFFF' } : undefined };
          cell.alignment = { horizontal: ci === 0 || ci === 2 || ci === 3 || ci === 4 ? 'center' : 'right', vertical: 'middle' };
          if (isDark2) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bgColor } };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        });
      });
      ws.columns = [{ width: 6 }, { width: 28 }, { width: 10 }, { width: 14 }, { width: 18 }];
      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `حصر_استلام_${title}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/delegates')} 
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl border border-white/10 transition-colors text-sm font-semibold"
        >
          <ArrowRight size={16} />
          <span>رجوع</span>
        </button>
        <div className="flex gap-2">
          <Can feature="delegateProfile" action="export">
            <div className="relative" ref={keshfDropdownRef}>
              <button
                onClick={() => setShowKeshfDropdown(!showKeshfDropdown)}
                className={`flex items-center gap-2 bg-[#C5A880]/10 hover:bg-[#C5A880]/20 text-[#C5A880] px-4 py-2 rounded-lg font-bold transition-colors text-sm ${showKeshfDropdown ? 'bg-[#C5A880]/20' : ''}`}
              >
                <Download size={16} /> تصدير كشف حساب <ChevronDown size={14} />
              </button>
              {showKeshfDropdown && (
                <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 min-w-[130px] z-50 overflow-hidden">
                  {[
                    { key: 'word', label: 'Word', icon: FileDown },
                    { key: 'excel', label: 'Excel', icon: FileOutput },
                    { key: 'pdf', label: 'PDF', icon: FileText },
                  ].map(opt => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.key}
                        onClick={() => { setShowKeshfDropdown(false); keshfExport(opt.key); }}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-[#C5A880] hover:text-white transition-colors text-right border-b border-gray-100 last:border-0"
                      >
                        <Icon size={15} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="relative" ref={hasrDropdownRef}>
              <button
                onClick={() => setShowHasrDropdown(!showHasrDropdown)}
                className={`flex items-center gap-2 bg-[#C5A880]/10 hover:bg-[#C5A880]/20 text-[#C5A880] px-4 py-2 rounded-lg font-bold transition-colors text-sm ${showHasrDropdown ? 'bg-[#C5A880]/20' : ''}`}
              >
                <FileText size={16} /> حصر استلام الحج <ChevronDown size={14} />
              </button>
              {showHasrDropdown && (
                <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 min-w-[130px] z-50 overflow-hidden">
                  {[
                    { key: 'word', label: 'Word', icon: FileDown },
                    { key: 'excel', label: 'Excel', icon: FileOutput },
                    { key: 'pdf', label: 'PDF', icon: FileText },
                  ].map(opt => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.key}
                        onClick={() => { setShowHasrDropdown(false); hasrExport(opt.key); }}
                        className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-[#C5A880] hover:text-white transition-colors text-right border-b border-gray-100 last:border-0"
                      >
                        <Icon size={15} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </Can>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold">الملف الشخصي للمشرف</h2>
        <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">البيانات الإحصائية والتكليفات</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Section 1: Supervisor Information */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card-gradient rounded-3xl shadow-xl border border-white/5 p-6">
            <div className="flex items-center gap-4 border-b border-white/10 pb-6 mb-6">
              <div className="w-16 h-16 bg-[#0A192F] rounded-full flex items-center justify-center text-[#C5A880] border border-[#C5A880]/30 shrink-0">
                <UserCircle size={32} />
              </div>
              <div>
                <h3 className="text-xl font-bold">{delegate.nameAr}</h3>
                <p className="text-sm text-gray-400 font-mono mt-1">الكود: {delegate.code}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400 mb-1">حالة التسجيل</p>
                <div className="flex items-center gap-2">
                  {statusLabel === 'مسجل ومفعل' ? <CheckCircle2 size={16} className="text-green-400" /> : 
                   statusLabel === 'مسجل وغير مفعل' ? <AlertCircle size={16} className="text-yellow-400" /> : 
                   <XCircle size={16} className="text-gray-400" />}
                  <span className={`font-bold text-sm ${
                    statusLabel === 'مسجل ومفعل' ? 'text-green-400' : 
                    statusLabel === 'مسجل وغير مفعل' ? 'text-yellow-400' : 
                    'text-gray-400'
                  }`}>
                    {statusLabel}
                  </span>
                </div>
              </div>

              {delegate.registrationDate && statusLabel !== 'غير مسجل' && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">تاريخ التسجيل</p>
                  <p className="font-mono text-sm text-gray-200 flex items-center gap-2">
                    <Calendar size={14} className="text-[#C5A880]" />
                    {delegate.registrationDate}
                  </p>
                </div>
              )}

              <div className="bg-[#152238]/50 p-4 rounded-xl border border-white/5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-xs">موبايل مصر:</span>
                  <span className="font-mono text-sm flex items-center gap-2" dir="ltr">
                    <Phone size={12} className="text-[#C5A880]" />
                    {delegate.phoneEgypt}
                  </span>
                </div>
                {delegate.phoneSaudi && (
                  <div className="flex justify-between items-center pt-3 border-t border-white/5">
                    <span className="text-gray-400 text-xs">موبايل السعودية:</span>
                    <span className="font-mono text-sm flex items-center gap-2" dir="ltr">
                      <Phone size={12} className="text-[#C5A880]" />
                      {delegate.phoneSaudi}
                    </span>
                  </div>
                )}
              </div>

              {delegate.notes && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">ملاحظات</p>
                  <div className="bg-[#152238]/50 p-3 rounded-lg border border-white/5 text-sm flex items-start gap-2">
                    <FileText size={14} className="text-gray-500 mt-1 shrink-0" />
                    <p className="text-gray-300">{delegate.notes}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Statistics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card-gradient border border-white/5 rounded-2xl p-4 text-center shadow-lg">
              <p className="text-xs text-gray-400 mb-2">إجمالي معتمري العمرة</p>
              <p className="text-3xl font-bold text-white">{assignedPilgrims.length}</p>
            </div>
            <div className="card-gradient border border-white/5 rounded-2xl p-4 text-center shadow-lg">
              <p className="text-xs text-gray-400 mb-2">إجمالي حجاج الحج</p>
              <p className="text-3xl font-bold text-[#C5A880]">{assignedHajj.length}</p>
            </div>
          </div>
        </div>

        {/* Section 3 & 4: Records */}
        <div className="lg:col-span-2 flex flex-col h-full bg-[#0A192F]/50 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="flex border-b border-white/10">
            <button 
              onClick={() => setActiveTab('umrah')}
              className={`flex-1 py-4 text-sm font-bold transition-colors border-b-2 ${activeTab === 'umrah' ? 'text-[#C5A880] border-[#C5A880] bg-white/5' : 'text-gray-400 border-transparent hover:text-white hover:bg-white/5'}`}
            >
              العمرة
            </button>
            <button 
              onClick={() => setActiveTab('hajj')}
              className={`flex-1 py-4 text-sm font-bold transition-colors border-b-2 ${activeTab === 'hajj' ? 'text-[#C5A880] border-[#C5A880] bg-white/5' : 'text-gray-400 border-transparent hover:text-white hover:bg-white/5'}`}
            >
              الحج
            </button>
            <button 
              onClick={() => setActiveTab('trips')}
              className={`flex-1 py-4 text-sm font-bold transition-colors border-b-2 ${activeTab === 'trips' ? 'text-[#C5A880] border-[#C5A880] bg-white/5' : 'text-gray-400 border-transparent hover:text-white hover:bg-white/5'}`}
            >
              الرحلات المرتبطة
            </button>
          </div>

          <div className="p-6 flex-1 overflow-y-auto">
            {activeTab === 'umrah' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-white">رحلات العمرة</h3>
                  <div className="flex gap-2">
                    <Can feature="delegateProfile" action="export">
                    <button 
                      onClick={() => {
                        const rowsHtml = assignedPilgrims.map((p, idx) => `
                          <tr>
                            <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${idx + 1}</td>
                            <td style="border: 1px solid #ddd; padding: 10px;">${p.nameAr || p.name}</td>
                            <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${p.gender || '-'}</td>
                            <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${p.category || '-'}</td>
                            <td style="border: 1px solid #ddd; padding: 10px;">${p.notes || ''}</td>
                          </tr>
                        `).join('');
                        const umrahTitle = `حصر استلام عمرة - ${delegate.nameAr}`;
                        const html = `
                          ${buildExportHeader(settings, umrahTitle)}
                          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                            <thead>
                              <tr style="background-color: #f1f1f1;">
                                <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center; width: 40px;">مسلسل</th>
                                <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: right;">الاسم</th>
                                <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center;">الجنس</th>
                                <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center;">الفئة</th>
                                <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: right;">ملاحظات</th>
                              </tr>
                            </thead>
                            <tbody>
                              ${rowsHtml || '<tr><td colspan="5" style="border: 1px solid #ddd; padding: 20px; text-align: center; color: #777;">لا يوجد معتمرين</td></tr>'}
                            </tbody>
                          </table>
                        `;
                        exportToWord('Umrah_Delegates', umrahTitle, html, settings);
                      }}

                    className="flex items-center gap-2 bg-[#C5A880]/10 hover:bg-[#C5A880]/20 text-[#C5A880] px-4 py-2 rounded-lg font-bold transition-colors"
                  >
                    <FileText size={18} /> تصدير كل المعتمرين
                  </button>
                  </Can>
                  </div>
                </div>
                {assignedPilgrims.length === 0 ? (
                  <div className="text-center py-12 opacity-50 flex flex-col items-center">
                    <UserCircle size={48} className="mb-4 text-gray-500" />
                    <p>لا يوجد معتمرين مسجلين لهذا المشرف.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {assignedPilgrims.map(p => (
                      <div key={p.id} className="bg-[#152238] p-4 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                        <p className="font-bold text-gray-200">{p.nameAr}</p>
                        <p className="text-xs text-gray-400 font-mono mt-1">جواز: {p.passportRecord?.passportNumber || 'لا يوجد'}</p>
                        <div className="flex justify-between mt-2 pt-2 border-t border-white/5 text-xs text-gray-500">
                          <span>الجنس: {p.gender || '-'}</span>
                          <span>الفئة: {p.category || '-'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'hajj' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-white">بيانات الحج</h3>
                  {assignedHajj.length > 0 && (
                    <div className="flex gap-2">
                                              <button onClick={() => {
                          const rowsHtml = assignedHajj.map((p, idx) => `
                            <tr>
                              <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${idx + 1}</td>
                              <td style="border: 1px solid #ddd; padding: 10px;">${p.name}</td>
                              <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${p.relationshipType || 'مقدم الطلب'}</td>
                              <td style="border: 1px solid #ddd; padding: 10px; text-align: center;">${p.lotteryStatus || 'قيد الانتظار'}</td>
                              <td style="border: 1px solid #ddd; padding: 10px;">${p.nationalId || '-'}</td>
                              <td style="border: 1px solid #ddd; padding: 10px;">${p.phone || '-'}</td>
                              <td style="border: 1px solid #ddd; padding: 10px;">${p.notes || ''}</td>
                            </tr>
                          `).join('');
                          const hajjTitle = `كشف حجاج - ${delegate.nameAr}`;
                          const html = `
                            ${buildExportHeader(settings, hajjTitle)}
                            <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                              <thead>
                                <tr style="background-color: #f1f1f1;">
                                  <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center; width: 40px;">مسلسل</th>
                                  <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: right;">الاسم</th>
                                  <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center;">صلة القرابة</th>
                                  <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center;">حالة القرعة</th>
                                  <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center;">الرقم القومي</th>
                                  <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: center;">الهاتف</th>
                                  <th style="border: 1px solid #ddd; padding: 12px 10px; text-align: right;">ملاحظات</th>
                                </tr>
                              </thead>
                              <tbody>
                                ${rowsHtml || '<tr><td colspan="7" style="border: 1px solid #ddd; padding: 20px; text-align: center; color: #777;">لا يوجد حجاج</td></tr>'}
                              </tbody>
                            </table>
                          `;
                           exportToWord('Hajj_Delegates', hajjTitle, html, settings);
                       }}
  className="flex items-center gap-2 bg-[#C5A880]/10 hover:bg-[#C5A880]/20 text-[#C5A880] px-4 py-2 rounded-lg font-bold transition-colors">
                          <FileText size={18} /> تصدير كل الحجاج
                       </button>
                    </div>
                  )}
                </div>
                {assignedHajj.length === 0 ? (
                  <div className="text-center py-12 opacity-50 flex flex-col items-center">
                    <UserCircle size={48} className="mb-4 text-gray-500" />
                    <p>لا يوجد حجاج مسجلين لهذا المشرف.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {assignedHajj.map(hajj => (
                      <div key={hajj.id} className="bg-[#152238] p-4 rounded-2xl border border-white/5 hover:border-white/10 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                           <p className="font-bold text-gray-200">{hajj.name}</p>
                           <span className={`text-[10px] font-bold px-2 py-1 rounded ${hajj.lotteryStatus === 'مقبول' ? 'bg-green-500/10 text-green-400' : hajj.lotteryStatus === 'مرفوض' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>{hajj.lotteryStatus || 'قيد الانتظار'}</span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">الرقم القومي: {hajj.nationalId || '-'}</p>
                        <div className="flex justify-between mt-3 pt-3 border-t border-white/5 text-xs text-gray-500">
                           <p>صلة القرابة: {hajj.relationshipType || 'مقدم الطلب'}</p>
                           <p>هاتف: {hajj.phone || '-'}</p>
                        </div>
                        {hajj.notes && <p className="text-xs text-gray-500 mt-2 pt-2 border-t border-white/5">{hajj.notes}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

             {activeTab === 'trips' && (
              <div className="space-y-6">
                <h3 className="font-bold text-lg text-white mb-4">الرحلات المرتبطة بالمشرف</h3>
                {assignedTrips.length === 0 ? (
                  <div className="text-center py-12 opacity-50 flex flex-col items-center">
                    <UserCircle size={48} className="mb-4 text-gray-500" />
                    <p>لا توجد رحلات مرتبطة بهذا المشرف.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {assignedTrips.map(trip => (
                      <div key={trip.id} className="bg-[#152238] rounded-2xl border border-white/5">
                        <div className="bg-white/5 px-4 py-3 border-b border-white/5 flex justify-between items-center">
                          <div>
                            <h4 className="font-bold text-white">{trip.tripName}</h4>
                            <p className="text-xs text-gray-400 font-mono">{trip.tripCode}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs px-2 py-1 rounded-md bg-[#C5A880]/20 text-[#C5A880] font-bold">
                              {assignedPilgrims.filter(p => p.tripId === trip.id).length} معتمر
                            </span>
                            <Can feature="delegateProfile" action="export">
                              <div data-trip-export data-trip-id={trip.id} className="relative">
                                <button
                                  onClick={() => setOpenTripExportId(openTripExportId === trip.id ? null : trip.id)}
                                  className="flex items-center gap-1 bg-[#C5A880]/10 hover:bg-[#C5A880]/20 text-[#C5A880] px-3 py-1.5 rounded-lg font-bold transition-colors text-xs"
                                >
                                  <FileText size={14} /> تصدير <ChevronDown size={12} />
                                </button>
                                {openTripExportId === trip.id && (
                                  <div className="absolute top-full right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 min-w-[110px] z-50 overflow-hidden">
                                    {[
                                      { key: 'word', label: 'Word', icon: FileDown },
                                      { key: 'excel', label: 'Excel', icon: FileOutput },
                                      { key: 'pdf', label: 'PDF', icon: FileText },
                                    ].map(opt => {
                                      const Icon = opt.icon;
                                      return (
                                        <button
                                          key={opt.key}
                                          onClick={() => { setOpenTripExportId(null); hasrExport(opt.key, assignedPilgrims.filter(p => p.tripId === trip.id), `${delegate.nameAr} - ${trip.tripName} (${trip.tripCode})`); }}
                                          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-[#C5A880] hover:text-white transition-colors text-right border-b border-gray-100 last:border-0"
                                        >
                                          <Icon size={15} />
                                          {opt.label}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </Can>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

