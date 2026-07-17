import React from 'react';
import {
  Building2,
  Eye,
  Edit3,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Compass,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getContractStats, hasOverlap } from '../../lib/contractUtils';

export const ContractsTable = ({
  filteredContracts,
  activeTab,
  setActiveTab,
  contracts,
  onSelectContract,
  onEdit,
  onDelete,
  getContractStats,
  hasOverlap,
  currentActiveCount,
  upcomingCount,
  expiredCount,
  fullyOccupiedCount,
  totalCount,
  onPreviewFile
}) => {
  const { isAdmin } = useAuth();
  const tabs = [
    { key: 'all', label: 'الكل', count: totalCount, activeClass: 'bg-[var(--color-secondary)] text-[#0A192F]', hoverClass: 'text-gray-400 hover:text-white' },
    { key: 'active', label: 'نشط', count: currentActiveCount, activeClass: 'bg-green-500/20 text-green-400', hoverClass: 'text-gray-400 hover:text-green-400' },
    { key: 'upcoming', label: 'قائم', count: upcomingCount, activeClass: 'bg-blue-500/20 text-blue-400', hoverClass: 'text-gray-400 hover:text-blue-400' },
    { key: 'expired', label: 'منتهي', count: expiredCount, activeClass: 'bg-red-500/20 text-red-400', hoverClass: 'text-gray-400 hover:text-red-400' },
    { key: 'fullyOccupied', label: 'ممتلئ بالكامل', count: fullyOccupiedCount, activeClass: 'bg-rose-500/20 text-rose-400', hoverClass: 'text-gray-400 hover:text-rose-400' }
  ];

  return (
    <>
      {/* Stats Board */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="card-gradient rounded-2xl p-4 border border-white/5 flex flex-col gap-1 shadow-lg">
          <span className="text-xs text-green-400 font-bold">العقود النشطة تشغيلياً</span>
          <span className="text-2xl font-bold text-green-400 font-mono">{currentActiveCount}</span>
        </div>
        <div className="card-gradient rounded-2xl p-4 border border-white/5 flex flex-col gap-1 shadow-lg">
          <span className="text-xs text-blue-400 font-bold">العقود المستقبلية القادمة</span>
          <span className="text-2xl font-bold text-blue-400 font-mono">{upcomingCount}</span>
        </div>
        <div className="card-gradient rounded-2xl p-4 border border-white/5 flex flex-col gap-1 shadow-lg">
          <span className="text-xs text-red-400 font-bold">العقود المنتهية</span>
          <span className="text-2xl font-bold text-red-400 font-mono">{expiredCount}</span>
        </div>
        <div className="card-gradient rounded-2xl p-4 border border-white/5 flex flex-col gap-1 shadow-lg">
          <span className="text-xs text-rose-400 font-bold">الممتلئة بالكامل</span>
          <span className="text-2xl font-bold text-rose-400 font-mono">{fullyOccupiedCount}</span>
        </div>
        <div className="card-gradient rounded-2xl p-4 border border-[#C5A880]/15 flex flex-col gap-1 shadow-lg col-span-2 md:col-span-1">
          <span className="text-xs text-[#C5A880] font-bold">إجمالي الاتفاقيات</span>
          <span className="text-2xl font-bold text-[#C5A880] font-mono">{totalCount}</span>
        </div>
      </div>

      {/* Contracts Table & Details Container */}
      <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h3 className="font-bold text-lg text-[#C5A880]">جدول الاتفاقيات وعقود السكن</h3>
            <p className="text-xs text-gray-400 mt-1">تصفية العقود حسب فترة السكن التشغيلية وتواريخ السفر</p>
          </div>
          
          {/* Tab Switcher */}
          <div className="flex flex-wrap bg-[#0A192F]/80 p-1.5 rounded-xl border border-white/5 text-xs">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === t.key ? t.activeClass : t.hoverClass}`}>
                {t.label} ({t.count})
              </button>
            ))}
          </div>
        </div>
        
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#0A192F]/85 text-[var(--color-secondary)] border-b border-white/10 text-xs whitespace-nowrap">
              <tr>
                <th className="px-5 py-4 font-bold text-right">رقم العقد</th>
                <th className="px-5 py-4 font-bold text-right">اسم الفندق</th>
                <th className="px-5 py-4 font-bold text-right">نوع العقد / المدينة</th>
                <th className="px-5 py-4 font-bold text-right">تاريخ الدخول</th>
                <th className="px-5 py-4 font-bold text-right">تاريخ الخروج</th>
                <th className="px-5 py-4 font-bold text-center">الغرف (متاح / كلي)</th>
                <th className="px-5 py-4 font-bold text-center">الحالة</th>
                <th className="px-5 py-4 font-bold text-center">نسخة العقد</th>
                <th className="px-5 py-4 font-bold text-center">التحكم والإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredContracts.map(c => {
                const hasFile = !!c.contractFile;
                const isActive = c.isActive !== false;
                const overlap = hasOverlap(c, contracts);
                
                return (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-5 py-4 font-mono text-gray-250 font-bold text-sm">
                      <button 
                        onClick={() => onSelectContract(c.id)}
                        className="hover:text-[var(--color-secondary)] hover:underline font-mono transition-colors text-right"
                      >
                        {c.contractNumber || '-'}
                      </button>
                    </td>
                    <td className="px-5 py-4 font-semibold text-white">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <Building2 size={16} className="text-gray-400 group-hover:text-[var(--color-secondary)] transition-colors" />
                          <button 
                            onClick={() => onSelectContract(c.id)}
                            className="hover:text-[var(--color-secondary)] hover:underline font-semibold transition-colors text-right"
                          >
                            {c.name}
                          </button>
                        </div>
                        {overlap && (
                          <div className="flex">
                            <span className="inline-flex items-center gap-1 bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] px-2 py-0.5 rounded font-bold animate-pulse">
                              <AlertTriangle size={10} />
                              تداخل في مواعيد العقود
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        c.city === 'مكة' 
                          ? 'bg-yellow-500/10 text-yellow-400' 
                          : 'bg-blue-500/10 text-blue-400'
                      }`}>
                        {c.city}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-400">
                      {c.checkInDate || '-'}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-400">
                      {c.checkOutDate || '-'}
                    </td>
                    <td className="px-5 py-4 text-center">
                      {c.totalRooms !== undefined ? (
                        <div className="flex flex-col items-center justify-center gap-1 min-w-[120px]">
                          <div className="flex items-center gap-1 text-xs">
                            <span className="text-white font-bold">{getContractStats(c).available}</span>
                            <span className="text-gray-500 text-[10px]">متاح</span>
                            <span className="text-gray-500 text-[10px]">/</span>
                            <span className="text-gray-400 text-xs">{getContractStats(c).total}</span>
                          </div>
                          
                          {/* Progress bar */}
                          <div className="w-24 bg-white/5 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all ${
                                getContractStats(c).occupancyPercentage >= 100 
                                  ? 'bg-red-500' 
                                  : getContractStats(c).occupancyPercentage >= 80 
                                  ? 'bg-amber-500' 
                                  : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(100, getContractStats(c).occupancyPercentage)}%` }}
                            />
                          </div>
                          
                          {/* Badges & Warnings */}
                          <div className="flex flex-wrap gap-1 items-center justify-center">
                            <span className="text-[10px] text-gray-400 font-bold">
                              {getContractStats(c).occupancyPercentage}% إشغال
                            </span>
                            {getContractStats(c).available === 0 && (
                              <span className="bg-red-500/10 border border-red-500/30 text-red-400 text-[9px] font-bold px-1 rounded animate-pulse">
                                ممتلئ بالكامل
                              </span>
                            )}
                            {getContractStats(c).available > 0 && (getContractStats(c).available / getContractStats(c).total) <= 0.2 && (
                              <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[9px] font-bold px-1 rounded animate-pulse">
                                أقل من %20 متبقي
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-500 text-xs">غير محدد</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        isActive 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                        {isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      {isAdmin && (hasFile ? (
                        <button 
                          onClick={() => onPreviewFile({ content: c.contractFile, name: c.contractFileName || 'contract', hotel: c.name, number: c.contractNumber || '' })}
                          className="bg-[#C5A880]/10 hover:bg-[#C5A880]/20 text-[var(--color-secondary)] px-3 py-1 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1.5"
                          title="عرض مستند الاتفاقية"
                        >
                          <Eye size={12} />
                          عرض الاتفاقية
                        </button>
                      ) : (
                        <span className="text-xs text-gray-500 flex items-center justify-center gap-1">
                          <AlertCircle size={12} />
                          لا يوجد ملف
                        </span>
                      ))}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => onSelectContract(c.id)}
                          className="text-[#C5A880] hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
                          title="عرض تفاصيل التشغيل والعقد كاملة"
                        >
                          <Compass size={16} />
                        </button>
                        {isAdmin && (
                          <>
                            <button 
                              onClick={() => onEdit(c)}
                              className="text-blue-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
                              title="تعديل العقد"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button 
                              onClick={() => onDelete(c.id)}
                              className="text-red-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
                              title="حذف العقد"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {contracts.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-500">
                    لا يوجد عقود أو اتفاقيات مسجلة حالياً. اضغط على "إضافة عقد جديد" للبدء.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
