import React from 'react';
import { X, Building2, Save, FileUp, FileText, Download } from 'lucide-react';
import { RoomTypeInput } from './RoomTypeInput';
import { Can } from '../Can';

export const ContractFormModal = ({ isAdding, formData, setFormData, onSave, onCancel, fileInputRef, previewFile, setPreviewFile, removeAttachedFile }) => {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          contractFile: reader.result,
          contractFileName: file.name
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      {isAdding && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#0A192F] border border-white/10 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl my-8">
            <div className="p-6 bg-[#152238] flex justify-between items-center border-b border-white/5">
              <h3 className="font-bold text-lg text-[#C5A880] flex items-center gap-2">
                <Building2 size={20} />
                {formData.id ? 'تعديل بيانات العقد السكني' : 'إضافة عقد سكني واتفاقية جديدة'}
              </h3>
              <button onClick={onCancel} className="text-gray-400 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">رقم العقد الإشاري *</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="مثال: CNT-2026-001" 
                    value={formData.contractNumber || ''} 
                    onChange={e => setFormData({...formData, contractNumber: e.target.value})} 
                    className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] text-sm font-mono" 
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">اسم الفندق / الجهة المتعاقد معها *</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="مثال: فندق موفنبيك أنوار المدينة" 
                    value={formData.name || ''} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] text-sm" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center pt-2">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">المدينة (نوع العقد) *</label>
                  <select 
                    value={formData.city || 'مكة'} 
                    onChange={e => setFormData({...formData, city: e.target.value})} 
                    className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] text-sm"
                  >
                    <option value="مكة">مكة المكرمة</option>
                    <option value="المدينة">المدينة المنورة</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-5 pr-1">
                  <input 
                    type="checkbox" 
                    id="isActiveCheckbox" 
                    checked={formData.isActive !== false} 
                    onChange={e => setFormData({...formData, isActive: e.target.checked})} 
                    className="w-4 h-4 rounded border-white/10 text-[var(--color-secondary)] focus:ring-[var(--color-secondary)] bg-[#152238]" 
                  />
                  <label htmlFor="isActiveCheckbox" className="text-sm text-gray-300 select-none cursor-pointer">هذا العقد نشط وصالح للتشغيل</label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">تاريخ الدخول المعتمد بالفندق (Check-In)</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      value={formData.checkInDate || ''} 
                      onChange={e => setFormData({...formData, checkInDate: e.target.value})} 
                      className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] text-sm font-mono" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">تاريخ الخروج المعتمد بالفندق (Check-Out)</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      value={formData.checkOutDate || ''} 
                      onChange={e => setFormData({...formData, checkOutDate: e.target.value})} 
                      className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] text-sm font-mono" 
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#C5A880]">بيانات الفندق والاتصال التفصيلية</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">اسم الفندق الرسمي</label>
                    <input 
                      type="text" 
                      placeholder="مثال: فندق دار التوحيد" 
                      value={formData.hotelName || ''} 
                      onChange={e => setFormData({...formData, hotelName: e.target.value})} 
                      className="w-full bg-[#152238] border border-white/5 rounded-lg px-3 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">مسؤول التواصل بالفندق</label>
                    <input 
                      type="text" 
                      placeholder="اسم موظف الحجوزات أو مدير الفندق" 
                      value={formData.contactPerson || ''} 
                      onChange={e => setFormData({...formData, contactPerson: e.target.value})} 
                      className="w-full bg-[#152238] border border-white/5 rounded-lg px-3 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">رقم هاتف الفندق / التواصل</label>
                    <input 
                      type="text" 
                      placeholder="مثال: +966..." 
                      value={formData.hotelPhone || ''} 
                      onChange={e => setFormData({...formData, hotelPhone: e.target.value})} 
                      className="w-full bg-[#152238] border border-white/5 rounded-lg px-3 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs font-mono" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">عنوان الفندق</label>
                    <input 
                      type="text" 
                      placeholder="مثال: شارع إبراهيم الخليل، مكة" 
                      value={formData.hotelAddress || ''} 
                      onChange={e => setFormData({...formData, hotelAddress: e.target.value})} 
                      className="w-full bg-[#152238] border border-white/5 rounded-lg px-3 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs" 
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#C5A880]">توزيع غرف الفندق (مخزون الاتفاقية)</h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <RoomTypeInput label="غرف فردية (Single)" fieldName="singleRooms" value={formData.singleRooms} onChange={(f, v) => setFormData({...formData, [f]: v})} />
                  <RoomTypeInput label="غرف ثنائية (Double)" fieldName="doubleRooms" value={formData.doubleRooms} onChange={(f, v) => setFormData({...formData, [f]: v})} />
                  <RoomTypeInput label="غرف ثلاثية (Triple)" fieldName="tripleRooms" value={formData.tripleRooms} onChange={(f, v) => setFormData({...formData, [f]: v})} />
                  <RoomTypeInput label="غرف رباعية (Quad)" fieldName="quadRooms" value={formData.quadRooms} onChange={(f, v) => setFormData({...formData, [f]: v})} />
                  <RoomTypeInput label="غرف خماسية (Quint)" fieldName="quintupleRooms" value={formData.quintupleRooms} onChange={(f, v) => setFormData({...formData, [f]: v})} />
                  <RoomTypeInput label="غرف سداسية (Sextuple)" fieldName="sextupleRooms" value={formData.sextupleRooms} onChange={(f, v) => setFormData({...formData, [f]: v})} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">إجمالي سعة الغرف (يتم حسابه تلقائياً)</label>
                    <input 
                      disabled
                      type="text" 
                      placeholder="مثال: 0"
                      value={
                        ((parseInt(formData.singleRooms, 10) || 0) +
                        (parseInt(formData.doubleRooms, 10) || 0) +
                        (parseInt(formData.tripleRooms, 10) || 0) +
                        (parseInt(formData.quadRooms, 10) || 0) +
                        (parseInt(formData.quintupleRooms, 10) || 0) +
                        (parseInt(formData.sextupleRooms, 10) || 0)) || formData.totalRooms || 0
                      } 
                      className="w-full bg-[#0A192F]/50 border border-white/5 rounded-lg px-3 py-1.5 text-[var(--color-secondary)] font-bold outline-none text-xs font-mono cursor-not-allowed opacity-80" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">غرف مستهلكة يدوياً خارج النظام (Used Offset)</label>
                    <input 
                      type="number" 
                      min="0"
                      placeholder="مثال: 0"
                      value={formData.usedRoomsManual === undefined ? '' : formData.usedRoomsManual} 
                      onChange={e => setFormData({...formData, usedRoomsManual: e.target.value === '' ? undefined : parseInt(e.target.value, 10)})} 
                      className="w-full bg-[#152238] border border-white/5 rounded-lg px-3 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs font-mono" 
                    />
                  </div>
                </div>
              </div>

              <div className="border border-dashed border-white/10 rounded-xl p-4 bg-[#0d1a2f]">
                <label className="block text-xs text-gray-400 mb-2">مستند أو صورة الاتفاقية (PDF / صور)</label>
                
                {formData.contractFile ? (
                  <div className="flex items-center justify-between bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="flex items-center gap-2.5 truncate max-w-[80%]">
                      <FileText size={18} className="text-[var(--color-secondary)] shrink-0" />
                      <span className="text-xs text-gray-200 truncate font-mono" title={formData.contractFileName}>
                        {formData.contractFileName || 'مستند العقد المرفق'}
                      </span>
                    </div>
                    <button 
                      type="button" 
                      onClick={removeAttachedFile} 
                      className="text-red-400 hover:text-white text-xs px-2.5 py-1 rounded bg-red-400/10 transition-colors"
                    >
                      إزالة الملف
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <input 
                      type="file" 
                      id="contract-file-input" 
                      ref={fileInputRef}
                      onChange={handleFileChange} 
                      accept="image/*,application/pdf" 
                      className="hidden" 
                    />
                    <label 
                      htmlFor="contract-file-input" 
                      className="mx-auto cursor-pointer flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-white transition"
                    >
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                        <FileUp size={20} className="text-gray-400" />
                      </div>
                      <span className="text-xs">اضغط هنا أو قم بسحب الملف لرفع العقد</span>
                      <span className="text-[10px] text-gray-500">صيغ مقبولة: PDF, PNG, JPG, JPEG</span>
                    </label>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">ملاحظات وبنود إضافية</label>
                <textarea 
                  rows={3} 
                  placeholder="ملاحظات تشغيلية، عدد الغرف المتعاقد عليها، شروط الدفع..."
                  value={formData.notes || ''} 
                  onChange={e => setFormData({...formData, notes: e.target.value})} 
                  className="w-full bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white outline-none focus:border-[var(--color-secondary)] text-sm"
                ></textarea>
              </div>
            </div>
            
            <div className="p-6 bg-[#152238] border-t border-white/5">
              <button 
                onClick={onSave} 
                className="w-full bg-[var(--color-secondary)] text-[#0A192F] font-bold py-3 rounded-xl hover:bg-opacity-90 flex justify-center items-center gap-2 text-sm shadow-md transition-colors"
              >
                <Save size={18} /> حفظ الاتفاقية
              </button>
            </div>
          </div>
        </div>
      )}

      {previewFile && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-[#0A192F] border border-white/10 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 bg-[#152238] flex justify-between items-center border-b border-white/5">
              <div>
                <h3 className="font-bold text-base text-[#C5A880]">{previewFile.hotel}</h3>
                <p className="text-xs text-gray-400 mt-0.5 font-mono">عقد رقم: {previewFile.number}</p>
              </div>
              <div className="flex items-center gap-3">
                 <Can feature="contracts" action="download">
                   <a 
                     href={previewFile.content} 
                     download={previewFile.name}
                     className="bg-white/5 hover:bg-white/10 text-white p-2 rounded-lg transition text-xs flex items-center gap-1.5 font-bold"
                     title="تحميل الملف"
                   >
                     <Download size={15} />
                     تحميل
                   </a>
                 </Can>
                <button 
                  onClick={() => setPreviewFile(null)} 
                  className="text-gray-400 hover:text-white transition p-1.5 bg-white/5 rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-auto flex items-center justify-center flex-1 bg-[#050e1b]">
              {previewFile.content.startsWith('data:application/pdf') ? (
                <div className="w-full h-[65vh] flex flex-col items-center justify-center gap-4 text-center">
                  <FileText size={48} className="text-[var(--color-secondary)]" />
                  <p className="text-sm text-gray-300">مستند PDF مرفق بالاتفاقية</p>
                   <Can feature="contracts" action="download">
                     <a 
                       href={previewFile.content} 
                       download={previewFile.name} 
                       className="bg-[var(--color-secondary)] text-[#0A192F] px-5 py-2.5 rounded-xl font-bold hover:bg-opacity-90 text-xs flex items-center gap-2"
                     >
                       <Download size={16} /> تحميل وعرض ملف PDF بالكامل
                     </a>
                   </Can>
                </div>
              ) : (
                <img 
                  src={previewFile.content} 
                  alt={`صورة العقد - ${previewFile.hotel}`} 
                  className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-lg border border-white/5" 
                />
              )}
            </div>
            
            <div className="p-4 bg-[#152238] border-t border-white/5 text-center text-xs text-gray-500 font-mono">
              {previewFile.name}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
