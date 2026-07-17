import { useState, useRef, useEffect, useMemo } from 'react';
import { Search, FileDown, AlertCircle, Trash2 } from 'lucide-react';
import { normalizeArabic, useData } from '../lib/store';
import { getToken } from '../lib/session';
import { exportToWord, buildExportHeader } from '../lib/exporter';
import { escapeHtml } from '../lib/helpers';
import { Can } from '../components/Can';
import { useAuth } from '../context/AuthContext';
import { SearchableDelegateSelect } from '../components/SearchableDelegateSelect';

export const TripPilgrimsManager = ({
  activeTrip,
  tripPilgrims,
  delegates,
  flightRoutes,
  setViewingPilgrims,
  pilgrims,
  setPilgrims,
  trips,
  settings,
}) => {
  const { isAdmin } = useAuth();
  const initialPilgrim = {
    name: '',
    gender: 'ذكر',
    category: 'بالغ',
    roomType: 'عادي',
    roomNumber: '',
    passportType: 'لم يتم الاستلام',
    hasImage: 'لا',
    visaStatus: 'مطلوب',
    visaType: '',
    travelPermit: 'غير مطلوب',
    barcodeStatus: 'مطلوب',
    flightTicket: 'مع الرحلة',
    idCardStatus: 'غير تم',
    delegateId: '',
    notes: '',
    hotelNames: [],
  };

  const [pilgrimFormData, setPilgrimFormData] = useState(initialPilgrim);
  const [editingPilgrimId, setEditingPilgrimId] = useState(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('operations');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [contracts] = useData('contracts', []);
  useEffect(() => {
    const handleClickOutside = (e) => {
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isPilgrimReady = (p) => {
    const passportOk = p.passportType === 'أصل' || p.passportType === 'صورة';
    const visaOk = p.visaStatus === 'غير مطلوب' || p.visaStatus === 'تم';
    const barcodeOk = p.category === 'رضيع' || p.barcodeStatus === 'غير مطلوب' || p.barcodeStatus === 'تم';
    const permitOk = p.gender === 'أنثى' || p.travelPermit === 'غير مطلوب' || p.travelPermit === 'تم';
    const idOk = p.idCardStatus === 'تم';
    return passportOk && visaOk && barcodeOk && permitOk && idOk;
  };

  const getDelegateName = (id) => {
    if (!id) return 'مستقل';
    const d = delegates.find(d => d.id === id);
    return d ? d.nameAr : 'مستقل';
  };

  const getAlerts = (p) => {
    const alerts = [];
    if (p.passportType === 'لم يتم الاستلام') alerts.push('جواز السفر ناقص');
    if (p.hasImage === 'لا') alerts.push('الصورة الشخصية ناقصة');
    if (p.visaStatus === 'مطلوب') alerts.push('تأشيرة مطلوبة');
    if (p.gender === 'ذكر' && p.travelPermit === 'قيد التنفيذ') alerts.push('تصريح السفر معلق');
    if (p.category !== 'رضيع' && p.barcodeStatus === 'مطلوب') alerts.push('باركود مطلوب');
    if (p.idCardStatus === 'غير تم') alerts.push('كارنيه ناقص');
    return alerts;
  };

  const handleAddPilgrim = async (e) => {
    e.preventDefault();
    if (!pilgrimFormData.name) return;

    if (!editingPilgrimId && pilgrimFormData.category !== 'رضيع') {
      if (activeTrip && activeTrip.flightRouteId) {
        const route = flightRoutes.find(r => r.id === activeTrip.flightRouteId);
        if (route) {
          const match = route.seatBlock?.match(/\d+/);
          const totalSeats = match ? parseInt(match[0], 10) : 0;
          let usedSeats = 0;
          trips.filter(t => t.flightRouteId === route.id).forEach(t => {
            usedSeats += pilgrims.filter(p => p.tripId === t.id && p.category !== 'رضيع').length;
          });
          if (totalSeats > 0 && usedSeats >= totalSeats) {
            alert('لا يمكن إضافة المعتمر. تم استهلاك كامل مقاعد رحلة الطيران المربوطة بهذه الرحلة التشغيلية.');
            return;
          }
        }
      }
    }

    const token = getToken();
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

    if (editingPilgrimId) {
      const res = await fetch(`/api/pilgrims/${editingPilgrimId}`, { method: 'PUT', headers, body: JSON.stringify(pilgrimFormData) });
      const json = await res.json();
      if (json.success) setPilgrims(prev => prev.map(p => (p._id || p.id) === editingPilgrimId ? json.data : p));
    } else {
      const newPilgrim = {
        tripId: activeTrip.id,
        name: pilgrimFormData.name,
        gender: pilgrimFormData.gender || 'ذكر',
        category: pilgrimFormData.category || 'بالغ',
        roomType: pilgrimFormData.roomType || 'عادي',
        roomNumber: pilgrimFormData.roomNumber || '',
        passportType: pilgrimFormData.passportType || 'لم يتم الاستلام',
        hasImage: pilgrimFormData.hasImage || 'لا',
        visaStatus: pilgrimFormData.visaStatus || 'مطلوب',
        visaType: pilgrimFormData.visaType || '',
        travelPermit: pilgrimFormData.travelPermit || 'غير مطلوب',
        barcodeStatus: pilgrimFormData.barcodeStatus || 'مطلوب',
        flightTicket: pilgrimFormData.flightTicket || 'مع الرحلة',
        idCardStatus: pilgrimFormData.idCardStatus || 'غير تم',
        delegateId: pilgrimFormData.delegateId || null,
        notes: pilgrimFormData.notes || '',
        hotelNames: pilgrimFormData.hotelNames || [],
      };
      const res = await fetch('/api/pilgrims', { method: 'POST', headers, body: JSON.stringify(newPilgrim) });
      const json = await res.json();
      if (json.success) setPilgrims(prev => [...prev, json.data]);
    }

    setEditingPilgrimId(null);
    setPilgrimFormData(initialPilgrim);
  };

  const handleEditPilgrim = (pilgrim) => {
    setPilgrimFormData({
      ...pilgrim,
      name: pilgrim.name || '',
      delegateId: pilgrim.delegateId || '',
      visaType: pilgrim.visaType || '',
    });
    setEditingPilgrimId(pilgrim.id);
  };

  const handleDeletePilgrim = async (id) => {
    if (confirm('هل أنت متأكد من حذف هذا المعتمر؟')) {
      const token = getToken();
      const res = await fetch(`/api/pilgrims/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json();
      if (json.success) setPilgrims(prev => prev.filter(p => (p._id || p.id) !== id));
    }
  };

  const searchNormalized = normalizeArabic(search);
  const filteredPilgrims = useMemo(() => tripPilgrims.filter(p => {
    const isReady = isPilgrimReady(p);
    const delName = getDelegateName(p.delegateId);
    return normalizeArabic(p.name).includes(searchNormalized) ||
           normalizeArabic(p.passportType).includes(searchNormalized) ||
           normalizeArabic(p.visaType || '').includes(searchNormalized) ||
           normalizeArabic(p.visaStatus).includes(searchNormalized) ||
           normalizeArabic(delName).includes(searchNormalized) ||
           (searchNormalized === 'جاهز للسفر' && isReady) ||
           (searchNormalized === 'جاهز' && isReady);
  }), [tripPilgrims, searchNormalized, delegates]);

  const sortedForManifest = useMemo(() => [...filteredPilgrims].sort((a, b) => {
    const aHasRoom = !!a.roomNumber;
    const bHasRoom = !!b.roomNumber;
    if (aHasRoom && !bHasRoom) return -1;
    if (!aHasRoom && bHasRoom) return 1;
    if (!aHasRoom && !bHasRoom) return a.name.localeCompare(b.name, 'ar');
    return a.roomNumber.localeCompare(b.roomNumber, 'ar');
  }), [filteredPilgrims]);

  const rowSpans = {};
  const isOmitted = {};

  sortedForManifest.forEach((p, idx) => {
    if (p.id in rowSpans || p.id in isOmitted) return;

    if (p.roomNumber) {
      let count = 1;
      for (let j = idx + 1; j < sortedForManifest.length; j++) {
        const next = sortedForManifest[j];
        if (next.roomNumber === p.roomNumber) {
          count++;
        } else {
          break;
        }
      }
      rowSpans[p.id] = count;
      for (let k = 1; k < count; k++) {
        isOmitted[sortedForManifest[idx + k].id] = true;
      }
    } else {
      rowSpans[p.id] = 1;
    }
  });

  const uniqueHotelNames = useMemo(() => [...new Set(contracts.map(c => c.hotelName).filter(Boolean))], [contracts]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0A192F] text-white flex flex-col w-full h-full overflow-hidden">
      <div className="shrink-0 bg-[#0A192F] border-b border-white/10 p-2 md:p-3 shadow-md z-10 flex flex-col gap-2">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-lg font-bold text-[#C5A880]">
            إدارة معتمري الرحلة: <span className="text-[var(--color-secondary)]">{activeTrip.tripName}</span>
          </h2>
          <button type="button" onClick={() => setViewingPilgrims(false)} 
            className="text-gray-400 hover:text-white transition bg-white/5 hover:bg-white/10 rounded-full p-1"
            title="إغلاق الشاشة"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="bg-[#152238]/60 p-3 rounded-xl border border-white/5 flex flex-col gap-2">
          <div className="flex justify-between items-center border-b border-white/5 pb-1">
            <h3 className="text-sm font-bold text-gray-300">
              {editingPilgrimId ? `تعديل المعتمر: ${pilgrimFormData.name}` : 'إضافة معتمر جديد'}
            </h3>
            {editingPilgrimId && (
              <button type="button" onClick={() => {
                  setEditingPilgrimId(null);
                  setPilgrimFormData(initialPilgrim);
                }} 
                className="text-xs text-red-400 hover:underline"
              >
                إلغاء التعديل
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 xl:grid-cols-10 gap-2 items-end">
            <div className="col-span-2">
              <label className="text-[10px] text-gray-400 mb-0.5 block">الاسم</label>
              <input required type="text" placeholder="الاسم الكامل" value={pilgrimFormData.name} onChange={e => setPilgrimFormData({...pilgrimFormData, name: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs" />
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">النوع</label>
              <select value={pilgrimFormData.gender} onChange={e => {
                const g = e.target.value;
                setPilgrimFormData({
                  ...pilgrimFormData,
                  gender: g,
                  travelPermit: g === 'أنثى' ? 'غير مطلوب' : (pilgrimFormData.travelPermit === 'غير مطلوب' ? 'قيد التنفيذ' : pilgrimFormData.travelPermit)
                });
              }} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                <option value="ذكر">ذكر</option>
                <option value="أنثى">أنثى</option>
              </select>
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">الفئة</label>
              <select value={pilgrimFormData.category} onChange={e => setPilgrimFormData({...pilgrimFormData, category: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                <option value="بالغ">بالغ</option>
                <option value="طفل">طفل</option>
                <option value="رضيع">رضيع</option>
              </select>
            </div>
            
            <div className="col-span-2">
              <label className="text-[10px] text-[var(--color-secondary)] mb-0.5 block">المندوب</label>
              <SearchableDelegateSelect delegates={delegates} value={pilgrimFormData.delegateId || ''} placeholder="مستقل / بدون مندوب" onChange={v => setPilgrimFormData({...pilgrimFormData, delegateId: v})} />
            </div>
            
            {uniqueHotelNames.length > 0 && (
            <div className="col-span-2">
              <label className="text-[10px] text-gray-400 mb-0.5 block">الفنادق</label>
              <div className="flex flex-wrap gap-2 bg-[#152238] border border-white/10 rounded-lg p-2 max-h-24 overflow-y-auto">
                {uniqueHotelNames.map(h => (
                  <label key={h} className="flex items-center gap-1.5 text-xs cursor-pointer text-white hover:text-[var(--color-secondary)] transition-colors">
                    <input type="checkbox" checked={pilgrimFormData.hotelNames?.includes(h)} onChange={() => {
                      const current = pilgrimFormData.hotelNames || [];
                      const updated = current.includes(h) ? current.filter(x => x !== h) : [...current, h];
                      setPilgrimFormData({...pilgrimFormData, hotelNames: updated});
                    }} className="rounded border-white/20 accent-[var(--color-secondary)]" />
                    {h}
                  </label>
                ))}
              </div>
            </div>
            )}
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">نوع الغرفة</label>
              <select value={pilgrimFormData.roomType} onChange={e => setPilgrimFormData({...pilgrimFormData, roomType: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                <option value="عادي">عادي</option>
                <option value="فردي">فردي</option>
                <option value="ثنائي">ثنائي</option>
                <option value="ثلاثي">ثلاثي</option>
                <option value="رباعي">رباعي</option>
                <option value="خماسي">خماسي</option>
                <option value="سداسي">سداسي</option>
              </select>
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">رقم الغرفة</label>
              <input type="text" placeholder="رقم" value={pilgrimFormData.roomNumber || ''} onChange={e => setPilgrimFormData({...pilgrimFormData, roomNumber: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-center font-mono text-xs" />
            </div>

            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">الجواز</label>
              <select value={pilgrimFormData.passportType} onChange={e => setPilgrimFormData({...pilgrimFormData, passportType: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                <option value="لم يتم الاستلام">لم يستلم</option>
                <option value="صورة">صورة</option>
                <option value="أصل">أصل</option>
              </select>
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">الصورة</label>
              <select value={pilgrimFormData.hasImage} onChange={e => setPilgrimFormData({...pilgrimFormData, hasImage: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                <option value="لا">لا</option>
                <option value="نعم">نعم</option>
              </select>
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">التأشيرة</label>
              <select value={pilgrimFormData.visaStatus} onChange={e => setPilgrimFormData({...pilgrimFormData, visaStatus: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                <option value="مطلوب">مطلوب</option>
                <option value="غير مطلوب">غير مطلوب</option>
              </select>
            </div>

            {pilgrimFormData.visaStatus === 'غير مطلوب' && (
              <div>
                <label className="text-[10px] text-[var(--color-secondary)] mb-0.5 block">نوع التأشيرة</label>
                <select value={pilgrimFormData.visaType} onChange={e => setPilgrimFormData({...pilgrimFormData, visaType: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                   <option value="">اختر...</option>
                   <option value="سياحة">سياحة</option>
                   <option value="عائلية">عائلية</option>
                   <option value="شنجن">شنجن</option>
                   <option value="إقامة">إقامة</option>
                   <option value="أخرى">أخرى</option>
                </select>
              </div>
            )}
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">تصريح السفر</label>
              {pilgrimFormData.gender === 'ذكر' ? (
                <select value={pilgrimFormData.travelPermit || ''} onChange={e => setPilgrimFormData({...pilgrimFormData, travelPermit: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                  <option value="قيد التنفيذ">قيد التنفيذ</option>
                  <option value="تم">تم</option>
                  <option value="غير مطلوب">غير مطلوب</option>
                </select>
              ) : (
                <div className="h-[30px] bg-white/5 rounded-lg flex items-center justify-center text-[10px] text-gray-500 border border-white/5">غير مطلوب</div>
              )}
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">الباركود</label>
              <select value={pilgrimFormData.barcodeStatus} onChange={e => setPilgrimFormData({...pilgrimFormData, barcodeStatus: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                 <option value="مطلوب">مطلوب</option>
                 <option value="غير مطلوب">غير مطلوب</option>
              </select>
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">التذكرة</label>
              <select value={pilgrimFormData.flightTicket} onChange={e => setPilgrimFormData({...pilgrimFormData, flightTicket: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                 <option value="مع الرحلة">مع الرحلة</option>
                 <option value="من العميل">من العميل</option>
                 <option value="من المكتب">من المكتب</option>
              </select>
            </div>
            
            <div>
              <label className="text-[10px] text-gray-400 mb-0.5 block">الكارنيه</label>
              <select value={pilgrimFormData.idCardStatus || ''} onChange={e => setPilgrimFormData({...pilgrimFormData, idCardStatus: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                 <option value="غير تم">غير تم</option>
                 <option value="تم">تم</option>
              </select>
            </div>
            
            <div className="col-span-2">
              <label className="text-[10px] text-gray-400 mb-0.5 block">ملاحظات تشغيلية</label>
              <input type="text" placeholder="ملاحظات (اختياري)" value={pilgrimFormData.notes || ''} onChange={e => setPilgrimFormData({...pilgrimFormData, notes: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs" />
            </div>
            
            <div className="col-span-2 md:col-span-4 lg:col-span-1 xl:col-span-1 xl:col-start-10 flex items-end h-full">
              {isAdmin && (
                <button type="button" onClick={handleAddPilgrim} className="w-full bg-[var(--color-secondary)] text-[#0A192F] font-bold px-2 py-1.5 rounded-lg hover:bg-opacity-90 transition text-xs h-[30px]">
                  {editingPilgrimId ? 'حفظ' : 'إضافة'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-2 print:hidden">
          <div className="relative w-64">
            <input 
              type="text" 
              placeholder="بحث في أسماء المعتمرين..." 
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#152238] border border-white/10 rounded-lg pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-[var(--color-secondary)] text-white text-right"
            />
            <Search className="absolute right-3 top-2.5 text-gray-400" size={16} />
          </div>

          <div className="relative">
            <Can feature="manifest" action="export">
              <button type="button" onClick={() => { setShowExportMenu(!showExportMenu); setShowHasrSubMenu(false); }} className="flex items-center gap-1.5 bg-[#152238] border border-white/10 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-white/5 transition" id="btn-export-dropdown" >
                <FileDown size={14} /> تصدير
              </button>
              {showExportMenu && (
                <div className="absolute top-full mt-1 left-0 bg-[#152238] border border-white/10 rounded-lg shadow-xl z-50 min-w-[180px] py-1" id="export-dropdown-menu">
                  <button type="button" onClick={() => {
                    setShowExportMenu(false);

                  const roomCount = {};
                  sortedForManifest.forEach(p => {
                    if (p.roomNumber) {
                      roomCount[p.roomNumber] = (roomCount[p.roomNumber] || 0) + 1;
                    }
                  });

                  const groupColors = ['#1a237e', '#b71c1c', '#1b5e20', '#e65100', '#4a148c', '#006064', '#3e2723', '#37474f'];
                  let colorIndex = -1;
                  let lastRoomKey = null;
                  const roomColorMap = {};

                  sortedForManifest.forEach(p => {
                    const key = p.roomNumber || '__noroom__';
                    if (!p.roomNumber || roomCount[p.roomNumber] < 2) {
                      roomColorMap[p.id] = '#fff';
                      return;
                    }
                    if (key !== lastRoomKey) {
                      colorIndex++;
                      lastRoomKey = key;
                    }
                    roomColorMap[p.id] = groupColors[colorIndex % groupColors.length];
                  });

                  const roomTypeNames = { 1: 'فردي', 2: 'ثنائي', 3: 'ثلاثي', 4: 'رباعي', 5: 'خماسي' };
                  const getRoomTypeName = (count) => roomTypeNames[count] || 'سداسي';

                  const cellBdr = 'border: 3px solid #000';
                  const cellPad = 'padding: 5px 8px';
                  let rowsHtml = '';
                  sortedForManifest.forEach((p, idx) => {
                    const showRoomCell = !isOmitted[p.id];
                    const spanNum = rowSpans[p.id] || 1;
                    const bg = roomColorMap[p.id] || '#fff';
                    const isDark = bg !== '#fff';
                    const txtColor = isDark ? '#fff' : '#000';
                    const cnt = roomCount[p.roomNumber] || 0;
                    const autoRoomType = p.roomNumber ? getRoomTypeName(cnt) : '';
                    const roomText = p.roomNumber ? autoRoomType + ' - ' + p.roomNumber : '';
                    const roomCellHtml = showRoomCell 
                      ? `<td rowspan="${spanNum}" style="${cellBdr}; ${cellPad}; text-align: center; font-weight: bold; background-color: ${bg}; color: ${txtColor};">${roomText}</td>`
                      : '';
                    const del = delegates.find(d => d.id === p.delegateId);
                    const delName = del?.nameAr || 'مستقل / بدون مندوب';
                    
                    rowsHtml += `
                      <tr style="background-color: ${bg}; color: ${txtColor};">
                        <td style="${cellBdr}; ${cellPad}; text-align: center; font-weight: bold; font-size: 17px; color: ${txtColor};">${idx + 1}</td>
                        <td style="${cellBdr}; ${cellPad}; font-weight: bold; font-size: 17px; color: ${txtColor};">${p.name}</td>
                        <td style="${cellBdr}; ${cellPad}; font-size: 17px; color: ${txtColor};">${delName}</td>
                        ${roomCellHtml}
                        <td style="${cellBdr}; ${cellPad}; font-size: 17px; color: ${txtColor}; white-space: pre-line;">${p.notes || '-'}</td>
                      </tr>
                    `;
                  });

                  const exportHtml = `
                    <div dir="rtl" style="font-family: 'Arial', sans-serif; padding: 16px; color: #000; background-color: #fff; direction: rtl; text-align: right;">
                      ${buildExportHeader(settings, 'كشف المعتمرين')}

                      <table style="width: 80%; margin: 20px auto 0; border-collapse: collapse; font-size: 14px; border: 5px solid #000;">
                        <thead>
                          <tr style="background-color: #f1f1f1; text-align: right;">
                            <th style="border: 3px solid #000; padding: 8px 10px; text-align: center; width: 40px; color: #000; font-size: 17px;">مسلسل</th>
                            <th style="border: 3px solid #000; padding: 8px 10px; text-align: right; color: #000; font-size: 17px;">الاسم</th>
                            <th style="border: 3px solid #000; padding: 8px 10px; text-align: right; width: 160px; color: #000; font-size: 17px;">المندوب</th>
                            <th style="border: 3px solid #000; padding: 8px 10px; text-align: center; width: 180px; color: #000; font-size: 17px;">التسكين</th>
                            <th style="border: 3px solid #000; padding: 8px 10px; text-align: right; color: #000; font-size: 17px;">ملاحظات</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${rowsHtml || '<tr><td colspan="5" style="border: 3px solid #000; padding: 20px; text-align: center; color: #777; font-size: 17px;">لا يوجد معتمرين مسجلين بهذه الرحلة.</td></tr>'}
                        </tbody>
                      </table>
                    </div>
                  `;
                  
                  exportToWord(`${activeTrip.tripCode}-Kshf`, `كشف رحلة - ${activeTrip.tripName}`, exportHtml);
                }}
                className="w-full text-right px-4 py-2 text-sm text-white hover:bg-white/10 transition flex items-center gap-2" ><FileDown size={14} /> كشف معتمرين Word</button>
                  <button type="button" onClick={async () => {
                    setShowExportMenu(false);
                    const ExcelJS = (await import('exceljs')).default;
                    const wb = new ExcelJS.Workbook();
                    const ws = wb.addWorksheet('كشف المعتمرين');
                    ws.views = [{ showGridLines: false, rightToLeft: true }];
                    const roomTypeNames2 = { 1: 'فردي', 2: 'ثنائي', 3: 'ثلاثي', 4: 'رباعي', 5: 'خماسي' };
                    const getRoomTypeName2 = (count) => roomTypeNames2[count] || 'سداسي';
                    const roomCount2 = {};
                    sortedForManifest.forEach(p => { if (p.roomNumber) roomCount2[p.roomNumber] = (roomCount2[p.roomNumber] || 0) + 1; });
                    ws.mergeCells(1, 1, 1, 4);
                    ws.getCell(1, 1).value = settings.companyNameEn || 'MAYORCA';
                    ws.getCell(1, 1).font = { name: 'Arial', size: 18, bold: true };
                    ws.getCell(1, 1).alignment = { horizontal: 'center' };
                    ws.mergeCells(2, 1, 2, 4);
                    ws.getCell(2, 1).value = settings.companyNameAr || 'مايوركا للسياحة';
                    ws.getCell(2, 1).font = { name: 'Arial', size: 14, color: { argb: 'FF333333' } };
                    ws.getCell(2, 1).alignment = { horizontal: 'center' };
                    ws.mergeCells(3, 1, 3, 4);
                    ws.getCell(3, 1).value = `كشف المعتمرين - ${activeTrip.tripName} (${activeTrip.tripCode})`;
                    ws.getCell(3, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFD32F2F' } };
                    ws.getCell(3, 1).alignment = { horizontal: 'center' };
                    ws.mergeCells(4, 1, 4, 4);
                    ws.getCell(4, 1).value = new Date().toLocaleDateString('ar-EG');
                    ws.getCell(4, 1).font = { name: 'Arial', size: 10, color: { argb: 'FF888888' } };
                    ws.getCell(4, 1).alignment = { horizontal: 'center' };
                    const headerRow = ws.getRow(6);
                    ['مسلسل', 'الاسم', 'المندوب', 'التسكين'].forEach((h, i) => {
                      const cell = headerRow.getCell(i + 1);
                      cell.value = h;
                      cell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
                      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152238' } };
                      cell.alignment = { horizontal: 'center', vertical: 'middle' };
                      cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                    });
                    const groupColors2 = ['1a237e', 'b71c1c', '1b5e20', 'e65100', '4a148c', '006064', '3e2723', '37474f'];
                    let colorIdx2 = -1;
                    let lastRoomKey2 = null;
                    sortedForManifest.forEach((p, idx) => {
                      const key = p.roomNumber || '__noroom__';
                      if (key !== lastRoomKey2 && p.roomNumber && roomCount2[p.roomNumber] >= 2) { colorIdx2++; lastRoomKey2 = key; }
                      const bgColor = (!p.roomNumber || roomCount2[p.roomNumber] < 2) ? 'FFFFFF' : groupColors2[colorIdx2 % groupColors2.length];
                      const cnt = roomCount2[p.roomNumber] || 0;
                      const roomText = p.roomNumber ? getRoomTypeName2(cnt) + ' - ' + p.roomNumber : '';
                      const del = delegates.find(d => d.id === p.delegateId);
                      const delName = del?.nameAr || 'مستقل / بدون مندوب';
                      const row = ws.getRow(7 + idx);
                      const isDark2 = bgColor !== 'FFFFFF';
                      [idx + 1, p.name, delName, roomText].forEach((v, ci) => {
                        const cell = row.getCell(ci + 1);
                        cell.value = v;
                        cell.font = { name: 'Arial', size: 11, color: isDark2 ? { argb: 'FFFFFFFF' } : undefined };
                        cell.alignment = { horizontal: ci === 0 || ci === 3 ? 'center' : 'right', vertical: 'middle' };
                        if (isDark2) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bgColor } };
                        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
                      });
                    });
                    ws.columns = [{ width: 8 }, { width: 28 }, { width: 18 }, { width: 18 }];
                    const buffer = await wb.xlsx.writeBuffer();
                    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${activeTrip.tripCode}_كشف_المعتمرين.xlsx`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }} className="w-full text-right px-4 py-2 text-sm text-white hover:bg-white/10 transition flex items-center gap-2" ><FileDown size={14} /> كشف معتمرين Excel</button>
                  <button type="button" onClick={() => {
                    setShowExportMenu(false);
                    const roomTypeNames3 = { 1: 'فردي', 2: 'ثنائي', 3: 'ثلاثي', 4: 'رباعي', 5: 'خماسي' };
                    const getRoomTypeName3 = (count) => roomTypeNames3[count] || 'سداسي';
                    const roomCount3 = {};
                    sortedForManifest.forEach(p => { if (p.roomNumber) roomCount3[p.roomNumber] = (roomCount3[p.roomNumber] || 0) + 1; });
                    const groupColors3 = ['#1a237e', '#b71c1c', '#1b5e20', '#e65100', '#4a148c', '#006064', '#3e2723', '#37474f'];
                    let colorIdx3 = -1;
                    let lastRoomKey3 = null;
                    let rows3 = '';
                    sortedForManifest.forEach((p, idx) => {
                      const key = p.roomNumber || '__noroom__';
                      if (key !== lastRoomKey3 && p.roomNumber && roomCount3[p.roomNumber] >= 2) { colorIdx3++; lastRoomKey3 = key; }
                      const bg = (!p.roomNumber || roomCount3[p.roomNumber] < 2) ? '#fff' : groupColors3[colorIdx3 % groupColors3.length];
                      const isDark3 = bg !== '#fff';
                      const txtColor3 = isDark3 ? '#fff' : '#000';
                      const cnt = roomCount3[p.roomNumber] || 0;
                      const roomText = p.roomNumber ? getRoomTypeName3(cnt) + ' - ' + p.roomNumber : '';
                      const del = delegates.find(d => d.id === p.delegateId);
                      const delName = del?.nameAr || 'مستقل / بدون مندوب';
                      rows3 += `<tr style="background:${bg};color:${txtColor3}"><td style="border:1px solid #000;padding:4px 6px;text-align:center;font-size:13px;color:${txtColor3}">${idx+1}</td><td style="border:1px solid #000;padding:4px 6px;font-size:13px;color:${txtColor3}">${escapeHtml(p.name)}</td><td style="border:1px solid #000;padding:4px 6px;font-size:13px;color:${txtColor3}">${escapeHtml(delName)}</td><td style="border:1px solid #000;padding:4px 6px;text-align:center;font-size:13px;color:${txtColor3}">${escapeHtml(roomText)}</td><td style="border:1px solid #000;padding:4px 6px;font-size:13px;color:${txtColor3}">${escapeHtml(p.notes||'-')}</td></tr>`;
                    });
                    const html3 = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>كشف المعتمرين</title><style>*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Arial,sans-serif;padding:20px;margin:0;direction:rtl}.header{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;padding-bottom:10px;border-bottom:2px solid #000}h2{text-align:center;margin:0 0 16px;font-size:18px;border-bottom:2px solid #000;display:inline-block;padding-bottom:4px}table{width:80%;margin:16px auto 0;border-collapse:collapse;border:4px solid #000}th{background:#f1f1f1;border:2px solid #000;padding:7px 9px;font-size:14px}td{border:2px solid #000;padding:4px 6px;font-size:13px}</style></head><body>${buildExportHeader(settings, 'كشف المعتمرين')}<table><thead><tr><th style="width:40px">مسلسل</th><th>الاسم</th><th style="width:150px">المندوب</th><th style="width:150px">التسكين</th><th>ملاحظات</th></tr></thead><tbody>${rows3||'<tr><td colspan="5" style="padding:20px;text-align:center;color:#777">لا يوجد معتمرين مسجلين بهذه الرحلة.</td></tr>'}</tbody></table></body></html>`;
                    const w3 = window.open('', '_blank');
                    if (w3) { w3.document.write(html3); w3.document.close(); setTimeout(() => w3.print(), 400); }
                  }} className="w-full text-right px-4 py-2 text-sm text-white hover:bg-white/10 transition flex items-center gap-2" ><FileDown size={14} /> كشف معتمرين PDF</button>
                  <button type="button" onClick={() => {
                    setShowExportMenu(false);
                    const roomCount4 = {};
                    sortedForManifest.forEach(p => { if (p.roomNumber) roomCount4[p.roomNumber] = (roomCount4[p.roomNumber] || 0) + 1; });
                    const roomTypeNames4 = { 1: 'فردي', 2: 'ثنائي', 3: 'ثلاثي', 4: 'رباعي', 5: 'خماسي' };
                    const getRoomTypeName4 = (count) => roomTypeNames4[count] || 'سداسي';
                    const rooms4 = [];
                    sortedForManifest.forEach(p => {
                      if (p.roomNumber) {
                        const existing = rooms4.find(r => r.roomNumber === p.roomNumber);
                        if (existing) existing.pilgrims.push(p.name);
                        else rooms4.push({ roomNumber: p.roomNumber, pilgrims: [p.name] });
                      }
                    });
                    let cardsHtml4 = '';
                    rooms4.forEach(room => {
                      const cnt = roomCount4[room.roomNumber] || 0;
                      const roomType = getRoomTypeName4(cnt);
                      let rows4 = '';
                      room.pilgrims.forEach((name, i) => { rows4 += '<div style="display:flex;align-items:center;padding:5px 10px;border-bottom:1px solid #ddd;font-size:13px"><span style="width:25px;text-align:center;color:#999;font-weight:bold">' + (i + 1) + '-</span><span style="flex:1">' + escapeHtml(name) + '</span></div>'; });
                      cardsHtml4 += '<div style="border:2px solid #333;border-radius:6px;overflow:hidden;width:30%;min-width:220px;display:inline-block;margin:8px;vertical-align:top"><div style="background:#f5f5f5;padding:8px 12px;border-bottom:2px solid #333"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:bold;font-size:13px;color:#333">غرفة: ' + escapeHtml(room.roomNumber) + '</span><span style="font-weight:bold;font-size:14px;color:#c00">' + escapeHtml(roomType) + '</span></div></div><div style="padding:0">' + rows4 + '</div></div>';
                    });
                    const html4 = '<html><head><meta charset="utf-8"><title>كشف التسكين</title><style>body{font-family:Arial,sans-serif;direction:rtl;padding:20px;margin:0}.cards{display:flex;flex-wrap:wrap;justify-content:flex-start;gap:0}</style></head><body>' + buildExportHeader(settings, 'كشف التسكين') + '<div style="text-align:center;margin-bottom:25px"><h2>كشف التسكين - ' + escapeHtml(activeTrip.tripName) + '</h2></div><div class="cards">' + cardsHtml4 + '</div></body></html>';
                    const w4 = window.open('', '_blank');
                    if (w4) { w4.document.write(html4); w4.document.close(); setTimeout(() => w4.print(), 400); }
                   }} className="w-full text-right px-4 py-2 text-sm text-white hover:bg-white/10 transition flex items-center gap-2" ><FileDown size={14} /> كشف تسكين PDF</button>
                 </div>
               )}
             </Can>
          </div>
            <div className="flex gap-1 bg-[#0A192F] p-1 rounded-lg border border-white/10">
              <button type="button" onClick={() => setViewMode('operations')}
                className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${viewMode === 'operations' ? 'bg-[var(--color-secondary)] text-[#0A192F]' : 'text-gray-400 hover:text-white'}`}
                id="btn-view-operations"
              >
                جدول العمليات والتشغيل
              </button>
              <button type="button" onClick={() => setViewMode('manifest')}
                className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${viewMode === 'manifest' ? 'bg-[var(--color-secondary)] text-[#0A192F]' : 'text-gray-400 hover:text-white'}`}
                id="btn-view-manifest"
              >
                كشف تسكين الغرف (Manifest)
              </button>
            </div>
          </div>
        </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#0A192F]">
        <div className="bg-[#152238]/60 rounded-3xl shadow-2xl border border-white/5 p-6 min-h-full">
          <div className="overflow-x-auto border border-white/10 rounded-xl">
          {viewMode === 'operations' ? (
            <table className="w-full text-right text-sm">
              <thead className="bg-[#0A192F]/80 text-[#C5A880] border-b border-white/10 uppercase text-xs whitespace-nowrap">
                <tr>
                  <th className="px-4 py-3">الاسم والنوع</th>
                  <th className="px-4 py-3">المشرف</th>
                  <th className="px-4 py-3">الوثائق والتأشيرة</th>
                  <th className="px-4 py-3">الباركود</th>
                  <th className="px-4 py-3">التسكين والطيران</th>
                  <th className="px-4 py-3">الإشعارات والنواقص</th>
                  <th className="px-4 py-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredPilgrims.map(p => {
                  const alerts = getAlerts(p);
                  return (
                  <tr key={p.id} className={`hover:bg-white/5 transition-colors ${isPilgrimReady(p) ? 'border-l-2 border-l-green-500' : ''}`}>
                    <td className="px-4 py-3 font-medium">
                      <div className="flex flex-col gap-1">
                         <div className="flex items-center gap-2">
                            <span>{p.name}</span>
                            {isPilgrimReady(p) && <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded font-bold whitespace-nowrap">جاهز للسفر</span>}
                         </div>
                         <span className="text-xs text-gray-500">{p.gender} - <span className="text-[var(--color-secondary)]">{p.category}</span></span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs font-bold">{getDelegateName(p.delegateId)}</td>
                    <td className="px-4 py-3 text-xs flex flex-col gap-1">
                      <div>جواز: <span className={p.passportType !== 'أصل' && p.passportType !== 'صورة' ? 'text-red-400 font-bold' : 'text-green-400'}>{p.passportType}</span></div>
                      <div>صورة: <span className={p.hasImage === 'لا' ? 'text-red-400 font-bold' : 'text-green-400'}>{p.hasImage}</span></div>
                      <div>تأشيرة: <span className={p.visaStatus === 'مطلوب' ? 'text-red-400 font-bold' : 'text-green-400'}>{p.visaStatus}</span> {p.visaType && <span className="text-gray-400 truncate w-24 inline-block align-bottom">({p.visaType})</span>}</div>
                      <div>كارنيه: <span className={p.idCardStatus === 'غير تم' ? 'text-red-400 font-bold' : 'text-green-400'}>{p.idCardStatus}</span></div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                       <div className="flex flex-col gap-1">
                          <span className={p.barcodeStatus === 'مطلوب' ? 'text-yellow-400 font-bold' : 'text-gray-400'}>باركود: {p.barcodeStatus}</span>
                          {p.gender === 'ذكر' && <span className={p.travelPermit === 'قيد التنفيذ' ? 'text-yellow-400 font-bold' : 'text-gray-400'}>تصريح: {p.travelPermit}</span>}
                       </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                       <div className="flex items-center gap-1 mb-1">
                         <span className={`px-2 py-0.5 rounded inline-block font-mono ${p.roomType === 'عادي' ? 'bg-gray-800 text-gray-300' : 'bg-blue-900/30 text-blue-400'}`}>{p.roomType}</span>
                         {p.roomNumber && <span className="text-gray-400 font-mono text-[10px]">({p.roomNumber})</span>}
                       </div>
                       <div className={p.flightTicket === 'مع الرحلة' ? 'text-green-400 font-bold' : 'text-gray-350'}>{p.flightTicket}</div>
                       {p.notes && <div className="text-[10px] text-gray-550 mt-1 max-w-[120px] truncate" title={p.notes}>{p.notes}</div>}
                    </td>
                    <td className="px-4 py-3 text-xs">
                       {alerts.length > 0 ? (
                         <div className="flex flex-col gap-1 text-red-400 bg-red-400/5 p-1 rounded">
                           {alerts.map((msg, i) => <div key={msg} className="flex items-center gap-1"><AlertCircle size={12}/> {msg}</div>)}
                         </div>
                       ) : (
                         <span className="text-green-400 text-xs px-2 py-1 bg-green-500/10 rounded font-bold">جاهزية تامة</span>
                       )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                          {isAdmin && (
                            <>
                              <button type="button" onClick={() => handleEditPilgrim(p)} className="text-blue-400 hover:text-white transition-colors p-1" title="تعديل المعتمر">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="inline" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                              </button>
                              <button type="button" onClick={() => handleDeletePilgrim(p.id)} className="text-red-400 hover:text-white transition-colors p-1" title="حذف المعتمر">
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                      </div>
                    </td>
                  </tr>
                )})}
                {filteredPilgrims.length === 0 && (
                  <tr><td colSpan={7} className="text-center py-6 text-gray-500">لا يوجد معتمرين مسجلين بهذه الرحلة.</td></tr>
                )}
              </tbody>
            </table>
          ) : (
            <div className="bg-[#152238]/60 p-6 rounded-xl overflow-x-auto print:p-0 print:bg-transparent">
              <table className="w-full text-right text-sm border-collapse">
                <thead className="bg-[#0A192F]/80 text-[#C5A880] border-b border-white/10 uppercase text-xs whitespace-nowrap">
                  <tr>
                    <th className="px-4 py-3 text-center w-12">#</th>
                    <th className="px-4 py-3 text-right">الاسم الكلي للمعتمر</th>
                    <th className="px-4 py-3 w-40 text-right">المشرف / المندوب</th>
                    <th className="px-4 py-3 text-center w-36">نوع الغرفة</th>
                    <th className="px-4 py-3 text-center w-24">رقم الغرفة</th>
                    <th className="px-4 py-3 text-right">الملاحظات التشغيلية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-gray-250">
                  {sortedForManifest.map((p, idx) => {
                    const showRoomCell = !isOmitted[p.id];
                    const spanNum = rowSpans[p.id] || 1;
                    
                    return (
                      <tr key={p.id} className="hover:bg-white/5 transition-colors font-medium">
                        <td className="px-4 py-3 text-center text-xs font-mono text-gray-500">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-col">
                            <span className="font-semibold text-white">{p.name}</span>
                            <span className="text-[10px] text-gray-400 mt-0.5">{p.gender} / {p.category}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-bold text-gray-400">{getDelegateName(p.delegateId)}</td>
                        {showRoomCell && (
                          <td 
                            rowSpan={spanNum} 
                            className={`px-4 py-3 text-center text-xs font-bold align-middle border-r border-[#C5A880]/10 ${spanNum > 1 ? 'bg-[#C5A880]/15 text-[#C5A880] border-l border-[#C5A880]/15' : 'text-gray-300'}`}
                          >
                            {p.roomType === 'عادي' ? '' : p.roomType}
                          </td>
                        )}
                        {showRoomCell && (
                          <td 
                            rowSpan={spanNum} 
                            className={`px-4 py-3 text-center text-xs font-mono align-middle ${spanNum > 1 ? 'bg-[#C5A880]/15 text-[#C5A880]' : 'text-gray-400'}`}
                          >
                            {p.roomNumber || '-'}
                          </td>
                        )}
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-pre-line">{p.notes || '-'}</td>
                      </tr>
                    );
                  })}
                  {sortedForManifest.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-6 text-gray-500">لا يوجد معتمرين مسجلين بهذه الرحلة.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      </div>

      <div className="hidden print:block font-sans text-black bg-white p-8" dir="rtl">
        <table className="w-full text-right border-none align-middle mb-4">
          <tbody>
            <tr className="border-none">
              <td className="text-right border-none align-middle" style={{ width: '33%' }}>
                <h1 className="text-xl font-bold text-black">{settings.companyNameAr}</h1>
                <p className="text-xs uppercase tracking-wider text-gray-550" style={{ fontFamily: 'sans-serif' }}>{settings.companyNameEn}</p>
              </td>
              <td className="text-center border-none align-middle" style={{ width: '34%' }}>
                {settings.companyLogo ? (
                  <img src={settings.companyLogo} alt="Logo" className="max-h-16 max-w-[124px] object-contain inline-block" />
                ) : (
                  <div className="w-12 h-12 text-white rounded flex items-center justify-center font-bold text-xl inline-block" style={{ backgroundColor: settings.brandingColor }}>
                    {settings.companyNameEn ? settings.companyNameEn.charAt(0).toUpperCase() : 'M'}
                  </div>
                )}
              </td>
              <td className="text-left border-none align-middle text-xs text-gray-500" style={{ width: '33%' }}>
                <div>تاريخ المعاينة: {new Date().toLocaleDateString('ar-EG')}</div>
                <p className="mt-1">كود الرحلة: {activeTrip.tripCode}</p>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div className="text-center my-6">
          <h2 className="text-2xl font-bold border-b-2 border-black inline-block pb-1">حاصل استلام رحلة : {activeTrip.tripName}</h2>
        </div>

        <table className="w-full text-right text-sm border-collapse border border-gray-300">
           <thead>
             <tr className="bg-gray-100 text-black border-b border-gray-300 font-bold">
               <th className="border border-gray-300 px-3 py-2 text-center w-12 text-black">مسلسل</th>
               <th className="border border-gray-300 px-3 py-2 text-black text-right">الاسم</th>
               <th className="border border-gray-300 px-3 py-2 w-40 text-black text-right font-bold">المندوب</th>
                <th className="border border-gray-300 px-3 py-2 text-center w-36 text-black">نوع الغرفة</th>
                <th className="border border-gray-300 px-3 py-2 text-center w-24 text-black">رقم الغرفة</th>
                <th className="border border-gray-300 px-3 py-2 text-black text-right font-bold">ملاحظات</th>
             </tr>
           </thead>
           <tbody>
              {sortedForManifest.map((p, idx) => {
                 const showRoomCell = !isOmitted[p.id];
                 const spanNum = rowSpans[p.id] || 1;
                 return (
                    <tr key={p.id} className="border-b border-gray-300 font-medium">
                       <td className="border border-gray-300 px-3 py-2 text-center font-mono text-black font-bold">{idx + 1}</td>
                       <td className="border border-gray-300 px-3 py-2 text-black">
                         <div className="font-bold">{p.name}</div>
                         <div className="text-[10px] text-gray-550 mt-0.5">{p.gender} / {p.category}</div>
                       </td>
                       <td className="border border-gray-300 px-3 py-2 text-xs text-black">{getDelegateName(p.delegateId)}</td>
                        {showRoomCell && (
                           <td rowSpan={spanNum} className={`border border-gray-300 px-3 py-2 text-center text-xs font-bold align-middle text-black ${spanNum > 1 ? 'bg-gray-50' : ''}`}>
                           {p.roomType === 'عادي' ? '' : p.roomType}
                           </td>
                        )}
                        {showRoomCell && (
                           <td rowSpan={spanNum} className={`border border-gray-300 px-3 py-2 text-center text-xs font-mono align-middle text-black ${spanNum > 1 ? 'bg-gray-50' : ''}`}>
                            {p.roomNumber || '-'}
                            </td>
                         )}
                         <td className="border border-gray-300 px-3 py-2 text-xs text-black whitespace-pre-line">{p.notes || '-'}</td>
                      </tr>
                   );
                })}
                {sortedForManifest.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-6 text-gray-500">لا يوجد معتمرين مسجلين بهذه الرحلة.</td></tr>
               )}
           </tbody>
        </table>
      </div>
    </div>
  );
};
