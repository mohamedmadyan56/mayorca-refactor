import { ArrowRight, Users } from 'lucide-react';
import { getToken } from '../lib/session';

export const TripDashboard = ({
  activeTrip,
  tripPilgrims,
  delegates,
  flightRoutes,
  setViewingPilgrims,
  setSelectedTripId,
  setTrips,
  trips,
}) => {
  const isPilgrimReady = (p) => {
    const passportOk = p.passportType === 'أصل' || p.passportType === 'صورة';
    const visaOk = p.visaStatus === 'غير مطلوب' || p.visaStatus === 'تم';
    const barcodeOk = p.category === 'رضيع' || p.barcodeStatus === 'غير مطلوب' || p.barcodeStatus === 'تم';
    const permitOk = p.gender === 'أنثى' || p.travelPermit === 'غير مطلوب' || p.travelPermit === 'تم';
    const idOk = p.idCardStatus === 'تم';
    return passportOk && visaOk && barcodeOk && permitOk && idOk;
  };

  let men = 0, women = 0, children = 0, infants = 0;
  let passportOriginal = 0, passportPhoto = 0;
  let visaCompleted = 0, visaPending = 0;
  let barcodeCompleted = 0, barcodePending = 0;
  let permitCompleted = 0, permitPending = 0;
  let idCompleted = 0, idPending = 0;
  let readyToTravelCount = 0;

  tripPilgrims.forEach(p => {
    if (p.gender === 'ذكر') men++;
    if (p.gender === 'أنثى') women++;
    if (p.category === 'طفل') children++;
    if (p.category === 'رضيع') infants++;

    if (p.passportType === 'أصل') passportOriginal++;
    else if (p.passportType === 'صورة') passportPhoto++;

    if (p.visaStatus === 'تم') visaCompleted++;
    else if (p.visaStatus === 'قيد التنفيذ') visaPending++;

    if (p.barcodeStatus === 'تم') barcodeCompleted++;
    else if (p.barcodeStatus === 'قيد التنفيذ') barcodePending++;

    if (p.gender === 'ذكر') {
      if (p.travelPermit === 'تم') permitCompleted++;
      else if (p.travelPermit === 'قيد التنفيذ') permitPending++;
    }

    if (p.idCardStatus === 'تم') idCompleted++;
    else if (p.idCardStatus === 'قيد التنفيذ') idPending++;

    if (isPilgrimReady(p)) readyToTravelCount++;
  });

  const totalWithInfants = tripPilgrims.length;
  const operationalTotal = totalWithInfants - infants;
  const readinessPercentage = totalWithInfants > 0 ? ((readyToTravelCount / totalWithInfants) * 100).toFixed(1) : '0';
  const activeRoute = activeTrip.flightRouteId ? flightRoutes.find(f => f.id === activeTrip.flightRouteId) : null;
  const delegatesCount = activeTrip.supervisorIds?.length || 0;

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4 overflow-y-auto print:hidden">
      <div className="flex justify-between items-center shrink-0">
        <button 
          onClick={() => {
            setSelectedTripId(null);
            setViewingPilgrims(false);
          }} 
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl border border-white/10 transition-colors text-sm font-semibold"
          id="btn-back-to-trips"
        >
          <ArrowRight size={16} />
          <span>رجوع</span>
        </button>

        <button 
          onClick={() => setViewingPilgrims(true)} 
          className="flex items-center gap-2 bg-[#D90429] hover:bg-opacity-90 text-white px-5 py-2.5 rounded-xl font-bold shadow-md transition"
          id="btn-manage-pilgrims"
        >
          <Users size={18} />
          <span>إدارة المعتمرين ({totalWithInfants})</span>
        </button>
      </div>

      <div className="flex justify-between items-start bg-[#0A192F] p-6 rounded-2xl border border-white/5 shadow-2xl shrink-0" id="trip-header-info">
        <div>
          <h2 className="text-3xl font-bold mb-2">{activeTrip.tripName}</h2>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
              <div>تاريخ الذهاب: <span className="font-mono text-white">{activeTrip.travelDate || '-'}</span></div>
              <div>تاريخ العودة: <span className="font-mono text-white">{activeTrip.returnDate || '-'}</span></div>
              <div className={`px-2 py-0.5 rounded text-xs font-bold ${activeTrip.status === 'نشطة' ? 'bg-blue-500/20 text-blue-400' : activeTrip.status === 'مكتملة' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                {activeTrip.status}
              </div>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-xs text-gray-500 ml-2">المشرفون:</span>
            {activeTrip.supervisorIds && activeTrip.supervisorIds.length > 0 ? (
              activeTrip.supervisorIds.map(id => {
                const del = delegates.find(d => d.id === id);
                return (
                  <span key={id} className="bg-white/10 px-3 py-1 rounded-full text-xs text-white border border-white/5 flex items-center gap-2">
                    {del?.nameAr || 'مجهول'}
                  </span>
                );
              })
            ) : (
              <span className="text-yellow-500 text-xs">لا يوجد مشرفين معينين</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 shrink-0" id="trip-workspace-grid">
        
        <div className="bg-[#152238]/60 p-6 rounded-2xl border border-white/5 shadow-xl col-span-1 lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
            <h3 className="text-lg font-bold text-[#C5A880]">ملخص تشغيلي (إحصائيات الوكالة والتشغيل)</h3>
            <div className="bg-[#152238] px-3 py-1 rounded text-xs border border-white/10 font-mono flex items-center gap-2">
              نسبة الجاهزية: <span className={Number(readinessPercentage) === 100 ? 'text-green-400' : 'text-blue-400'}>{readinessPercentage}% ({readyToTravelCount}/{totalWithInfants})</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-4">
             <div className="bg-[#152238] rounded-xl p-3 border border-white/5 text-center font-bold">
               <p className="text-[10px] text-gray-400 mb-1">إجمالي المعتمرين</p>
               <p className="text-base mt-0.5 font-bold text-white font-mono">{totalWithInfants}</p>
             </div>
             <div className="bg-[#152238] rounded-xl p-3 border border-white/5 text-center font-bold">
               <p className="text-[10px] text-gray-400 mb-1">بدون الرضع</p>
               <p className="text-base mt-0.5 font-bold text-white font-mono">{operationalTotal}</p>
             </div>
             <div className="bg-[#152238] rounded-xl p-3 border border-white/5 text-center">
               <p className="text-[10px] text-gray-400 mb-1">الرجال</p>
               <p className="text-base mt-0.5 font-bold text-white font-mono">{men}</p>
             </div>
             <div className="bg-[#152238] rounded-xl p-3 border border-white/5 text-center">
               <p className="text-[10px] text-gray-400 mb-1">النساء</p>
               <p className="text-base mt-0.5 font-bold text-white font-mono">{women}</p>
             </div>
             <div className="bg-[#152238] rounded-xl p-3 border border-white/5 text-center">
               <p className="text-[10px] text-gray-400 mb-1">الأطفال / الرضع</p>
               <p className="text-xs mt-1 font-bold font-mono text-gray-200">{children} / {infants}</p>
             </div>
             <div className="bg-[#152238] rounded-xl p-3 border border-white/5 text-center">
               <p className="text-[10px] text-gray-400 mb-1">المشرفون</p>
               <p className="text-base mt-0.5 font-bold text-white font-mono">{delegatesCount}</p>
             </div>
          </div>

          <div className="bg-[#0A192F]/50 p-3 rounded-xl border border-white/5 mb-4">
            <h4 className="text-[11px] font-bold text-[#C5A880]/80 mb-2">موقف الوثائق ومؤشرات المتابعة المعلقة</h4>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
               <div className="bg-[#152238] rounded-lg p-2 border border-white/5 text-center">
                 <p className="text-[9px] text-gray-400">جوازات أصلية</p>
                 <p className="text-xs mt-0.5 font-bold font-mono text-white">{passportOriginal}</p>
               </div>
               <div className="bg-[#152238] rounded-lg p-2 border border-white/5 text-center">
                 <p className="text-[9px] text-gray-400">صور الجوازات</p>
                 <p className="text-xs mt-0.5 font-bold font-mono text-white">{passportPhoto}</p>
               </div>
               <div className="bg-[#152238] rounded-lg p-2 border border-blue-500/10 text-center">
                 <p className="text-[9px] text-blue-400">تأشيرات معلقة</p>
                 <p className="text-xs mt-0.5 font-bold font-mono text-red-400">{visaPending}</p>
               </div>
               <div className="bg-[#152238] rounded-lg p-2 border border-yellow-500/10 text-center">
                 <p className="text-[9px] text-yellow-400">باركود معلق</p>
                 <p className="text-xs mt-0.5 font-bold font-mono text-yellow-400">{barcodePending}</p>
               </div>
               <div className="bg-[#152238] rounded-lg p-2 border border-green-500/10 text-center">
                 <p className="text-[9px] text-green-400">تصاريح معلقة</p>
                 <p className="text-xs mt-0.5 font-bold font-mono text-amber-500">{permitPending}</p>
               </div>
               <div className="bg-[#152238] rounded-lg p-2 border border-purple-500/10 text-center">
                 <p className="text-[9px] text-purple-400">كارنيهات معلقة</p>
                 <p className="text-xs mt-0.5 font-bold font-mono text-red-400">{idPending}</p>
               </div>
            </div>
          </div>

          <div className="mt-auto border-t border-white/5 pt-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-[#C5A880]">قائمة تجهيز الرحلة</span>
              <span className={`text-xs px-3 py-1 rounded font-bold border ${activeTrip.chkVisas && activeTrip.chkBarcodes && activeTrip.chkFlights && activeTrip.chkIdCards && activeTrip.chkFiles ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>
                {activeTrip.chkVisas && activeTrip.chkBarcodes && activeTrip.chkFlights && activeTrip.chkIdCards && activeTrip.chkFiles ? 'جاهزة للتشغيل' : 'جاري التجهيز'}
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              {[
                { id: 'chkVisas', label: 'التأشيرات جاهزة' },
                { id: 'chkBarcodes', label: 'الباركود جاهز' },
                { id: 'chkFlights', label: 'تذاكر الطيران جاهزة' },
                { id: 'chkIdCards', label: 'الكارنيهات جاهزة' },
                { id: 'chkFiles', label: 'تم تسليم الملفات' },
              ].map(chk => (
                <label key={chk.id} className="flex items-center gap-2 cursor-pointer hover:text-white text-gray-300 transition-colors bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 hover:border-white/10">
                  <input 
                    type="checkbox" 
                    checked={!!activeTrip[chk.id]} 
                     onChange={async (e) => {
                        const token = getToken();
                        await fetch(`/api/trips/${activeTrip._id || activeTrip.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ [chk.id]: e.target.checked }) });
                        setTrips(trips.map(t => (t._id || t.id) === (activeTrip._id || activeTrip.id) ? { ...activeTrip, [chk.id]: e.target.checked } : t));
                     }}
                    className="rounded border-white/20 bg-transparent text-[var(--color-secondary)] focus:ring-[var(--color-secondary)] focus:ring-offset-[#0A192F] w-4 h-4"
                  />
                  {chk.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#152238]/60 p-6 rounded-2xl border border-white/5 shadow-xl col-span-1">
           <h3 className="text-lg font-bold mb-4 border-b border-white/5 pb-2 text-[#C5A880]">بيانات الطيران التشغيلية</h3>
           {activeRoute ? (
             <div className="space-y-3">
               <div className="flex justify-between items-center text-sm">
                 <span className="text-gray-400">الكود</span>
                 <span className="font-mono text-white font-bold">{activeRoute.routeCode}</span>
               </div>
               <div className="flex justify-between items-center text-sm">
                 <span className="text-gray-400">الناقل</span>
                 <span className="text-white">{activeRoute.airlineName}</span>
               </div>
               <div className="flex justify-between items-center text-sm">
                 <span className="text-gray-400">حصة المقاعد</span>
                 <span className="font-mono text-white bg-[#152238] px-2 py-0.5 rounded">{activeRoute.seatBlock}</span>
               </div>
               <div className="mt-4 pt-4 border-t border-white/5 whitespace-pre-wrap text-xs text-gray-300 font-mono" dir="ltr">
                 {activeRoute.autoGeneratedSummary}
               </div>
             </div>
           ) : (
             <div className="text-sm text-gray-500 text-center py-6">
               الرحلة غير مربوطة بمسار طيران تشغيلي.
             </div>
           )}
        </div>
        
        <div className="bg-[#152238]/60 p-6 rounded-2xl border border-white/5 shadow-xl col-span-1 lg:col-span-3">
           <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
               <h3 className="text-lg font-bold text-[#C5A880]">أرشيف المستندات السريع</h3>
               <button className="bg-[var(--color-secondary)] text-[#0A192F] px-4 py-2 rounded-lg font-bold text-sm hover:bg-opacity-90 transition">فتح مركز المستندات</button>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="col-span-full text-center py-4 text-xs text-gray-500">لا توجد مستندات لهذه الرحلة (تم تعطيل العرض في وضع المعاينة)</div>
           </div>
        </div>
      </div>
    </div>
  );
};
