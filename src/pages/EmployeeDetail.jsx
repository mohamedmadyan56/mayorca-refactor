import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Key, ArrowLeft, Shield, Smartphone, Activity, Lock, Unlock, CheckCircle, XCircle, Power, PowerOff, Monitor, Tablet, Smartphone as PhoneIcon } from 'lucide-react';
import { useData } from '../lib/store';
import { getToken } from '../lib/session';
import { useAuth } from '../context/AuthContext';

const FEATURE_LABELS = {
  reports: { label: 'التقارير', actions: { export: 'تصدير', print: 'طباعة' } },
  manifest: { label: 'كشف الرحلة', actions: { export: 'تصدير', print: 'طباعة' } },
  contracts: { label: 'الاتفاقيات', actions: { export: 'تصدير', print: 'طباعة', download: 'تحميل الملفات' } },
  delegates: { label: 'المناديب', actions: { export: 'تصدير', print: 'طباعة' } },
  delegateProfile: { label: 'صفحة المندوب', actions: { export: 'تصدير', print: 'طباعة' } },
  flightRoutes: { label: 'مسارات الطيران', actions: { export: 'تصدير', print: 'طباعة' } },
  pilgrims: { label: 'المعتمرين', actions: { export: 'تصدير Excel' } },
  hajj: { label: 'الحج', actions: { print: 'طباعة' } },
  documents: { label: 'مركز المستندات', actions: { download: 'تحميل', upload: 'رفع' } }
};

