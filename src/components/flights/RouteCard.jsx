import { Plane, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const RouteCard = ({ route, onEdit, onDelete, getUsedSeats, extractSeatNum, trips, pilgrims, formatDateAr }) => {
  const { isAdmin } = useAuth();
  const usedSeats = getUsedSeats(route.id);

  return (
    <div className="bg-[#0A192F]/50 border border-white/10 rounded-2xl p-5 hover:border-[var(--color-secondary)]/50 transition-colors group relative flex flex-col min-w-0">
      <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        {isAdmin && (
          <>
            <button 
              onClick={() => onEdit(route)}
              className="text-gray-500 hover:text-blue-400"
              title="تعديل"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button 
              onClick={() => onDelete(route.id)}
              className="text-gray-500 hover:text-red-400"
              title="حذف"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#152238] rounded-full flex items-center justify-center text-[var(--color-secondary)] border border-white/10 shrink-0">
            <Plane size={24} />
          </div>
          <div>
            <h3 className="font-bold text-base leading-snug break-words text-white">{route.routeCode}</h3>
            <p className="text-sm text-gray-400 mt-1">{route.airlineName}</p>
            {route.provider && (
               <p className="text-xs text-[var(--color-secondary)] mt-1 px-2 py-0.5 bg-[var(--color-secondary)]/10 rounded-full w-fit">
                 مصدر: {route.provider}
               </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm mb-4">
         <div className="bg-[#152238] border border-white/5 rounded-lg p-2 text-center">
            <p className="text-xs text-gray-500">ذهاب</p>
            <p className="font-mono mt-1 text-[var(--color-secondary)]" dir="ltr">{route.departureFlightNumber || '-'}</p>
            <p className="text-xs text-gray-500 mt-1">{route.departureAirport && route.arrivalAirport ? `${route.departureAirport} → ${route.arrivalAirport}` : ''}</p>
            <p className="font-mono text-xs text-gray-400 mt-1">{route.departureDate} {route.departureTime}</p>
            {route.seatBlock && <p className="text-[10px] text-gray-500 mt-1">مقاعد: {route.seatBlock}</p>}
         </div>
         <div className="bg-[#152238] border border-white/5 rounded-lg p-2 text-center">
            <p className="text-xs text-gray-500">عودة</p>
            <p className="font-mono mt-1 text-[var(--color-secondary)]" dir="ltr">{route.returnFlightNumber || '-'}</p>
            <p className="text-xs text-gray-500 mt-1">{route.returnDepartureAirport && route.returnArrivalAirport ? `${route.returnDepartureAirport} → ${route.returnArrivalAirport}` : ''}</p>
            {route.returnAirlineName && <p className="text-[10px] text-gray-500 mt-0.5">{route.returnAirlineName}</p>}
            <p className="font-mono text-xs text-gray-400 mt-1">{route.returnDate} {route.returnDepartureTime}</p>
            {route.returnSeatBlock && <p className="text-[10px] text-gray-500 mt-1">مقاعد: {route.returnSeatBlock}</p>}
         </div>
      </div>

      {route.gdsRawText && (
        <div className="bg-[#152238]/50 p-4 rounded-lg border border-white/10 mb-4 text-left font-mono text-xs" dir="ltr">
          {route.gdsRawText.trim().split('\n').filter(l => l.trim()).map((line, idx) => (
            <p key={idx} className="text-gray-300 leading-relaxed whitespace-pre-wrap break-all">{line}</p>
          ))}
        </div>
      )}
      {route.operationalNotes && (
        <div className="mb-3 flex items-start gap-2 text-sm text-yellow-300/80 bg-yellow-400/5 border border-yellow-400/10 rounded-lg p-3">
          <span>ملاحظات:</span>
          <span>{route.operationalNotes}</span>
        </div>
      )}
      
      {(() => {
         const totalSeatsOut = extractSeatNum(route.seatBlock);
         const totalSeatsRet = extractSeatNum(route.returnSeatBlock || '');
         const remOut = totalSeatsOut - usedSeats;
         const remRet = totalSeatsRet - usedSeats;
         const occOutRatio = totalSeatsOut > 0 ? (usedSeats / totalSeatsOut) : 0;
         const occRetRatio = totalSeatsRet > 0 ? (usedSeats / totalSeatsRet) : 0;
         const occOutPercent = Math.round(occOutRatio * 100);
         const occRetPercent = Math.round(occRetRatio * 100);
         
         const getColors = (ratio) => {
            if (ratio >= 1) return { text: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20' };
            if (ratio >= 0.9) return { text: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20' };
            if (ratio >= 0.7) return { text: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/20' };
            return { text: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20' };
         };

         const outColors = getColors(occOutRatio);
         const retColors = getColors(occRetRatio);

         return (
            <div className="mt-4 flex flex-col gap-2">
               <div className={`border rounded-xl overflow-hidden ${outColors.bg} relative`}>
                  <div className="absolute top-0 right-0 bg-black/40 text-[10px] px-2 py-0.5 rounded-bl-lg text-gray-300">الذهاب</div>
                  <div className="grid grid-cols-4 gap-2 text-center p-3 pt-5">
                     <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 mb-1">المقاعد</span>
                        <span className="font-bold font-mono">{totalSeatsOut}</span>
                     </div>
                     <div className="flex flex-col border-r border-white/5">
                        <span className="text-[10px] text-gray-500 mb-1">المستخدم</span>
                        <span className="font-bold font-mono">{usedSeats}</span>
                     </div>
                     <div className="flex flex-col border-r border-white/5">
                        <span className="text-[10px] text-gray-500 mb-1">المتبقي</span>
                        <span className={`font-bold font-mono ${outColors.text}`}>{remOut}</span>
                     </div>
                     <div className="flex flex-col border-r border-white/5">
                        <span className="text-[10px] text-gray-500 mb-1">الإشغال</span>
                        <span className={`font-bold font-mono ${outColors.text}`}>{occOutPercent}%</span>
                     </div>
                  </div>
                  {remOut < 0 && (
                     <div className="bg-red-500/20 text-red-300 text-[10px] text-center py-1 border-t border-red-500/30">
                        تجاوز الذهاب ({-remOut}+)
                     </div>
                  )}
               </div>

               <div className={`border rounded-xl overflow-hidden ${retColors.bg} relative`}>
                  <div className="absolute top-0 right-0 bg-black/40 text-[10px] px-2 py-0.5 rounded-bl-lg text-gray-300">العودة</div>
                  <div className="grid grid-cols-4 gap-2 text-center p-3 pt-5">
                     <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 mb-1">المقاعد</span>
                        <span className="font-bold font-mono">{totalSeatsRet}</span>
                     </div>
                     <div className="flex flex-col border-r border-white/5">
                        <span className="text-[10px] text-gray-500 mb-1">المستخدم</span>
                        <span className="font-bold font-mono">{usedSeats}</span>
                     </div>
                     <div className="flex flex-col border-r border-white/5">
                        <span className="text-[10px] text-gray-500 mb-1">المتبقي</span>
                        <span className={`font-bold font-mono ${retColors.text}`}>{remRet}</span>
                     </div>
                     <div className="flex flex-col border-r border-white/5">
                        <span className="text-[10px] text-gray-500 mb-1">الإشغال</span>
                        <span className={`font-bold font-mono ${retColors.text}`}>{occRetPercent}%</span>
                     </div>
                  </div>
                  {remRet < 0 && (
                     <div className="bg-red-500/20 text-red-300 text-[10px] text-center py-1 border-t border-red-500/30">
                        تجاوز العودة ({-remRet}+)
                     </div>
                  )}
               </div>
            </div>
         );
      })()}
    </div>
  );
};
