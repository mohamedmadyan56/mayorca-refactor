import { UserCircle, Phone, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const statusClass = (status) => {
  if (status === 'مسجل ومفعل') return 'text-green-400';
  if (status === 'مسجل وغير مفعل') return 'text-yellow-400';
  return 'text-gray-400';
};

export const DelegateCard = ({ delegate, onEdit, onDelete, umrahCount, hajjCount, status, registrationDate }) => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <div key={delegate.id} className="bg-[#0A192F]/50 border border-white/10 rounded-2xl p-5 hover:border-[var(--color-secondary)]/50 transition-colors group relative flex flex-col">
      <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {isAdmin && (
          <>
            <button
              onClick={() => onEdit(delegate)}
              className="text-gray-500 hover:text-blue-400"
              title="تعديل المشرف"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button
              onClick={() => onDelete(delegate._id || delegate.id)}
              className="text-gray-500 hover:text-red-400"
              title="حذف المشرف"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#152238] rounded-full flex items-center justify-center text-[var(--color-secondary)] border border-white/10 shrink-0">
            <UserCircle size={24} />
          </div>
          <div>
            <h3 className="font-bold">{delegate.nameAr}</h3>
            <p className="text-xs text-gray-400 mt-1 font-mono">CODE: {delegate.code}</p>
          </div>
        </div>
      </div>
      <div className="space-y-1 mb-4 flex-1">
        <p className="text-xs text-gray-400">حالة التسجيل:</p>
        <p className={`text-sm font-bold ${statusClass(status)}`}>
          {status}
        </p>
        {status !== 'غير مسجل' && registrationDate && (
          <p className="text-xs text-gray-400 mt-1">تاريخ: {registrationDate}</p>
        )}
      </div>
      <div className="space-y-2 mt-auto bg-[#152238]/50 p-3 rounded-lg border border-white/5">
        <div className="flex items-center gap-4 border-b border-white/5 pb-2 mb-2">
          <div className="flex-1 text-center border-l border-white/5">
            <p className="text-[10px] text-gray-400 mb-1">رحلات العمرة</p>
            <p className="font-bold text-[#C5A880]">{umrahCount}</p>
          </div>
          <div className="flex-1 text-center">
            <p className="text-[10px] text-gray-400 mb-1">رحلات الحج</p>
            <p className="font-bold text-[#C5A880]">{hajjCount}</p>
          </div>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400 text-xs text-right">EGY</span>
          <span className="font-mono text-gray-300">{delegate.phoneEgypt} <Phone size={12} className="inline ml-1 text-[#C5A880]" /></span>
        </div>
        {delegate.phoneSaudi && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400 text-xs text-right">KSA</span>
            <span className="font-mono text-gray-300">{delegate.phoneSaudi} <Phone size={12} className="inline ml-1 text-[#C5A880]" /></span>
          </div>
        )}
      </div>
      {delegate.notes && <p className="text-xs text-gray-500 mt-3 truncate bg-white/5 p-2 rounded" title={delegate.notes}>{delegate.notes}</p>}
      <button
        onClick={() => navigate(`/delegates/${delegate._id || delegate.id}`)}
        className="w-full mt-4 bg-[#C5A880]/10 hover:bg-[#C5A880]/20 border border-[#C5A880]/20 text-[#C5A880] text-sm font-bold py-2 rounded-lg transition-colors"
      >
        عرض
      </button>
    </div>
  );
};
