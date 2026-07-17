import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Plus, Trash2, CheckCircle, XCircle, Clock, FileDown, FileText } from 'lucide-react';
import { useData } from '../lib/store';
import { getToken } from '../lib/session';
import { ExportMenu } from '../components/ExportMenu';
import { exportToWord, buildExportHeader } from '../lib/exporter';
import { escapeHtml } from '../lib/helpers';
import { useAuth } from '../context/AuthContext';

export const Hajj = () => {
  const { isAdmin } = useAuth();
  const [applicants, setApplicants, , hajjApi] = useData('hajj-applicants', []);
  const [delegates] = useData('delegates', []);
  const [settings] = useData('settings', {});
  
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showSupplyColumn, setShowSupplyColumn] = useState(true);
  const exportMenuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);
  
  const [formData, setFormData] = useState({ 
    name: '', nationalId: '', phone: '', delegateId: '', 
    lotteryStatus: 'قيد الانتظار', visaStatus: 'لم تبدأ', 
    travelStatus: 'لم تبدأ', accommodationStatus: 'لم يتم التسكين',
    supplyStatus: 'لم يتم الدفع', relationshipType: 'مقدم الطلب', linkedToId: '',
    notes: '' 
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.nationalId) return;
    
    if (editingId) {
       const result = await hajjApi.update(editingId, formData);
       if (!result.success) { alert(result.error?.message || 'فشل التعديل'); return; }
    } else {
       const newApp = {
         ...formData
       };
       const result = await hajjApi.create(newApp);
       if (!result.success) { alert(result.error?.message || 'فشلت الإضافة'); return; }
    }
    
    setIsAdding(false);
    setEditingId(null);
    setFormData({ 
      name: '', nationalId: '', phone: '', delegateId: '', 
      lotteryStatus: 'قيد الانتظار', visaStatus: 'لم تبدأ', 
      travelStatus: 'لم تبدأ', accommodationStatus: 'لم يتم التسكين',
      supplyStatus: 'لم يتم الدفع', relationshipType: 'مقدم الطلب', linkedToId: '',
      notes: '' 
    });
  };

  const handleEdit = (app) => {
    setFormData({
      ...app,
      name: app.name || '',
      nationalId: app.nationalId || '',
      phone: app.phone || '',
      supplyStatus: app.supplyStatus || 'لم يتم الدفع',
      relationshipType: app.relationshipType || 'مقدم الطلب',
      linkedToId: app.linkedToId || '',
      notes: app.notes || ''
    });
    setEditingId(app.id);
    setIsAdding(true);
  };

  const handleDelete = async (id) => {
    if(confirm('هل أنت متأكد من الحذف؟')) {
      await hajjApi.remove(id);
    }
  };

  const filtered = useMemo(() => applicants.filter(a => a.name.includes(search) || a.nationalId.includes(search)), [applicants, search]);

  const groupColors = ['rgba(26,35,126,0.17)', 'rgba(183,28,28,0.17)', 'rgba(27,94,32,0.17)', 'rgba(230,81,0,0.17)', 'rgba(74,20,140,0.17)', 'rgba(0,96,100,0.17)', 'rgba(62,39,35,0.17)', 'rgba(55,71,79,0.17)'];

  const groupedRows = useMemo(() => {
    const rows = [];
    let colorIdx = -1;
    const processed = new Set();
    const mainApps = filtered.filter(a => a.relationshipType === 'مقدم الطلب');
    mainApps.forEach(a => {
      if (processed.has(a.id)) return;
      const followers = filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && f.relationshipType !== 'فاضي' && f.linkedToId === a.id);
      const hasGroup = followers.length > 0;
      if (hasGroup) {
        colorIdx++;
      }
      const color = hasGroup ? groupColors[colorIdx % groupColors.length] : '';
      rows.push({ ...a, _bgColor: color ? color : '' });
      processed.add(a.id);
      followers.forEach(f => {
        rows.push({ ...f, _bgColor: color ? color : '' });
        processed.add(f.id);
      });
    });
    filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && !processed.has(f.id)).forEach(f => {
      rows.push({ ...f, _bgColor: '' });
      processed.add(f.id);
    });
    return rows;
  }, [filtered]);

  const getLotteryColor = (status) => {
    switch(status) {
      case 'مقبول': return 'text-green-400 bg-green-400/10 border-green-500/20';
      case 'مرفوض': return 'text-red-400 bg-red-400/10 border-red-500/20';
      default: return 'text-yellow-400 bg-yellow-400/10 border-yellow-500/20';
    }
  };

  const getLotteryIcon = (status) => {
    switch(status) {
      case 'مقبول': return <CheckCircle size={14} className="inline mr-1" />;
      case 'مرفوض': return <XCircle size={14} className="inline mr-1" />;
      default: return <Clock size={14} className="inline mr-1" />;
    }
  };

  const getDelegateName = (id) => {
    const d = delegates.find(d => d.id === id);
    return d ? d.nameAr : 'مستقل';
  };

  const getLinkedName = (id) => {
    const a = applicants.find(a => a.id === id);
    return a ? a.name : '';
  };

  return (
    <div className="space-y-6 text-white h-full flex flex-col">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-2xl font-bold">قرعة الحج والتشغيل</h2>
          <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">إدارة المتقدمين، نتيجة القرعة، وحالة التشغيل</p>
        </div>
        <div className="flex items-center gap-2">
            <ExportMenu location="hajj" />
          {isAdmin && (
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-2 bg-[#D90429] text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-opacity-90 transition">
            <Plus size={18} />
            <span>إضافة متقدم للحج</span>
          </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-2">
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs opacity-60">إجمالي المتقدمين</p>
          <p className="text-2xl font-bold mt-1 text-blue-400">{applicants.length}</p>
        </div>
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs opacity-60">مقبول</p>
          <p className="text-2xl font-bold mt-1 text-green-400">{applicants.filter(a => a.lotteryStatus === 'مقبول').length}</p>
        </div>
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs opacity-60">مرفوض</p>
          <p className="text-2xl font-bold mt-1 text-red-400">{applicants.filter(a => a.lotteryStatus === 'مرفوض').length}</p>
        </div>
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs opacity-60">قيد الانتظار</p>
          <p className="text-2xl font-bold mt-1 text-yellow-400">{applicants.filter(a => a.lotteryStatus === 'قيد الانتظار').length}</p>
        </div>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="bg-[#0A192F]/80 p-6 rounded-2xl border border-white/10 flex flex-wrap gap-4">
          <input required type="text" placeholder="اسم المتقدم" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] flex-1 min-w-[200px]" />
          <input required type="text" placeholder="الرقم القومي" value={formData.nationalId} onChange={e => setFormData({...formData, nationalId: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] flex-1 min-w-[200px]" />
          <input required type="text" placeholder="رقم الهاتف" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] flex-1 min-w-[150px]" />
          <select value={formData.delegateId} onChange={e => setFormData({...formData, delegateId: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] min-w-[150px]">
            <option value="">مستقل / بدون مندوب</option>
            {delegates.map(d => <option key={d.id} value={d.id}>{d.nameAr}</option>)}
          </select>
          <select value={formData.lotteryStatus} onChange={e => setFormData({...formData, lotteryStatus: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
            <option value="قيد الانتظار">قيد الانتظار</option>
            <option value="مقبول">مقبول</option>
            <option value="مرفوض">مرفوض</option>
          </select>
          <select value={formData.supplyStatus} onChange={e => setFormData({...formData, supplyStatus: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
            <option value="لم يتم الدفع">لم يتم الدفع</option>
            <option value="تم الدفع">تم الدفع</option>
          </select>
          <select value={formData.relationshipType} onChange={e => setFormData({...formData, relationshipType: e.target.value, linkedToId: ''})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
            <option value="مقدم الطلب">مقدم الطلب</option>
            <option value="اب">اب</option>
            <option value="ام">ام</option>
            <option value="زوج">زوج</option>
            <option value="زوجة">زوجة</option>
            <option value="اخ">اخ</option>
            <option value="اخت">اخت</option>
            <option value="ابن">ابن</option>
            <option value="ابنه">ابنه</option>
            <option value="جد">جد</option>
            <option value="جدة">جدة</option>
            <option value="حفيد">حفيد</option>
            <option value="حفيدة">حفيدة</option>
            <option value="فاضي">فاضي</option>
          </select>
          {formData.relationshipType !== 'مقدم الطلب' && formData.relationshipType !== 'فاضي' && (
            <select value={formData.linkedToId} onChange={e => setFormData({...formData, linkedToId: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] flex-1 min-w-[200px]">
              <option value="">اختر مقدم الطلب</option>
              {applicants.filter(a => a.id !== editingId && a.relationshipType === 'مقدم الطلب').map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          )}
          {isAdmin && (
          <button type="submit" className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-6 py-2 rounded-lg hover:bg-opacity-90 min-w-[100px]">
            {editingId ? 'تعديل' : 'حفظ'}
          </button>
          )}
          {editingId && (
            <button type="button" onClick={() => {setIsAdding(false); setEditingId(null); setFormData({name: '', nationalId: '', phone: '', delegateId: '', lotteryStatus: 'قيد الانتظار', visaStatus: 'لم تبدأ', travelStatus: 'لم تبدأ', accommodationStatus: 'لم يتم التسكين', supplyStatus: 'لم يتم الدفع', relationshipType: 'مقدم الطلب', linkedToId: '', notes: ''});}} className="bg-gray-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-opacity-90 min-w-[100px]">
              إلغاء
            </button>
          )}
        </form>
      )}

      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-6 print:hidden">
          <div className="flex items-center gap-4">
            <div className="relative w-64">
              <input 
                type="text" 
                placeholder="بحث بالاسم أو الرقم القومي..." 
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full bg-[#0A192F] border border-white/10 rounded-lg pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-[var(--color-secondary)] text-white"
              />
              <Search className="absolute right-3 top-2.5 text-gray-400" size={16} />
            </div>
          </div>
          
          <div className="relative" ref={exportMenuRef}>
            <div className="inline-flex items-center gap-1.5 bg-[#152238] border border-white/10 rounded-lg px-3 py-1.5 text-xs font-semibold">
              <span className="text-gray-400">دمج التوريد</span>
              <button
                onClick={() => setShowSupplyColumn(!showSupplyColumn)}
                className={`w-8 h-4 rounded-full transition-colors relative ${showSupplyColumn ? 'bg-[var(--color-secondary)]' : 'bg-gray-600'}`}
                type="button"
              >
                <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${showSupplyColumn ? 'right-0.5' : 'left-0.5'}`} />
              </button>
            </div>
            <button onClick={() => setShowExportMenu(!showExportMenu)} className="flex items-center gap-1.5 bg-[#152238] border border-white/10 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-white/5 transition" type="button">
              <FileDown size={14} /> تصدير
            </button>
            {showExportMenu && (
              <div className="absolute top-full mt-1 left-0 bg-[#152238] border border-white/10 rounded-lg shadow-xl z-50 min-w-[180px] py-1">
                <button onClick={() => {
                  setShowExportMenu(false);
                  const exportColors = ['#c5cae9', '#ef9a9a', '#a5d6a7', '#ffcc80', '#ce93d8', '#80cbc4', '#bcaaa4', '#90a4ae'];
                  let colorIdx = -1;
                  let lastGroupKey = null;
                  const cellBdr = 'border: 3px solid #000';
                  const cellPad = 'padding: 5px 8px';
                  let rowsHtml = '';
                  const allRows = filtered.filter(a => a.relationshipType === 'مقدم الطلب').flatMap(a => {
                    const followers = filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && f.relationshipType !== 'فاضي' && f.linkedToId === a.id);
                    return [{ ...a, _grp: followers.length > 0 }, ...followers.map(f => ({ ...f, _grp: true }))];
                  });
                  const remaining = filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && !allRows.some(ar => ar.id === f.id));
                  const ordered = [...allRows, ...remaining.filter(r => !allRows.some(ar => ar.id === r.id))];
                  ordered.forEach((p, idx) => {
                    let bg = '#fff';
                    let txtColor = '#000';
                    if (p._grp) {
                      const isDependent = p.relationshipType !== 'مقدم الطلب' && p.linkedToId;
                      const grpKey = isDependent ? p.linkedToId : p.id;
                      if (grpKey !== lastGroupKey) { colorIdx++; lastGroupKey = grpKey; }
                      bg = exportColors[colorIdx % exportColors.length];
                      txtColor = '#000';
                    }
                    const isDependent = p.relationshipType !== 'مقدم الطلب' && p.relationshipType !== 'فاضي' && p.linkedToId;
                    const linkageText = isDependent ? p.relationshipType : (p.relationshipType === 'فاضي' ? '-' : 'مقدم الطلب');
                    const supplyCell = showSupplyColumn ? `<td style="${cellBdr};${cellPad};text-align:center;font-size:17px;color:${txtColor}">${p.supplyStatus === 'تم الدفع' ? 'تم الدفع' : 'لم يتم الدفع'}</td>` : '';
                    rowsHtml += `<tr style="background:${bg};color:${txtColor}"><td style="${cellBdr};${cellPad};text-align:center;font-weight:bold;font-size:17px;color:${txtColor}">${idx + 1}</td><td style="${cellBdr};${cellPad};font-weight:bold;font-size:17px;color:${txtColor}">${p.name}</td><td style="${cellBdr};${cellPad};font-size:17px;color:${txtColor}">${p.nationalId || '-'}</td>${supplyCell}<td style="${cellBdr};${cellPad};text-align:center;font-size:17px;color:${txtColor}">${linkageText}</td><td style="${cellBdr};${cellPad};font-size:17px;color:${txtColor}">${p.notes || '-'}</td></tr>`;
                  });
                  const supplyHeader = showSupplyColumn ? '<th style="border:3px solid #000;padding:8px 10px;text-align:center;width:100px;color:#000;font-size:17px">توريد</th>' : '';
                  const colCount = showSupplyColumn ? 6 : 5;
                  const exportHtml = `<table style="width:80%;margin:20px auto 0;border-collapse:collapse;font-size:14px;border:5px solid #000"><thead><tr style="background:#f1f1f1;text-align:right"><th style="border:3px solid #000;padding:8px 10px;text-align:center;width:40px;color:#000;font-size:17px">مسلسل</th><th style="border:3px solid #000;padding:8px 10px;text-align:right;color:#000;font-size:17px">الاسم</th><th style="border:3px solid #000;padding:8px 10px;text-align:right;width:130px;color:#000;font-size:17px">رقم قومي</th>${supplyHeader}<th style="border:3px solid #000;padding:8px 10px;text-align:center;width:160px;color:#000;font-size:17px">نوع الارتباط</th><th style="border:3px solid #000;padding:8px 10px;text-align:right;color:#000;font-size:17px">ملاحظة</th></tr></thead><tbody>${rowsHtml || `<tr><td colspan="${colCount}" style="border:3px solid #000;padding:20px;text-align:center;color:#777;font-size:17px">لا يوجد متقدمين.</td></tr>`}</tbody></table>`;
                  exportToWord('كشف_الحج', 'كشف الحج', exportHtml, settings);
                }} className="w-full text-right px-4 py-2 text-sm text-white hover:bg-white/10 transition flex items-center gap-2" type="button"><FileDown size={14} /> كشف حج Word</button>
                <button onClick={async () => {
                  setShowExportMenu(false);
                  const ExcelJS = (await import('exceljs')).default;
                  const wb = new ExcelJS.Workbook();
                  const ws = wb.addWorksheet('كشف الحج');
                  ws.views = [{ showGridLines: false, rightToLeft: true }];
                  ws.mergeCells(1, 1, 1, showSupplyColumn ? 6 : 5);
                  ws.getCell(1, 1).value = settings.companyNameEn || 'MAYORCA';
                  ws.getCell(1, 1).font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FF111111' } };
                  ws.getCell(1, 1).alignment = { horizontal: 'center' };
                  ws.mergeCells(2, 1, 2, showSupplyColumn ? 6 : 5);
                  ws.getCell(2, 1).value = settings.companyNameAr || '';
                  ws.getCell(2, 1).font = { name: 'Arial', size: 14, color: { argb: 'FF333333' } };
                  ws.getCell(2, 1).alignment = { horizontal: 'center' };
                  ws.mergeCells(3, 1, 3, showSupplyColumn ? 6 : 5);
                  ws.getCell(3, 1).value = 'كشف الحج';
                  ws.getCell(3, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFD32F2F' } };
                  ws.getCell(3, 1).alignment = { horizontal: 'center' };
                  const dateCell = ws.getRow(4);
                  ws.mergeCells(4, 1, 4, showSupplyColumn ? 6 : 5);
                  ws.getCell(4, 1).value = `تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}`;
                  ws.getCell(4, 1).font = { name: 'Arial', size: 10, color: { argb: 'FF888888' } };
                  ws.getCell(4, 1).alignment = { horizontal: 'center' };
                  const excelHeaders = showSupplyColumn ? ['مسلسل', 'الاسم', 'رقم قومي', 'توريد', 'نوع الارتباط', 'ملاحظة'] : ['مسلسل', 'الاسم', 'رقم قومي', 'نوع الارتباط', 'ملاحظة'];
                  const headerRow = ws.getRow(5);
                  excelHeaders.forEach((h, i) => {
                    const cell = headerRow.getCell(i + 1);
                    cell.value = h;
                    cell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152238' } };
                    cell.alignment = { horizontal: 'center', vertical: 'middle' };
                    cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                  });
                  const exportColors = ['c5cae9', 'ef9a9a', 'a5d6a7', 'ffcc80', 'ce93d8', '80cbc4', 'bcaaa4', '90a4ae'];
                  let colorIdx = -1;
                  let lastGroupKey = null;
                  const allRows = filtered.filter(a => a.relationshipType === 'مقدم الطلب').flatMap(a => {
                    const followers = filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && f.relationshipType !== 'فاضي' && f.linkedToId === a.id);
                    return [{ ...a, _grp: followers.length > 0 }, ...followers.map(f => ({ ...f, _grp: true }))];
                  });
                  const remaining = filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && !allRows.some(ar => ar.id === f.id));
                  const ordered = [...allRows, ...remaining.filter(r => !allRows.some(ar => ar.id === r.id))];
                  ordered.forEach((p, idx) => {
                    let bgColor = 'FFFFFF';
                    let isDark = false;
                    if (p._grp) {
                      const isDependent = p.relationshipType !== 'مقدم الطلب' && p.linkedToId;
                      const grpKey = isDependent ? p.linkedToId : p.id;
                      if (grpKey !== lastGroupKey) { colorIdx++; lastGroupKey = grpKey; }
                      bgColor = exportColors[colorIdx % exportColors.length];
                      isDark = false;
                    }
                    const isDependent = p.relationshipType !== 'مقدم الطلب' && p.relationshipType !== 'فاضي' && p.linkedToId;
                    const linkageText = isDependent ? p.relationshipType : (p.relationshipType === 'فاضي' ? '-' : 'مقدم الطلب');
                    const row = ws.getRow(6 + idx);
                    const rowVals = showSupplyColumn
                      ? [idx + 1, p.name, p.nationalId || '-', p.supplyStatus === 'تم الدفع' ? 'تم الدفع' : 'لم يتم الدفع', linkageText, p.notes || '-']
                      : [idx + 1, p.name, p.nationalId || '-', linkageText, p.notes || '-'];
                    const centerIndices = showSupplyColumn ? [0, 3, 4] : [0, 3];
                    rowVals.forEach((v, ci) => {
                      const cell = row.getCell(ci + 1);
                      cell.value = v;
                      cell.font = { name: 'Arial', size: 11, color: isDark ? { argb: 'FFFFFFFF' } : undefined };
                      cell.alignment = { horizontal: centerIndices.includes(ci) ? 'center' : 'right', vertical: 'middle' };
                      if (isDark) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bgColor } };
                      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                    });
                  });
                  ws.columns = showSupplyColumn
                    ? [{ width: 8 }, { width: 28 }, { width: 18 }, { width: 12 }, { width: 22 }, { width: 22 }]
                    : [{ width: 8 }, { width: 28 }, { width: 18 }, { width: 22 }, { width: 22 }];
                  const buffer = await wb.xlsx.writeBuffer();
                  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'كشف_الحج.xlsx';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }} className="w-full text-right px-4 py-2 text-sm text-white hover:bg-white/10 transition flex items-center gap-2" type="button"><FileDown size={14} /> كشف حج Excel</button>
                <button onClick={() => {
                  setShowExportMenu(false);
                  const exportColors = ['#c5cae9', '#ef9a9a', '#a5d6a7', '#ffcc80', '#ce93d8', '#80cbc4', '#bcaaa4', '#90a4ae'];
                  let colorIdx = -1;
                  let lastGroupKey = null;
                  let rows2 = '';
                  const allRows = filtered.filter(a => a.relationshipType === 'مقدم الطلب').flatMap(a => {
                    const followers = filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && f.relationshipType !== 'فاضي' && f.linkedToId === a.id);
                    return [{ ...a, _grp: followers.length > 0 }, ...followers.map(f => ({ ...f, _grp: true }))];
                  });
                  const remaining = filtered.filter(f => f.relationshipType !== 'مقدم الطلب' && !allRows.some(ar => ar.id === f.id));
                  const ordered = [...allRows, ...remaining.filter(r => !allRows.some(ar => ar.id === r.id))];
                  ordered.forEach((p, idx) => {
                    let bg = '#fff';
                    let txtColor = '#000';
                    if (p._grp) {
                      const isDependent = p.relationshipType !== 'مقدم الطلب' && p.linkedToId;
                      const grpKey = isDependent ? p.linkedToId : p.id;
                      if (grpKey !== lastGroupKey) { colorIdx++; lastGroupKey = grpKey; }
                      bg = exportColors[colorIdx % exportColors.length];
                      txtColor = '#000';
                    }
                    const isDependent = p.relationshipType !== 'مقدم الطلب' && p.relationshipType !== 'فاضي' && p.linkedToId;
                    const linkageText = isDependent ? p.relationshipType : (p.relationshipType === 'فاضي' ? '-' : 'مقدم الطلب');
                    const supplyCell2 = showSupplyColumn ? `<td style="border:2px solid #000;padding:4px 6px;text-align:center;font-size:13px;color:${txtColor}">${p.supplyStatus === 'تم الدفع' ? 'تم الدفع' : 'لم يتم الدفع'}</td>` : '';
                    rows2 += `<tr style="background:${bg};color:${txtColor}"><td style="border:2px solid #000;padding:4px 6px;text-align:center;font-size:13px;color:${txtColor}">${idx+1}</td><td style="border:2px solid #000;padding:4px 6px;font-size:13px;color:${txtColor}">${escapeHtml(p.name)}</td><td style="border:2px solid #000;padding:4px 6px;font-size:13px;color:${txtColor}">${escapeHtml(p.nationalId || '-')}</td>${supplyCell2}<td style="border:2px solid #000;padding:4px 6px;text-align:center;font-size:13px;color:${txtColor}">${escapeHtml(linkageText)}</td><td style="border:2px solid #000;padding:4px 6px;font-size:13px;color:${txtColor}">${escapeHtml(p.notes || '-')}</td></tr>`;
                  });
                  const supplyHeader2 = showSupplyColumn ? '<th style="width:100px">توريد</th>' : '';
                  const colCount2 = showSupplyColumn ? 6 : 5;
                  const html2 = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>كشف الحج</title><style>body{font-family:Arial,sans-serif;padding:16px;margin:0;direction:rtl}table{width:80%;margin:16px auto 0;border-collapse:collapse;border:4px solid #000}th{background:#f1f1f1;border:2px solid #000;padding:7px 9px;font-size:14px}td{border:2px solid #000;padding:4px 6px;font-size:13px}</style></head><body>${buildExportHeader(settings, 'كشف الحج')}<table><thead><tr><th style="width:40px">مسلسل</th><th>الاسم</th><th style="width:130px">رقم قومي</th>${supplyHeader2}<th style="width:160px">نوع الارتباط</th><th>ملاحظة</th></tr></thead><tbody>${rows2||`<tr><td colspan="${colCount2}" style="padding:20px;text-align:center;color:#777">لا يوجد متقدمين.</td></tr>`}</tbody></table></body></html>`;
                  const w2 = window.open('', '_blank');
                  if (w2) { w2.document.write(html2); w2.document.close(); setTimeout(() => w2.print(), 400); }
                }} className="w-full text-right px-4 py-2 text-sm text-white hover:bg-white/10 transition flex items-center gap-2" type="button"><FileDown size={14} /> كشف حج PDF</button>
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto border border-white/10 rounded-xl">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0A192F]/80 text-[#C5A880] border-b border-white/10 uppercase text-xs">
              <tr>
                <th className="px-4 py-3">الاسم</th>
                <th className="px-4 py-3">الرقم القومي</th>
                <th className="px-4 py-3">الهاتف</th>
                <th className="px-4 py-3">المندوب</th>
                <th className="px-4 py-3">نتيجة القرعة</th>
                <th className="px-4 py-3">التأشيرة</th>
                <th className="px-4 py-3">التوريد</th>
                <th className="px-4 py-3">الارتباط</th>
                <th className="px-4 py-3">نوع الارباط</th>
                <th className="px-4 py-3 text-center print:hidden">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {groupedRows.map((p) => (
                <tr key={p.id} className="hover:bg-white/5 transition-colors" style={p._bgColor ? { backgroundColor: p._bgColor } : undefined}>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-gray-400">{p.nationalId}</td>
                  <td className="px-4 py-3 font-mono text-gray-400">{p.phone}</td>
                  <td className="px-4 py-3 text-gray-400">{getDelegateName(p.delegateId)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-md text-xs border ${getLotteryColor(p.lotteryStatus)}`}>
                      {getLotteryIcon(p.lotteryStatus)}
                      {p.lotteryStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-gray-400 text-xs">{p.visaStatus}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold ${p.supplyStatus === 'تم الدفع' ? 'text-green-400' : 'text-red-400'}`}>{p.supplyStatus || 'لم يتم الدفع'}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {p.relationshipType === 'فاضي' ? '-' : p.relationshipType === 'مقدم الطلب' ? 'مقدم الطلب' : <>تابع لـ: {getLinkedName(p.linkedToId)}</>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {p.relationshipType && p.relationshipType !== 'فاضي' && p.relationshipType !== 'مقدم الطلب' ? p.relationshipType : '-'}
                  </td>
                  <td className="px-4 py-3 text-center print:hidden">
                    {isAdmin && (
                    <>
                    <button onClick={() => handleEdit(p)} className="text-blue-400 hover:text-white transition-colors ml-2" title="تعديل">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="inline" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-white transition-colors" title="حذف">
                      <Trash2 size={16} className="inline" />
                    </button>
                    </>
                    )}
                  </td>
                </tr>
              ))}
              {groupedRows.length === 0 && (
                <tr><td colSpan={10} className="text-center py-6 text-gray-500">لا يوجد متقدمين.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
