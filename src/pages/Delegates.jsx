import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Trash2, FileOutput, FileText, FileDown, BarChart2, Users, ChevronDown } from 'lucide-react';
import { useData, normalizeArabic } from '../lib/store';
import { getToken } from '../lib/session';
import { exportWord, exportStatsWord, exportExcel, exportPDF, exportSupervisorReport } from '../lib/delegatesExport';
import { Can } from '../components/Can';
import { ExportMenu } from '../components/ExportMenu';
import { DelegateCard } from '../components/delegates/DelegateCard';
import DelegatesPrintReport from '../components/delegates/DelegatesPrintReport';
import { DelegateForm } from '../components/delegates/DelegateForm';
import { useAuth } from '../context/AuthContext';

export const Delegates = () => {
  const { isAdmin } = useAuth();
  const [delegates, setDelegates, , delApi] = useData('delegates', []);
  const [trips] = useData('trips', []);
  const [pilgrims] = useData('pilgrims', []);
  const [hajjApplicants] = useData('hajj-applicants', []);
  const [settings] = useData('settings', {
    companyNameAr: 'مايوركا للسياحة',
    companyNameEn: 'MAYORCA Travel',
    companyLogo: '',
    brandingColor: '#D90429',
    secondaryColor: '#C5A880'
  });
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [activeTab, setActiveTab] = useState('list');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [activeExport, setActiveExport] = useState(null);
  const exportAreaRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (exportAreaRef.current && !exportAreaRef.current.contains(e.target)) {
        setActiveExport(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigate = useNavigate();
  
  const resolveStatus = (status) => {
    if (!status || status === 'Not Registered' || status === 'غير مسجل') return 'غير مسجل';
    if (status === 'Registered - Not Activated' || status === 'مسجل وغير مفعل') return 'مسجل وغير مفعل';
    if (status === 'Registered - Activated' || status === 'مسجل ومفعل') return 'مسجل ومفعل';
    return 'غير مسجل';
  };

  const [formData, setFormData] = useState({ 
    code: '', 
    nameAr: '', 
    phoneEgypt: '', 
    phoneSaudi: '', 
    registrationStatus: 'غير مسجل', 
    registrationDate: '', 
    notes: '' 
  });

  const stats = {
    total: delegates.length,
    activated: delegates.filter(d => resolveStatus(d.registrationStatus) === 'مسجل ومفعل').length,
    notActivated: delegates.filter(d => resolveStatus(d.registrationStatus) === 'مسجل وغير مفعل').length,
    notRegistered: delegates.filter(d => resolveStatus(d.registrationStatus) === 'غير مسجل').length,
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!formData.nameAr || !formData.code) return;

    const delegateId = editingId;
    
    if (delegates.some(d => d.code === formData.code && (d._id || d.id) !== delegateId)) {
       alert("عذراً، كود المشرف موجود بالفعل. يرجى استخدام كود فريد.");
       return;
    }

    const json = delegateId
      ? await delApi.update(delegateId, formData)
      : await delApi.create(formData);

    if (!json.success) {
      alert(json.error?.message || 'فشل في حفظ البيانات');
      return;
    }
    
    setIsAdding(false);
    setEditingId(null);
    setFormData({ code: '', nameAr: '', phoneEgypt: '', phoneSaudi: '', registrationStatus: 'غير مسجل', registrationDate: '', notes: '' });
  };

  const handleEdit = (del) => {
    setFormData({
      code: del.code || '',
      nameAr: del.nameAr || '',
      phoneEgypt: del.phoneEgypt || '',
      phoneSaudi: del.phoneSaudi || '',
      registrationStatus: resolveStatus(del.registrationStatus),
      registrationDate: del.registrationDate || '',
      notes: del.notes || ''
    });
    setEditingId(del._id || del.id);
    setIsAdding(true);
  };

  const executeDelete = async () => {
    if(deleteConfirmId) {
      await delApi.remove(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const searchNormalized = normalizeArabic(search);
  const filtered = useMemo(() => delegates.filter(d => {
    const matchSearch = normalizeArabic(d.nameAr).includes(searchNormalized) || 
      d.code.includes(search) || 
      d.phoneEgypt.includes(search) || 
      d.phoneSaudi.includes(search);
    const matchFilter = filterStatus === 'All' || resolveStatus(d.registrationStatus) === filterStatus;
    return matchSearch && matchFilter;
  }), [delegates, searchNormalized, search, filterStatus]);

  const getUmrahCount = (id) => trips.filter(t => t.supervisorIds && t.supervisorIds.includes(id)).length;
  const getHajjCount = (id) => hajjApplicants.filter(p => p.delegateId === id).length;
  const getUmrahPilgrimsCount = (id) => trips.filter(t => t.supervisorIds?.includes(id)).reduce((acc, t) => acc + pilgrims.filter(p => p.tripId === t.id).length, 0);

  const supervisorStats = useMemo(() => delegates.map(d => ({
    ...d,
    umrahPilgrimsCount: getUmrahPilgrimsCount(d.id),
    hajjCount: getHajjCount(d.id)
  })), [delegates, trips, pilgrims, hajjApplicants]);

  const topUmrah = useMemo(() => [...supervisorStats]
    .filter(d => d.umrahPilgrimsCount > 0)
    .sort((a, b) => b.umrahPilgrimsCount - a.umrahPilgrimsCount), [supervisorStats]);
    
  const topHajj = useMemo(() => [...supervisorStats]
    .filter(d => d.hajjCount > 0)
    .sort((a, b) => b.hajjCount - a.hajjCount), [supervisorStats]);

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4">
      <div className="flex justify-between items-center hide-print">
        <div>
          <h2 className="text-2xl font-bold">المشرفون</h2>
          <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">قاعدة بيانات المشرفين الخارجيين والداخليين</p>
        </div>
        <div className="flex gap-2">
          <ExportMenu location="delegates" />
          {activeTab === 'list' ? (
            <>
              {isAdmin && (
              <div className="relative flex items-center gap-1" ref={exportAreaRef}>
                {[
                  { key: 'umrah', label: 'تصدير العمرة' },
                  { key: 'hajj', label: 'تصدير الحج' },
                  { key: 'total', label: 'تصدير الإجمالي' }
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setActiveExport(activeExport === item.key ? null : item.key)}
                    className={`flex items-center gap-1 bg-[#152238] border border-[#C5A880] text-[#C5A880] px-3 py-2 rounded-lg font-medium shadow-sm hover:bg-[#C5A880] hover:text-[#0A192F] transition text-xs ${activeExport === item.key ? 'bg-[#C5A880] text-[#0A192F]' : ''}`}
                  >
                    {item.label}
                    <ChevronDown size={14} />
                  </button>
                ))}
                {activeExport && (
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
                          onClick={() => { setActiveExport(null); exportSupervisorReport(activeExport, opt.key, supervisorStats, pilgrims, hajjApplicants, settings); }}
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
              )}

              {isAdmin && (
              <button onClick={() => setIsAdding(!isAdding)} className="flex items-center gap-2 bg-[#D90429] text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-opacity-90 transition">
                <Plus size={18} />
                <span>إضافة مشرف</span>
              </button>
              )}
            </>
          ) : (
            <>
              <Can feature="delegates" action="export">
              <button onClick={() => exportStatsWord(topUmrah, topHajj)} className="flex items-center gap-2 bg-[#152238] border border-[#C5A880] text-[#C5A880] px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-[#C5A880] hover:text-[#0A192F] transition text-sm">
                <FileDown size={16} /> تصدير Word
              </button>
              </Can>
              <Can feature="delegates" action="print">
              <button onClick={() => window.print()} className="flex items-center gap-2 bg-[#152238] border border-[#C5A880] text-[#C5A880] px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-[#C5A880] hover:text-[#0A192F] transition text-sm">
                <FileText size={16} /> طباعة الإحصائيات
              </button>
              </Can>
            </>
          )}
        </div>
      </div>

      {/* Page Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 hide-print">
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs text-gray-400 mb-1">إجمالي المشرفين</p>
          <p className="text-xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs text-green-400/70 mb-1">مسجل ومفعل</p>
          <p className="text-xl font-bold text-green-400">{stats.activated}</p>
        </div>
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs text-yellow-400/70 mb-1">مسجل وغير مفعل</p>
          <p className="text-xl font-bold text-yellow-400">{stats.notActivated}</p>
        </div>
        <div className="bg-[#152238] border border-white/5 rounded-xl p-4 text-center">
          <p className="text-xs text-gray-500 mb-1">غير مسجل</p>
          <p className="text-xl font-bold text-gray-400">{stats.notRegistered}</p>
        </div>
      </div>

      <DelegatesPrintReport
        delegates={delegates}
        filtered={filtered}
        resolveStatus={resolveStatus}
        getUmrahCount={getUmrahCount}
        getHajjCount={getHajjCount}
        activeTab={activeTab}
        settings={settings}
        topUmrah={topUmrah}
        topHajj={topHajj}
      />

      {isAdding && (
        <DelegateForm
          formData={formData}
          setFormData={setFormData}
          onSave={handleAdd}
          onCancel={() => { setIsAdding(false); setEditingId(null); setFormData({ code: '', nameAr: '', phoneEgypt: '', phoneSaudi: '', registrationStatus: 'غير مسجل', registrationDate: '', notes: '' }); }}
          isEditing={!!editingId}
        />
      )}

      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex-1 flex flex-col hide-print">
        <div className="flex border-b border-white/10 mb-6">
          <button 
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-4 text-sm font-bold transition-colors border-b-2 ${activeTab === 'list' ? 'text-[#C5A880] border-[#C5A880] bg-white/5' : 'text-gray-400 border-transparent hover:text-white hover:bg-white/5'}`}
          >
            عرض القائمة
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`flex-1 py-4 text-sm font-bold transition-colors border-b-2 ${activeTab === 'stats' ? 'text-[#C5A880] border-[#C5A880] bg-white/5' : 'text-gray-400 border-transparent hover:text-white hover:bg-white/5'}`}
          >
            الإحصائيات والأداء
          </button>
        </div>

        {activeTab === 'list' ? (
          <>
            <div className="flex justify-between items-center mb-6">
          <div className="relative w-64">
            <input 
              type="text" 
              placeholder="بحث بالاسم، الكود، الهاتف..." 
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-[#0A192F] border border-white/10 rounded-lg pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-[var(--color-secondary)] text-white"
            />
            <Search className="absolute right-3 top-2.5 text-gray-400" size={16} />
          </div>
          <div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="bg-[#0A192F] border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[var(--color-secondary)] text-white">
               <option value="All">الكل (حالة التسجيل)</option>
               <option value="غير مسجل">غير مسجل</option>
               <option value="مسجل وغير مفعل">مسجل وغير مفعل</option>
               <option value="مسجل ومفعل">مسجل ومفعل</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto">
          {filtered.map(del => (
            <DelegateCard
              key={del.id}
              delegate={del}
              onEdit={handleEdit}
              onDelete={setDeleteConfirmId}
              umrahCount={getUmrahCount(del.id)}
              hajjCount={getHajjCount(del.id)}
              status={resolveStatus(del.registrationStatus)}
              registrationDate={del.registrationDate}
            />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-10 opacity-50">لا يوجد مشرفين مسجلين.</div>
          )}
        </div>
        </>
        ) : (
          <div className="flex flex-col md:flex-row gap-6 overflow-y-auto">
            <div className="flex-1 bg-[#152238] rounded-2xl border border-white/5 p-6 place-self-start w-full">
               <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                 <BarChart2 className="text-[#C5A880]" />
                 أكثر المشرفين تسجيلاً لمعتمري العمرة
               </h3>
               {topUmrah.length === 0 ? (
                 <div className="text-center py-10 text-gray-500 text-sm">لا توجد بيانات</div>
               ) : (
                 <div className="space-y-4">
                   {topUmrah.map((d, i) => (
                     <div key={d.id} className="flex items-center gap-4 bg-[#0A192F] p-4 rounded-xl border border-white/5">
                        <div className="w-8 h-8 rounded-full bg-[#D90429]/20 text-[#D90429] flex items-center justify-center font-bold text-sm shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-white text-sm">{d.nameAr}</h4>
                          <p className="text-xs text-gray-400 mt-1">كود: {d.code}</p>
                        </div>
                        <div className="text-center px-4 py-1 rounded bg-[#C5A880]/10 border border-[#C5A880]/20">
                          <p className="text-xs text-[#C5A880] mb-1">المعتمرين</p>
                          <p className="font-bold text-white text-lg">{d.umrahPilgrimsCount}</p>
                        </div>
                     </div>
                   ))}
                 </div>
               )}
            </div>
            
            <div className="flex-1 bg-[#152238] rounded-2xl border border-white/5 p-6 place-self-start w-full">
               <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                 <Users className="text-[#C5A880]" />
                 أكثر المشرفين تسجيلاً لحجاج الحج
               </h3>
               {topHajj.length === 0 ? (
                 <div className="text-center py-10 text-gray-500 text-sm">لا توجد بيانات</div>
               ) : (
                 <div className="space-y-4">
                   {topHajj.map((d, i) => (
                     <div key={d.id} className="flex items-center gap-4 bg-[#0A192F] p-4 rounded-xl border border-white/5">
                        <div className="w-8 h-8 rounded-full bg-[#16a34a]/20 text-[#16a34a] flex items-center justify-center font-bold text-sm shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-white text-sm">{d.nameAr}</h4>
                          <p className="text-xs text-gray-400 mt-1">كود: {d.code}</p>
                        </div>
                        <div className="text-center px-4 py-1 rounded bg-[#16a34a]/10 border border-[#16a34a]/20">
                          <p className="text-xs text-[#16a34a] mb-1">الحجاج</p>
                          <p className="font-bold text-white text-lg">{d.hajjCount}</p>
                        </div>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          </div>
        )}
      </div>

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0A192F] border border-red-500/30 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
              <Trash2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">تأكيد الحذف</h3>
            <p className="text-gray-400 mb-6">هل أنت متأكد من حذف هذا المشرف؟ لا يمكن التراجع عن هذا الإجراء.</p>
            <div className="flex gap-3" dir="rtl">
              <button onClick={executeDelete} className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-colors">تأكيد</button>
              <button onClick={() => setDeleteConfirmId(null)} className="flex-1 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold transition-colors">إلغاء</button>
            </div>
          </div>
        </div>
      )}

{/* Print Styles */}
<style>{`
@media print {
    body * { visibility: hidden; }
    .print\\:block, .print\\:block * { visibility: visible; }
    .print\\:block { 
      position: absolute !important; 
      left: 0 !important; 
      top: 0 !important; 
      width: 100% !important; 
      margin: 0 !important; 
      box-shadow: none !important;
      background: white !important;
    }
    .hide-print { display: none !important; }
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body {
      background: white !important;
      height: 100% !important;
    }
  }
`}</style>
    </div>
  );
};

