import { TABLES } from './tableSchema';
import { getToken } from './session';
import { resolveCellValue, buildRows, buildGridGroups, resolveVariableText, resolveStatsVariables } from './dataResolver';

// ============= AUTO-MERGE HELPER =============
export const autoMergeDuplicateRows = (data, fieldToMerge) => {
  if (!fieldToMerge || !data || data.length === 0) return [];
  
  const result = [];
  let currentGroup = [];
  let currentValue = null;

  for (let i = 0; i < data.length; i++) {
    const value = data[i][fieldToMerge];
    
    if (value !== currentValue && currentGroup.length > 0) {
      result.push({
        value: currentValue,
        rows: currentGroup,
        mergeCount: currentGroup.length
      });
      currentGroup = [];
    }
    
    currentValue = value;
    currentGroup.push(data[i]);
  }

  if (currentGroup.length > 0) {
    result.push({
      value: currentValue,
      rows: currentGroup,
      mergeCount: currentGroup.length
    });
  }

  return result;
};

// ============= APPLY AUTO-MERGE TO WORKSHEET =============
export const applyAutoMergeToWorksheet = (worksheet, startRow, startCol, data, fieldToMerge, rowHeight) => {
  if (!data || data.length === 0 || !fieldToMerge) return;
  
  const groups = autoMergeDuplicateRows(data, fieldToMerge);
  let currentRow = startRow;
  
  groups.forEach(group => {
    if (group.mergeCount > 1) {
      try {
        // دمج الخلايا للقيمة المتكررة
        worksheet.mergeCells(currentRow, startCol, currentRow + group.mergeCount - 1, startCol);
        const mergedCell = worksheet.getCell(currentRow, startCol);
        mergedCell.value = group.value;
        mergedCell.alignment = {
          horizontal: 'center',
          vertical: 'middle',
          wrapText: true
        };
      } catch (e) {
        console.warn('Merge failed:', e);
      }
    } else if (group.mergeCount === 1) {
      const cell = worksheet.getCell(currentRow, startCol);
      cell.value = group.value;
    }
    
    currentRow += group.mergeCount;
  });
};

