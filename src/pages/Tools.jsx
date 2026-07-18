import { useState, useRef } from 'react';
import { UploadCloud, Folder, File, Download, Trash2, Archive, FileText, Image as ImageIcon, X, Sheet } from 'lucide-react';
import { useData } from '../lib/store';
import { Can } from '../components/Can';
import { getToken } from '../lib/session';

export const Tools = () => {
  const [documents, setDocuments, loading, api] = useData('documents', []);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const fileInputRef = useRef(null);
  
  const categories = [
    { id: 'Passport', title: 'أرشيف الجوازات', icon: <FileText size={18} /> },
    { id: 'Visa', title: 'أرشيف التأشيرات', icon: <FileText size={18} /> },
    { id: 'Barcode', title: 'أرشيف الباركود', icon: <ImageIcon size={18} /> },
    { id: 'ID', title: 'أرشيف الكارنيهات', icon: <ImageIcon size={18} /> },
    { id: 'General', title: 'مستندات عامة', icon: <Folder size={18} /> },
  ];

  const handleDelete = (id) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await api.remove(deleteTarget);
      setDeleteTarget(null);
    }
  };

  const handleDownload = async (doc) => {
    const token = getToken();
    if (!token) return;
    const res = await fetch(`/api/files/documents/${doc.storedFilename}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.originalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filtered = selectedCategory === 'الكل' 
    ? documents 
    : documents.filter(d => d.documentType === selectedCategory);

  return (
    <div className="space-y-6 text-white h-full flex flex-col pt-4">
        <div className="flex justify-between items-center bg-[#0A192F] p-6 rounded-2xl border border-white/5 shadow-2xl shrink-0">
        <div>
          <h2 className="text-3xl font-bold mb-2">مركز مستندات مايوركا</h2>
          <p className="text-sm text-[var(--color-secondary)] opacity-80 mt-1">أرشيف الجوازات، التأشيرات، والمستندات التشغيلية</p>
          <p className="text-xs text-gray-500 mt-1">الملفات المدعومة: PDF, Word, Excel, صور</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
        
        {/* Categories Sidebar */}
        <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 col-span-1 flex flex-col overflow-y-auto">
          <h3 className="font-bold mb-4 text-[#C5A880]">الأقسام</h3>
          <ul className="space-y-2">
            <li onClick={() => setSelectedCategory('الكل')} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition ${selectedCategory === 'الكل' ? 'bg-white/5 text-[var(--color-secondary)] border border-white/5' : 'hover:bg-white/5 text-gray-300'}`}>
              <Archive size={18} /> مساحة العمل (الكل)
            </li>
            {categories.map(c => (
              <li key={c.id} onClick={() => setSelectedCategory(c.id)} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition ${selectedCategory === c.id ? 'bg-white/5 text-[var(--color-secondary)] border border-white/5' : 'hover:bg-white/5 text-gray-300'}`}>
                {c.icon} {c.title}
              </li>
            ))}
          </ul>
        </div>

        {/* Files Area */}
        <div className="card-gradient rounded-3xl shadow-2xl border border-white/5 p-6 col-span-3 overflow-y-auto flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-xl text-[#C5A880]">المستندات المحفوظة</h3>
            <Can feature="documents" action="upload">
              <button className="bg-[var(--color-secondary)] text-[#0A192F] px-4 py-2 rounded-lg font-bold hover:bg-opacity-90 flex items-center gap-2 text-sm" onClick={() => fileInputRef.current?.click()}>
                  <UploadCloud size={16} /> رفع مستند
              </button>
            </Can>
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpeg,.jpg,.png,.webp,.gif"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        const reader = new FileReader();
                        reader.onload = async (ev) => {
                            const newDoc = {
                                documentType: selectedCategory === 'الكل' ? 'General' : selectedCategory,
                                storedFilename: ev.target.result,
                                originalFilename: file.name,
                                fileExtension: file.name.split('.').pop() || '',
                                uploadedAt: new Date().toISOString(),
                                size: file.size
                            };
                            const res = await api.create(newDoc);
                            if (!res.success) alert('فشل رفع المستند: ' + (res.error?.message || 'خطأ غير معروف'));
                        };
                        reader.readAsDataURL(file);
                        e.target.value = '';
                    }
                }} 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(doc => {
              const ext = doc.fileExtension?.toLowerCase() || '';
              const isExcel = ext === 'xls' || ext === 'xlsx';
              const isWord = ext === 'doc' || ext === 'docx';
              const isPdf = ext === 'pdf';
              const isImage = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext);
              return (
                <div key={doc.id} className="bg-[#0A192F]/50 border border-white/5 p-4 rounded-xl flex items-start gap-4 hover:border-[var(--color-secondary)]/30 transition group relative">
                  <button onClick={() => handleDelete(doc.id)} className="absolute top-2 left-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={16} />
                  </button>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center border border-white/10 shrink-0 ${isExcel ? 'bg-green-500/20 text-green-400' : isWord ? 'bg-blue-500/20 text-blue-400' : isPdf ? 'bg-red-500/20 text-red-400' : isImage ? 'bg-purple-500/20 text-purple-400' : 'bg-[#152238] text-[var(--color-secondary)]'}`}>
                    {isExcel ? <Sheet size={20} /> : isWord ? <FileText size={20} /> : isPdf ? <FileText size={20} /> : isImage ? <ImageIcon size={20} /> : <File size={20} />}
                  </div>
                  <div className="flex-1 min-w-0 pr-2">
                    <h4 className="font-bold text-sm truncate" title={doc.originalFilename}>{doc.originalFilename}</h4>
                    <p className="text-xs text-gray-400 mt-1 truncate">{doc.documentType}</p>
                    <p className="text-[10px] text-gray-600 mt-2 font-mono">{new Date(doc.uploadedAt).toLocaleString()} - {(doc.size / 1024).toFixed(2)} KB</p>
                  </div>
                  <Can feature="documents" action="download">
                    <button onClick={() => handleDownload(doc)} className="text-[var(--color-secondary)] hover:text-white transition opacity-0 group-hover:opacity-100 mt-auto bg-blue-500/20 p-2 rounded-lg">
                      <Download size={16} />
                    </button>
                  </Can>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500">لا توجد مستندات مرفوعة في هذا القسم (نمط المعاينة).</div>
            )}
          </div>
        </div>

      </div>
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" onClick={() => setDeleteTarget(null)}>
          <div className="bg-[#152238] border border-white/10 w-full max-w-md rounded-2xl p-6 shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setDeleteTarget(null)} className="absolute top-4 left-4 text-gray-400 hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-2">تأكيد الحذف</h2>
            <p className="text-gray-300 mb-6">هل أنت متأكد من الحذف؟ سيتم حذف الملف من النظام.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition">إلغاء</button>
              <button onClick={confirmDelete} className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition">حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
