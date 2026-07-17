import { Plane, CheckCircle2 } from 'lucide-react';

export const ManualRouteForm = ({ formData, setFormData, handleAdd, onCancel, isEditing, airports, getAirportName, getAirlineName, routes }) => {
  return (
    <div className="bg-[#0A192F]/80 p-6 rounded-2xl border border-white/10 flex flex-col gap-4 shadow-2xl print:hidden">
      <h3 className="font-bold text-[#C5A880]">إضافة يدوية</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#152238] border border-[var(--color-secondary)]/30 rounded-xl p-4 relative">
          <h4 className="font-bold text-[var(--color-secondary)] mb-3 flex items-center gap-2"><Plane size={16} /> رحلة الذهاب</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">اسم الخط الجوي</label>
              <input type="text" value={formData.airlineName || ''} onChange={e => setFormData({...formData, airlineName: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">رقم الرحلة</label>
              <input type="text" value={formData.departureFlightNumber || ''} onChange={e => setFormData({...formData, departureFlightNumber: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">المطار المغادر</label>
              <input type="text" value={formData.departureAirport || ''} onChange={e => setFormData({...formData, departureAirport: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">مطار الوصول</label>
              <input type="text" value={formData.arrivalAirport || ''} onChange={e => setFormData({...formData, arrivalAirport: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">التاريخ</label>
              <input type="text" placeholder="07DEC" value={formData.departureDate || ''} onChange={e => setFormData({...formData, departureDate: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">الوقت</label>
              <input type="text" placeholder="14:30" value={formData.departureTime || ''} onChange={e => setFormData({...formData, departureTime: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div className="col-span-2">
              <label className="text-gray-400 text-xs mb-1 block">المقاعد (مثل HK 40)</label>
              <input type="text" value={formData.seatBlock || ''} onChange={e => setFormData({...formData, seatBlock: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
          </div>
        </div>

        <div className="bg-[#152238] border border-white/10 rounded-xl p-4 relative">
          <h4 className="font-bold text-gray-300 mb-3 flex items-center gap-2"><Plane size={16} className="rotate-180" /> رحلة العودة</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">اسم الخط الجوي</label>
              <input type="text" value={formData.returnAirlineName || ''} onChange={e => setFormData({...formData, returnAirlineName: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">رقم الرحلة</label>
              <input type="text" value={formData.returnFlightNumber || ''} onChange={e => setFormData({...formData, returnFlightNumber: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">المطار المغادر</label>
              <input type="text" value={formData.returnDepartureAirport || ''} onChange={e => setFormData({...formData, returnDepartureAirport: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">مطار الوصول</label>
              <input type="text" value={formData.returnArrivalAirport || ''} onChange={e => setFormData({...formData, returnArrivalAirport: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">التاريخ</label>
              <input type="text" placeholder="07DEC" value={formData.returnDate || ''} onChange={e => setFormData({...formData, returnDate: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">الوقت</label>
              <input type="text" placeholder="14:30" value={formData.returnDepartureTime || ''} onChange={e => setFormData({...formData, returnDepartureTime: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
            <div className="col-span-2">
              <label className="text-gray-400 text-xs mb-1 block">المقاعد (مثل HK 40)</label>
              <input type="text" value={formData.returnSeatBlock || ''} onChange={e => setFormData({...formData, returnSeatBlock: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[var(--color-secondary)] w-full" dir="ltr" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2 p-4 border border-white/5 rounded-xl bg-[#0A192F]">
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