export const exportToCSV = (filename, headers, data) => {
  const BOM = '\uFEFF';
  const csvContent = [
    headers.join(','),
    ...data.map(row => row.map(item => `"${String(item).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const buildExportHeader = (settings, title) => {
  if (!settings) {
    settings = { companyNameAr: 'مايوركا للسياحة', companyNameEn: 'MAYORCA', brandingColor: '#D32F2F', companyLogo: '' };
  }
  const dateStr = new Date().toLocaleDateString('ar-EG');
  const logoHtml = settings.companyLogo
    ? `<img src="${settings.companyLogo}" style="max-height:70px;max-width:120px;display:inline-block" />`
    : `<div style="width:48px;height:48px;background:${settings.brandingColor || '#D32F2F'};color:#fff;font-weight:bold;font-size:20px;line-height:48px;text-align:center;border-radius:8px;display:inline-block">${(settings.companyNameEn || 'M').charAt(0).toUpperCase()}</div>`;

  return `
    <style>
      *{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}
    </style>
    <table dir="ltr" style="width:100%;border-collapse:collapse;border:none;margin-bottom:4px">
      <tr>
        <td style="text-align:left;border:none;vertical-align:middle;width:33%">${logoHtml}</td>
        <td style="text-align:center;border:none;vertical-align:middle;width:34%;font-size:16px;color:#000">
          <strong>${title}</strong>
          <div style="font-size:12px;color:#555;margin-top:4px">تاريخ الطباعة: ${dateStr}</div>
        </td>
        <td style="text-align:right;border:none;vertical-align:middle;width:33%">
          <div style="font-size:20px;font-weight:bold;text-transform:uppercase;color:#111">${settings.companyNameEn || ''}</div>
          <div style="font-size:14px;color:#333;margin-top:2px">${settings.companyNameAr || ''}</div>
        </td>
      </tr>
    </table>
    <div style="border-bottom:2px solid #000;margin-bottom:10px"></div>`;
};

export const exportToWord = async (filename, title, htmlContent, settings, includeHeader = true) => {
  if (!settings) {
    settings = { companyNameAr: 'مايوركا للسياحة', companyNameEn: 'MAYORCA', brandingColor: '#D32F2F', companyLogo: '' };
    try {
      const res = await fetch('/api/settings', {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const json = await res.json();
      if (json.success) settings = json.data;
    } catch {}
  }

  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Arial', sans-serif; direction: rtl; padding: 16px; margin: 0; }
        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
        th, td { border: 1px solid #000; padding: 8px; text-align: right; }
        th { background-color: #1a2b47 !important; color: #fff !important; font-weight: bold; }
        .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #777; }
      </style>
    </head>
    <body>
      ${includeHeader ? buildExportHeader(settings, title) : ''}
  `;

  const footer = `
      <div class="footer">
        تم تصدير هذا المستند من نظام إدارة موارد السفر - ${settings.companyNameEn}
      </div>
    </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF', header + htmlContent + footer], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.doc`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToExcel = async (tmpl, allData, settings) => {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(tmpl.name || 'تقرير');
  
  worksheet.views = [{ showGridLines: true, rightToLeft: true }];
  
  const config = tmpl.config;
  if (config.templateType === 'grid') {
    const gridRows = config.gridRows || 3;
    const gridCols = config.gridCols || 2;
    const columnsCount = config.columnsCount || 2;
    const gapRows = config.gapRows !== undefined ? config.gapRows : 1;
    const gapCols = config.gapCols !== undefined ? config.gapCols : 1;
    const cells = config.cells || [];
    const unitMerges = config.unitMerges || [];
    
    const groups = buildGridGroups(config, allData);
    
    let startRowOffset = 5;
    
    if (config.header?.showCompanyNameAr) {
      worksheet.mergeCells(1, 1, 1, Math.max(columnsCount * (gridCols + gapCols) - gapCols, 3));
      const cell = worksheet.getCell(1, 1);
      cell.value = settings.companyNameAr || 'مايوركا للسياحة';
      cell.font = { name: 'Arial', size: 16, bold: true };
      cell.alignment = { horizontal: 'center' };
    }
    if (config.header?.showCompanyNameEn) {
      worksheet.mergeCells(2, 1, 2, Math.max(columnsCount * (gridCols + gapCols) - gapCols, 3));
      const cell = worksheet.getCell(2, 1);
      cell.value = settings.companyNameEn || 'MAYORCA Travel';
      cell.font = { name: 'Arial', size: 12, italic: true };
      cell.alignment = { horizontal: 'center' };
    }
    worksheet.mergeCells(3, 1, 3, Math.max(columnsCount * (gridCols + gapCols) - gapCols, 3));
    const titleCell = worksheet.getCell(3, 1);
    titleCell.value = tmpl.name;
    titleCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFF0000' } };
    titleCell.alignment = { horizontal: 'center' };
    
    groups.forEach((group, k) => {
      const br = Math.floor(k / columnsCount);
      const bc = k % columnsCount;
      
      const sr = startRowOffset + br * (gridRows + gapRows);
      const sc = 1 + bc * (gridCols + gapCols);
      
      cells.forEach(cellCfg => {
        const tr = sr + cellCfg.row;
        const tc = sc + cellCfg.col;
        const excelCell = worksheet.getCell(tr, tc);
        
        let val = '';
        if (cellCfg.type === 'static') {
          val = cellCfg.staticText || '';
        } else if (cellCfg.type === 'field') {
          const itemIdx = cellCfg.itemIndex !== undefined ? cellCfg.itemIndex : 0;
          const entity = group.items[itemIdx];
          if (entity) {
            val = resolveCellValue(entity, config.primaryEntityTable, cellCfg, allData);
          }
          if (cellCfg.showIndexIndicator && itemIdx !== undefined) {
            val = `${itemIdx + 1}- ${val}`;
          }
        }
        
        excelCell.value = val;
        
        const font = { name: 'Arial', size: 10 };
        if (cellCfg.style?.bold) font.bold = true;
        if (cellCfg.style?.color) {
          const hex = cellCfg.style.color.replace('#', '');
          font.color = { argb: 'FF' + hex.toUpperCase() };
        }
        excelCell.font = font;
        
        if (cellCfg.style?.bgColor) {
          const hex = cellCfg.style.bgColor.replace('#', '');
          excelCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF' + hex.toUpperCase() }
          };
        }
        
        excelCell.alignment = {
          horizontal: cellCfg.style?.align || 'center',
          vertical: cellCfg.style?.valign || 'middle',
          wrapText: true
        };
        
        excelCell.border = {
          top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
          left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
          right: { style: 'thin', color: { argb: 'FFCCCCCC' } }
        };
      });
      
      unitMerges.forEach(merge => {
        const fromRow = sr + merge.fromRow;
        const fromCol = sc + merge.fromCol;
        const toRow = sr + merge.toRow;
        const toCol = sc + merge.toCol;
        
        try {
          worksheet.mergeCells(fromRow, fromCol, toRow, toCol);
        } catch (e) { console.error('Excel mergeCells:', e); }
      });
      
      for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
          const tr = sr + r;
          const tc = sc + c;
          const excelCell = worksheet.getCell(tr, tc);
          
          const border = { ...excelCell.border };
          if (r === 0) border.top = { style: 'medium', color: { argb: 'FF000000' } };
          if (r === gridRows - 1) border.bottom = { style: 'medium', color: { argb: 'FF000000' } };
          if (c === 0) border.left = { style: 'medium', color: { argb: 'FF000000' } };
          if (c === gridCols - 1) border.right = { style: 'medium', color: { argb: 'FF000000' } };
          
          excelCell.border = border;
        }
      }
    });
  } else {
    const columns = config.columns || [];
    const rows = buildRows(config, allData);
    
    let rowIdx = 1;
    if (config.header?.showCompanyNameAr) {
      worksheet.mergeCells(rowIdx, 1, rowIdx, Math.max(columns.length, 3));
      const cell = worksheet.getCell(rowIdx, 1);
      cell.value = settings.companyNameAr || 'مايوركا للسياحة';
      cell.font = { name: 'Arial', size: 16, bold: true };
      cell.alignment = { horizontal: 'center' };
      rowIdx++;
    }
    if (config.header?.showCompanyNameEn) {
      worksheet.mergeCells(rowIdx, 1, rowIdx, Math.max(columns.length, 3));
      const cell = worksheet.getCell(rowIdx, 1);
      cell.value = settings.companyNameEn || 'MAYORCA Travel';
      cell.font = { name: 'Arial', size: 12, italic: true };
      cell.alignment = { horizontal: 'center' };
      rowIdx++;
    }
    worksheet.mergeCells(rowIdx, 1, rowIdx, Math.max(columns.length, 3));
    const titleCell = worksheet.getCell(rowIdx, 1);
    titleCell.value = tmpl.name;
    titleCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFF0000' } };
    titleCell.alignment = { horizontal: 'center' };
    rowIdx += 2;
    
    const headerRow = worksheet.getRow(rowIdx);
    columns.forEach((col, ci) => {
      const cell = headerRow.getCell(ci + 1);
      cell.value = col.title || TABLES[col.table]?.fields[col.field]?.label || col.field;
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1A2B47' }
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
    rowIdx++;
    
    rows.forEach(row => {
      const dataRow = worksheet.getRow(rowIdx);
      columns.forEach((col, ci) => {
        const cell = dataRow.getCell(ci + 1);
        cell.value = row[col.id] || '';
        cell.font = { name: 'Arial', size: 10 };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
          left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
          bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
          right: { style: 'thin', color: { argb: 'FFCCCCCC' } }
        };
        
        if (col.color) {
          const hex = col.color.replace('#', '');
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF' + hex.toUpperCase() }
          };
        }
      });
      rowIdx++;
    });
  }
  
  worksheet.columns.forEach(col => {
    col.width = 22;
  });
  
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${tmpl.name.replace(/\s+/g, '_')}_${Date.now()}.xlsx`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// ============= EXPORT GRID FROM TEMPLATE BUILDER =============
export const exportGridToExcel = async (templateName, gridArray, allData = []) => {
  const ExcelJS = (await import('exceljs')).default;
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(templateName || 'قالب');
  
  worksheet.views = [{ showGridLines: true, rightToLeft: true }];
  
  // تحديد عرض الأعمدة
  for (let c = 0; c < 10; c++) {
    worksheet.getColumn(c + 1).width = 22;
  }
  
  // دالة لتحويل لون HTML إلى argb
  const hexToArgb = (hex) => {
    if (!hex) return 'FF000000';
    const h = hex.replace('#', '');
    return 'FF' + h.toUpperCase().padEnd(6, '0');
  };
  
  // ملء الخلايا من الشبكة
  for (let r = 0; r < gridArray.length; r++) {
    const row = gridArray[r];
    for (let c = 0; c < row.length; c++) {
      const cellData = row[c];
      if (!cellData) continue;
      
      const excelCell = worksheet.getCell(r + 1, c + 1);
      excelCell.value = cellData.content || cellData.placeholder || '';
      
      const style = cellData.style || {};
      
      // تطبيق الخط
      const fontConfig = {
        name: 'Arial',
        size: parseInt(style.fontSize) || 11,
        bold: style.bold || false,
        italic: style.italic || false
      };
      
      if (style.color) {
        fontConfig.color = { argb: hexToArgb(style.color) };
      }
      
      excelCell.font = fontConfig;
      
      // تطبيق خلفية اللون
      if (style.bgColor && style.bgColor !== '#ffffff' && style.bgColor !== '#FFF') {
        excelCell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: hexToArgb(style.bgColor) }
        };
      }
      
      // تطبيق المحاذاة
      excelCell.alignment = {
        horizontal: style.align || 'right',
        vertical: 'middle',
        wrapText: true
      };
      
      // تطبيق الحدود
      const borderStyle = style.borders || 'thin';
      const borderConfig = {
        top: borderStyle === 'none' ? undefined : { style: borderStyle, color: { argb: 'FF000000' } },
        left: borderStyle === 'none' ? undefined : { style: borderStyle, color: { argb: 'FF000000' } },
        bottom: borderStyle === 'none' ? undefined : { style: borderStyle, color: { argb: 'FF000000' } },
        right: borderStyle === 'none' ? undefined : { style: borderStyle, color: { argb: 'FF000000' } }
      };
      
      if (borderStyle !== 'none') {
        excelCell.border = borderConfig;
      }
    }
  }
  
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${templateName.replace(/\s+/g, '_')}_${Date.now()}.xlsx`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};