const FORMAT_BADGES = {
  export: [
    { label: 'Word', cls: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { label: 'Excel', cls: 'bg-green-500/10 text-green-400 border-green-500/20' },
    { label: 'PDF', cls: 'bg-red-500/10 text-red-400 border-red-500/20' },
  ],
  print: [
    { label: 'Print', cls: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  ],
  download: [
    { label: 'Download', cls: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  ],
  upload: [
    { label: 'Upload', cls: 'bg-teal-500/10 text-teal-400 border-teal-500/20' },
  ],
};

export const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [employees, , , empApi] = useData('employees', []);
  const [fingerprints, setFingerprints] = useState([]);
  const [activities, setActivities] = useState([]);

  const employee = employees.find(e => (e._id || e.id) === id);
  const empFingerprints = fingerprints.filter(f => String(f.employeeId) === id);
  const empActivities = activities.filter(a => String(a.employeeId) === id).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const [permissions, setPermissions] = useState(null);
  const [editName, setEditName] = useState('');
  const [editPin, setEditPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    if (employee) {
      setPermissions({ ...employee.permissions });
      setEditName(employee.name || '');
      setEditPin('');
    }
  }, [employee]);

  useEffect(() => {
    const fetchActivities = async () => {
      const token = getToken();
      if (!token) return;
      try {
        const res = await fetch('/api/activities', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const json = await res.json();
        if (json.success) {
          const allActivities = json.data || [];
          setActivities(allActivities);
          setFingerprints(allActivities.filter(a => a.type === 'fingerprint'));
        }
      } catch {}
    };
    fetchActivities();
  }, []);

  const handleToggle = useCallback(async (feature, action) => {
    const newValue = !permissions?.[feature]?.[action];
    const newPermissions = {
      ...permissions,
      [feature]: { ...permissions?.[feature], [action]: newValue }
    };
    setPermissions(newPermissions);
    try {
      await empApi.update(id, { permissions: newPermissions });
    } catch {
      setPermissions(permissions);
    }
  }, [id, permissions, empApi]);

  const handleSaveInfo = async () => {
    const body = {};
    if (editName.trim() && editName.trim() !== employee.name) body.name = editName.trim();
    if (editPin) body.pin = editPin;
    if (Object.keys(body).length === 0) return;
    try {
      await empApi.update(id, body);
      setEditPin('');
    } catch {}
  };

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <p className="text-xl mb-4">الموظف غير موجود</p>
        <button onClick={() => navigate('/settings')} className="bg-[var(--color-secondary)] text-[#0A192F] px-6 py-2 rounded-lg font-bold">العودة للإعدادات</button>
      </div>
    );
  }

  const toggleDeviceLock = async (visitorId) => {
    const devices = employee.allowedDevices || [];
    const existingIndex = devices.findIndex(d => d.visitorId === visitorId);
    let newDevices;
    if (existingIndex >= 0) {
      newDevices = devices.filter((_, i) => i !== existingIndex);
    } else {
      newDevices = [...devices, { visitorId, active: true }];
    }
    const result = await empApi.update(id, { allowedDevices: newDevices });
    if (!result?.success) {
      console.error('Failed to update allowedDevices:', result?.error);
      return;
    }
    const browserInfo = navigator.userAgent;
    const token = getToken();
    if (token) {
      await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          employeeId: id,
          action: existingIndex >= 0 ? 'إلغاء تخصيص جهاز' : 'تخصيص جهاز',
          details: existingIndex >= 0 ? 'تم إلغاء تخصيص الجهاز' : `تم تخصيص الدخول من هذا الجهاز`,
          browserInfo,
          visitorId,
          timestamp: new Date().toISOString()
        })
      });
    }
  };

  const toggleDeviceStatus = async (deviceId, currentStatus) => {
    const token = getToken();
    if (!token) return;
    try {
      const res = await fetch(`/api/activities/fingerprints/${deviceId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setFingerprints(prev => prev.map(fp =>
          fp.id === deviceId ? { ...fp, isActive: !currentStatus } : fp
        ));
      }
    } catch {}
  };

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4 overflow-y-auto">
      <div className="flex items-center gap-4 shrink-0">
        <button onClick={() => navigate('/settings')} className="p-2 border border-white/10 rounded-lg hover:bg-white/5 transition text-gray-400 hover:text-white">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold">{employee.name}</h2>
          <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">
            موظف - تمت الإضافة في {new Date(employee.createdAt).toLocaleDateString('ar-EG')}
          </p>
        </div>
      </div>

      {/* Employee Info Section */}
      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <User size={20} className="text-[var(--color-secondary)]" /> معلومات الموظف
        </h3>
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs text-gray-400 mb-1.5">الاسم</label>
            <input
              type="text"
              value={editName}
              onChange={e => setEditName(e.target.value)}
              disabled={!isAdmin}
              className="w-full bg-[#0A192F]/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-secondary)] disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs text-gray-400 mb-1.5">كلمة المرور (PIN)</label>
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                value={editPin}
                onChange={e => setEditPin(e.target.value)}
                placeholder="اتركه فارغًا إذا لم ترد التغيير"
                disabled={!isAdmin}
                className="w-full bg-[#0A192F]/50 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-secondary)] pl-10 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              )}
            </div>
          </div>
          {isAdmin && (
            <button
              onClick={handleSaveInfo}
              className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-6 py-2.5 rounded-xl hover:bg-opacity-90 transition-all whitespace-nowrap"
            >
              حفظ
            </button>
          )}
        </div>
      </div>

      {/* Permissions Section */}
      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <Shield size={20} className="text-[var(--color-secondary)]" /> الصلاحيات
        </h3>

        <div className="overflow-x-auto border border-white/10 rounded-xl">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0A192F]/80 text-[var(--color-secondary)] border-b border-white/10 text-xs">
              <tr>
                <th className="px-4 py-3 font-bold">الميزة</th>
                <th className="px-4 py-3 font-bold">التنسيقات المتاحة</th>
                <th className="px-4 py-3 font-bold text-center">الصلاحية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {Object.entries(FEATURE_LABELS).map(([feature, config]) => (
                <tr key={feature} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 font-medium text-white whitespace-nowrap">{config.label}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(config.actions).map(([action]) => (
                        (FORMAT_BADGES[action] || []).map((badge, i) => (
                          <span key={`${action}-${i}`} className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${badge.cls} ${permissions?.[feature]?.[action] ? 'opacity-100' : 'opacity-40'}`}>
                            {badge.label}
                          </span>
                        ))
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1.5 items-end">
                      {Object.entries(config.actions).map(([action, actionLabel]) => (
                        <button
                          key={action}
                          onClick={() => handleToggle(feature, action)}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                            permissions?.[feature]?.[action]
                              ? 'bg-green-500/15 text-green-400'
                              : 'bg-red-500/10 text-red-400'
                          }`}
                        >
                          {permissions?.[feature]?.[action] ? <CheckCircle size={14} /> : <XCircle size={14} />}
                          {actionLabel}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fingerprints Section */}
      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <Smartphone size={20} className="text-[var(--color-secondary)]" /> بصمات الأجهزة المسجلة
        </h3>

        <div className="overflow-x-auto border border-white/10 rounded-xl">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0A192F]/80 text-[var(--color-secondary)] border-b border-white/10 text-xs">
              <tr>
                <th className="px-4 py-3 font-bold">الجهاز</th>
                <th className="px-4 py-3 font-bold">نظام التشغيل</th>
                <th className="px-4 py-3 font-bold">الشاشة</th>
                <th className="px-4 py-3 font-bold">آخر ظهور</th>
                <th className="px-4 py-3 font-bold text-center">الحالة</th>
                <th className="px-4 py-3 font-bold text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {empFingerprints.map(fp => (
                <tr key={fp.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {fp.device === 'Mobile' ? <PhoneIcon size={14} className="text-blue-400" /> :
                       fp.device === 'Tablet' ? <Tablet size={14} className="text-purple-400" /> :
                       <Monitor size={14} className="text-green-400" />}
                      <span className="text-xs text-gray-300">{fp.device || 'غير معروف'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{fp.os || '-'}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{fp.screen || '-'}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{new Date(fp.timestamp).toLocaleString('ar-EG')}</td>
                  <td className="px-4 py-3 text-center">
                    {fp.isActive ? (
                      <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-xs font-bold">مفعل</span>
                    ) : (
                      <span className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full text-xs font-bold">معطل</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {isAdmin && (
                        <button
                          onClick={() => toggleDeviceStatus(fp.id, fp.isActive)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                            fp.isActive
                              ? 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20'
                              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                          }`}
                        >
                          {fp.isActive ? <PowerOff size={14} /> : <Power size={14} />}
                          {fp.isActive ? 'تعطيل' : 'تفعيل'}
                        </button>
                      )}
                      <button
                        onClick={() => toggleDeviceLock(fp.visitorId)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                          (employee.allowedDevices || []).some(d => d.visitorId === fp.visitorId)
                            ? 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20'
                            : 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'
                        }`}
                      >
                        {(employee.allowedDevices || []).some(d => d.visitorId === fp.visitorId) ? <Unlock size={14} /> : <Lock size={14} />}
                        {(employee.allowedDevices || []).some(d => d.visitorId === fp.visitorId) ? 'إلغاء التخصيص' : 'تخصيص'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {empFingerprints.length === 0 && (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">لا توجد بصمات أجهزة مسجلة لهذا الموظف بعد</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activity Log Section */}
      <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <Activity size={20} className="text-[var(--color-secondary)]" /> سجل الأحداث
        </h3>

        <div className="overflow-x-auto border border-white/10 rounded-xl max-h-96 overflow-y-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0A192F]/80 text-[var(--color-secondary)] border-b border-white/10 text-xs sticky top-0">
              <tr>
                <th className="px-4 py-3 font-bold">التاريخ والوقت</th>
                <th className="px-4 py-3 font-bold">الإجراء</th>
                <th className="px-4 py-3 font-bold">التفاصيل</th>
                <th className="px-4 py-3 font-bold">الجهاز</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {empActivities.map(a => (
                <tr key={a.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-xs text-gray-400 font-mono">{new Date(a.timestamp).toLocaleString('ar-EG')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      a.action.includes('دخول') ? 'bg-green-500/10 text-green-400' :
                      a.action.includes('فاشلة') ? 'bg-red-500/10 text-red-400' :
                      a.action.includes('تعديل') || a.action.includes('تخصيص') ? 'bg-blue-500/10 text-blue-400' :
                      'bg-gray-500/10 text-gray-300'
                    }`}>
                      {a.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{a.details || '-'}</td>
                  <td className="px-4 py-3 text-xs text-gray-500 font-mono truncate max-w-[200px]" title={a.browserInfo}>{a.browserInfo || '-'}</td>
                </tr>
              ))}
              {empActivities.length === 0 && (
                <tr><td colSpan={4} className="text-center py-8 text-gray-500">لا توجد أحداث مسجلة لهذا الموظف بعد</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
