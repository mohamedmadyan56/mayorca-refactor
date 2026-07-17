import { useState, useMemo } from 'react';
import { Download, FileText, Printer, FileDown, X, FileSpreadsheet } from 'lucide-react';
import { useData } from '../lib/store';
import { buildRows } from '../lib/dataResolver';
import { TABLES } from '../lib/tableSchema';
import { exportToWord, exportToExcel } from '../lib/exporter';
import { escapeHtml } from '../lib/helpers';

const ALL_TABLE_KEYS = ['pilgrims', 'trips', 'delegates', 'hajj-applicants', 'flight-routes', 'contracts'];

export function ExportMenu({ location }) {
  const [templates] = useData('templates', []);
  const [open, setOpen] = useState(false);

  const pilgrims = useData('pilgrims', [])[0];
  const trips = useData('trips', [])[0];
  const delegates = useData('delegates', [])[0];
  const hajjApplicants = useData('hajj-applicants', [])[0];
  const flightRoutes = useData('flight-routes', [])[0];
  const contracts = useData('contracts', [])[0];
  const [settings] = useData('settings', {});

  const allData = useMemo(() => ({
    pilgrims, trips, delegates, 'hajj-applicants': hajjApplicants,
    'flight-routes': flightRoutes, contracts,
  }), [pilgrims, trips, delegates, hajjApplicants, flightRoutes, contracts]);

  const pageTemplates = useMemo(() =>
    templates.filter(t => t.config?.location === location),
    [templates, location]
  );

  const handleExportWord = (tmpl) => {
    const rows = buildRows(tmpl.config, allData);
    const columns = tmpl.config.columns || [];
    const headerHtml = buildHeaderHtml(tmpl.config, settings);
    let tableHtml = `<table style="width:100%;border-collapse:collapse;font-size:13px;text-align:right;">`;
    tableHtml += `<thead><tr>`;
    columns.forEach(col => {
      tableHtml += `<th style="border:1px solid #ddd;padding:10px;background:#1a2b47;color:#fff;font-weight:bold;">${col.title || TABLES[col.table]?.fields[col.field]?.label || col.field}</th>`;
    });
    tableHtml += `</tr></thead><tbody>`;
    rows.forEach(row => {
      tableHtml += `<tr>`;
      columns.forEach(col => {
        tableHtml += `<td style="border:1px solid #ddd;padding:8px;">${row[col.id] || ''}</td>`;
      });
      tableHtml += `</tr>`;
    });
    tableHtml += `</tbody></table>`;
    exportToWord(`${tmpl.name.replace(/\s+/g, '_')}_${Date.now()}`, tmpl.name, headerHtml + tableHtml, settings, false);
    setOpen(false);
  };

  const handlePrint = (tmpl) => {
    const rows = buildRows(tmpl.config, allData);
    const columns = tmpl.config.columns || [];
    const headerHtml = buildHeaderHtml(tmpl.config, settings);
    let html = `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><style>
      body { font-family: Arial, sans-serif; padding: 20px; color: #000; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #ccc; padding: 8px; text-align: right; }
      th { background: #1a2b47; color: #fff; }
      .header { text-align: center; margin-bottom: 20px; }
      .header img { max-height: 60px; }
    </style></head><body>`;
    html += headerHtml;
    html += `<table><thead><tr>`;
    columns.forEach(col => {
      html += `<th>${escapeHtml(col.title || TABLES[col.table]?.fields[col.field]?.label || col.field)}</th>`;
    });
    html += `</tr></thead><tbody>`;
    rows.forEach(row => {
      html += `<tr>`;
      columns.forEach(col => {
        html += `<td>${escapeHtml(String(row[col.id] || ''))}</td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody></table></body></html>`;

    const w = window.open('', '_blank');
    if (w) {
      w.document.write(html);
      w.document.close();
      w.focus();
      setTimeout(() => { w.print(); }, 300);
    }
    setOpen(false);
  };

  const handleExportPDF = (tmpl) => {
    handlePrint(tmpl);
  };

  const handleExportExcel = async (tmpl) => {
    await exportToExcel(tmpl, allData, settings);
    setOpen(false);
  };

  if (pageTemplates.length === 0) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-[#152238] border border-[var(--color-secondary)] text-[var(--color-secondary)] px-4 py-2 rounded-lg font-bold text-sm hover:bg-white/5 transition shadow-sm"
        title="تصدير"
      >
        <Download size={16} />
        <span>تصدير</span>
        <span className="text-[10px] bg-[var(--color-secondary)] text-[#0A192F] px-1.5 py-0.5 rounded-full font-bold">{pageTemplates.length}</span>
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center" onClick={() => setOpen(false)}>
          <div className="bg-[#152238] border border-white/10 w-full max-w-lg rounded-2xl shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="font-bold text-white">اختيار كشف للتصدير</h3>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white p-1"><X size={18} /></button>
            </div>
            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              {pageTemplates.map(tmpl => (
                <div key={tmpl.id} className="bg-[#0A192F] border border-white/10 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-white text-sm">{tmpl.name}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">{tmpl.config.columns?.length || 0} عمود - {tmpl.config.rowCount || 0} صف</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleExportExcel(tmpl)} className="flex-1 min-w-[90px] flex items-center justify-center gap-1.5 bg-green-600/20 border border-green-500/30 text-green-400 px-3 py-2 rounded-lg text-xs font-bold hover:bg-green-600/30 transition">
                      <FileSpreadsheet size={14} /> اكسيل (Excel)
                    </button>
                    {tmpl.config?.templateType !== 'grid' && (
                      <>
                        <button onClick={() => handleExportWord(tmpl)} className="flex-1 min-w-[90px] flex items-center justify-center gap-1.5 bg-[var(--color-secondary)]/10 border border-[var(--color-secondary)]/30 text-[var(--color-secondary)] px-3 py-2 rounded-lg text-xs font-bold hover:bg-[var(--color-secondary)]/20 transition">
                          <FileDown size={14} /> وورد
                        </button>
                        <button onClick={() => handlePrint(tmpl)} className="flex-1 min-w-[90px] flex items-center justify-center gap-1.5 bg-white/5 border border-white/10 text-gray-200 px-3 py-2 rounded-lg text-xs font-bold hover:bg-white/10 transition">
                          <Printer size={14} /> طباعة
                        </button>
                        <button onClick={() => handleExportPDF(tmpl)} className="flex-1 min-w-[90px] flex items-center justify-center gap-1.5 bg-white/5 border border-white/10 text-gray-200 px-3 py-2 rounded-lg text-xs font-bold hover:bg-white/10 transition">
                          <FileText size={14} /> PDF
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function buildHeaderHtml(config, settings) {
  let html = '';
  if (config.header?.showCompanyNameAr || config.header?.showCompanyNameEn || config.header?.showLogo) {
    html += `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:15px;padding-bottom:10px;border-bottom:1px solid #ddd;">`;
    html += `<div>`;
    if (config.header?.showCompanyNameAr) html += `<h1 style="margin:0;font-size:18px;font-weight:bold;">${escapeHtml(settings.companyNameAr || 'شركة')}</h1>`;
    if (config.header?.showCompanyNameEn) html += `<p style="margin:2px 0 0;font-size:11px;color:#666;text-transform:uppercase;">${escapeHtml(settings.companyNameEn || 'Company')}</p>`;
    html += `</div>`;
    if (config.header?.showLogo && settings.companyLogo) html += `<img src="${escapeHtml(settings.companyLogo)}" style="height:40px;width:40px;border-radius:8px;object-fit:cover;" />`;
    html += `</div>`;
  }
  if (config.header?.showDate) {
    html += `<p style="font-size:11px;color:#999;margin-bottom:10px;">تاريخ التقرير: ${new Date().toLocaleDateString('ar-EG')}</p>`;
  }
  return html;
}
