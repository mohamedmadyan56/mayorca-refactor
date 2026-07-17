import { useState } from 'react';
import { Plane, CheckCircle2 } from 'lucide-react';
import { parseGDS } from '../../lib/gdsParser';

export const GDSRouteForm = ({ formData, setFormData, handleAdd, onCancel, isEditing, parseFlightLine, getAirportName, getAirlineName, routes }) => {
  const handleGdsParse = () => {
    const result = parseGDS(formData.gdsRawText, formData);
    if (result) setFormData(result);
  };

  return (
    <div className="bg-[#0A192F]/80 p-6 rounded-2xl border border-white/10 flex flex-col gap-4 shadow-2xl print:hidden">
      <h3 className="font-bold text-[#C5A880]">تحليل GDS</h3>
      <div className="flex flex-col gap-2">
        <textarea placeholder="الصق نص GDS هنا... (مثل: SV380 G 07DEC CAIMED)" value={formData.gdsRawText || ''} onChange={e => setFormData({...formData, gdsRawText: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-3 text-white outline-none focus:border-[var(--color-secondary)] w-full h-32 font-mono text-left" dir="ltr" />
        <button type="button" onClick={handleGdsParse} className="bg-[#152238] text-white border border-white/10 hover:border-white/30 transition px-4 py-2 rounded-lg w-fit ml-auto">تحليل وتعبئة المسار</button>
      </div>

      {formData.gdsRawText && formData.gdsRawText.trim().length > 0 && (
         <div className="mt-4 space-y-4">
            {formData.gdsRawText.trim().split('\n').filter(l => l.trim().length > 0).map((line, idx) => {
               const parsed = parseFlightLine(line);
               if (!parsed) return null;
               return (
                  <div key={idx} className="bg-[#152238] border border-[var(--color-secondary)]/30 rounded-xl p-4 relative">
                     <h4 className="font-bold text-[var(--color-secondary)] mb-3">{idx === 0 ? 'رحلة الذهاب' : 'رحلة العودة'}</h4>
                     <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                        <div>
                           <div className="text-gray-400 text-xs">اسم شركة الطيران</div>
                           <div className="font-bold">{parsed.airlineName}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">رقم الرحلة</div>
                           <div className="font-bold flex items-center gap-1"><Plane size={14} className="text-[var(--color-secondary)]"/> {parsed.flightNumber}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">تاريخ الرحلة</div>
                           <div className="font-bold">{parsed.dateAr}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">مدينة المغادرة</div>
                           <div className="font-bold">{parsed.depAirport}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">مدينة الوصول</div>
                           <div className="font-bold">{parsed.arrAirport}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">وقت الإقلاع</div>
                           <div className="font-bold text-yellow-500">{parsed.depTime || '-'}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">وقت الوصول</div>
                           <div className="font-bold text-yellow-500">{parsed.arrTime || '-'}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">الوصول في اليوم التالي</div>
                           <div className="font-bold">{parsed.isNextDay ? 'نعم' : 'لا'}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">عدد المقاعد</div>
                           <div className="font-bold text-green-400">{parsed.seatCount || '-'}</div>
                        </div>
                        <div>
                           <div className="text-gray-400 text-xs">مدة الرحلة</div>
                           <div className="font-bold text-[var(--color-secondary)]">{parsed.duration || 'غير محدد'}</div>
                        </div>
                        {parsed.unknownFields && (
                           <div className="col-span-full border-t border-white/5 pt-3 mt-1">
                              <div className="text-gray-400 text-xs mb-1">معلومات GDS الأصلية (يجب التحقق منها)</div>
                              <div className="font-mono text-gray-300 bg-black/20 p-2 rounded text-xs">
                                 {parsed.unknownFields}
                              </div>
                           </div>
                        )}
                     </div>
                  </div>
               );
            })}
         </div>
      )}
      
       <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 p-4 border border-white/5 rounded-xl bg-[#0A192F]">
          <input required type="text" placeholder="الكود (اسم الخط التفصيلي)" value={formData.routeCode || ''} onChange={e => setFormData({...formData, routeCode: e.target.value})} className="bg-[#152238] border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-[#C5A880] w-full" />
          <input type="text" placeholder="مصدر الحجز (مثل بوكو، النها)" value={formData.provider || ''} onChange={e => setFormData({...formData, provider: e.target.value})} className="bg-[#152238] border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-[#C5A880] w-full" />
          <input type="text" placeholder="ملاحظات تشغيلية" value={formData.operationalNotes || ''} onChange={e => setFormData({...formData, operationalNotes: e.target.value})} className="bg-[#152238] border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-[#C5A880] w-full" />
       </div>

      {(formData.departureFlightNumber && routes.some(r => r.id !== isEditing && r.departureFlightNumber === formData.departureFlightNumber && r.departureDate === formData.departureDate && r.returnDate === formData.returnDate)) && (
        <div className="bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 px-4 py-3 rounded-lg text-sm mb-2 font-bold font-sans">
           تم العثور على رحلة مشابهة
        </div>
      )}

      <button type="button" onClick={handleAdd} className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-8 py-3 rounded-xl hover:bg-opacity-90 w-fit ml-auto mt-2 flex items-center gap-2">
         <CheckCircle2 size={20} /> {isEditing ? 'تحديث الخط' : 'حفظ الخط النهائي'}
      </button>
      
      {isEditing && (
        <button type="button" onClick={onCancel} className="bg-gray-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-opacity-90 w-fit ml-auto mt-2">
          إلغاء التعديل
        </button>
      )}
    </div>
  );
};
