import React from 'react';
import { Compass, ArrowLeft, Calendar, AlertTriangle } from 'lucide-react';
import { hasOverlap } from '../../lib/contractUtils';

export const ContractsTimeline = ({ contracts, trips, onSelectContract, getContractStats }) => {
  if (!contracts || contracts.length === 0) return null;

  return (
    <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-2xl space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-lg text-[#C5A880] flex items-center gap-2">
          <Compass size={20} className="text-[var(--color-secondary)]" />
          الخط الملاحي والجدول الزمني للتشغيل (مكة المكرمة ──← المدينة المنورة)
        </h3>
        <span className="text-xs text-gray-400 font-medium">مرتبة تاريخياً وتلقائياً حسب تاريخ الدخول (Check-In)</span>
      </div>
      
      <div className="flex flex-wrap items-stretch gap-4 pt-2">
        {contracts.map((c, idx) => {
          const isActive = c.isActive !== false;
          const overlap = hasOverlap(c, contracts);
          const isMecca = c.city === 'مكة';
          
          return (
            <React.Fragment key={c.id}>
              {idx > 0 && (
                <div className="flex items-center justify-center text-gray-500 self-center px-1">
                  <ArrowLeft size={18} className="animate-pulse text-[var(--color-secondary)]" />
                </div>
              )}
              <div className={`flex-1 min-w-[240px] max-w-[320px] rounded-2xl p-4 border transition-all ${
                overlap 
                  ? 'bg-red-950/25 border-red-500/40 hover:border-red-500/60 shadow-red-900/10 shadow-lg' 
                  : isMecca
                    ? 'bg-yellow-950/10 border-yellow-500/20 hover:border-yellow-500/40 shadow-md'
                    : 'bg-blue-950/10 border-blue-500/20 hover:border-blue-500/40 shadow-md'
              }`}>
                <div className="flex justify-between items-start mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isMecca ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {isMecca ? 'مكة المكرمة' : 'المدينة المنورة'}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono font-semibold bg-white/5 px-2 py-0.5 rounded-md font-mono">خطوة {idx + 1}</span>
                </div>
                
                <h4 className="font-bold text-sm text-white truncate mb-1" title={c.name}>{c.name}</h4>
                <p className="text-xs text-gray-400 font-mono flex items-center gap-1.5 mb-2">
                  <Calendar size={12} className="text-gray-500 shrink-0" />
                  <span>{c.checkInDate || 'غير محدد'}</span>
                  <span className="text-gray-600">←</span>
                  <span>{c.checkOutDate || 'غير محدد'}</span>
                </p>
                
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  {overlap && (
                    <span className="bg-red-500/20 text-red-400 text-[9px] px-2 py-0.5 rounded font-bold border border-red-500/30 flex items-center gap-1">
                      <AlertTriangle size={8} />
                      تداخل مواعيد!
                    </span>
                  )}
                  <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${
                    isActive ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'
                  }`}>
                    {isActive ? 'نشط تشغيلياً' : 'غير نشط'}
                  </span>
                </div>

                {c.totalRooms !== undefined && (
                  <div className="mt-3 pt-2.5 border-t border-white/5 space-y-1.5">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-400">مخزون الغرف الكلي:</span>
                      <span className="text-white font-mono font-bold">{getContractStats(c).total} غرف</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-400">المحجوز والمستعمل:</span>
                      <span className="text-amber-400 font-mono font-bold">{getContractStats(c).used} غرف</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-gray-400">الغرف المتاحة حالياً:</span>
                      <span className="text-green-400 font-mono font-bold">{getContractStats(c).available} غرف</span>
                    </div>

                    <div className="flex gap-1.5 pt-1">
                      {getContractStats(c).available === 0 ? (
                        <span className="bg-red-500/20 border border-red-500/30 text-red-400 text-[9px] font-bold px-2 py-1 rounded animate-pulse w-full text-center">
                          ممتلئ بالكامل 🚫
                        </span>
                      ) : (getContractStats(c).available / getContractStats(c).total) <= 0.2 ? (
                        <span className="bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[9px] font-bold px-2 py-1 rounded animate-pulse w-full text-center">
                          أقل من 20% متبقي ⚠️
                        </span>
                      ) : (
                        <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden mt-1">
                          <div 
                            className="h-full bg-green-500 rounded-full" 
                            style={{ width: `${getContractStats(c).occupancyPercentage}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
