import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DownloadCloud, Trash2, Plus, UploadCloud, AlertCircle, Save, Shield, Building2, Palette, Users, ExternalLink } from 'lucide-react';
import { useData } from '../lib/store';
import { getToken } from '../lib/session';
import { useAuth, DEFAULT_PERMISSIONS } from '../context/AuthContext';
import { exportAllData, importAllData } from '../lib/backup';

export const Settings = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <Shield size={48} className="mb-4 opacity-50" />
        <p className="text-xl mb-2">ليس لديك صلاحية الوصول إلى هذه الصفحة</p>
        <p className="text-sm text-gray-600">هذه الصفحة مخصصة لمدير النظام فقط</p>
      </div>
    );
  }

  const [settings, setSettings, , settingsApi] = useData('settings', {
    companyNameAr: 'مايوركا للسياحة',
    companyNameEn: 'MAYORCA Travel',
    companyLogo: '',
    brandingColor: '#D90429',
    pinCode: '0000',
    exportFormat: 'PDF',
    enableNotifications: true
  });

  const [employees, setEmployees, , empApi] = useData('employees', []);

  const [formData, setFormData] = useState(settings);
  const [message, setMessage] = useState('');
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpPassword, setNewEmpPassword] = useState('');
  const [empMessage, setEmpMessage] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    await settingsApi.update('current', formData);
    setMessage('تم حفظ الإعدادات بنجاح!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, companyLogo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpPassword.trim()) return;
    const newEmp = {
      name: newEmpName.trim(),
      pin: newEmpPassword,
      createdAt: new Date().toISOString(),
      allowedDevices: [],
      permissions: { ...DEFAULT_PERMISSIONS }
    };
    await empApi.create(newEmp);
    setNewEmpName('');
    setNewEmpPassword('');
    setEmpMessage('تم إضافة الموظف بنجاح');
    setTimeout(() => setEmpMessage(''), 3000);
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
      await empApi.remove(id);
    }
  };

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">إعدادات النظام</h2>
          <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">تكوين الهوية البصرية، بيانات الشركة، والأمان</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        
        {/* Company Settings */}
        <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
             <Building2 size={20} className="text-[var(--color-secondary)]" /> بيانات الشركة
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">اسم الشركة (عربي)</label>
              <input type="text" value={formData.companyNameAr} onChange={e => setFormData({...formData, companyNameAr: e.target.value})} className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">اسم الشركة (إنجليزي)</label>
              <input type="text" value={formData.companyNameEn} onChange={e => setFormData({...formData, companyNameEn: e.target.value})} className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" dir="ltr" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">شعار الشركة (Logo Upload)</label>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]" />
              {formData.companyLogo && (
                <img src={formData.companyLogo} alt="Logo Preview" className="mt-2 h-16 object-contain" />
              )}
            </div>
          </div>
        </div>

        {/* Branding Settings */}
        <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
             <Palette size={20} className="text-[var(--color-secondary)]" /> الهوية البصرية
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">اللون الأساسي (Primary Color Hex)</label>
              <div className="flex gap-2">
                <input type="color" value={formData.brandingColor} onChange={e => setFormData({...formData, brandingColor: e.target.value})} className="w-10 h-10 rounded border-none bg-transparent cursor-pointer" />
                <input type="text" value={formData.brandingColor} onChange={e => setFormData({...formData, brandingColor: e.target.value})} className="flex-1 bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] uppercase font-mono" dir="ltr" />
              </div>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
             <Shield size={20} className="text-[var(--color-secondary)]" /> الأمان والدخول
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">رمز الدخول (PIN Code)</label>
              <input type="password" value={formData.pinCode} onChange={e => setFormData({...formData, pinCode: e.target.value})} className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] font-mono tracking-widest" dir="ltr" maxLength={4} />
            </div>
          </div>
        </div>

        {/* System Settings */}
        <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 flex flex-col relative">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
             <DownloadCloud size={20} className="text-[var(--color-secondary)]" /> تفضيلات النظام المطورة
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input type="checkbox" id="notifications" checked={formData.enableNotifications} onChange={e => setFormData({...formData, enableNotifications: e.target.checked})} className="w-5 h-5 accent-[var(--color-secondary)]" />
              <label htmlFor="notifications" className="text-sm cursor-pointer select-none text-white">تفعيل إشعارات التشغيل والنواقص</label>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1 mt-4">الصيغة الافتراضية للكشوفات</label>
              <select value={formData.exportFormat} onChange={e => setFormData({...formData, exportFormat: e.target.value})} className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]">
                <option value="PDF">PDF للطباعة المباشرة</option>
                <option value="Excel">Excel Sheet</option>
              </select>
            </div>
          </div>

          <div className="mt-auto pt-6 flex flex-col justify-end">
            {message && <p className="text-green-400 text-sm mb-2 text-center">{message}</p>}
            <button type="submit" className="w-full bg-[var(--color-secondary)] text-[#0A192F] font-bold py-3 rounded-lg hover:bg-opacity-90 flex items-center justify-center gap-2">
              <Save size={18} /> حفظ جميع الإعدادات
            </button>
          </div>
        </div>

      </form>

      {/* Employees Section */}
      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <Users size={20} className="text-[var(--color-secondary)]" /> الموظفين وصلاحيات النظام
        </h3>

        <form onSubmit={handleAddEmployee} className="flex flex-wrap items-end gap-3 mb-6 p-4 bg-[#0A192F]/50 rounded-2xl border border-white/5">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-gray-400 mb-1">اسم الموظف</label>
            <input
              type="text"
              value={newEmpName}
              onChange={e => setNewEmpName(e.target.value)}
              placeholder="أدخل اسم الموظف"
              className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]"
            />
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs text-gray-400 mb-1">رمز الدخول (PIN)</label>
            <input
              type="password"
              value={newEmpPassword}
              onChange={e => setNewEmpPassword(e.target.value)}
              placeholder="أدخل رمز الدخول"
              className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)]"
              maxLength={20}
              minLength={4}
            />
          </div>
          <button type="submit" className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-6 py-2 rounded-lg hover:bg-opacity-90 transition flex items-center gap-2">
            <Plus size={18} /> إضافة موظف
          </button>
        </form>

        {empMessage && <p className="text-green-400 text-sm mb-4 text-center">{empMessage}</p>}

        <div className="overflow-x-auto border border-white/10 rounded-xl">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0A192F]/80 text-[var(--color-secondary)] border-b border-white/10 text-xs">
              <tr>
                <th className="px-4 py-3 font-bold">اسم الموظف</th>
                <th className="px-4 py-3 font-bold">تاريخ الإضافة</th>
                <th className="px-4 py-3 font-bold text-center">تخصيص جهاز</th>
                <th className="px-4 py-3 font-bold text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 font-medium text-white">{emp.name}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{new Date(emp.createdAt).toLocaleDateString('ar-EG')}</td>
                  <td className="px-4 py-3 text-center">
                    {(emp.allowedDevices || []).length > 0 ? (
                      <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs font-bold">{(emp.allowedDevices || []).length} أجهزة</span>
                    ) : (
                      <span className="text-gray-500 text-xs">غير مخصص</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => navigate(`/employees/${emp.id}`)}
                        className="text-blue-400 hover:text-white hover:bg-blue-500/10 p-2 rounded-lg transition-colors"
                        title="فتح صفحة الموظف"
                      >
                        <ExternalLink size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteEmployee(emp.id)}
                        className="text-red-400 hover:text-white hover:bg-red-500/10 p-2 rounded-lg transition-colors"
                        title="حذف الموظف"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && (
                <tr><td colSpan={4} className="text-center py-8 text-gray-500">لا يوجد موظفين. قم بإضافة أول موظف من الأعلى.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Backup & Restore Section */}
      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <DownloadCloud size={20} className="text-[var(--color-secondary)]" /> النسخ الاحتياطي للبيانات
        </h3>
        <p className="text-sm text-gray-400 mb-4">قم بعمل نسخة احتياطية من جميع بيانات النظام (المعتمرين، الرحلات، العقود، المندوبين، الإعدادات) بشكل دوري لضمان عدم فقدانها.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={exportAllData} className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-6 py-3 rounded-lg hover:bg-opacity-90 flex items-center gap-2">
            <DownloadCloud size={18} /> تصدير نسخة احتياطية
          </button>
          <label className="bg-[#152238] border border-white/10 text-white font-bold px-6 py-3 rounded-lg hover:bg-white/5 flex items-center gap-2 cursor-pointer">
            <UploadCloud size={18} /> استعادة نسخة احتياطية
            <input type="file" accept=".json" className="hidden" onChange={e => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = async (ev) => {
                const result = ev.target?.result;
                if (typeof result !== 'string') return;
                if (confirm('سيتم استبدال جميع البيانات الحالية بنسخة الاحتياطي. هل أنت متأكد؟')) {
                  try {
                    await importAllData(result);
                    alert('تم استعادة النسخة الاحتياطية بنجاح! سيتم إعادة تحميل الصفحة.');
                    window.location.reload();
                  } catch (err) {
                    alert('فشل في استعادة النسخة: ' + err.message);
                  }
                }
              };
              reader.readAsText(file);
              e.target.value = '';
            }} />
          </label>
        </div>
      </div>

    </div>
  );
};
