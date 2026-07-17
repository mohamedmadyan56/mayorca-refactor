import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Moon, 
  Plane, 
  Users, 
  Settings, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Trash2, 
  FolderOpen, 
  Wrench, 
  Bell, 
  AlertTriangle,
} from 'lucide-react';
import { useData } from '../lib/store';
import { useAuth } from '../context/AuthContext';

export const Dashboard = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks, loading, api] = useData('tasks', []);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');
  const [newReminderOption, setNewReminderOption] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    
    if (editingTaskId) {
      const changes = {
        title: newTaskTitle,
        description: newTaskDesc,
        dueDate: newTaskDate,
        reminderTime: newTaskTime,
        reminderOption: newReminderOption
      };
      await api.update(editingTaskId, changes);
      setEditingTaskId(null);
    } else {
      const newTask = {
        title: newTaskTitle,
        description: newTaskDesc,
        priority: 'medium',
        category: 'عام',
        dueDate: newTaskDate,
        reminderDate: newTaskDate,
        reminderTime: newTaskTime,
        reminderOption: newReminderOption,
        completed: false
      };
      await api.create(newTask);
    }
    
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskDate('');
    setNewTaskTime('');
    setNewReminderOption('');
  };

  const handleEditTask = (task) => {
    setNewTaskTitle(task.title);
    setNewTaskDesc(task.description || '');
    setNewTaskDate(task.dueDate || '');
    setNewTaskTime(task.reminderTime || '');
    setNewReminderOption(task.reminderOption || '');
    setEditingTaskId(task.id);
  };

  const toggleTask = async (id) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      await api.update(id, { completed: !task.completed, notified: false });
    }
  };

  const deleteTask = async (id) => {
    if(confirm('هل أنت متأكد من حذف المهمة؟')) {
      await api.remove(id);
    }
  };

  const activeNotifications = tasks
    .filter(t => !t.completed && t.dueDate)
    .map(t => {
      let taskDateTime = t.reminderTime ? new Date(`${t.dueDate}T${t.reminderTime}`) : new Date(`${t.dueDate}T23:59:59`);
      
      const diffMs = taskDateTime.getTime() - currentTime.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      if (diffMs < 0) {
        return { id: t.id, type: 'expired', message: `تجاوز الموعد: ${t.title}` };
      }

      if (t.reminderOption && t.reminderOption !== 'Custom') {
        const reminderThreshold = parseInt(t.reminderOption);
        if (!isNaN(reminderThreshold) && diffHours <= reminderThreshold && diffHours >= 0) {
           return { id: t.id, type: 'upcoming', message: `اقترب موعد: ${t.title} (${Math.round(diffHours)} ساعات)` };
        }
      } else if (diffHours >= 0 && diffHours <= 24) {
         return { id: t.id, type: 'upcoming', message: `مهمة قادمة: ${t.title}` };
      }
      return null;
    })
    .filter(Boolean);


  return (
    <div className="space-y-6 text-white h-full flex flex-col">
      {/* Notifications Area */}
      {activeNotifications.length > 0 && (
        <div className="flex flex-col gap-2 shrink-0">
          <h3 className="text-sm font-bold text-gray-400 flex items-center gap-2 mb-1">
            <Bell size={16} /> الإشعارات التشغيلية ({activeNotifications.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {activeNotifications.map((notif, idx) => (
              <div key={`${notif.id}-${idx}`} className={`p-3 rounded-xl border flex items-center gap-3 shadow-lg ${notif.type === 'expired' ? 'bg-red-900/20 border-red-500/30 text-red-100' : 'bg-orange-900/20 border-orange-500/30 text-orange-100'}`}>
                 <div className={`p-2 rounded-full ${notif.type === 'expired' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'}`}>
                    {notif.type === 'expired' ? <AlertTriangle size={18} /> : <Clock size={18} />}
                 </div>
                 <p className="text-sm font-medium">{notif.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="xl:col-span-2 flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            <div onClick={() => navigate('/umrah')} className="card-gradient rounded-3xl p-6 border border-white/5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#1a2b47] transition-all group shadow-2xl relative min-h-[160px]">
              <div className="w-16 h-16 bg-[#0A192F] rounded-full flex items-center justify-center text-[var(--color-secondary)] mb-4 border border-[var(--color-secondary)]/20 group-hover:border-[var(--color-secondary)] transition-colors shrink-0">
                <Moon size={28} />
              </div>
              <h3 className="text-lg font-bold mb-1 group-hover:text-[var(--color-secondary)] transition-colors">إدارة العمرة</h3>
              <p className="text-xs text-gray-400">الرحلات، التسكين، الباركود</p>
            </div>

            <div onClick={() => navigate('/hajj')} className="card-gradient rounded-3xl p-6 border border-white/5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#1a2b47] transition-all group shadow-2xl relative min-h-[160px]">
              <div className="w-16 h-16 bg-[#0A192F] rounded-full flex items-center justify-center text-[var(--color-secondary)] mb-4 border border-[var(--color-secondary)]/20 group-hover:border-[var(--color-secondary)] transition-colors shrink-0">
                <Plane size={28} />
              </div>
              <h3 className="text-lg font-bold mb-1 group-hover:text-[var(--color-secondary)] transition-colors">إدارة الحج</h3>
              <p className="text-xs text-gray-400">القرعة والمتابعة الأساسية</p>
            </div>

            <div onClick={() => navigate('/pilgrims')} className="card-gradient rounded-3xl p-6 border border-white/5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#1a2b47] transition-all group shadow-2xl relative min-h-[160px]">
               <div className="w-16 h-16 bg-[#0A192F] rounded-full flex items-center justify-center text-[var(--color-secondary)] mb-4 border border-[var(--color-secondary)]/20 group-hover:border-[var(--color-secondary)] transition-colors shrink-0">
                <Users size={28} />
              </div>
              <h3 className="text-lg font-bold mb-1 group-hover:text-[var(--color-secondary)] transition-colors">سجل المعتمرين الشامل</h3>
              <p className="text-xs text-gray-400">جميع المعتمرين المسجلين بالنظام</p>
            </div>

            <div onClick={() => navigate('/delegates')} className="card-gradient rounded-3xl p-6 border border-white/5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#1a2b47] transition-all group shadow-2xl relative min-h-[160px]">
               <div className="w-16 h-16 bg-[#0A192F] rounded-full flex items-center justify-center text-[var(--color-secondary)] mb-4 border border-[var(--color-secondary)]/20 group-hover:border-[var(--color-secondary)] transition-colors shrink-0">
                <Users size={28} />
              </div>
              <h3 className="text-lg font-bold mb-1 group-hover:text-[var(--color-secondary)] transition-colors">المشرفون</h3>
              <p className="text-xs text-gray-400">إدارة مشرفي الرحلات والخارجيين</p>
            </div>

            <div onClick={() => navigate('/tools')} className="card-gradient rounded-3xl p-6 border border-white/5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#1a2b47] transition-all group shadow-2xl relative min-h-[160px]">
               <div className="w-16 h-16 bg-[#0A192F] rounded-full flex items-center justify-center text-[var(--color-secondary)] mb-4 border border-[var(--color-secondary)]/20 group-hover:border-[var(--color-secondary)] transition-colors shrink-0">
                <FolderOpen size={28} />
              </div>
              <h3 className="text-lg font-bold mb-1 group-hover:text-[var(--color-secondary)] transition-colors">مكتبة المستندات</h3>
              <p className="text-xs text-gray-400">ملفات الجوازات والتأشيرات</p>
            </div>

            <div onClick={() => navigate('/settings')} className="card-gradient rounded-3xl p-6 border border-white/5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#1a2b47] transition-all group shadow-2xl relative min-h-[160px]">
               <div className="w-16 h-16 bg-[#0A192F] rounded-full flex items-center justify-center text-[var(--color-secondary)] mb-4 border border-[var(--color-secondary)]/20 group-hover:border-[var(--color-secondary)] transition-colors shrink-0">
                <Settings size={28} />
              </div>
              <h3 className="text-lg font-bold mb-1 group-hover:text-[var(--color-secondary)] transition-colors">إعدادات النظام</h3>
              <p className="text-xs text-gray-400">البيانات الأساسية للمؤسسة</p>
            </div>
          </div>
        </div>

        {/* ToDo Center */}
        <div className="card-gradient rounded-3xl p-6 border border-white/5 shadow-2xl flex flex-col h-full min-h-[600px]">
          <h2 className="text-xl font-bold text-[#C5A880] mb-4 flex items-center gap-2 shrink-0">
            <CheckCircle2 size={24} /> مركز المهام
          </h2>
          
          <form onSubmit={handleAddTask} className="flex flex-col gap-3 mb-6 shrink-0 bg-[#0A192F]/50 p-4 rounded-xl border border-white/5">
            <input type="text" placeholder="عنوان المهمة..." value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} className="bg-[#152238] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C5A880]" required />
            <textarea placeholder="الوصف (اختياري)..." value={newTaskDesc} onChange={e => setNewTaskDesc(e.target.value)} className="bg-[#152238] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C5A880] resize-none h-16"></textarea>
            
            <div className="grid grid-cols-2 gap-2">
               <div>
                  <label className="text-xs text-gray-500 mb-1 block">تاريخ الإستحقاق</label>
                  <input type="date" value={newTaskDate} onChange={e => setNewTaskDate(e.target.value)} className="w-full bg-[#152238] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C5A880]" />
               </div>
               <div>
                  <label className="text-xs text-gray-500 mb-1 block">التوقيت</label>
                  <input type="time" value={newTaskTime} onChange={e => setNewTaskTime(e.target.value)} className="w-full bg-[#152238] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C5A880]" />
               </div>
            </div>

            <div>
               <label className="text-xs text-gray-500 mb-1 block">التذكير قبل</label>
               <select value={newReminderOption} onChange={e => setNewReminderOption(e.target.value)} className="w-full bg-[#152238] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C5A880]">
                 <option value="">بدون تذكير مسبق</option>
                 <option value="1">1 ساعة</option>
                 <option value="2">2 ساعة</option>
                 <option value="6">6 ساعات</option>
                 <option value="12">12 ساعة</option>
                 <option value="24">24 ساعة</option>
                 <option value="Custom">تخصيص...</option>
               </select>
            </div>

            <div className="flex justify-end gap-2 mt-2">
              {editingTaskId && (
                <button type="button" onClick={() => {setEditingTaskId(null); setNewTaskTitle(''); setNewTaskDesc(''); setNewTaskDate(''); setNewTaskTime(''); setNewReminderOption('');}} className="bg-gray-700 px-4 py-2 rounded-xl text-white hover:bg-opacity-90 text-sm font-bold">إلغاء التعديل</button>
              )}
              {isAdmin && (
              <button type="submit" className="bg-[#D90429] px-4 py-2 rounded-xl text-white hover:bg-opacity-90 flex items-center justify-center gap-2 text-sm font-bold">
                {editingTaskId ? <><Wrench size={16} /> حفظ التعديل</> : <><Plus size={16} /> إضافة مهمة</>}
              </button>
              )}
            </div>
          </form>

          <div className="flex-1 overflow-y-auto pr-1 space-y-3">
            {tasks.length === 0 ? (
              <p className="text-center text-gray-500 text-sm mt-10">لا توجد مهام مسجلة</p>
            ) : tasks.slice().reverse().map(t => (
              <div key={t.id} className={`bg-[#0A192F]/80 border ${t.completed ? 'border-green-500/30 opacity-60' : 'border-white/10'} rounded-xl p-4 flex items-start gap-3 transition`}>
                {isAdmin && (
                <button onClick={() => toggleTask(t.id)} className={`mt-1 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${t.completed ? 'bg-green-500 border-green-500' : 'border-gray-500 hover:border-[#C5A880]'}`}>
                  {t.completed && <CheckCircle2 size={14} className="text-white" />}
                </button>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-bold ${t.completed ? 'line-through text-gray-500' : 'text-white'}`}>{t.title}</h4>
                  {t.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{t.description}</p>}
                  
                  <div className="flex flex-wrap gap-2 mt-2">
                     {t.dueDate && (
                        <span className="bg-[#152238] border border-white/5 text-gray-300 text-[10px] px-2 py-1 rounded-md flex items-center gap-1">
                           <Clock size={10} /> {t.dueDate} {t.reminderTime && ` - ${t.reminderTime}`}
                        </span>
                     )}
                     {t.completed ? (
                       <span className="bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] px-2 py-1 rounded-md flex items-center gap-1">مكتملة</span>
                     ) : (
                       <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[10px] px-2 py-1 rounded-md flex items-center gap-1">قيد الانتظار</span>
                     )}
                  </div>
                </div>
                {isAdmin && (
                <div className="flex flex-col gap-2 shrink-0">
                   <button onClick={() => handleEditTask(t)} className="bg-white/5 p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10 transition"><Wrench size={14} /></button>
                   <button onClick={() => deleteTask(t.id)} className="bg-white/5 p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-red-500/20 transition"><Trash2 size={14} /></button>
                </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
