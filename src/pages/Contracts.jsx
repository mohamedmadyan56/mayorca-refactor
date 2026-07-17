import React, { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../lib/store';
import { exportToWord, buildExportHeader } from '../lib/exporter';
import { 
  Building2, 
  Plus, 
  Trash2, 
  Save, 
  X, 
  FileText, 
  FileUp, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Edit3, 
  Calendar, 
  Download,
  AlertCircle,
  Printer,
  ArrowLeft,
  ArrowRight,
  Compass,
  AlertTriangle,
  Home,
  Activity
} from 'lucide-react';
import { Can } from '../components/Can';
import { RoomTypeInput } from '../components/contracts/RoomTypeInput';
import { hasOverlap, getContractStats as getContractStatsUtil } from '../lib/contractUtils';
import { ContractDetailView } from '../components/contracts/ContractDetailView';
import { ContractFormModal } from '../components/contracts/ContractFormModal';
import { ContractsTimeline } from '../components/contracts/ContractsTimeline';
import { ContractsTable } from '../components/contracts/ContractsTable';
import { ContractsPrintReport } from '../components/contracts/ContractsPrintReport';
import { useAuth } from '../context/AuthContext';

export const Contracts = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [contracts, setContracts, , contractsApi] = useData('contracts', []);
  const [trips] = useData('trips', []);
  const [selectedContractId, setSelectedContractId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    city: 'مكة',
    contractNumber: '',
    checkInDate: '',
    checkOutDate: '',
    notes: '',
    contractFile: '',
    contractFileName: '',
    isActive: true,
    totalRooms: undefined,
    usedRoomsManual: undefined,
    
    // Hotel info
    hotelName: '',
    hotelAddress: '',
    hotelPhone: '',
    contactPerson: '',
    
    // Room distribution
    singleRooms: undefined,
    doubleRooms: undefined,
    tripleRooms: undefined,
    quadRooms: undefined,
    quintupleRooms: undefined,
    sextupleRooms: undefined
  });

  const [previewFile, setPreviewFile] = useState(null);
  const fileInputRef = useRef(null);

  const getContractStats = (c) => getContractStatsUtil(c, trips);

  const sortedContracts = useMemo(() => [...contracts].sort((a, b) => {
    if (!a.checkInDate && !b.checkInDate) return 0;
    if (!a.checkInDate) return 1;
    if (!b.checkInDate) return -1;
    return a.checkInDate.localeCompare(b.checkInDate);
  }), [contracts]);

  const todayStr = new Date().toISOString().split('T')[0];

  // Categories counts
  const currentActiveList = useMemo(() => sortedContracts.filter(c => {
    const hasDates = c.checkInDate && c.checkOutDate;
    if (!hasDates) return c.isActive !== false;
    return c.checkInDate <= todayStr && c.checkOutDate >= todayStr && c.isActive !== false;
  }), [sortedContracts, todayStr]);

  const upcomingList = useMemo(() => sortedContracts.filter(c => {
    const hasDates = c.checkInDate && c.checkOutDate;
    if (!hasDates) return false;
    return c.checkInDate > todayStr && c.isActive !== false;
  }), [sortedContracts, todayStr]);

  const expiredList = useMemo(() => sortedContracts.filter(c => {
    const hasDates = c.checkInDate && c.checkOutDate;
    if (!hasDates) return c.isActive === false;
    return c.checkOutDate < todayStr || c.isActive === false;
  }), [sortedContracts, todayStr]);

  const fullyOccupiedList = useMemo(() => sortedContracts.filter(c => {
    const stats = getContractStats(c);
    return stats.total > 0 && stats.used >= stats.total;
  }), [sortedContracts]);

  const filteredContracts = useMemo(() => {
    const filterMap = { all: sortedContracts, active: currentActiveList, upcoming: upcomingList, expired: expiredList };
    return filterMap[activeTab] || fullyOccupiedList;
  }, [sortedContracts, currentActiveList, upcomingList, expiredList, activeTab, fullyOccupiedList]);

  // Stats calculation
  const totalContracts = contracts.length;
  const activeContractsCount = useMemo(() => contracts.filter(c => c.isActive !== false).length, [contracts]);
  const meccaContracts = useMemo(() => contracts.filter(c => c.city === 'مكة').length, [contracts]);
  const medinaContracts = useMemo(() => contracts.filter(c => c.city === 'المدينة').length, [contracts]);

  const handleSave = async () => {
    if (!formData.name || !formData.city || !formData.contractNumber) {
      alert('يرجى ملء جميع الحقول الإلزامية: اسم الفندق، رقم العقد، والمدينة.');
      return;
    }

    const single = parseInt(formData.singleRooms, 10) || 0;
    const double = parseInt(formData.doubleRooms, 10) || 0;
    const triple = parseInt(formData.tripleRooms, 10) || 0;
    const quad = parseInt(formData.quadRooms, 10) || 0;
    const quintuple = parseInt(formData.quintupleRooms, 10) || 0;
    const sextuple = parseInt(formData.sextupleRooms, 10) || 0;
    const calculatedTotal = single + double + triple + quad + quintuple + sextuple;

    const dataToSave = {
      ...formData,
      singleRooms: formData.singleRooms === undefined ? undefined : single,
      doubleRooms: formData.doubleRooms === undefined ? undefined : double,
      tripleRooms: formData.tripleRooms === undefined ? undefined : triple,
      quadRooms: formData.quadRooms === undefined ? undefined : quad,
      quintupleRooms: formData.quintupleRooms === undefined ? undefined : quintuple,
      sextupleRooms: formData.sextupleRooms === undefined ? undefined : sextuple,
      totalRooms: calculatedTotal > 0 ? calculatedTotal : (formData.totalRooms || 0)
    };

    if (formData.id) {
      const res = await contractsApi.update(formData.id, dataToSave);
      if (!res.success) { alert(res.error?.message || 'فشل التحديث'); return; }
    } else {
      const res = await contractsApi.create(dataToSave);
      if (!res.success) { alert(res.error?.message || 'فشل الحفظ'); return; }
    }
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      city: 'مكة',
      contractNumber: '',
      checkInDate: '',
      checkOutDate: '',
      notes: '',
      contractFile: '',
      contractFileName: '',
      isActive: true,
      totalRooms: undefined,
      usedRoomsManual: undefined,
      
      hotelName: '',
      hotelAddress: '',
      hotelPhone: '',
      contactPerson: '',
      
      singleRooms: undefined,
      doubleRooms: undefined,
      tripleRooms: undefined,
      quadRooms: undefined,
      quintupleRooms: undefined,
      sextupleRooms: undefined
    });
  };

  const handleDelete = async (id) => {
    if (confirm('هل أنت متأكد من حذف هذا العقد نهائياً؟')) {
      const res = await contractsApi.remove(id);
      if (!res.success) { alert(res.error?.message || 'فشل الحذف'); }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          contractFile: reader.result,
          contractFileName: file.name
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAttachedFile = () => {
    setFormData(prev => ({
      ...prev,
      contractFile: '',
      contractFileName: ''
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const [settings] = useData('settings', { companyNameAr: 'مايوركا للسياحة', companyNameEn: 'MAYORCA', brandingColor: '#D32F2F', companyLogo: '' });

  const activeMecca = useMemo(() => contracts.filter(c => c.city === 'مكة' && c.isActive !== false).length, [contracts]);
  const activeMedina = useMemo(() => contracts.filter(c => c.city === 'المدينة' && c.isActive !== false).length, [contracts]);

  const handleExportWord = () => {
    const summaryHtml = `
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;text-align:center;font-size:12px;">
        <thead><tr style="background:#f3f4f6;font-weight:bold;">
          <th style="border:1px solid #ccc;padding:8px;">إجمالي العقود</th>
          <th style="border:1px solid #ccc;padding:8px;">العقود النشطة</th>
          <th style="border:1px solid #ccc;padding:8px;">عقود مكة المكرمة</th>
          <th style="border:1px solid #ccc;padding:8px;">عقود المدينة المنورة</th>
        </tr></thead>
        <tbody>
          <tr style="font-weight:bold;font-size:14px;">
            <td style="border:1px solid #ccc;padding:8px;">${totalContracts}</td>
            <td style="border:1px solid #ccc;padding:8px;color:green;">${activeContractsCount}</td>
            <td style="border:1px solid #ccc;padding:8px;color:#b08f26;">${meccaContracts}</td>
            <td style="border:1px solid #ccc;padding:8px;color:#2b6cb0;">${medinaContracts}</td>
          </tr>
        </tbody>
      </table>
    `;

    const timelineHtml = `
      <h3 style="border-right:4px solid ${settings.brandingColor || '#C5A880'};padding-right:10px;margin:20px 0 10px;font-size:14px;">الجدول الزمني للتشغيل المتتابع (الترتيب الكرونولوجي)</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:11px;">
        <thead><tr style="background:#f9f9f9;font-weight:bold;">
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">#</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">الفندق / الوجهة</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">المدينة</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">رقم الاتفاقية</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">تاريخ الدخول</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">تاريخ الخروج</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">الغرف (كلي/مستعمل/متاح)</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">الحالة</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">ملاحظات</th>
        </tr></thead>
        <tbody>
          ${sortedContracts.length === 0 ? '<tr><td colspan="9" style="border:1px solid #ccc;padding:10px;text-align:center;color:#999;">لا يوجد عقود مسجلة للتشغيل</td></tr>' :
            sortedContracts.map((c, idx) => {
              const stats = getContractStats(c);
              return `<tr>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-weight:bold;">${idx + 1}</td>
                <td style="border:1px solid #ccc;padding:6px;font-weight:bold;">${c.name}</td>
                <td style="border:1px solid #ccc;padding:6px;">${c.city}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${c.contractNumber || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${c.checkInDate || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${c.checkOutDate || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${stats.total} / ${stats.used} / ${stats.available} (${stats.occupancyPercentage}%)</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-weight:bold;">${c.isActive !== false ? 'نشط' : 'غير نشط'}</td>
                <td style="border:1px solid #ccc;padding:6px;">${c.notes || '-'}</td>
              </tr>`;
            }).join('')}
        </tbody>
      </table>
    `;

    const meccaFiltered = sortedContracts.filter(c => c.city === 'مكة');
    const meccaHtml = `
      <h3 style="border-right:4px solid #b08f26;padding-right:10px;margin:20px 0 10px;font-size:14px;">اتفاقيات مكة المكرمة (مرتبة تاريخياً)</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:11px;">
        <thead><tr style="background:#f9f9f9;font-weight:bold;">
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">رقم الاتفاقية</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">الفندق</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">النوع</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">تاريخ الدخول</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">تاريخ الخروج</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">إجمالي الغرف</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">المستخدمة</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">المتبقية</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">نسبة الإشغال</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">الحالة</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">ملاحظات</th>
        </tr></thead>
        <tbody>
          ${meccaFiltered.length === 0 ? '<tr><td colspan="11" style="border:1px solid #ccc;padding:10px;text-align:center;color:#999;">لا يوجد عقود مسجلة لمكة المكرمة</td></tr>' :
            meccaFiltered.map(c => {
              const stats = getContractStats(c);
              return `<tr>
                <td style="border:1px solid #ccc;padding:6px;font-weight:bold;">${c.contractNumber || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;font-weight:bold;">${c.name}</td>
                <td style="border:1px solid #ccc;padding:6px;">${c.city}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${c.checkInDate || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${c.checkOutDate || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${stats.total}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;color:#b08f26;">${stats.used}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;color:green;">${stats.available}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-weight:bold;">${stats.occupancyPercentage}%</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-weight:bold;">${c.isActive !== false ? 'نشط' : 'غير نشط'}</td>
                <td style="border:1px solid #ccc;padding:6px;">${c.notes || '-'}</td>
              </tr>`;
            }).join('')}
        </tbody>
      </table>
    `;

    const medinaFiltered = sortedContracts.filter(c => c.city === 'المدينة');
    const medinaHtml = `
      <h3 style="border-right:4px solid #2b6cb0;padding-right:10px;margin:20px 0 10px;font-size:14px;">اتفاقيات المدينة المنورة (مرتبة تاريخياً)</h3>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:11px;">
        <thead><tr style="background:#f9f9f9;font-weight:bold;">
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">رقم الاتفاقية</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">الفندق</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">النوع</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">تاريخ الدخول</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">تاريخ الخروج</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">إجمالي الغرف</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">المستخدمة</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">المتبقية</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">نسبة الإشغال</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:center;">الحالة</th>
          <th style="border:1px solid #ccc;padding:6px;text-align:right;">ملاحظات</th>
        </tr></thead>
        <tbody>
          ${medinaFiltered.length === 0 ? '<tr><td colspan="11" style="border:1px solid #ccc;padding:10px;text-align:center;color:#999;">لا يوجد عقود مسجلة للمدينة المنورة</td></tr>' :
            medinaFiltered.map(c => {
              const stats = getContractStats(c);
              return `<tr>
                <td style="border:1px solid #ccc;padding:6px;font-weight:bold;">${c.contractNumber || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;font-weight:bold;">${c.name}</td>
                <td style="border:1px solid #ccc;padding:6px;">${c.city}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${c.checkInDate || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${c.checkOutDate || '-'}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;">${stats.total}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;color:#2b6cb0;">${stats.used}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;color:green;">${stats.available}</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-weight:bold;">${stats.occupancyPercentage}%</td>
                <td style="border:1px solid #ccc;padding:6px;text-align:center;font-weight:bold;">${c.isActive !== false ? 'نشط' : 'غير نشط'}</td>
                <td style="border:1px solid #ccc;padding:6px;">${c.notes || '-'}</td>
              </tr>`;
            }).join('')}
        </tbody>
      </table>
    `;

    const detailedContractsHtml = `
      <h3 style="border-right:4px solid ${settings.brandingColor || '#C5A880'};padding-right:10px;margin:20px 0 10px;font-size:14px;">تفاصيل جميع العقود والاتفاقيات</h3>
      ${sortedContracts.map(c => {
        const stats = getContractStats(c);
        return `<div style="border:1px solid #ddd;border-radius:8px;padding:12px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee;padding-bottom:8px;margin-bottom:8px;">
            <span style="font-weight:bold;font-size:13px;">${c.name}</span>
            <span style="font-size:11px;color:#888;">رقم العقد: ${c.contractNumber || '-'}</span>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <tr><td style="padding:4px 8px;color:#555;">المدينة</td><td style="padding:4px 8px;font-weight:bold;">${c.city}</td>
                <td style="padding:4px 8px;color:#555;">تاريخ الدخول</td><td style="padding:4px 8px;font-weight:bold;">${c.checkInDate || '-'}</td></tr>
            <tr><td style="padding:4px 8px;color:#555;">تاريخ الخروج</td><td style="padding:4px 8px;font-weight:bold;">${c.checkOutDate || '-'}</td>
                <td style="padding:4px 8px;color:#555;">الحالة</td><td style="padding:4px 8px;font-weight:bold;">${c.isActive !== false ? 'نشط' : 'غير نشط'}</td></tr>
            <tr><td style="padding:4px 8px;color:#555;">إجمالي الغرف</td><td style="padding:4px 8px;font-weight:bold;">${stats.total}</td>
                <td style="padding:4px 8px;color:#555;">المستخدمة</td><td style="padding:4px 8px;font-weight:bold;color:#b08f26;">${stats.used}</td></tr>
            <tr><td style="padding:4px 8px;color:#555;">المتبقية</td><td style="padding:4px 8px;font-weight:bold;color:green;">${stats.available}</td>
                <td style="padding:4px 8px;color:#555;">نسبة الإشغال</td><td style="padding:4px 8px;font-weight:bold;">${stats.occupancyPercentage}%</td></tr>
          </table>
          <div style="margin-top:6px;font-size:11px;color:#666;">${c.notes || 'لا توجد ملاحظات'}</div>
        </div>`;
      }).join('')}
    `;

    const fullContent = `
      <div dir="rtl" style="font-family:'Arial',sans-serif;padding:20px;color:#000;background-color:#fff;">
        ${buildExportHeader(settings, 'تقرير الاتفاقيات والفنادق')}
        ${summaryHtml}
        ${timelineHtml}
        ${meccaHtml}
        ${medinaHtml}
        ${detailedContractsHtml}
      </div>
    `;
    exportToWord('contracts_report', 'تقرير الاتفاقيات والفنادق', fullContent);
  };

  const printDate = new Date().toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  if (selectedContractId) {
    const c = contracts.find(x => x.id === selectedContractId);
    if (c) {
      return (
        <ContractDetailView
          contract={c}
          trips={trips}
          allContracts={contracts}
          settings={settings}
          onBack={() => setSelectedContractId(null)}
          onEdit={() => { setFormData(c); setIsAdding(true); }}
          onDelete={() => handleDelete(c.id)}
          onPreviewFile={(preview) => setPreviewFile(preview)}
          getContractStats={getContractStats}
        />
      );
    }
  }

  return (
    <>
      <div className="space-y-6 text-white h-full flex flex-col pt-4 pb-8 print:hidden">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/umrah')} 
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl border border-white/10 transition-colors text-sm font-semibold"
          >
            <ArrowRight size={16} />
            <span>رجوع</span>
          </button>
        </div>

        {/* Header section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold">إدارة الاتفاقيات والفنادق</h2>
            <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">تنظيم عقود سكن المعتمرين بملفاتهم وتفاصيل فترات الإقامة</p>
          </div>
          <div className="flex flex-wrap gap-3">
             <Can feature="contracts" action="print">
               <button 
                 onClick={() => window.print()}
                 className="bg-[#152238] border border-[#C5A880] text-[#C5A880] px-4 py-2.5 rounded-xl font-bold hover:bg-[#C5A880] hover:text-[#0A192F] transition-all flex items-center gap-2 text-sm shadow-md"
                 title="طباعة تقرير الاتفاقيات والفنادق"
               >
                 <Printer size={18} /> طباعة
               </button>
             </Can>
             <Can feature="contracts" action="export">
               <button 
                 onClick={handleExportWord}
                 className="bg-[#152238] border border-blue-400 text-blue-400 px-4 py-2.5 rounded-xl font-bold hover:bg-blue-400 hover:text-[#0A192F] transition-all flex items-center gap-2 text-sm shadow-md"
                 title="تصدير التقرير كملف Word"
               >
                 <FileText size={18} /> تصدير Word
               </button>
             </Can>
            {isAdmin && (
            <button 
              onClick={() => { resetForm(); setIsAdding(true); }} 
              className="bg-[var(--color-secondary)] text-[#0A192F] px-5 py-2.5 rounded-xl font-bold hover:bg-opacity-90 flex items-center gap-2 text-sm shadow-md transition-all transform hover:scale-[1.02]"
            >
              <Plus size={18} /> إضافة عقد اتفاقية جديدة
            </button>
            )}
          </div>
        </div>

      <ContractsTimeline contracts={sortedContracts} trips={trips} onSelectContract={setSelectedContractId} getContractStats={getContractStats} />

      <ContractsTable
        filteredContracts={filteredContracts}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        contracts={contracts}
        onSelectContract={setSelectedContractId}
        onEdit={(c) => { setFormData(c); setIsAdding(true); }}
        onDelete={handleDelete}
        getContractStats={getContractStats}
        hasOverlap={hasOverlap}
        currentActiveCount={currentActiveList.length}
        upcomingCount={upcomingList.length}
        expiredCount={expiredList.length}
        fullyOccupiedCount={fullyOccupiedList.length}
        totalCount={totalContracts}
        onPreviewFile={setPreviewFile}
      />

      <ContractFormModal
        isAdding={isAdding}
        formData={formData}
        setFormData={setFormData}
        onSave={handleSave}
        onCancel={() => setIsAdding(false)}
        fileInputRef={fileInputRef}
        previewFile={previewFile}
        setPreviewFile={setPreviewFile}
        removeAttachedFile={removeAttachedFile}
      />
    </div>

    <ContractsPrintReport contracts={sortedContracts} trips={trips} settings={settings} />
  </>
);
};
