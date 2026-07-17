import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import FingerprintJS from '@fingerprintjs/fingerprintjs';

export const Login = () => {
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [fpData, setFpData] = useState({ visitorId: '', screen: '', os: '', device: '' });
  const [settings, setSettings] = useState({
    companyNameAr: 'مايوركا للسياحة', companyNameEn: 'MAYORCA Travel',
    brandingColor: '#D90429', companyLogo: ''
  });

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(res => { if (res.success) setSettings(res.data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    FingerprintJS.load().then(fp => fp.get()).then(result => {
      const ua = navigator.userAgent;
      let os = 'Unknown';
      if (ua.includes('Win')) os = 'Windows';
      else if (ua.includes('Mac')) os = 'MacOS';
      else if (ua.includes('Linux')) os = 'Linux';
      else if (ua.includes('Android')) os = 'Android';
      else if (ua.includes('iOS') || ua.includes('iPhone')) os = 'iOS';

      let device = 'Desktop';
      if (ua.includes('Mobile') || ua.includes('Android')) device = 'Mobile';
      else if (ua.includes('Tablet') || ua.includes('iPad')) device = 'Tablet';

      setFpData({
        visitorId: result.visitorId,
        screen: `${result.components?.screenResolution?.value?.join('x') || ''}`,
        os,
        device,
      });
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !pin.trim()) {
      setError('يرجى إدخال الاسم وكلمة المرور');
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          pin: pin.trim(),
          fingerprintId: fpData.visitorId,
        }),
      });
      const json = await res.json();

      if (!json.success) {
        setError(json.error?.message || 'خطأ في تسجيل الدخول');
        return;
      }

      const { user: userData, token } = json.data;

      const fpRes = await fetch('/api/activities/fingerprints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          visitorId: fpData.visitorId,
          browserInfo: navigator.userAgent,
          screen: fpData.screen,
          os: fpData.os,
          device: fpData.device,
        }),
      });
      const fpJson = await fpRes.json();

      if (fpJson.success && fpJson.data && fpJson.data.isActive === false) {
        setError('هذا الجهاز معطل. يرجى التواصل مع المدير لتفعيله.');
        return;
      }

      login({
        type: userData.role,
        name: userData.name,
        id: userData.id,
        permissions: userData.permissions || null,
      }, token, fpData.visitorId);
    } catch {
      setError('حدث خطأ أثناء الاتصال بالخادم');
    }
  };

  const getCompanyInitial = () => {
    const name = settings.companyNameEn || settings.companyNameAr || 'M';
    if (!name) return 'M';
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="flex h-screen items-center justify-center bg-[var(--color-primary)] p-4 text-white">
      <div className="w-full max-w-sm p-8 rounded-[2rem] card-gradient border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--color-secondary)] to-transparent"></div>

        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#D90429] rounded-2xl flex items-center justify-center shadow-lg mb-4 border-b-4 border-black/20 overflow-hidden" style={{backgroundColor: settings.brandingColor}}>
            {settings.companyLogo ? (
              <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold italic text-white">{getCompanyInitial()}</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-secondary)] text-center">{settings.companyNameAr}</h1>
          <p className="text-sm opacity-60 mt-1 uppercase tracking-widest font-mono text-center">{settings.companyNameEn} - ERP SYSTEM</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 opacity-80">الاسم</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0A192F] border border-white/10 rounded-xl px-4 py-3 text-right text-white focus:outline-none focus:border-[#C5A880] transition-colors shadow-inner"
              placeholder="admin"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 opacity-80">كلمة المرور</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full bg-[#0A192F] border border-white/10 rounded-xl px-4 py-3 text-center text-2xl tracking-widest text-[#C5A880] focus:outline-none focus:border-[#C5A880] transition-colors shadow-inner"
              placeholder="كلمة المرور"
            />
          </div>
          {error && <p className="text-[#D90429] text-sm text-center font-medium bg-[#D90429]/10 py-2 rounded-lg border border-[#D90429]/20">{error}</p>}
          <button type="submit" className="w-full bg-[var(--color-secondary)] text-[#0A192F] font-bold py-3 rounded-xl hover:bg-opacity-90 transition-colors shadow-lg">
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  );
};
