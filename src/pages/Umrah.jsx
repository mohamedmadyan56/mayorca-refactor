import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, FileText, Trash2, Users, ArrowLeft, ArrowRight, AlertCircle, FileDown, Plane, Building2, Calendar } from 'lucide-react';
import { useData, normalizeArabic } from '../lib/store';
import { getToken } from '../lib/session';
import { exportToWord, buildExportHeader } from '../lib/exporter';
import { escapeHtml } from '../lib/helpers';
import { TripDashboard } from '../components/TripDashboard';
import { TripPilgrimsManager } from '../components/TripPilgrimsManager';
import { SearchableDelegateSelect } from '../components/SearchableDelegateSelect';
import { Can } from '../components/Can';
import { useAuth } from '../context/AuthContext';

export const Umrah = () => {
  const { isAdmin } = useAuth();
  const [trips, setTrips] = useData('trips', []);
  const [pilgrims, setPilgrims] = useData('pilgrims', []);
  const [groups, setGroups] = useData('groups', []);
  const [delegates] = useData('delegates', []);
  const [flightRoutes] = useData('flight-routes', []);
  const [contracts] = useData('contracts', []);
  const [settings] = useData('settings', {
    companyNameAr: 'مايوركا للسفر',
    companyNameEn: 'MAYORCA Travel',
    companyLogo: '',
    brandingColor: '#D90429',
    pinCode: '0000',
    exportFormat: 'PDF',
    enableNotifications: true
  });
  
  const [isAddingTrip, setIsAddingTrip] = useState(false);
  const [editingTripId, setEditingTripId] = useState(null);
  const [isAddingPilgrim, setIsAddingPilgrim] = useState(false);
  const [editingPilgrimId, setEditingPilgrimId] = useState(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('operations');
  const [mode, setMode] = useState('dashboard');
  const navigate = useNavigate();
  
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [viewingPilgrims, setViewingPilgrims] = useState(false);

  const getContractStats = (contract) => {
    const total = contract.totalRooms || 0;
    const manualUsed = contract.usedRoomsManual || 0;
    
    // Sum rooms reserved from trips, excluding the one currently being edited
    const tripReserved = trips
      .filter(t => t.id !== editingTripId)
      .reduce((sum, t) => {
        if (contract.city === 'مكة' && t.meccaContractId === contract.id) {
          return sum + (t.makkahRoomsCount || 0);
        }
        if (contract.city === 'المدينة' && t.medinaContractId === contract.id) {
          return sum + (t.medinaRoomsCount || 0);
        }
        return sum;
      }, 0);
      
    const used = manualUsed + tripReserved;
    const available = Math.max(0, total - used);
    const occupancyPercentage = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
    
    return {
      total,
      manualUsed,
      tripReserved,
      used,
      available,
      occupancyPercentage
    };
  };

  // Unassigned section state
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [newGroupForm, setNewGroupForm] = useState({ name: '', notes: '' });
  const [isAddingUnassignedPilgrim, setIsAddingUnassignedPilgrim] = useState(false);
  const [editingUnassignedPilgrimId, setEditingUnassignedPilgrimId] = useState(null);
  const [transferringPilgrimId, setTransferringPilgrimId] = useState(null);
  const [transferTargetTripId, setTransferTargetTripId] = useState('');
  const [extraHotelNames, setExtraHotelNames] = useState([]);
  const [addHotelInput, setAddHotelInput] = useState('');

  const [tripFormData, setTripFormData] = useState({ tripName: '', tripCode: '', travelDate: '', returnDate: '', flightRouteId: '', meccaContractId: '', medinaContractId: '', makkahRoomsCount: 0, medinaRoomsCount: 0, supervisorIds: [], status: 'مستقبلية', notes: '' });
  
  const initialPilgrim = { 
    name: '', gender: 'ذكر', category: 'بالغ', delegateId: '', roomType: 'عادي', roomNumber: '',
    passportType: 'لم يتم الاستلام', hasImage: 'لا', visaStatus: 'مطلوب', visaType: '', travelPermit: 'قيد التنفيذ', 
    barcodeStatus: 'مطلوب', flightTicket: 'مع الرحلة', idCardStatus: 'غير تم', notes: '', phone: '', passportNumber: '',
    hotelNames: []
  };

  const [pilgrimFormData, setPilgrimFormData] = useState(initialPilgrim);
  const [unassignedPilgrimForm, setUnassignedPilgrimForm] = useState(initialPilgrim);
  const [supervisorSearch, setSupervisorSearch] = useState('');
  const [showHotelExport, setShowHotelExport] = useState(null);
  const hotelExportRef = useRef(null);
  const [showGroupHotelExport, setShowGroupHotelExport] = useState(null);
  const groupHotelExportRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (hotelExportRef.current && !hotelExportRef.current.contains(e.target)) {
        setShowHotelExport(null);
      }
      if (groupHotelExportRef.current && !groupHotelExportRef.current.contains(e.target)) {
        setShowGroupHotelExport(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const tripRef = useRef(null);

  const handleAddTrip = async (e) => {
    e.preventDefault();
    if (!tripFormData.tripName) return;
    
    const code = tripFormData.tripCode || `T-${Date.now().toString().slice(-4)}`;
    
    if (editingTripId) {
      const changes = {
        tripName: tripFormData.tripName || '',
        tripCode: tripFormData.tripCode || '',
        travelDate: tripFormData.travelDate || '',
        returnDate: tripFormData.returnDate || '',
        flightRouteId: tripFormData.flightRouteId || '',
        meccaContractId: tripFormData.meccaContractId || '',
        medinaContractId: tripFormData.medinaContractId || '',
        makkahRoomsCount: tripFormData.makkahRoomsCount || 0,
        medinaRoomsCount: tripFormData.medinaRoomsCount || 0,
        supervisorIds: tripFormData.supervisorIds || [],
        status: tripFormData.status || 'مستقبلية',
        notes: tripFormData.notes || ''
      };
      const token = getToken();
      const res = await fetch(`/api/trips/${editingTripId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(changes) });
      const json = await res.json();
      if (json.success) setTrips(prev => prev.map(t => (t._id || t.id) === editingTripId ? json.data : t));
    } else {
      const newTrip = {
        tripName: tripFormData.tripName,
        tripCode: code,
        travelDate: tripFormData.travelDate || '',
        returnDate: tripFormData.returnDate || '',
        flightRouteId: tripFormData.flightRouteId || '',
        meccaContractId: tripFormData.meccaContractId || '',
        medinaContractId: tripFormData.medinaContractId || '',
        makkahRoomsCount: tripFormData.makkahRoomsCount || 0,
        medinaRoomsCount: tripFormData.medinaRoomsCount || 0,
        supervisorIds: tripFormData.supervisorIds || [],
        status: tripFormData.status || 'مستقبلية',
        notes: tripFormData.notes || ''
      };
      const token = getToken();
      const res = await fetch('/api/trips', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(newTrip) });
      const json = await res.json();
      if (json.success) setTrips(prev => [...prev, json.data]);
    }
    
    setIsAddingTrip(false);
    setEditingTripId(null);
    setTripFormData({ tripName: '', tripCode: '', travelDate: '', returnDate: '', flightRouteId: '', meccaContractId: '', medinaContractId: '', makkahRoomsCount: 0, medinaRoomsCount: 0, supervisorIds: [], status: 'مستقبلية', notes: '' });
  };

  const handleEditTrip = (trip) => {
    setTripFormData({
      ...trip,
      notes: trip.notes || '',
      flightRouteId: trip.flightRouteId || '',
      meccaContractId: trip.meccaContractId || '',
      medinaContractId: trip.medinaContractId || '',
      makkahRoomsCount: trip.makkahRoomsCount || 0,
      medinaRoomsCount: trip.medinaRoomsCount || 0,
      supervisorIds: trip.supervisorIds || [],
      tripCode: trip.tripCode || '',
      tripName: trip.tripName || '',
      travelDate: trip.travelDate || '',
      returnDate: trip.returnDate || ''
    });
    setEditingTripId(trip.id);
    setIsAddingTrip(true);
  };

  const handleDeleteTrip = async (id) => {
    if(confirm('هل أنت متأكد من حذف هذه الرحلة؟ لا يمكن التراجع عن هذا الإجراء!')) {
      const token = getToken();
      await fetch(`/api/trips/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setTrips(prev => prev.filter(t => (t._id || t.id) !== id));
      const pilgrimsToDelete = pilgrims.filter(p => p.tripId === id);
      for (const p of pilgrimsToDelete) {
        await fetch(`/api/pilgrims/${p._id || p.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      }
      setPilgrims(prev => prev.filter(p => p.tripId !== id));
      if (selectedTripId === id) setSelectedTripId(null);
    }
  };

  const getPilgrimCount = (tripId) => pilgrims.filter(p => p.tripId === tripId && p.category !== 'رضيع').length;
  
  const searchNormalized = normalizeArabic(search);
  const filteredTrips = trips.filter(t => 
    normalizeArabic(t.tripName).includes(searchNormalized) || 
    (t.tripCode && t.tripCode.includes(search))
  ).sort((a, b) => {
    const dateA = new Date(a.travelDate || 0).getTime();
    const dateB = new Date(b.travelDate || 0).getTime();
    if (dateA !== dateB) return dateA - dateB;
    return a.id.localeCompare(b.id);
  });
  
  const isPilgrimReady = (p) => {
    const passportOk = p.passportType === 'أصل' || p.passportType === 'صورة';
    const visaOk = p.visaStatus === 'غير مطلوب' || p.visaStatus === 'تم';
    const barcodeOk = p.category === 'رضيع' || p.barcodeStatus === 'غير مطلوب' || p.barcodeStatus === 'تم';
    const permitOk = p.gender === 'أنثى' || p.travelPermit === 'غير مطلوب' || p.travelPermit === 'تم';
    const idOk = p.idCardStatus === 'تم';
    return passportOk && visaOk && barcodeOk && permitOk && idOk;
  };

  const activeTrip = selectedTripId ? trips.find(t => t.id === selectedTripId) : null;
  const tripPilgrims = activeTrip ? pilgrims.filter(p => p.tripId === activeTrip.id) : [];

  const getDelegateName = (id) => {
    if (!id) return 'مستقل';
    const d = delegates.find(d => d.id === id);
    return d ? d.nameAr : 'مستقل';
  };

  const filteredPilgrims = tripPilgrims.filter(p => {
    const isReady = isPilgrimReady(p);
    const delName = getDelegateName(p.delegateId);
    
    return normalizeArabic(p.name).includes(searchNormalized) ||
           normalizeArabic(p.passportType).includes(searchNormalized) ||
           normalizeArabic(p.visaType || '').includes(searchNormalized) ||
           normalizeArabic(p.visaStatus).includes(searchNormalized) ||
           normalizeArabic(delName).includes(searchNormalized) ||
           (searchNormalized === 'جاهز للتوزيع' && isReady) ||
           (searchNormalized === 'جاهز' && isReady);
  });

  const toggleSupervisor = (delId) => {
    const current = tripFormData.supervisorIds || [];
    if (current.includes(delId)) {
       setTripFormData({...tripFormData, supervisorIds: current.filter(id => id !== delId)});
    } else {
       setTripFormData({...tripFormData, supervisorIds: [...current, delId]});
    }
  };

  const getAlerts = (p) => {
    let alerts = [];
    if (p.passportType !== 'أصل' && p.passportType !== 'صورة') alerts.push('جواز السفر ناقص');
    if (p.visaStatus === 'مطلوب') alerts.push('تأشيرة مطلوبة');
    if (p.gender === 'ذكر' && (!p.travelPermit || p.travelPermit === 'قيد التنفيذ')) alerts.push('تصريح السفر معلق');
    if (p.category !== 'رضيع' && p.barcodeStatus === 'مطلوب') alerts.push('باركود مطلوب');
    if (p.idCardStatus === 'غير تم') alerts.push('كارنيه ناقص');
    return alerts;
  };

  const uniqueHotelNames = [...new Set(contracts.map(c => c.hotelName).filter(Boolean))];
  const allHotelNames = [...new Set([...uniqueHotelNames, ...extraHotelNames])];

  const handleUmrahTripsExport = async (format) => {
    setShowExportMenu(null);
    const allPilgrims = pilgrims || [];
    const tripMap = {};
    trips.forEach(t => { tripMap[t.id] = t; });

    const rows = allPilgrims.map((p, idx) => {
      const del = delegates.find(d => d.id === p.delegateId);
      const trip = tripMap[p.tripId];
      return {
        idx: idx + 1,
        name: p.name,
        delegate: del?.nameAr || 'مستقل',
        roomType: p.roomType || '-',
        roomNum: p.roomNumber || '',
        notes: p.notes || '-',
        gender: p.gender,
        category: p.category,
        tripName: trip?.tripName || '',
      };
    });

    const total = rows.length;
    const males = rows.filter(r => r.gender === 'ذكر').length;
    const females = rows.filter(r => r.gender === 'أنثى').length;
    const adults = rows.filter(r => r.category === 'بالغ').length;
    const children = rows.filter(r => r.category === 'طفل' || r.category === 'رضيع').length;

    if (format === 'word') {
      let html = `<div dir="rtl" style="font-family:Arial,sans-serif;padding:16px">
        ${buildExportHeader(settings, 'كشف رحلات العمرة')}
        <table style="width:100%;border-collapse:collapse;font-size:13px;border:2px solid #000">
          <thead>
            <tr style="background:#152238;color:#fff">
              <th style="border:2px solid #000;padding:8px;text-align:center;width:40px">م</th>
              <th style="border:2px solid #000;padding:8px;text-align:right">الاسم</th>
              <th style="border:2px solid #000;padding:8px;text-align:right">الرحلة</th>
              <th style="border:2px solid #000;padding:8px;text-align:right">المندوب</th>
              <th style="border:2px solid #000;padding:8px;text-align:center">نوع الغرفة</th>
              <th style="border:2px solid #000;padding:8px;text-align:right">ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td style="border:1px solid #000;padding:6px;text-align:center">${r.idx}</td>
                <td style="border:1px solid #000;padding:6px;font-weight:bold">${r.name}</td>
                <td style="border:1px solid #000;padding:6px">${r.tripName}</td>
                <td style="border:1px solid #000;padding:6px">${r.delegate}</td>
                <td style="border:1px solid #000;padding:6px;text-align:center">${r.roomType}${r.roomNum ? ' ('+r.roomNum+')' : ''}</td>
                <td style="border:1px solid #000;padding:6px">${r.notes}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="margin-top:20px;padding:12px;border:2px solid #000;background:#f5f5f5;font-size:13px">
          <strong>إحصائيات:</strong><br/>
          العدد الكلي: ${total} | الذكور: ${males} | الإناث: ${females} | البالغين: ${adults} | الأطفال: ${children}
        </div>
      </div>`;
      await exportToWord('كشف_رحلات_العمرة', 'كشف رحلات العمرة', html, settings);
    } else if (format === 'excel') {
      const ExcelJS = (await import('exceljs')).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('كشف رحلات العمرة');
      ws.views = [{ showGridLines: false, rightToLeft: true }];
      ws.mergeCells(1, 1, 1, 6);
      ws.getCell(1, 1).value = settings.companyNameAr || 'مايوركا للسياحة';
      ws.getCell(1, 1).font = { name: 'Arial', size: 16, bold: true };
      ws.getCell(1, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(2, 1, 2, 6);
      ws.getCell(2, 1).value = 'كشف رحلات العمرة';
      ws.getCell(2, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFD90429' } };
      ws.getCell(2, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(3, 1, 3, 6);
      ws.getCell(3, 1).value = new Date().toLocaleDateString('ar-EG');
      ws.getCell(3, 1).font = { name: 'Arial', size: 10 };
      ws.getCell(3, 1).alignment = { horizontal: 'center' };
      const hr = ws.getRow(5);
      ['م', 'الاسم', 'الرحلة', 'المندوب', 'نوع الغرفة', 'ملاحظات'].forEach((h, i) => {
        const cell = hr.getCell(i + 1);
        cell.value = h;
        cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152238' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });
      rows.forEach((r, idx) => {
        const row = ws.getRow(6 + idx);
        [r.idx, r.name, r.tripName, r.delegate, r.roomType + (r.roomNum ? ' ('+r.roomNum+')' : ''), r.notes].forEach((v, ci) => {
          const cell = row.getCell(ci + 1);
          cell.value = v;
          cell.font = { name: 'Arial', size: 10 };
          cell.alignment = { horizontal: ci === 0 || ci === 4 ? 'center' : 'right', vertical: 'middle' };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        });
      });
      const sumRow = ws.getRow(6 + rows.length);
      ws.mergeCells(sumRow.row, 1, sumRow.row, 3);
      sumRow.getCell(1).value = `الإجمالي: ${total} | ذكور: ${males} | إناث: ${females} | بالغين: ${adults} | أطفال: ${children}`;
      sumRow.getCell(1).font = { name: 'Arial', size: 11, bold: true };
      ws.columns = [{ width: 6 }, { width: 28 }, { width: 20 }, { width: 16 }, { width: 16 }, { width: 20 }];
      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'كشف_رحلات_العمرة.xlsx';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    } else if (format === 'pdf') {
      let html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>كشف رحلات العمرة</title><style>@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}body{font-family:Arial,sans-serif;padding:20px;margin:0}table{width:100%;border-collapse:collapse;border:2px solid #000}th{background:#152238;color:#fff;border:2px solid #000;padding:8px}td{border:1px solid #000;padding:6px}.stats{border:2px solid #000;background:#f5f5f5;padding:12px;margin-top:20px;font-size:13px}</style></head><body>
        ${buildExportHeader(settings, 'كشف رحلات العمرة')}
        <table><thead><tr>
          <th style="width:40px">م</th><th>الاسم</th><th>الرحلة</th><th>المندوب</th><th>نوع الغرفة</th><th>ملاحظات</th>
        </tr></thead><tbody>
          ${rows.map(r => `<tr><td style="text-align:center">${r.idx}</td><td style="font-weight:bold">${r.name}</td><td>${r.tripName}</td><td>${r.delegate}</td><td style="text-align:center">${r.roomType}${r.roomNum ? ' ('+r.roomNum+')' : ''}</td><td>${r.notes}</td></tr>`).join('')}
        </tbody></table>
        <div class="stats"><strong>إحصائيات:</strong><br/>العدد الكلي: ${total} | الذكور: ${males} | الإناث: ${females} | البالغين: ${adults} | الأطفال: ${children}</div>
      </body></html>`;
      const w = window.open('', '_blank');
      if (w) { w.document.write(html); w.document.close(); w.focus(); setTimeout(() => w.print(), 400); }
    }
  };

  const handleUmrahHousingExport = async (format) => {
    setShowExportMenu(null);
    const allPilgrims = pilgrims || [];
    const rooms = {};
    allPilgrims.forEach(p => {
      if (p.roomNumber) {
        if (!rooms[p.roomNumber]) rooms[p.roomNumber] = [];
        rooms[p.roomNumber].push(p);
      }
    });

    const roomEntries = Object.entries(rooms).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
    const roomTypeNames = { 1: 'فردي', 2: 'ثنائي', 3: 'ثلاثي', 4: 'رباعي', 5: 'خماسي' };
    const getRoomTypeName = (count) => roomTypeNames[count] || 'سداسي';

    if (format === 'word') {
      let cardsHtml = '';
      roomEntries.forEach(([roomNum, pilgrims]) => {
        const type = getRoomTypeName(pilgrims.length);
        cardsHtml += `<div style="border:2px solid #000;border-radius:6px;margin:8px;display:inline-block;width:250px;vertical-align:top;overflow:hidden">
          <div style="background:#152238;color:#fff;padding:8px 12px;display:flex;justify-content:space-between;font-weight:bold;font-size:13px">
            <span>غرفة: ${roomNum}</span><span>${type}</span>
          </div>
          <div style="padding:0">
            ${pilgrims.map((p, i) => `
              <div style="display:flex;align-items:center;padding:5px 10px;border-bottom:1px solid #ddd;font-size:12px">
                <span style="width:25px;text-align:center;color:#999;font-weight:bold">${i+1}-</span>
                <span style="flex:1">${p.name}</span>
              </div>
            `).join('')}
          </div>
        </div>`;
      });
      const html = `<div dir="rtl" style="font-family:Arial,sans-serif;padding:16px">
        ${buildExportHeader(settings, 'كشف التسكين للعمرة')}
        <div style="text-align:center;margin:20px 0"><h2 style="font-size:18px;border-bottom:2px solid #000;display:inline-block;padding-bottom:4px">كشف التسكين للعمرة</h2></div>
        <div style="display:flex;flex-wrap:wrap;justify-content:flex-start;gap:0">${cardsHtml}</div>
      </div>`;
      await exportToWord('كشف_التسكين_للعمرة', 'كشف التسكين للعمرة', html, settings);
    } else if (format === 'excel') {
      const ExcelJS = (await import('exceljs')).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('كشف التسكين');
      ws.views = [{ showGridLines: false, rightToLeft: true }];
      ws.mergeCells(1, 1, 1, 4);
      ws.getCell(1, 1).value = settings.companyNameAr || 'مايوركا للسياحة';
      ws.getCell(1, 1).font = { name: 'Arial', size: 16, bold: true };
      ws.getCell(1, 1).alignment = { horizontal: 'center' };
      ws.mergeCells(2, 1, 2, 4);
      ws.getCell(2, 1).value = 'كشف التسكين للعمرة';
      ws.getCell(2, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFD90429' } };
      ws.getCell(2, 1).alignment = { horizontal: 'center' };
      let rowIdx = 4;
      roomEntries.forEach(([roomNum, pilgrims]) => {
        const type = getRoomTypeName(pilgrims.length);
        ws.mergeCells(rowIdx, 1, rowIdx, 4);
        ws.getCell(rowIdx, 1).value = `غرفة: ${roomNum} - ${type}`;
        ws.getCell(rowIdx, 1).font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
        ws.getCell(rowIdx, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152238' } };
        ws.getCell(rowIdx, 1).alignment = { horizontal: 'center' };
        rowIdx++;
        pilgrims.forEach((p, i) => {
          ws.getCell(rowIdx, 1).value = i + 1;
          ws.getCell(rowIdx, 2).value = '';
          ws.mergeCells(rowIdx, 2, rowIdx, 4);
          ws.getCell(rowIdx, 2).value = p.name;
          ws.getCell(rowIdx, 2).font = { name: 'Arial', size: 10 };
          rowIdx++;
        });
        rowIdx++;
      });
      ws.columns = [{ width: 6 }, { width: 30 }, { width: 20 }, { width: 20 }];
      const buf = await wb.xlsx.writeBuffer();
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'كشف_التسكين_للعمرة.xlsx';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    } else if (format === 'pdf') {
      let cardsHtml = '';
      roomEntries.forEach(([roomNum, pilgrims]) => {
        const type = getRoomTypeName(pilgrims.length);
        cardsHtml += `<div style="border:2px solid #000;border-radius:6px;margin:6px;display:inline-block;min-width:220px;vertical-align:top;overflow:hidden">
          <div style="background:#152238;color:#fff;padding:8px 12px;display:flex;justify-content:space-between;font-weight:bold;font-size:13px">
            <span>غرفة: ${roomNum}</span><span style="color:#ff6b6b">${type}</span>
          </div>
          <div style="padding:0">
            ${pilgrims.map((p, i) => `<div style="display:flex;align-items:center;padding:5px 10px;border-bottom:1px solid #ddd;font-size:12px"><span style="width:25px;text-align:center;color:#999;font-weight:bold">${i+1}-</span><span style="flex:1">${p.name}</span></div>`).join('')}
          </div>
        </div>`;
      });
      const html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>كشف التسكين للعمرة</title><style>@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}body{font-family:Arial,sans-serif;padding:20px;margin:0}.cards{display:flex;flex-wrap:wrap;justify-content:flex-start}</style></head><body>${buildExportHeader(settings, 'كشف التسكين للعمرة')}<div style="text-align:center;margin:20px 0"><h2 style="font-size:18px;border-bottom:2px solid #000;display:inline-block;padding-bottom:4px">كشف التسكين للعمرة</h2></div><div class="cards">${cardsHtml}</div></body></html>`;
      const w = window.open('', '_blank');
      if (w) { w.document.write(html); w.document.close(); w.focus(); setTimeout(() => w.print(), 400); }
    }
  };

  const [showExportMenu, setShowExportMenu] = useState(null);

  const handleHotelExport = async (format, groupId) => {
    setShowHotelExport(null);
    setShowGroupHotelExport(null);
    const hotels = uniqueHotelNames;
    if (hotels.length === 0) { alert('لا توجد فنادق متاحة في العقود.'); return; }

    const delegateDelegates = delegates || [];
    const map = {};
    delegateDelegates.forEach(d => {
      map[d.id] = { name: d.nameAr, code: d.code || '-', hotels: {}, total: 0 };
      hotels.forEach(h => { map[d.id].hotels[h] = 0; });
    });
    const indKey = '__ind__';
    map[indKey] = { name: 'مندوب / غير محدد', code: '-', hotels: {}, total: 0 };
    hotels.forEach(h => { map[indKey].hotels[h] = 0; });

    const sourcePilgrims = groupId ? (pilgrims || []).filter(p => p.groupId === groupId) : (pilgrims || []);
    sourcePilgrims.forEach(p => {
      const key = p.delegateId || indKey;
      if (!map[key]) {
        map[key] = { name: 'مندوب غير معروف', code: '-', hotels: {}, total: 0 };
        hotels.forEach(h => { map[key].hotels[h] = 0; });
      }
      (p.hotelNames || []).forEach(h => {
        if (hotels.includes(h)) { map[key].hotels[h]++; map[key].total++; }
      });
    });

    const rows = Object.entries(map).filter(([, v]) => v.total > 0).sort((a, b) => b[1].total - a[1].total);
    const colTotals = {};
    hotels.forEach(h => { colTotals[h] = 0; });
    let grand = 0;
    rows.forEach(([, v]) => { hotels.forEach(h => { colTotals[h] += v.hotels[h]; }); grand += v.total; });

    const colCount = 3 + hotels.length;
    const cB = '#000'; const cT = '#222'; const bgH = '#d9d9d9'; const bgE = '#f5f5f5'; const bgT = '#c9c9c9';

    const buildTableHTML = () => {
      let s = '<table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:12px">';
      s += '<thead><tr style="background:'+bgH+'">';
      s += '<th style="border:2px solid '+cB+';padding:6px 8px;text-align:center;width:40px">#</th>';
      s += '<th style="border:2px solid '+cB+';padding:6px 8px;text-align:right">اسم المندوب</th>';
      hotels.forEach(h => { s += '<th style="border:2px solid '+cB+';padding:6px 8px;text-align:center">'+escapeHtml(h)+'</th>'; });
      s += '<th style="border:2px solid '+cB+';padding:6px 8px;text-align:center">الإجمالي</th>';
      s += '</tr></thead><tbody>';
      rows.forEach(([, v], i) => {
        s += '<tr'+(v.name==='مندوب / غير محدد'?' style="background:'+bgE+';font-style:italic"':'')+'>';
        s += '<td style="border:2px solid '+cB+';padding:6px 8px;text-align:center">'+(i+1)+'</td>';
        s += '<td style="border:2px solid '+cB+';padding:6px 8px;font-weight:bold">'+escapeHtml(v.name)+'</td>';
        hotels.forEach(h => { s += '<td style="border:2px solid '+cB+';padding:6px 8px;text-align:center">'+v.hotels[h]+'</td>'; });
        s += '<td style="border:2px solid '+cB+';padding:6px 8px;text-align:center;font-weight:bold">'+v.total+'</td>';
        s += '</tr>';
      });
      s += '<tr style="background:'+bgT+';font-weight:bold"><td style="border:2px solid '+cB+';padding:6px 8px"></td>';
      s += '<td style="border:2px solid '+cB+';padding:6px 8px">الإجمالي</td>';
      hotels.forEach(h => { s += '<td style="border:2px solid '+cB+';padding:6px 8px;text-align:center">'+colTotals[h]+'</td>'; });
      s += '<td style="border:2px solid '+cB+';padding:6px 8px;text-align:center">'+grand+'</td>';
      s += '</tr></tbody></table>';
      return s;
    };

    if (format === 'word') {
      const h = '<div dir="rtl" style="font-family:Arial,sans-serif;padding:16px">';
      await exportToWord('Tawzee3-Fanadiq', 'توزيع الحجاج على الفنادق', h+buildExportHeader(settings, 'توزيع الفنادق')+buildTableHTML()+'</div>', settings);
    } else if (format === 'excel') {
      (async () => {
        const mod = await import('exceljs');
        const wb = new mod.default.Workbook();
        const ws = wb.addWorksheet('توزيع الفنادق');
        ws.views = [{ showGridLines: false, rightToLeft: true }];
        ws.mergeCells(1, 1, 1, colCount);
        ws.getCell(1, 1).value = settings.companyNameEn || 'MAYORCA';
        ws.getCell(1, 1).font = { name: 'Arial', size: 14, bold: true };
        ws.getCell(1, 1).alignment = { horizontal: 'center' };
        ws.mergeCells(2, 1, 2, colCount);
        ws.getCell(2, 1).value = settings.companyNameAr || 'مايوركا للسفر';
        ws.getCell(2, 1).font = { name: 'Arial', size: 14, bold: true };
        ws.getCell(2, 1).alignment = { horizontal: 'center' };
        ws.mergeCells(3, 1, 3, colCount);
        ws.getCell(3, 1).value = 'توزيع الفنادق';
        ws.getCell(3, 1).font = { name: 'Arial', size: 13, bold: true };
        ws.getCell(3, 1).alignment = { horizontal: 'center' };
        ws.mergeCells(4, 1, 4, colCount);
        ws.getCell(4, 1).value = new Date().toLocaleDateString('ar-EG');
        ws.getCell(4, 1).font = { name: 'Arial', size: 11 };
        ws.getCell(4, 1).alignment = { horizontal: 'center' };
        const hr = ws.getRow(6);
        hr.getCell(1).value = '#';
        hr.getCell(2).value = 'اسم المندوب';
        hotels.forEach((h, idx) => { hr.getCell(3 + idx).value = h; });
        hr.getCell(colCount).value = 'الإجمالي';
        for (let c = 1; c <= colCount; c++) {
          const cell = hr.getCell(c);
          cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF152238' } };
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        }
        rows.forEach(([, v], idx) => {
          const row = ws.getRow(7 + idx);
          row.getCell(1).value = idx + 1;
          row.getCell(2).value = v.name;
          hotels.forEach((h, hi) => { row.getCell(3 + hi).value = v.hotels[h]; });
          row.getCell(colCount).value = v.total;
          for (let c = 1; c <= colCount; c++) {
            row.getCell(c).border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
            row.getCell(c).alignment = { horizontal: c === 2 ? 'right' : 'center', vertical: 'middle' };
          }
        });
        ws.columns = [{ width: 6 }, { width: 24 }, ...hotels.map(() => ({ width: 16 })), { width: 10 }];
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'توزيع_الفنادق.xlsx';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      })();
    } else if (format === 'pdf') {
      const w = window.open('', '_blank');
      if (w) {
        w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>توزيع الفنادق</title><style>@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}body{font-family:Arial,sans-serif;padding:20px;margin:0}</style></head><body><div dir="rtl" style="font-family:Arial,sans-serif;padding:16px">'+buildExportHeader(settings, 'توزيع الفنادق')+buildTableHTML()+'</div></body></html>');
        w.document.close(); w.focus(); setTimeout(() => { w.print(); w.close(); }, 500);
      }
    }
  };

  if (mode === 'dashboard') {
    const activeTripsCount = trips.filter(t => t.status === 'نشطة').length;
    const futureTripsCount = trips.filter(t => t.status === 'مستقبلية').length;
    const completedTripsCount = trips.filter(t => t.status === 'مكتملة').length;
    
    const supervisorIdsSet = new Set();
    trips.forEach(t => t.supervisorIds?.forEach(id => supervisorIdsSet.add(id)));
    const linkedSupervisorsCount = supervisorIdsSet.size;

    return (
      <div className="space-y-8 text-white h-full flex flex-col pt-4">
        <div>
          <h2 className="text-3xl font-bold">لوحة القيادة الرئيسية</h2>
          <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">نظرة شاملة على جميع الرحلات والحجاج</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-gray-400 text-xs mb-1">إجمالي الرحلات</span>
            <span className="text-2xl font-bold">{trips.length}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-yellow-400 text-xs mb-1">الرحلات النشطة</span>
            <span className="text-2xl font-bold">{activeTripsCount}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-blue-400 text-xs mb-1">الرحلات المستقبلية</span>
            <span className="text-2xl font-bold">{futureTripsCount}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-green-400 text-xs mb-1">الرحلات المكتملة</span>
            <span className="text-2xl font-bold">{completedTripsCount}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-[var(--color-secondary)] text-xs mb-1">إجمالي الحجاج</span>
            <span className="text-2xl font-bold">{pilgrims.length}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-purple-400 text-xs mb-1">إجمالي المشرفين</span>
            <span className="text-2xl font-bold">{linkedSupervisorsCount}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 flex-1 min-h-0">
          <div className="card-gradient rounded-3xl p-8 border border-white/5 shadow-2xl flex flex-col items-center justify-center text-center gap-4 transition hover:border-[var(--color-secondary)]/50">
            <div className="w-16 h-16 bg-[#152238] rounded-2xl flex items-center justify-center text-[var(--color-secondary)] border border-white/10">
              <Users size={32} />
            </div>
            <div>
              <h3 className="font-bold text-2xl mb-2">إدارة الرحلات</h3>
              <p className="text-sm text-gray-400">إدارة كافة الرحلات التشغيلية والحجاج المسجلين</p>
            </div>
            <button type="button" onClick={() => setMode('operations')} className="mt-4 px-8 py-3 bg-[var(--color-secondary)] text-[#0A192F] font-bold rounded-xl hover:brightness-110 active:brightness-90 transition w-full">
              دخول
            </button>
          </div>

          <div className="card-gradient rounded-3xl p-8 border border-white/5 shadow-2xl flex flex-col items-center justify-center text-center gap-4 transition hover:border-[var(--color-secondary)]/50">
            <div className="w-16 h-16 bg-[#152238] rounded-2xl flex items-center justify-center text-[var(--color-secondary)] border border-white/10">
              <Users size={32} className="text-red-400" />
            </div>
            <div>
              <h3 className="font-bold text-2xl mb-2">سجل المعتمرين بدون رحلة</h3>
              <p className="text-sm text-gray-400">إدارة المعتمرين الذين لم يتم توزيعهم على رحلات</p>
            </div>
            <button type="button" onClick={() => setMode('unassigned')} className="mt-4 px-8 py-3 bg-[var(--color-secondary)] text-[#0A192F] font-bold rounded-xl hover:brightness-110 active:brightness-90 transition w-full">
              دخول
            </button>
          </div>

          <div className="card-gradient rounded-3xl p-8 border border-white/5 shadow-2xl flex flex-col items-center justify-center text-center gap-4 transition hover:border-[var(--color-secondary)]/50">
            <div className="w-16 h-16 bg-[#152238] rounded-2xl flex items-center justify-center text-[var(--color-secondary)] border border-white/10">
              <Plane size={32} />
            </div>
            <div>
              <h3 className="font-bold text-2xl mb-2">ادارة الطيران</h3>
              <p className="text-sm text-gray-400">إدارة مسارات رحلات الطيران والمواعيد</p>
            </div>
            <button type="button" onClick={() => navigate('/flight-routes')} className="mt-4 px-8 py-3 bg-[var(--color-secondary)] text-[#0A192F] font-bold rounded-xl hover:brightness-110 active:brightness-90 transition w-full">
              دخول
            </button>
          </div>

          <div className="card-gradient rounded-3xl p-8 border border-white/5 shadow-2xl flex flex-col items-center justify-center text-center gap-4 transition hover:border-[var(--color-secondary)]/50">
            <div className="w-16 h-16 bg-[#152238] rounded-2xl flex items-center justify-center text-[var(--color-secondary)] border border-white/10">
              <Building2 size={32} />
            </div>
            <div>
              <h3 className="font-bold text-2xl mb-2">عقود الاتفاقيات</h3>
              <p className="text-sm text-gray-400">إدارة عقود الفنادق ووحدات السكن</p>
            </div>
            <button type="button" onClick={() => navigate('/contracts')} className="mt-4 px-8 py-3 bg-[var(--color-secondary)] text-[#0A192F] font-bold rounded-xl hover:brightness-110 active:brightness-90 transition w-full">
              دخول
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'unassigned') {
    // 1. Calculate isolated statistics for ALL unassigned pilgrims
    const unassignedPilgrimsList = pilgrims.filter(p => p.groupId);
    const unassignedTotal = unassignedPilgrimsList.length;
    const unassignedMen = unassignedPilgrimsList.filter(p => p.gender === 'ذكر').length;
    const unassignedWomen = unassignedPilgrimsList.filter(p => p.gender === 'أنثى' || p.gender === 'أنثى' || p.gender === 'أنثى').length;
    const unassignedChildren = unassignedPilgrimsList.filter(p => p.category === 'طفل' || p.category === 'طفل').length;
    const unassignedInfants = unassignedPilgrimsList.filter(p => p.category === 'رضيع' || p.category === 'رضيع').length;
    
    // Unique delegates represented
    const uniqueDelegates = new Set(unassignedPilgrimsList.map(p => p.delegateId).filter(Boolean));
    const unassignedDelegatesCount = uniqueDelegates.size;

    // Filtered by selected group
    const activeGroup = selectedGroupId ? groups.find(g => g.id === selectedGroupId) : null;
    const groupPilgrims = activeGroup ? pilgrims.filter(p => p.groupId === activeGroup.id) : [];
    
    // Group stats
    const groupTotal = groupPilgrims.length;
    const groupMen = groupPilgrims.filter(p => p.gender === 'ذكر').length;
    const groupWomen = groupPilgrims.filter(p => p.gender === 'أنثى' || p.gender === 'أنثى').length;
    const groupChildren = groupPilgrims.filter(p => p.category === 'طفل').length;
    const groupInfants = groupPilgrims.filter(p => p.category === 'رضيع').length;

    // Delegate Ranking
    const delegateCountsMap = new Map();
    groupPilgrims.forEach(p => {
      const dId = p.delegateId || 'independent';
      delegateCountsMap.set(dId, (delegateCountsMap.get(dId) || 0) + 1);
    });
    
    const rankedDelegates = Array.from(delegateCountsMap.entries()).map(([dId, count]) => {
      const delegateObj = delegates.find(d => d.id === dId);
      return {
        id: dId,
        name: delegateObj ? delegateObj.nameAr : 'مندوب / غير محدد',
        code: delegateObj ? delegateObj.code : '-',
        count
      };
    }).sort((a, b) => b.count - a.count);

    const handleAddGroup = async (e) => {
      e.preventDefault();
      if (!newGroupForm.name) return;
      try {
        const token = getToken();
        const res = await fetch('/api/groups', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ name: newGroupForm.name, notes: newGroupForm.notes || '' }) });
        const json = await res.json();
        if (json.success) setGroups(prev => [...prev, json.data]);
      } catch (err) {
        console.error('Failed to create group:', err);
        alert('فشل إنشاء المجموعة. تأكد من اتصال الخادم.');
      }
      setNewGroupForm({ name: '', notes: '' });
      setIsAddingGroup(false);
    };

    const handleDeleteGroup = async (groupId) => {
      if (window.confirm('هل أنت متأكد من حذف هذه المجموعة وجميع الحجاج المرتبطين بها؟')) {
        try {
          const token = getToken();
          await fetch(`/api/groups/${groupId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
          setGroups(prev => prev.filter(g => g.id !== groupId));
          if (selectedGroupId === groupId) {
            setSelectedGroupId(null);
          }
        } catch (err) {
          console.error('Failed to delete group:', err);
          alert('فشل حذف المجموعة. تأكد من اتصال الخادم.');
        }
      }
    };

    const handleSaveUnassignedPilgrim = async (e) => {
      e.preventDefault();
      if (!unassignedPilgrimForm.name) return;
      try {
      if (editingUnassignedPilgrimId) {
        const token = getToken();
        const res = await fetch(`/api/pilgrims/${editingUnassignedPilgrimId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(unassignedPilgrimForm) });
        const json = await res.json();
        if (json.success) setPilgrims(prev => prev.map(p => (p._id || p.id) === editingUnassignedPilgrimId ? json.data : p));
        setEditingUnassignedPilgrimId(null);
      } else {
      const newPilgrim = {
          tripId: '',
          groupId: selectedGroupId,
          name: unassignedPilgrimForm.name,
          gender: unassignedPilgrimForm.gender || 'ذكر',
          category: unassignedPilgrimForm.category || 'بالغ',
          delegateId: unassignedPilgrimForm.delegateId || '',
          roomType: unassignedPilgrimForm.roomType || 'عادي',
          roomNumber: unassignedPilgrimForm.roomNumber || '',
          passportType: unassignedPilgrimForm.passportType || 'لم يتم الاستلام',
          hasImage: unassignedPilgrimForm.hasImage || 'لا',
          visaStatus: unassignedPilgrimForm.visaStatus || 'مطلوب',
          visaType: unassignedPilgrimForm.visaType || '',
          travelPermit: unassignedPilgrimForm.travelPermit || 'قيد التنفيذ',
          barcodeStatus: unassignedPilgrimForm.barcodeStatus || 'مطلوب',
          flightTicket: unassignedPilgrimForm.flightTicket || 'مع الرحلة',
          idCardStatus: unassignedPilgrimForm.idCardStatus || 'غير تم',
          notes: unassignedPilgrimForm.notes || '',
          phone: unassignedPilgrimForm.phone || '',
          passportNumber: unassignedPilgrimForm.passportNumber || '',
          hotelNames: unassignedPilgrimForm.hotelNames || []
        };
        const token = getToken();
        const res = await fetch('/api/pilgrims', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(newPilgrim) });
        const json = await res.json();
        if (json.success) setPilgrims(prev => [...prev, json.data]);
      }
      } catch (err) {
        console.error('Failed to save pilgrim:', err);
        alert('فشل حفظ بيانات الحاج. تأكد من اتصال الخادم.');
      }

      setUnassignedPilgrimForm(initialPilgrim);
      setIsAddingUnassignedPilgrim(false);
    };

    const handleEditUnassignedPilgrim = (p) => {
      setUnassignedPilgrimForm(p);
      setEditingUnassignedPilgrimId(p.id);
      setIsAddingUnassignedPilgrim(true);
    };

    const handleDeleteUnassignedPilgrim = async (pilgrimId) => {
      if (window.confirm('هل أنت متأكد من حذف هذا الحاج؟')) {
        try {
          const token = getToken();
          await fetch(`/api/pilgrims/${pilgrimId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
          setPilgrims(prev => prev.filter(p => (p._id || p.id) !== pilgrimId));
        } catch (err) {
          console.error('Failed to delete pilgrim:', err);
          alert('فشل حذف الحاج. تأكد من اتصال الخادم.');
        }
      }
    };

    const handleTransferPilgrim = async (pilgrimId) => {
      if (!transferTargetTripId) return;
      const originalPilgrim = pilgrims.find(p => p.id === pilgrimId);
      if (!originalPilgrim) return;

      const targetTrip = trips.find(t => t.id === transferTargetTripId);
      if (!targetTrip) return;

      const { _id, id, createdAt, updatedAt, ...originalData } = originalPilgrim;
      const clonedPilgrim = {
        ...originalData,
        tripId: transferTargetTripId,
        groupId: null,
      };

      try {
        const token = getToken();
        const res = await fetch('/api/pilgrims', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(clonedPilgrim) });
        const json = await res.json();
        if (json.success) setPilgrims(prev => [...prev, json.data]);
        setTransferringPilgrimId(null);
        setTransferTargetTripId('');
        alert(`تم نسخ الحاج "${originalPilgrim.name}" ونقله إلى الرحلة: ${targetTrip.tripName}. يرجى مراجعة البيانات في الرحلة الجديدة والتأكد من صحتها.`);
      } catch (err) {
        console.error('Failed to transfer pilgrim:', err);
        alert('فشل نقل الحاج. تأكد من اتصال الخادم.');
      }
    };

    return (
      <div className="space-y-6 text-white h-full flex flex-col pt-4 overflow-y-auto pr-1">
        {/* Header */}
        <div className="flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => { setMode('dashboard'); setSelectedGroupId(null); }} className="p-2 border border-white/10 rounded-lg hover:bg-white/5 transition text-gray-400 hover:text-white" title="العودة إلى لوحة القيادة">
              <ArrowLeft size={20} />
            </button>
          <div>
            <h2 className="text-2xl font-bold">المعتمرين غير الموزعين على رحلات</h2>
            <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">إدارة مجموعات المعتمرين وتوزيعهم على الرحلات التشغيلية</p>
          </div>
        </div>
        <div className="flex items-center gap-2 relative" ref={hotelExportRef}>
          {isAdmin && (
            <button type="button" onClick={() => setShowHotelExport(showHotelExport === 'hotel' ? null : 'hotel')} className="px-4 py-2 bg-[#1a2744] hover:bg-[#1f3050] border border-white/10 rounded-xl text-xs flex items-center gap-2 transition whitespace-nowrap">
              <FileDown size={16} /> تصدير توزيع الفنادق
            </button>
          )}
          {showHotelExport === 'hotel' && (
            <div className="absolute top-full left-0 mt-1 bg-[#1a2744] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 min-w-[140px]">
              <button type="button" onClick={() => handleHotelExport('word')} className="w-full text-right px-4 py-2.5 text-xs hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> Word</button>
              <button type="button" onClick={() => handleHotelExport('excel')} className="w-full text-right px-4 py-2.5 text-xs hover:bg-white/5 flex items-center gap-2 transition"><FileDown size={14} /> Excel</button>
              <button type="button" onClick={() => handleHotelExport('pdf')} className="w-full text-right px-4 py-2.5 text-xs hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> PDF</button>
            </div>
          )}
        </div>
      </div>

      {/* Global Isolated Stats Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-gray-400 text-xs mb-1 font-bold">إجمالي غير الموزعين</span>
            <span className="text-2xl font-bold text-white font-mono">{unassignedTotal}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-blue-400 text-xs mb-1 font-bold">ذكور</span>
            <span className="text-2xl font-bold text-blue-400 font-mono">{unassignedMen}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-pink-400 text-xs mb-1 font-bold">إناث</span>
            <span className="text-2xl font-bold text-pink-400 font-mono">{unassignedWomen}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-yellow-400 text-xs mb-1 font-bold">أطفال</span>
            <span className="text-2xl font-bold text-yellow-400 font-mono">{unassignedChildren}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-green-400 text-xs mb-1 font-bold">رضع</span>
            <span className="text-2xl font-bold text-green-400 font-mono">{unassignedInfants}</span>
          </div>
          <div className="bg-[#152238] border border-white/5 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
            <span className="text-purple-400 text-xs mb-1 font-bold">عدد المندوبين المسجلين</span>
            <span className="text-2xl font-bold text-purple-400 font-mono">{unassignedDelegatesCount}</span>
          </div>
        </div>

        {!activeGroup ? (
          /* Main Workspace - List of Groups */
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-[#C5A880]">إدارة المجموعات الغير موزعة</h3>
              {isAdmin && (
                <button type="button" 
                  onClick={() => setIsAddingGroup(!isAddingGroup)} 
                  className="flex items-center gap-2 bg-[#D90429] text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:brightness-110 active:brightness-90 transition">
                  <Plus size={18} />
                  <span>إضافة مجموعة جديدة للحجاج</span>
                </button>
              )}
            </div>

            {isAddingGroup && (
              <div className="bg-[#0A192F]/80 p-6 rounded-2xl border border-white/10 flex flex-col gap-4 shadow-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-[var(--color-secondary)] ml-1">اسم المجموعة *</label>
                    <input 
                      required 
                      type="text" 
                      placeholder="مثال: مجموعة حجاج شركة الأمل السياحية..." 
                      value={newGroupForm.name} 
                      onChange={e => setNewGroupForm({...newGroupForm, name: e.target.value})} 
                      className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" 
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-[var(--color-secondary)] ml-1">ملاحظات *</label>
                    <input 
                      required
                      type="text" 
                      placeholder="ملاحظات إضافية حول هذه المجموعة..." 
                      value={newGroupForm.notes} 
                      onChange={e => setNewGroupForm({...newGroupForm, notes: e.target.value})} 
                      className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" 
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end mt-2">
                  <button type="button" onClick={() => setIsAddingGroup(false)} className="bg-gray-600 text-white font-bold px-6 py-2 rounded-lg hover:brightness-110 active:brightness-90 transition">إلغاء</button>
                  {isAdmin && (
                    <button type="button" onClick={handleAddGroup} className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-6 py-2 rounded-lg hover:brightness-110 active:brightness-90 transition">إنشاء المجموعة</button>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groups.map(group => {
                const groupPilgrimsCount = pilgrims.filter(p => p.groupId === group.id).length;
                return (
                  <div key={group.id} className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl flex flex-col justify-between hover:border-[var(--color-secondary)]/50 transition">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-lg text-white">{group.name}</h4>
                        <span className="text-[10px] text-gray-500 font-mono">{group.createdAt}</span>
                      </div>
                      <p className="text-sm text-gray-400 min-h-[40px]">{group.notes}</p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">عدد الحجاج المسجلين:</span>
                        <span className="bg-[#C5A880]/10 text-[var(--color-secondary)] px-2.5 py-0.5 rounded-full font-bold font-mono">{groupPilgrimsCount}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-6 border-t border-white/5 pt-4">
                      <button type="button" onClick={() => setSelectedGroupId(group.id)} className="flex-1 bg-[var(--color-secondary)] text-[#0A192F] font-bold py-2 rounded-lg hover:brightness-110 active:brightness-90 transition text-sm text-center">
                        إدارة تفاصيل المجموعة
                      </button>
                      {isAdmin && (
                        <button type="button" onClick={() => handleDeleteGroup(group.id)} className="text-red-400 hover:text-white hover:bg-red-500/10 transition p-2 rounded-lg border border-red-500/10" title="حذف المجموعة">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {groups.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-500 bg-[#152238]/30 rounded-2xl border border-white/5">
                  لا توجد مجموعات حتى الآن. قم بإضافة مجموعة جديدة من الزر أعلاه.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Group Page with stats, delegate ranking, fixed pilgrim form, and pilgrim list */
          <div className="fixed inset-0 z-50 bg-[#0A192F] text-white flex flex-col w-full h-full overflow-hidden">
            {/* Fixed Top Section: Title & Form */}
            <div className="shrink-0 bg-[#0A192F] border-b border-white/10 p-4 md:p-6 shadow-md z-10 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-[#C5A880]">{activeGroup.name} (تفاصيل المجموعة)</h3>
                  <p className="text-xs text-gray-400 mt-1">تاريخ الإنشاء: {new Date(activeGroup.createdAt).toLocaleDateString('ar-EG')} | ملاحظات: {activeGroup.notes || 'بدون ملاحظات'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative" ref={groupHotelExportRef}>
                    {isAdmin && (
                      <button type="button" onClick={() => setShowGroupHotelExport(showGroupHotelExport === activeGroup.id ? null : activeGroup.id)} className="flex items-center gap-2 px-3 py-2 bg-[#1a2744] hover:bg-[#1f3050] border border-white/10 rounded-xl text-xs text-white transition whitespace-nowrap">
                        <FileDown size={16} /> تصدير توزيع الفنادق
                      </button>
                    )}
                    {showGroupHotelExport === activeGroup.id && (
                      <div className="absolute top-full left-0 mt-1 bg-[#1a2744] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 min-w-[140px]">
                        <button type="button" onClick={() => handleHotelExport('word', activeGroup.id)} className="flex items-center gap-2 w-full px-4 py-2 text-xs text-white hover:bg-white/10 transition text-right"><FileText size={14} /> Word</button>
                        <button type="button" onClick={() => handleHotelExport('excel', activeGroup.id)} className="flex items-center gap-2 w-full px-4 py-2 text-xs text-white hover:bg-white/10 transition text-right"><FileDown size={14} /> Excel</button>
                        <button type="button" onClick={() => handleHotelExport('pdf', activeGroup.id)} className="flex items-center gap-2 w-full px-4 py-2 text-xs text-white hover:bg-white/10 transition text-right"><FileText size={14} /> PDF</button>
                      </div>
                    )}
                  </div>
                  <button type="button" 
                    onClick={() => { setSelectedGroupId(null); setIsAddingUnassignedPilgrim(false); }} 
                    className="text-gray-400 hover:text-white transition bg-white/5 hover:bg-white/10 rounded-full p-2"
                    title="العودة إلى قائمة المجموعات"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                </div>
              </div>

              {/* Form is always visible, fixed at top */}
              <div className="bg-[#152238]/60 p-3 rounded-xl border border-white/5 flex flex-col gap-2">
                <div className="flex justify-between items-center border-b border-white/5 pb-1">
                  <h4 className="font-bold text-sm text-gray-300">
                    {editingUnassignedPilgrimId ? 'تعديل بيانات الحاج' : 'إضافة حاج جديد للمجموعة الحالية'}
                  </h4>
                  {editingUnassignedPilgrimId && (
                    <button type="button" onClick={() => { setEditingUnassignedPilgrimId(null); setUnassignedPilgrimForm(initialPilgrim); }} className="text-xs text-red-400 hover:underline">
                      إلغاء التعديل
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2 items-end">
                  <div className="col-span-2">
                    <label className="text-[10px] text-gray-400 mb-0.5 block">الاسم</label>
                    <input required type="text" placeholder="أدخل اسم الحاج الرباعي" value={unassignedPilgrimForm.name || ''} onChange={e => setUnassignedPilgrimForm({...unassignedPilgrimForm, name: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs" />
                  </div>
                  
                  <div>
                    <label className="text-[10px] text-gray-400 mb-0.5 block">الجنس</label>
                    <select value={unassignedPilgrimForm.gender || 'ذكر'} onChange={e => setUnassignedPilgrimForm({...unassignedPilgrimForm, gender: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                      <option value="ذكر">ذكر</option>
                      <option value="أنثى">أنثى</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="text-[10px] text-gray-400 mb-0.5 block">الفئة</label>
                    <select value={unassignedPilgrimForm.category || 'بالغ'} onChange={e => setUnassignedPilgrimForm({...unassignedPilgrimForm, category: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs">
                      <option value="بالغ">بالغ</option>
                      <option value="طفل">طفل</option>
                      <option value="رضيع">رضيع</option>
                    </select>
                  </div>
                  
                  <div className="col-span-2">
                    <label className="text-[10px] text-[var(--color-secondary)] mb-0.5 block">المندوب</label>
                    <SearchableDelegateSelect delegates={delegates} value={unassignedPilgrimForm.delegateId || ''} onChange={val => setUnassignedPilgrimForm({...unassignedPilgrimForm, delegateId: val})} />
                  </div>
                  
                  <div className="col-span-2">
                    <label className="text-[10px] text-gray-400 mb-0.5 block">الفنادق</label>
                    <div className="flex flex-col bg-[#0A192F] border border-white/10 rounded-lg p-2 gap-2">
                      <div className="flex flex-wrap gap-2 max-h-16 overflow-y-auto">
                        {allHotelNames.map(h => (
                          <label key={h} className="flex items-center gap-1.5 text-xs cursor-pointer text-white hover:text-[var(--color-secondary)] transition-colors">
                            <input type="checkbox" checked={unassignedPilgrimForm.hotelNames?.includes(h)} onChange={() => {
                              const current = unassignedPilgrimForm.hotelNames || [];
                              const updated = current.includes(h) ? current.filter(x => x !== h) : [...current, h];
                              setUnassignedPilgrimForm({...unassignedPilgrimForm, hotelNames: updated});
                            }} className="rounded border-white/20 accent-[var(--color-secondary)]" />
                            {h}
                          </label>
                        ))}
                        {allHotelNames.length === 0 && <span className="text-xs text-gray-500">لا توجد فنادق. أضف فندقاً جديداً:</span>}
                      </div>
                      <div className="flex gap-1">
                        <input type="text" placeholder="اسم فندق جديد" value={addHotelInput} onChange={e => setAddHotelInput(e.target.value)} className="flex-1 bg-[#152238] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-[var(--color-secondary)] placeholder-gray-500" />
                        <button type="button" onClick={() => { if (addHotelInput.trim()) { setExtraHotelNames(prev => [...prev, addHotelInput.trim()]); setAddHotelInput(''); } }} className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-3 py-1 rounded text-xs hover:brightness-110 active:brightness-90 transition">إضافة</button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1">
                    <label className="text-[10px] text-gray-400 mb-0.5 block">الهاتف</label>
                    <input type="text" placeholder="رقم الهاتف" value={unassignedPilgrimForm.phone || ''} onChange={e => setUnassignedPilgrimForm({...unassignedPilgrimForm, phone: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs font-mono" />
                  </div>
                  
                  <div className="col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1">
                    <label className="text-[10px] text-gray-400 mb-0.5 block">الجواز</label>
                    <input type="text" placeholder="رقم الجواز" value={unassignedPilgrimForm.passportNumber || ''} onChange={e => setUnassignedPilgrimForm({...unassignedPilgrimForm, passportNumber: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs font-mono" />
                  </div>
                  
                  <div className="col-span-2 md:col-span-4 lg:col-span-3 xl:col-span-2">
                    <label className="text-[10px] text-gray-400 mb-0.5 block">ملاحظات إضافية</label>
                    <input type="text" placeholder="ملاحظات إضافية" value={unassignedPilgrimForm.notes || ''} onChange={e => setUnassignedPilgrimForm({...unassignedPilgrimForm, notes: e.target.value})} className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-2 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs" />
                  </div>
                  
                  <div className="col-span-2 md:col-span-4 lg:col-span-1 xl:col-span-1 flex items-end h-full">
                    {isAdmin && (
                      <button type="button" onClick={handleSaveUnassignedPilgrim} className="w-full bg-[var(--color-secondary)] text-[#0A192F] font-bold px-2 py-1.5 rounded-lg hover:brightness-110 active:brightness-90 transition text-xs h-[30px]">
                        {editingUnassignedPilgrimId ? 'تعديل' : 'إضافة'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#0A192F]">
              {/* Group Dashboard Stats & Delegate Ranking */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Stats */}
              <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl flex flex-col justify-between">
                <h4 className="font-bold text-sm text-[#C5A880] border-b border-white/5 pb-2 mb-4">إحصائيات المجموعة الحالية</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#0A192F]/50 p-3 rounded-xl text-center">
                    <span className="text-gray-400 text-xs block mb-1">إجمالي المسجلين</span>
                    <span className="text-xl font-bold text-white font-mono">{groupTotal}</span>
                  </div>
                  <div className="bg-[#0A192F]/50 p-3 rounded-xl text-center">
                    <span className="text-blue-400 text-xs block mb-1">ذكور</span>
                    <span className="text-xl font-bold text-blue-400 font-mono">{groupMen}</span>
                  </div>
                  <div className="bg-[#0A192F]/50 p-3 rounded-xl text-center">
                    <span className="text-pink-400 text-xs block mb-1">إناث</span>
                    <span className="text-xl font-bold text-pink-400 font-mono">{groupWomen}</span>
                  </div>
                  <div className="bg-[#0A192F]/50 p-3 rounded-xl text-center">
                    <span className="text-yellow-400 text-xs block mb-1">أطفال/رضع</span>
                    <span className="text-xl font-bold text-yellow-400 font-mono">{groupChildren + groupInfants}</span>
                  </div>
                </div>
              </div>

              {/* Delegate Ranking */}
              <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-xl lg:col-span-2">
                <h4 className="font-bold text-sm text-[#C5A880] border-b border-white/5 pb-2 mb-3">ترتيب المندوبين حسب عدد الحجاج</h4>
                <div className="max-h-36 overflow-y-auto pr-1 flex flex-col gap-2 scrollbar-thin">
                  {rankedDelegates.map((item, idx) => (
                    <div key={item.id} className="flex justify-between items-center bg-[#0A192F]/40 px-4 py-2 rounded-lg text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-[#C5A880]/20 text-[#C5A880] w-5 h-5 rounded-full flex items-center justify-center font-bold font-mono">{idx + 1}</span>
                        <span className="font-bold text-white">{item.name}</span>
                        <span className="text-xs text-gray-500 font-mono">({item.code})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400 text-xs">عدد الحجاج:</span>
                        <span className="bg-[#C5A880]/10 text-[var(--color-secondary)] px-2.5 py-0.5 rounded-full font-bold font-mono">{item.count}</span>
                      </div>
                    </div>
                  ))}
                  {rankedDelegates.length === 0 && (
                    <span className="text-gray-500 text-xs text-center py-4">لا توجد إحصائيات لعرضها بعد إضافة حجاج.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Pilgrims Table */}
            <div className="bg-[#152238]/60 rounded-3xl shadow-2xl border border-white/5 p-6 mt-6 min-h-full">
              <h4 className="font-bold text-lg mb-4 text-[#C5A880]">قائمة الحجاج المسجلين في المجموعة</h4>
              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-right text-sm">
                  <thead className="bg-[#0A192F]/80 text-[var(--color-secondary)] border-b border-white/10 text-xs whitespace-nowrap">
                    <tr>
                      <th className="px-4 py-3 font-bold text-right">#</th>
                      <th className="px-4 py-3 font-bold text-right">الاسم / بيانات السفر</th>
                      <th className="px-4 py-3 font-bold text-right">حالة الجواز</th>
                      <th className="px-4 py-3 font-bold text-right">حالة التأشيرة</th>
                      <th className="px-4 py-3 font-bold text-right">ملاحظات التنبيهات</th>
                      <th className="px-4 py-3 font-bold text-center">التحكم في البيانات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {groupPilgrims.map(p => {
                      const isTransferring = transferringPilgrimId === p.id;
                      return (
                        <tr key={p.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-4 py-3 font-medium">
                            <div className="flex flex-col gap-1">
                              <span className="font-semibold text-white">{p.name}</span>
                              <span className="text-xs text-gray-500">{p.gender} - <span className="text-[var(--color-secondary)]">{p.category}</span></span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-400 text-xs font-bold">{getDelegateName(p.delegateId)}</td>
                          <td className="px-4 py-3 text-xs text-gray-300 font-mono">{p.phone || '-'}</td>
                          <td className="px-4 py-3 text-xs text-gray-300 font-mono">{p.passportNumber || '-'}</td>
                          <td className="px-4 py-3 text-xs text-gray-400 max-w-[200px] truncate" title={p.notes}>{p.notes || '-'}</td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex flex-col gap-2 items-center justify-center">
                              <div className="flex items-center gap-3">
                                {/* Transfer action */}
                                {isAdmin && (
                                  <button type="button" 
                                    onClick={() => {
                                      setTransferringPilgrimId(isTransferring ? null : p.id);
                                      setTransferTargetTripId('');
                                    }} 
                                    className="bg-blue-900/40 text-blue-400 hover:text-white border border-blue-500/20 px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 whitespace-nowrap"
                                  >
                                    تحويل إلى رحلة تشغيلية
                                  </button>
                                )}

                                {isAdmin && (
                                  <>
                                    <button type="button" onClick={() => handleEditUnassignedPilgrim(p)} className="text-blue-400 hover:text-white transition-colors p-1" title="تعديل البيانات">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="inline" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                    </button>
                                    <button type="button" onClick={() => handleDeleteUnassignedPilgrim(p.id)} className="text-red-400 hover:text-white transition-colors p-1" title="حذف الحاج">
                                      <Trash2 size={16} />
                                    </button>
                                  </>
                                )}
                              </div>

                              {isTransferring && (
                                <div className="flex gap-2 items-center justify-center bg-[#0A192F] p-3 rounded-xl border border-white/10 mt-1 max-w-xs">
                                  <select 
                                    value={transferTargetTripId} 
                                    onChange={e => setTransferTargetTripId(e.target.value)} 
                                    className="bg-[#152238] border border-white/5 rounded-lg px-2 py-1 text-xs text-white outline-none focus:border-[var(--color-secondary)] w-44 font-bold"
                                  >
                                    <option value="">اختر الرحلة التشغيلية...</option>
                                    {trips.filter(t => t.status !== 'مكتملة').map(t => (
                                      <option key={t.id} value={t.id}>{t.tripName} ({t.tripCode})</option>
                                    ))}
                                  </select>
                                  {isAdmin && (
                                    <button type="button" 
                                      onClick={() => handleTransferPilgrim(p.id)} 
                                      disabled={!transferTargetTripId}
                                      className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition"
                                    >
                                      تحويل
                                    </button>
                                  )}
                                  <button type="button" 
                                    onClick={() => setTransferringPilgrimId(null)} 
                                    className="bg-gray-600 hover:bg-gray-700 text-white font-bold px-2 py-1.5 rounded-lg text-xs transition"
                                  >
                                    إلغاء
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {groupPilgrims.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-6 text-gray-500">لا يوجد حجاج مسجلين في هذه المجموعة.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTrip) {
    if (!viewingPilgrims) {
      return (
        <TripDashboard
          activeTrip={activeTrip}
          tripPilgrims={tripPilgrims}
          delegates={delegates}
          flightRoutes={flightRoutes}
          setViewingPilgrims={setViewingPilgrims}
          setSelectedTripId={setSelectedTripId}
          setTrips={setTrips}
          trips={trips}
        />
      );
    } else {
      return (
        <TripPilgrimsManager
          activeTrip={activeTrip}
          tripPilgrims={tripPilgrims}
          delegates={delegates}
          flightRoutes={flightRoutes}
          setViewingPilgrims={setViewingPilgrims}
          pilgrims={pilgrims}
          setPilgrims={setPilgrims}
          trips={trips}
          settings={settings}
        />
      );
    }
  }


  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4 overflow-y-auto pr-1">
      <div className="flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => setMode('dashboard')} className="p-2 border border-white/10 rounded-lg hover:bg-white/5 transition text-gray-400 hover:text-white" title="العودة للوحة الرئيسية">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold">إدارة جميع الرحلات التشغيلية</h2>
            <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">عرض وإدارة كافة الرحلات المسجلة</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button type="button" onClick={() => setShowExportMenu(showExportMenu === 'umrah' ? null : 'umrah')} className="flex items-center gap-2 bg-[#152238] border border-[var(--color-secondary)] text-[var(--color-secondary)] px-4 py-2 rounded-lg font-bold text-sm hover:bg-white/5 transition shadow-sm">
              <FileDown size={16} /> تصدير
            </button>
            {showExportMenu === 'umrah' && (
              <div className="absolute top-full left-0 mt-1 bg-[#152238] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 min-w-[160px]">
                <button type="button" onClick={() => handleUmrahTripsExport('word')} className="w-full text-right px-4 py-2.5 text-xs text-white hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> كشف رحلات العمرة Word</button>
                <button type="button" onClick={() => handleUmrahTripsExport('excel')} className="w-full text-right px-4 py-2.5 text-xs text-white hover:bg-white/5 flex items-center gap-2 transition"><FileDown size={14} /> كشف رحلات العمرة Excel</button>
                <button type="button" onClick={() => handleUmrahTripsExport('pdf')} className="w-full text-right px-4 py-2.5 text-xs text-white hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> كشف رحلات العمرة PDF</button>
                <div className="border-t border-white/10 my-1"></div>
                <button type="button" onClick={() => handleUmrahHousingExport('word')} className="w-full text-right px-4 py-2.5 text-xs text-white hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> كشف التسكين Word</button>
                <button type="button" onClick={() => handleUmrahHousingExport('excel')} className="w-full text-right px-4 py-2.5 text-xs text-white hover:bg-white/5 flex items-center gap-2 transition"><FileDown size={14} /> كشف التسكين Excel</button>
                <button type="button" onClick={() => handleUmrahHousingExport('pdf')} className="w-full text-right px-4 py-2.5 text-xs text-white hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> كشف التسكين PDF</button>
              </div>
            )}
          </div>
          {isAdmin && (
            <button type="button" 
              onClick={() => setIsAddingTrip(!isAddingTrip)}
              className="flex items-center gap-2 bg-[#D90429] text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:brightness-110 active:brightness-90 transition">
              <Plus size={18} />
              <span>إضافة رحلة جديدة</span>
            </button>
          )}
        </div>
      </div>

      {isAddingTrip && (
        <div className="bg-[#0A192F]/80 p-6 rounded-2xl border border-white/10 flex flex-col gap-4 shadow-2xl shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <input type="text" placeholder="كود الرحلة التشغيلية (اختياري - يولد تلقائياً)" value={tripFormData.tripCode} onChange={e => setTripFormData({...tripFormData, tripCode: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" />
            <input required type="text" placeholder="أدخل اسم الرحلة الجديدة" value={tripFormData.tripName} onChange={e => setTripFormData({...tripFormData, tripName: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] lg:col-span-3" />
            
            <div className="flex flex-col gap-1">
               <label className="text-xs text-[var(--color-secondary)] ml-1">تاريخ السفر</label>
               <input type="date" value={tripFormData.travelDate} onChange={e => setTripFormData({...tripFormData, travelDate: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" />
            </div>
            <div className="flex flex-col gap-1">
               <label className="text-xs text-[var(--color-secondary)] ml-1">تاريخ العودة</label>
               <input type="date" value={tripFormData.returnDate} onChange={e => setTripFormData({...tripFormData, returnDate: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" />
            </div>
            
            <div className="flex flex-col gap-1 lg:col-span-2">
                <label className="text-xs text-[var(--color-secondary)] ml-1">المشرفين</label>
                <div className="bg-[#152238] border border-white/5 rounded-lg p-3 flex flex-col gap-1 relative min-w-0">
                   {/* Search Box */}
                   <input 
                     type="text" 
                     placeholder="ابحث عن اسم المشرف..." 
                     value={supervisorSearch} 
                     onChange={e => setSupervisorSearch(e.target.value)} 
                     className="w-full bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-xs text-[#C5A880] focus:outline-none focus:border-[var(--color-secondary)] placeholder:text-gray-600 mb-2 transition-colors" 
                   />
                   
                   {/* Selected Chips with scrolling */}
                   <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1 pb-2 mb-2 border-b border-white/5 scrollbar-thin">
                     {(!tripFormData.supervisorIds || tripFormData.supervisorIds.length === 0) && (
                        <span className="text-gray-500 text-[11px] px-1 py-0.5">لم يتم اختيار أي مشرف</span>
                     )}
                     {tripFormData.supervisorIds?.map(id => {
                         const d = delegates.find(x => x.id === id);
                         if (!d) return null;
                         return (
                            <span key={id} className="bg-[var(--color-secondary)] text-[#0A192F] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 transition shadow-sm hover:scale-105">
                               {d.nameAr}
                               <button type="button" 
                                 onClick={() => {
                                   const current = tripFormData.supervisorIds || [];
                                   setTripFormData({...tripFormData, supervisorIds: current.filter(x => x !== id)});
                                 }} 
                                 className="hover:bg-black/20 rounded-full w-4 h-4 flex items-center justify-center -mr-0.5 transition-colors font-mono text-xs"
                               >
                                 ?
                               </button>
                            </span>
                         );
                     })}
                   </div>

                   {/* Available options with scroll */}
                   <div className="max-h-32 overflow-y-auto pr-1 flex flex-col gap-1 select-none scrollbar-thin">
                       {delegates
                         .filter(d => !supervisorSearch || d.nameAr.toLowerCase().includes(supervisorSearch.toLowerCase()))
                         .map(d => {
                           const isSelected = tripFormData.supervisorIds?.includes(d.id);
                           if (isSelected) return null;
                           return (
                               <button type="button" 
                                 key={d.id} 
                                 onClick={() => {
                                   const current = tripFormData.supervisorIds || [];
                                   setTripFormData({...tripFormData, supervisorIds: [...current, d.id]});
                                 }} 
                                 className="text-right px-3 py-1.5 text-xs rounded hover:bg-[#0A192F] text-gray-300 hover:text-[var(--color-secondary)] transition-colors flex items-center justify-between"
                               >
                                   <span>+ {d.nameAr}</span>
                                   <span className="text-[10px] text-gray-600 font-mono">{d.code}</span>
                               </button>
                           );
                       })}
                       {delegates.filter(d => !supervisorSearch || d.nameAr.toLowerCase().includes(supervisorSearch.toLowerCase())).filter(d => !tripFormData.supervisorIds?.includes(d.id)).length === 0 && (
                          <span className="text-gray-500 text-[11px] px-2 py-1 text-center font-bold">لا يوجد مشرفين جدد لإضافتهم</span>
                       )}
          </div>
          <div className="flex items-center gap-2 relative" ref={hotelExportRef}>
            {isAdmin && (
              <button type="button" onClick={() => setShowHotelExport(showHotelExport === 'hotel' ? null : 'hotel')} className="px-4 py-2 bg-[#1a2744] hover:bg-[#1f3050] border border-white/10 rounded-xl text-xs flex items-center gap-2 transition whitespace-nowrap">
              <FileDown size={16} /> تصدير توزيع الفنادق
              </button>
            )}
            {showHotelExport === 'hotel' && (
              <div className="absolute top-full left-0 mt-1 bg-[#1a2744] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 min-w-[140px]">
                <button type="button" onClick={() => handleHotelExport('word')} className="w-full text-right px-4 py-2.5 text-xs hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> Word</button>
                <button type="button" onClick={() => handleHotelExport('excel')} className="w-full text-right px-4 py-2.5 text-xs hover:bg-white/5 flex items-center gap-2 transition"><FileDown size={14} /> Excel</button>
                <button type="button" onClick={() => handleHotelExport('pdf')} className="w-full text-right px-4 py-2.5 text-xs hover:bg-white/5 flex items-center gap-2 transition"><FileText size={14} /> PDF</button>
              </div>
            )}
          </div>
        </div>
            </div>
            
            <div className="flex flex-col gap-1 lg:col-span-2">
              <label className="text-xs text-[var(--color-secondary)] ml-1">مسار الرحلة الجوية</label>
              <select value={tripFormData.flightRouteId || ''} onChange={e => setTripFormData({...tripFormData, flightRouteId: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
                 <option value="">اختر مسار طيران</option>
                 {flightRoutes.map(f => <option key={f.id} value={f.id}>{f.routeCode} ({f.airlineName})</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--color-secondary)] ml-1">عقد السكن (مكة المكرمة)</label>
              <select value={tripFormData.meccaContractId || ''} onChange={e => setTripFormData({...tripFormData, meccaContractId: e.target.value, makkahRoomsCount: 0})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
                 <option value="">اختر عقد سكن</option>
                 {contracts.filter(c => c.city === 'مكة' && (c.isActive !== false || c.id === tripFormData.meccaContractId)).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              {tripFormData.meccaContractId && (() => {
                const contract = contracts.find(c => c.id === tripFormData.meccaContractId);
                if (!contract) return null;
                const stats = getContractStats(contract);
                return (
                  <div className="mt-2 p-3 rounded-lg bg-white/5 border border-white/5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-bold">رقم العقد:</span>
                      <span className="text-white font-bold">{contract.contractNumber || '-'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">إجمالي الطاقة الاستيعابية:</span>
                      <span className="text-white font-mono font-bold">{stats.total} غرف</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-bold">الغرف المستخدمة حالياً:</span>
                      <span className="text-amber-400 font-mono font-bold">{stats.used} غرف</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-bold">الغرف المتبقية المتاحة:</span>
                      <span className="text-green-400 font-mono font-bold">{stats.available} غرف</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-2 pt-1 border-t border-white/5">
                      <label className="text-[11px] text-gray-300 shrink-0 font-bold">عدد الغرف المحجوزة:</label>
                      <input 
                        type="number" 
                        min="0" 
                        value={tripFormData.makkahRoomsCount === undefined ? '' : tripFormData.makkahRoomsCount} 
                        onChange={e => setTripFormData({...tripFormData, makkahRoomsCount: e.target.value === '' ? undefined : parseInt(e.target.value, 10) || 0})}
                        className="w-full bg-[#0A192F] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none font-mono focus:border-[var(--color-secondary)]"
                      />
                    </div>

                    {/* Warnings */}
                    <div className="pt-1 text-center">
                      {stats.available === 0 ? (
                        <span className="inline-block bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] font-bold px-2.5 py-1 rounded animate-pulse w-full">
                          لا توجد غرف متاحة
                        </span>
                      ) : (stats.available / stats.total) <= 0.2 ? (
                        <span className="inline-block bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded animate-pulse w-full">
                          أقل من 20% غرف متاحة
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })()}
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--color-secondary)] ml-1">عقد السكن (المدينة المنورة)</label>
              <select value={tripFormData.medinaContractId || ''} onChange={e => setTripFormData({...tripFormData, medinaContractId: e.target.value, medinaRoomsCount: 0})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
                 <option value="">اختر عقد سكن</option>
                 {contracts.filter(c => c.city === 'المدينة' && (c.isActive !== false || c.id === tripFormData.medinaContractId)).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              {tripFormData.medinaContractId && (() => {
                const contract = contracts.find(c => c.id === tripFormData.medinaContractId);
                if (!contract) return null;
                const stats = getContractStats(contract);
                return (
                  <div className="mt-2 p-3 rounded-lg bg-white/5 border border-white/5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-bold">رقم العقد:</span>
                      <span className="text-white font-bold">{contract.contractNumber || '-'}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">إجمالي الطاقة الاستيعابية:</span>
                      <span className="text-white font-mono font-bold">{stats.total} غرف</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-bold">الغرف المستخدمة حالياً:</span>
                      <span className="text-amber-400 font-mono font-bold">{stats.used} غرف</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400 font-bold">الغرف المتبقية المتاحة:</span>
                      <span className="text-green-400 font-mono font-bold">{stats.available} غرف</span>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-2 pt-1 border-t border-white/5">
                      <label className="text-[11px] text-gray-300 shrink-0 font-bold">عدد الغرف المحجوزة:</label>
                      <input 
                        type="number" 
                        min="0" 
                        value={tripFormData.medinaRoomsCount === undefined ? '' : tripFormData.medinaRoomsCount} 
                        onChange={e => setTripFormData({...tripFormData, medinaRoomsCount: e.target.value === '' ? undefined : parseInt(e.target.value, 10) || 0})}
                        className="w-full bg-[#0A192F] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none font-mono focus:border-[var(--color-secondary)]"
                      />
                    </div>

                    {/* Warnings */}
                    <div className="pt-1 text-center">
                      {stats.available === 0 ? (
                        <span className="inline-block bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] font-bold px-2.5 py-1 rounded animate-pulse w-full">
                          لا توجد غرف متاحة
                        </span>
                      ) : (stats.available / stats.total) <= 0.2 ? (
                        <span className="inline-block bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded animate-pulse w-full">
                          أقل من 20% غرف متاحة
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })()}
            </div>
            <div className="flex flex-col gap-1">
               <label className="text-xs text-[var(--color-secondary)] ml-1">حالة الرحلة</label>
               <select value={tripFormData.status} onChange={e => setTripFormData({...tripFormData, status: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
                 <option value="مستقبلية">مستقبلية</option>
                 <option value="نشطة">نشطة</option>
                 <option value="مكتملة">مكتملة</option>
               </select>
            </div>
            <div className="flex flex-col gap-1">
               <label className="text-xs text-[var(--color-secondary)] ml-1">ملاحظات إضافية</label>
               <input type="text" placeholder="أضف ملاحظات" value={tripFormData.notes} onChange={e => setTripFormData({...tripFormData, notes: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" />
            </div>
          </div>
          <div className="flex gap-4 w-fit ml-auto mt-4">
               {editingTripId && (
                <button type="button" onClick={() => { setIsAddingTrip(false); setEditingTripId(null); setTripFormData({ tripName: '', tripCode: '', travelDate: '', returnDate: '', flightRouteId: '', meccaContractId: '', medinaContractId: '', supervisorIds: [], status: 'مستقبلية', notes: '' }); }} className="bg-gray-600 text-white font-bold px-8 py-3 rounded-xl hover:brightness-110 active:brightness-90 transition w-full sm:w-auto">إلغاء</button>
               )}
              <button type="button" onClick={handleAddTrip} className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-8 py-3 rounded-xl hover:brightness-110 active:brightness-90 w-full sm:w-auto transition">
                {editingTripId ? 'حفظ التعديلات' : 'إضافة الرحلة التشغيلية'}
              </button>
            </div>
         </div>
      )}

      {/* Render trips grouped by Status */}
      <div className="space-y-8 flex-1">
         {['مستقبلية', 'نشطة', 'مكتملة'].map(statusGroup => {
           const groupName = statusGroup === 'مستقبلية' ? 'الرحلات القادمة المبرمجة' : statusGroup === 'نشطة' ? 'الرحلات النشطة المستمرة' : 'قائمة الرحلات المكتملة';
           const groupTrips = filteredTrips.filter(t => t.status === statusGroup);
           if (groupTrips.length === 0) return null;
           
           return (
             <div key={statusGroup} className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6">
                <h3 className="text-xl font-bold mb-4 text-[#C5A880] border-b border-white/5 pb-2">{groupName}</h3>
                <div className="overflow-x-auto border border-white/10 rounded-xl">
                  <table className="w-full text-right text-sm">
                    <thead className="bg-[#0A192F]/80 text-[var(--color-secondary)] border-b border-white/10 text-xs">
                      <tr>
                        <th className="px-4 py-3 font-bold text-right hidden lg:table-cell">كود الرحلة</th>
                        <th className="px-4 py-3 font-bold text-right">اسم الرحلة</th>
                        <th className="px-4 py-3 font-bold text-center">تاريخ السفر</th>
                        <th className="px-4 py-3 font-bold text-center">تاريخ العودة</th>
                        <th className="px-4 py-3 font-bold text-center">الحجاج</th>
                        <th className="px-4 py-3 font-bold text-right hidden sm:table-cell">المشرفين</th>
                                                <th className="px-4 py-3 font-bold text-center">العقود</th>
                        <th className="px-4 py-3 font-bold text-center">فتح</th>
                        <th className="px-4 py-3 font-bold text-center">تعديل</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {groupTrips.map((trip) => (
                        <tr key={trip.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-4 py-3 font-mono text-[var(--color-secondary)] font-bold text-sm hidden lg:table-cell">
                            {trip.tripCode}
                          </td>
                          <td className="px-4 py-3 font-bold text-sm text-white">
                            <div className="flex items-center justify-end gap-2">
                              {trip.tripName}
                              <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap opacity-80", trip.status === 'مكتملة' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : trip.status === 'نشطة' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-gray-500/10 text-gray-400 border border-gray-500/20')}>
                                {trip.status}
                              </span>
                            </div>
                            <div className="lg:hidden font-mono text-[var(--color-secondary)] text-xs mt-1">{trip.tripCode}</div>
                            
                            {/* Contract Rooms Reservation info */}
                            <div className="text-[10px] text-gray-400 mt-1.5 space-y-0.5 font-normal">
                              {trip.meccaContractId && (() => {
                                const contract = contracts.find(c => c.id === trip.meccaContractId);
                                return contract ? (
                                  <div className="flex items-center gap-1 text-yellow-500/80">
                                    <span>مكة: {contract.name}</span>
                                    <span className="bg-yellow-500/10 px-1 rounded font-mono text-[9px] font-bold">({trip.makkahRoomsCount || 0} غرف)</span>
                                  </div>
                                ) : null;
                              })()}
                              {trip.medinaContractId && (() => {
                                const contract = contracts.find(c => c.id === trip.medinaContractId);
                                return contract ? (
                                  <div className="flex items-center gap-1 text-blue-400/80">
                                    <span>المدينة: {contract.name}</span>
                                    <span className="bg-blue-500/10 px-1 rounded font-mono text-[9px] font-bold">({trip.medinaRoomsCount || 0} غرف)</span>
                                  </div>
                                ) : null;
                              })()}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center text-sm font-mono text-gray-300">
                             {trip.travelDate || '-'}
                          </td>
                          <td className="px-4 py-3 text-center text-sm font-mono text-gray-300">
                             {trip.returnDate || '-'}
                          </td>
                          <td className="px-4 py-3 text-center">
                             <span className="font-bold font-mono text-[#C5A880] bg-[#C5A880]/10 px-3 py-1 rounded-full">{getPilgrimCount(trip.id)}</span>
                          </td>
                          <td className="px-4 py-3 text-xs hidden sm:table-cell">
                             <div className="flex flex-wrap gap-1 max-w-[150px]">
                                {trip.supervisorIds && trip.supervisorIds.length > 0 ? trip.supervisorIds.map(id => (
                                   <span key={id} className="bg-[#152238] border border-white/10 px-2 py-1 rounded-md text-gray-300 truncate max-w-[100px]" title={delegates.find(d=>d.id===id)?.nameAr}>{delegates.find(d=>d.id===id)?.nameAr || 'مستقل'}</span>
                                )) : <span className="text-gray-600 block w-full">بدون مشرف</span>}
                             </div>
                          </td>
                          
                          <td className="px-4 py-3 text-center w-[120px]">
                              <button type="button" onClick={() => setSelectedTripId(trip.id)} className="text-[var(--color-secondary)] hover:text-[#0A192F] hover:bg-[var(--color-secondary)] transition-colors text-xs flex items-center justify-center w-full gap-1 border border-[var(--color-secondary)] px-3 py-1.5 rounded-lg shadow-sm font-bold">
                                <FileText size={14} /> فتح
                              </button>
                          </td>
                          <td className="px-4 py-3 text-center w-[50px]">
                              {isAdmin && (
                                <button type="button" onClick={() => handleEditTrip(trip)} className="text-blue-400 hover:text-white transition-colors p-1 bg-white/5 rounded hover:bg-blue-500/20" title="تعديل الرحلة">
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="inline" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                </button>
                              )}
                          </td>
                          <td className="px-4 py-3 text-center w-[50px]">
                              {isAdmin && (
                                <button type="button" onClick={() => handleDeleteTrip(trip.id)} className="text-red-400 hover:text-white transition-colors p-1 bg-white/5 rounded hover:bg-red-500/20" title="حذف الرحلة نهائياً">
                                  <Trash2 size={18} />
                                </button>
                              )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
             </div>
           )
         })}
          {filteredTrips.length === 0 && (
            <div className="text-center py-12 text-gray-500">لا توجد رحلات متاحة حتى الآن</div>
          )}
      </div>
    </div>
  );
};

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
