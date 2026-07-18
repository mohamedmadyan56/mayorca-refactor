import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Settings, FileText, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { useData } from '../lib/store';
import { Can } from '../components/Can';
import { getToken } from '../lib/session';

export const ExportTemplates = () => {
  const [templates, setTemplates, loading, api] = useData('templates', []);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

  const [addError, setAddError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!newName.trim() || saving) return;
    setSaving(true);
    setAddError('');
    const newTmpl = {
      name: newName.trim(),
      config: {
        location: 'reports',
        header: {
          showCompanyNameAr: true,
          showCompanyNameEn: true,
          showLogo: true,
          showDate: true,
        },
        primaryEntityTable: 'pilgrims',
        rowCount: 10,
        columns: [
          {
            id: 'col_1',
            title: 'الاسم',
            table: 'pilgrims',
            field: 'name',
            isPrimaryEntity: true,
            color: '',
          },
          {
            id: 'col_2',
            title: 'رقم الهاتف',
            table: 'pilgrims',
            field: 'phone',
            isPrimaryEntity: false,
            color: '',
          },
        ],
        mergeRules: [],
        boxes: [],
        entityColors: {},
      },
    };
    try {
      const token = getToken();
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newTmpl),
      });
      const json = await res.json();
      if (!json.success) {
        setAddError(json.error?.message || 'فشل الحفظ');
        return;
      }
      setTemplates(prev => Array.isArray(prev) ? [...prev, json.data] : json.data);
      setNewName('');
      setAddError('');
      setShowAdd(false);
    } catch {
      setAddError('فشل الاتصال بالخادم');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await api.remove(id);
    setDeleteId(null);
    setAddError('');
  };

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">الكشوفات المخصصة</h2>
          <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">
            إدارة كشوفات التصدير المخصصة حسب احتياجاتك
          </p>
        </div>
        <Can feature="reports" action="export">
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-2 bg-[#D90429] text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-opacity-90 transition"
          >
            <Plus size={18} />
            إضافة كشف
          </button>
        </Can>
      </div>

      {showAdd && (
        <div className="bg-[#152238] border border-white/10 rounded-2xl p-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-1">اسم الكشف</label>
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
                placeholder="أدخل اسم الكشف..."
                className="w-full bg-[#0A192F] border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-secondary)]"
              />
              {addError && <p className="text-red-400 text-sm mt-2">{addError}</p>}
            </div>
            <button
              onClick={handleAdd}
              disabled={!newName.trim() || saving}
              className="bg-[var(--color-secondary)] text-[#0A192F] px-6 py-2.5 rounded-xl font-bold hover:bg-opacity-90 transition disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : null}
              {saving ? 'جاري الحفظ...' : 'حفظ'}
            </button>
            <button
              onClick={() => { setShowAdd(false); setNewName(''); setAddError(''); }}
              className="text-gray-400 hover:text-white px-3 py-2.5"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {templates.length === 0 && !showAdd && (
        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
          <FileText size={48} className="opacity-30 mb-4" />
          <p className="text-lg font-medium">لا توجد كشوفات مخصصة بعد</p>
          <p className="text-sm mt-1">أضف كشفاً جديداً للبدء</p>
        </div>
      )}

      <div className="grid gap-3">
        {templates.map((tmpl) => {
          const tmplId = tmpl.id || tmpl._id;
          return (
          <div
            key={tmplId}
            className="bg-[#152238] border border-white/10 rounded-2xl p-4 flex items-center justify-between hover:border-white/20 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-secondary)]/20 flex items-center justify-center">
                <FileText size={20} className="text-[var(--color-secondary)]" />
              </div>
              <div>
                <h3 className="font-bold text-white">{tmpl.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {tmpl.config?.columns?.length || 0} عمود - {tmpl.config?.rowCount || 0} صف
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate(`/templates/${tmplId}`)}
                className="flex items-center gap-1.5 bg-[var(--color-secondary)] text-[#0A192F] px-3.5 py-1.5 rounded-lg text-xs font-bold hover:bg-opacity-90 transition"
              >
                <Settings size={14} />
                ضبط الكشف
              </button>
              <button
                onClick={() => setDeleteId(tmplId)}
                className="flex items-center gap-1.5 bg-red-500/10 text-red-400 px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-red-500/20 transition border border-red-500/20"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          );
        })}
      </div>

      {deleteId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#0A192F] border border-red-500/30 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 text-center">
            <AlertTriangle size={40} className="text-red-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white mb-2">حذف الكشف</h3>
            <p className="text-gray-400 text-sm mb-4">هل أنت متأكد من حذف هذا الكشف؟</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 border border-white/10 hover:bg-white/5">إلغاء</button>
              <button onClick={() => handleDelete(deleteId)} className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white hover:bg-red-600">حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
