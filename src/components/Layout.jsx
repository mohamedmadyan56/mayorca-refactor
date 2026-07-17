import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  LogOut,
  Search,
  X,
  FileText,
  FileSpreadsheet
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useData, normalizeArabic } from '../lib/store';
import { useAuth } from '../context/AuthContext';
import { getToken } from '../lib/session';

export function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [settings, , settingsLoading] = useData('settings', {
    companyNameAr: 'مايوركا للسياحة',
    companyNameEn: 'MAYORCA Travel',
    brandingColor: '#D90429',
    exportFormat: 'PDF',
    enableNotifications: true,
    companyLogo: '',
  });

  const [azkar, setAzkar] = useState([
    "سبحان الله وبحمده، سبحان الله العظيم",
    "اللهم صل وسلم على نبينا محمد",
    "لا حول ولا قوة إلا بالله",
    "أستغفر الله العظيم وأتوب إليه"
  ]);
  const [currentZikrIndex, setCurrentZikrIndex] = useState(0);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentZikrIndex((prev) => (prev + 1) % azkar.length);
    }, 30000);
    return () => clearInterval(timer);
  }, [azkar.length]);

  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }
    const q = normalizeArabic(searchQuery);
    const doSearch = async () => {
      let results = [];
      let trips = [], pilgrims = [], delegates = [], hajj = [];
      try {
        const token = getToken();
        const authHeaders = { Authorization: `Bearer ${token}` };
        const [tRes, pRes, dRes, hRes] = await Promise.all([
          fetch('/api/trips', { headers: authHeaders }),
          fetch('/api/pilgrims', { headers: authHeaders }),
          fetch('/api/delegates', { headers: authHeaders }),
          fetch('/api/hajj-applicants', { headers: authHeaders }),
        ]);
        const [tJson, pJson, dJson, hJson] = await Promise.all([tRes.json(), pRes.json(), dRes.json(), hRes.json()]);
        trips = tJson.data || tJson || [];
        pilgrims = pJson.data || pJson || [];
        delegates = dJson.data || dJson || [];
        hajj = hJson.data || hJson || [];
      } catch {
        trips = []; pilgrims = []; delegates = []; hajj = [];
      }
      (trips || []).forEach(t => {
        if (normalizeArabic(t.tripName).includes(q) || t.tripNumber?.includes(q)) {
          results.push({ type: 'رحلة عمرة', text: `${t.tripName} (${t.tripNumber})`, path: '/umrah', id: t.id });
        }
      });
      (pilgrims || []).forEach(p => {
        if (normalizeArabic(p.name).includes(q)) {
          results.push({ type: 'معتمر', text: p.name, path: '/umrah', id: p.id });
        }
      });
      (delegates || []).forEach(d => {
        if (normalizeArabic(d.name).includes(q) || d.code?.includes(q)) {
          results.push({ type: 'مندوب', text: d.name, path: '/delegates', id: d.id });
        }
      });
      (hajj || []).forEach(h => {
        if (normalizeArabic(h.name).includes(q) || h.nationalId?.includes(q)) {
          results.push({ type: 'متقدم حج', text: h.name, path: '/hajj', id: h.id });
        }
      });
      setSearchResults(results.slice(0, 10));
    };
    doSearch();
  }, [searchQuery]);

  const getCompanyInitial = () => {
    const name = settings.companyNameEn || settings.companyNameAr || 'M';
    if (!name) return 'M';
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--color-background)]">
      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-start pt-20" onClick={() => setSearchOpen(false)}>
           <div className="bg-[#152238] border border-white/10 w-full max-w-2xl rounded-2xl p-6 shadow-2xl relative" onClick={e => e.stopPropagation()}>
             <button onClick={() => setSearchOpen(false)} className="absolute top-4 left-4 text-gray-400 hover:text-white"><X size={20}/></button>
             <h2 className="text-xl font-bold text-white mb-4">البحث الشامل</h2>
             <input 
               autoFocus
               type="text" 
               placeholder="ابحث عن معتمر، رحلة، مندوب، مقدم حج..." 
               value={searchQuery}
               onChange={e => setSearchQuery(e.target.value)}
               className="w-full bg-[#0A192F] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[var(--color-secondary)] mb-4"
             />
             <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-2">
               {searchQuery && searchResults.length === 0 && (
                 <p className="text-gray-400 text-center py-4">لا توجد نتائج مطابقة</p>
               )}
               {searchResults.map((res) => (
                   <div key={res.id} onClick={() => { setSearchOpen(false); navigate(res.path, { state: { searchQuery, entityId: res.id } }); }} className="bg-[#0A192F]/50 border border-white/5 p-3 rounded-lg flex justify-between items-center cursor-pointer hover:bg-white/5 hover:border-[var(--color-secondary)] transition-colors">
                   <div className="flex items-center gap-3 text-white">
                      <FileText size={16} className="text-[var(--color-secondary)]" />
                      <span className="font-bold">{res.text}</span>
                   </div>
                   <span className="text-xs text-gray-400 bg-white/5 px-2 py-1 rounded">{res.type}</span>
                 </div>
               ))}
             </div>
           </div>
        </div>
      )}

      {/* Header */}
      <header className="h-20 shrink-0 card-gradient shadow-2xl border-b border-white/5 flex items-center justify-between px-6 z-10 w-full">
        
        {/* Brand / Navigation */}
        <div className="flex items-center gap-6">
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-12 h-12 bg-[#D90429] rounded-xl flex items-center justify-center shadow-lg border-b-2 border-black/20 group-hover:scale-105 transition-transform overflow-hidden" style={{backgroundColor: settings.brandingColor}}>
              {settings.companyLogo ? (
                <img src={settings.companyLogo} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold italic text-white leading-none mt-1">{getCompanyInitial()}</span>
              )}
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold tracking-tight text-[var(--color-secondary)] leading-none">{settings.companyNameAr}</h1>
              <p className="text-[10px] uppercase tracking-widest text-white/50 mt-1 font-semibold">{settings.companyNameEn}</p>
            </div>
          </div>

          {location.pathname !== '/' && (
            <button 
              onClick={() => navigate('/')}
              className="hidden md:flex items-center gap-2 text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg"
            >
              <Home size={18} />
              <span className="text-sm font-bold">الرئيسية</span>
            </button>
          )}
          <button 
            onClick={() => navigate('/templates')}
            className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              location.pathname.startsWith('/templates')
                ? 'bg-[var(--color-secondary)] text-[#0A192F]'
                : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
          >
            <FileSpreadsheet size={18} />
            <span className="text-sm font-bold">الكشوفات</span>
          </button>
        </div>

        {/* Center: Azkar */}
        <div className="hidden lg:flex bg-[#152238] px-4 py-2 rounded-full border border-[var(--color-secondary)]/20 items-center gap-3 shadow-inner">
          <div className="w-2 h-2 rounded-full bg-[var(--color-secondary)] azkar-pulse"></div>
          <span className="text-sm font-medium text-gray-200 animate-fade-in" key={currentZikrIndex}>
            {azkar[currentZikrIndex]}
          </span>
        </div>
        
        {/* Actions / User */}
        <div className="flex items-center gap-6">
          <button 
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-white/10 transition-colors shadow-sm"
              title="البحث الشامل"
            >
              <Search size={16} />
              <span className="hidden md:inline">بحث</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end border-r border-white/10 pr-4 mr-1">
                <p className="text-sm font-semibold text-white">{user?.name || 'admin'}</p>
                <p className="text-xs text-[var(--color-secondary)]">{isAdmin ? 'مدير' : 'موظف'}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[var(--color-secondary)] text-[#0A192F] flex items-center justify-center font-bold text-lg shadow-md">
                {(user?.name || 'أ')[0]}
              </div>
            </div>

            <button 
              onClick={logout}
              className="text-gray-400 hover:text-white hover:bg-white/5 p-2 rounded-lg transition-colors border border-transparent hover:border-white/10"
              title="تسجيل خروج"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 md:p-8 w-full max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
