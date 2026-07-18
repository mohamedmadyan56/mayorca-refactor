import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Save, ArrowRight, Trash2, Eye, FileSpreadsheet, Combine, Type, Palette, Grid3x3,
  AlignLeft, AlignCenter, AlignRight, Download, RotateCcw, Copy, Zap, Merge, Loader2
} from 'lucide-react';
import { useData } from '../lib/store';
import { getToken } from '../lib/session';
import { TABLES } from '../lib/tableSchema';
import { resolveCellValue, buildGridGroups } from '../lib/dataResolver';
import { exportToWord, exportToExcel, exportGridToExcel } from '../lib/exporter';

// ============= GRID CELL COMPONENT =============
const GridCell = ({ cell, isSelected, onSelect, onDoubleClick }) => {
  const baseStyle = {
    backgroundColor: cell.style?.bgColor || '#ffffff',
    color: cell.style?.color || '#000000',
    fontSize: `${cell.style?.fontSize || 14}px`,
    fontWeight: cell.style?.bold ? 'bold' : 'normal',
    fontStyle: cell.style?.italic ? 'italic' : 'normal',
    textAlign: cell.style?.align || 'right',
    border: cell.style?.borders === 'none' ? '1px solid #e0e0e0' : 
            cell.style?.borders === 'thin' ? '1px solid #999' :
            cell.style?.borders === 'thick' ? '2px solid #333' : '1px solid #ddd',
    padding: '8px 6px',
    cursor: 'pointer',
    userSelect: 'none',
    minHeight: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: cell.style?.align === 'right' ? 'flex-end' : 
                   cell.style?.align === 'center' ? 'center' : 'flex-start',
    wordBreak: 'break-word',
  };

  return (
    <div
      className={`${isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''} transition-all`}
      style={baseStyle}
      onClick={onSelect}
      onDoubleClick={onDoubleClick}
    >
      <span className="truncate">{cell.content || cell.placeholder || ''}</span>
    </div>
  );
};

// ============= TOOLBAR COMPONENT =============
const Toolbar = ({ toolbarState, onToolbarChange, onMerge, onUnmerge, selectedCellsCount }) => {
  return (
    <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300 p-3 flex flex-wrap gap-3 items-center">
      {/* Font Size */}
      <div className="flex items-center gap-2 border-r border-gray-300 pr-3">
        <Type size={16} className="text-gray-800" />
        <select
          value={toolbarState.fontSize || 14}
          onChange={(e) => onToolbarChange({ fontSize: parseInt(e.target.value) })}
          className="border border-gray-400 rounded px-2 py-1 text-sm bg-white text-gray-900"
        >
          {[10, 12, 14, 16, 18, 20, 24, 28].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Text Formatting */}
      <div className="flex gap-1 border-r border-gray-300 pr-3">
        <button
          onClick={() => onToolbarChange({ bold: !toolbarState.bold })}
          className={`px-3 py-1 rounded border transition ${
            toolbarState.bold ? 'bg-gray-800 text-white border-gray-800' : 'border-gray-400 bg-white text-gray-900 hover:bg-gray-200'
          }`}
          title="عريض"
        >
          <strong>B</strong>
        </button>
        <button
          onClick={() => onToolbarChange({ italic: !toolbarState.italic })}
          className={`px-3 py-1 rounded border transition ${
            toolbarState.italic ? 'bg-gray-800 text-white border-gray-800' : 'border-gray-400 bg-white text-gray-900 hover:bg-gray-200'
          }`}
          title="مائل"
        >
          <em>I</em>
        </button>
      </div>

      {/* Colors */}
      <div className="flex items-center gap-3 border-r border-gray-300 pr-3">
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-800">لون النص:</span>
          <input
            type="color"
            value={toolbarState.color || '#000000'}
            onChange={(e) => onToolbarChange({ color: e.target.value })}
            className="w-8 h-8 border-2 border-gray-400 rounded cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-800">خلفية:</span>
          <input
            type="color"
            value={toolbarState.bgColor || '#ffffff'}
            onChange={(e) => onToolbarChange({ bgColor: e.target.value })}
            className="w-8 h-8 border-2 border-gray-400 rounded cursor-pointer"
          />
        </div>
      </div>

      {/* Alignment */}
      <div className="flex gap-1 border-r border-gray-300 pr-3">
        <button
          onClick={() => onToolbarChange({ align: 'right' })}
          className={`p-2 rounded border transition ${toolbarState.align === 'right' ? 'bg-blue-500 text-white border-blue-600' : 'border-gray-400 bg-white text-gray-900 hover:bg-gray-200'}`}
          title="يمين"
        >
          <AlignRight size={16} />
        </button>
        <button
          onClick={() => onToolbarChange({ align: 'center' })}
          className={`p-2 rounded border transition ${toolbarState.align === 'center' ? 'bg-blue-500 text-white border-blue-600' : 'border-gray-400 bg-white text-gray-900 hover:bg-gray-200'}`}
          title="وسط"
        >
          <AlignCenter size={16} />
        </button>
        <button
          onClick={() => onToolbarChange({ align: 'left' })}
          className={`p-2 rounded border transition ${toolbarState.align === 'left' ? 'bg-blue-500 text-white border-blue-600' : 'border-gray-400 bg-white text-gray-900 hover:bg-gray-200'}`}
          title="يسار"
        >
          <AlignLeft size={16} />
        </button>
      </div>

      {/* Borders */}
      <div className="flex items-center gap-2 border-r border-gray-300 pr-3">
        <span className="text-gray-800">━━━</span>
        <select
          value={toolbarState.borders || 'thin'}
          onChange={(e) => onToolbarChange({ borders: e.target.value })}
          className="border border-gray-400 rounded px-2 py-1 text-sm bg-white text-gray-900"
        >
          <option value="none">بدون</option>
          <option value="thin">رفيعة</option>
          <option value="thick">سميكة</option>
        </select>
      </div>

      {/* Merge Actions */}
      <div className="flex gap-1">
        <button
          onClick={onMerge}
          disabled={selectedCellsCount < 2}
          className={`px-3 py-1 rounded flex items-center gap-1 border transition ${
            selectedCellsCount < 2 ? 'bg-gray-200 text-gray-500 border-gray-300 cursor-not-allowed' : 'bg-green-500 text-white border-green-600 hover:bg-green-600'
          }`}
          title="دمج الخلايا"
        >
          <Merge size={16} /> دمج
        </button>
        <button
          onClick={onUnmerge}
          className="px-3 py-1 rounded bg-orange-500 text-white border border-orange-600 hover:bg-orange-600 flex items-center gap-1 transition"
          title="فصل الخلايا"
        >
          <RotateCcw size={16} /> فصل
        </button>
      </div>
    </div>
  );
};

