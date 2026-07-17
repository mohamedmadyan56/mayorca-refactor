export const DelegateForm = ({ formData, setFormData, onSave, onCancel, isEditing }) => {
  return (
    <form onSubmit={onSave} className="bg-[#0A192F]/80 p-6 rounded-2xl border border-white/10 flex flex-col gap-4 shadow-2xl hide-print">
      <div className="flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs text-gray-400 mb-1">الكود</label>
          <input required type="text" placeholder="الكود" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] w-[120px]" />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-gray-400 mb-1">الاسم (عربي)</label>
          <input required type="text" placeholder="الاسم" value={formData.nameAr} onChange={e => setFormData({...formData, nameAr: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] w-full" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">هاتف (مصر)</label>
          <input required type="text" placeholder="هاتف (مصر)" value={formData.phoneEgypt} onChange={e => setFormData({...formData, phoneEgypt: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] w-[150px]" />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">هاتف (السعودية)</label>
          <input type="text" placeholder="هاتف (السعودية)" value={formData.phoneSaudi} onChange={e => setFormData({...formData, phoneSaudi: e.target.value})} className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] w-[150px]" />
        </div>
      </div>
      <div className="flex flex-wrap gap-4 items-end bg-[#152238]/30 p-4 border border-white/5 rounded-xl">
         <div>
           <label className="block text-xs text-gray-400 mb-1">حالة التسجيل</label>
           <select value={formData.registrationStatus} onChange={e => setFormData({...formData, registrationStatus: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] w-[240px]">
              <option value="غير مسجل">غير مسجل</option>
              <option value="مسجل وغير مفعل">مسجل وغير مفعل</option>
              <option value="مسجل ومفعل">مسجل ومفعل</option>
           </select>
         </div>
          {formData.registrationStatus !== 'غير مسجل' && (
           <div>
             <label className="block text-xs text-gray-400 mb-1">تاريخ التسجيل</label>
             <input type="date" value={formData.registrationDate} onChange={e => setFormData({...formData, registrationDate: e.target.value})} className="bg-[#0A192F] border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] w-[160px]" />
           </div>
         )}
         <div className="flex-1">
          <label className="block text-xs text-gray-400 mb-1">ملاحظات</label>
          <input type="text" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="bg-[#0A192F] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] w-full" />
         </div>
      </div>
      <div className="flex gap-2 mt-2">
        <button type="submit" className="bg-[var(--color-secondary)] text-[#0A192F] font-bold px-6 py-2 rounded-lg hover:bg-opacity-90 min-w-[100px]">
          {isEditing ? 'حفظ التعديل' : 'إضافة'}
        </button>
        {isEditing && (
          <button type="button" onClick={onCancel} className="bg-gray-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-opacity-90 min-w-[100px]">
            إلغاء
          </button>
        )}
      </div>
    </form>
  );
};