// ============= MAIN COMPONENT =============
export const TemplateBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [templates, setTemplates, , tmplApi] = useData('templates', []);
  const [pilgrims] = useData('pilgrims', []);
  const [trips] = useData('trips', []);
  const [delegates] = useData('delegates', []);
  const [settings] = useData('settings', { companyNameAr: 'مايوركا للسياحة', companyNameEn: 'MAYORCA' });

  // Grid and state
  const [grid, setGrid] = useState([]);
  const [rows] = useState(20);
  const [cols] = useState(10);
  const [selectedCells, setSelectedCells] = useState(new Set());
  const [templateName, setTemplateName] = useState('كشف جديد');
  const [saved, setSaved] = useState(false);

  // Toolbar state
  const [toolbarState, setToolbarState] = useState({
    fontSize: 14,
    bold: false,
    italic: false,
    color: '#000000',
    bgColor: '#ffffff',
    align: 'right',
    borders: 'thin',
  });

  const allData = useMemo(() => ({
    pilgrims, trips, delegates
  }), [pilgrims, trips, delegates]);

  // Create empty grid
  const createEmptyGrid = (rows, cols) => {
    const newGrid = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        newGrid.push({
          id: `cell_${r}_${c}`,
          row: r,
          col: c,
          content: '',
          placeholder: `${r + 1},${c + 1}`,
          style: {
            fontSize: 14,
            bold: false,
            italic: false,
            color: '#000000',
            bgColor: '#ffffff',
            align: 'right',
            borders: 'thin',
          },
        });
      }
    }
    return newGrid;
  };

  // Initialize grid
  useEffect(() => {
    const template = templates.find(t => (t.id || t._id) === id);
    if (template) {
      setGrid(template.config?.grid || createEmptyGrid(rows, cols));
      setTemplateName(template.name || 'كشف جديد');
    } else {
      setGrid(createEmptyGrid(rows, cols));
    }
  }, [id, templates, rows, cols]);

  // Handle cell selection
  const handleSelectCell = (cellId, multiSelect = false) => {
    setSelectedCells(prev => {
      const newSet = new Set(prev);
      if (multiSelect) {
        if (newSet.has(cellId)) {
          newSet.delete(cellId);
        } else {
          newSet.add(cellId);
        }
      } else {
        newSet.clear();
        newSet.add(cellId);
      }
      return newSet;
    });
  };

  // Handle cell content edit
  const handleCellContentEdit = (cellId, content) => {
    setGrid(prev => prev.map(cell => 
      cell.id === cellId ? { ...cell, content } : cell
    ));
  };

  // Apply toolbar style to selected cells
  const applyStyleToSelected = (styleUpdate) => {
    const selectedArray = Array.from(selectedCells);
    setGrid(prev => prev.map(cell => {
      if (selectedArray.includes(cell.id)) {
        return {
          ...cell,
          style: { ...cell.style, ...styleUpdate }
        };
      }
      return cell;
    }));
  };

  // Handle toolbar changes
  const handleToolbarChange = (changes) => {
    setToolbarState(prev => ({ ...prev, ...changes }));
    applyStyleToSelected(changes);
  };

  // Merge selected cells
  const handleMerge = () => {
    if (selectedCells.size < 2) return;
    const selectedArray = Array.from(selectedCells);
    setGrid(prev => prev.map(cell => {
      if (selectedArray.includes(cell.id)) {
        return { ...cell, merged: true };
      }
      return cell;
    }));
  };

  // Unmerge cells
  const handleUnmerge = () => {
    setGrid(prev => prev.map(cell => ({
      ...cell,
      merged: false
    })));
  };

  // Save template
  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const payload = {
      name: templateName,
      config: { grid, rows, cols },
    };

    try {
      const token = getToken();
      const method = id ? 'PUT' : 'POST';
      const url = id ? `/api/templates/${id}` : '/api/templates';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.success) {
        alert(json.error?.message || 'فشل الحفظ');
        return;
      }
      setSaved(true);
      setTimeout(() => {
        navigate('/templates');
      }, 800);
    } catch {
      alert('فشل الاتصال بالخادم');
    } finally {
      setSaving(false);
    }
  };

  // Export to Excel
  const handleExportExcel = async () => {
    if (!grid) return;
    await exportGridToExcel(templateName, grid, allData);
  };

  // Render grid
  const renderGrid = () => {
    const rows = [];
    for (let r = 0; r < 20; r++) {
      const cells = [];
      for (let c = 0; c < 10; c++) {
        const cell = grid.find(cell => cell.row === r && cell.col === c);
        if (cell) {
          cells.push(
            <div key={cell.id} className="flex-1 h-12">
              <GridCell
                cell={cell}
                isSelected={selectedCells.has(cell.id)}
                onSelect={(e) => handleSelectCell(cell.id, e.ctrlKey || e.metaKey)}
                onDoubleClick={() => {
                  const newContent = prompt('محتوى الخلية:', cell.content);
                  if (newContent !== null) {
                    handleCellContentEdit(cell.id, newContent);
                  }
                }}
              />
            </div>
          );
        }
      }
      rows.push(
        <div key={`row_${r}`} className="flex">
          {cells}
        </div>
      );
    }
    return rows;
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b-2 border-gray-300 p-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/templates')} 
            className="p-2 hover:bg-gray-100 rounded transition text-gray-900"
            title="رجوع"
          >
            <ArrowRight size={20} />
          </button>
          <Grid3x3 size={24} className="text-blue-600" />
          <input
            type="text"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            className="text-xl font-bold outline-none px-2 py-1 border-b-2 border-gray-300 focus:border-blue-500 text-gray-900"
            placeholder="اسم الكشف"
          />
        </div>

        <div className="flex gap-3 items-center">
          {saved && <span className="text-green-600 font-semibold animate-pulse">✓ تم الحفظ</span>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-semibold disabled:opacity-50"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'جاري الحفظ...' : 'حفظ'}
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            <Download size={18} /> Excel
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <Toolbar
        toolbarState={toolbarState}
        onToolbarChange={handleToolbarChange}
        onMerge={handleMerge}
        onUnmerge={handleUnmerge}
        selectedCellsCount={selectedCells.size}
      />

      {/* Grid Canvas */}
      <div className="flex-1 overflow-auto p-4">
        <div className="bg-white rounded-lg shadow-xl inline-block min-w-max">
          <div className="space-y-0">
            {renderGrid()}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-white border-t-2 border-gray-300 p-3 text-sm text-gray-900 flex gap-6">
        <span className="font-semibold">📊 {selectedCells.size} خلايا محددة</span>
        <span className="font-semibold">📝 {grid.filter(c => c.content).length} خلايا تحتوي بيانات</span>
        <span className="font-semibold">📦 إجمالي الخلايا: {grid.length}</span>
      </div>
    </div>
  );
};

export default TemplateBuilder;
