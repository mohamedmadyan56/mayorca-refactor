import { exportToWord, buildExportHeader } from './exporter';
import { escapeHtml } from './helpers';

export const exportWord = (filtered, resolveStatus, getUmrahCount, getHajjCount, settings) => {
  const groups = [
    { key: 'مسجل ومفعل', title: 'مسجل ومفعل' },
    { key: 'مسجل وغير مفعل', title: 'مسجل وغير مفعل' },
    { key: 'غير مسجل', title: 'غير مسجل' }
  ];

  let wordContent = `<div dir="rtl" style="font-family: 'Arial', sans-serif; padding: 20px; color: #000; background-color: #fff;">
    ${buildExportHeader(settings, 'تقرير تفصيلي للمشرفين')}`;

  groups.forEach(group => {
    const groupData = filtered.filter(d => resolveStatus(d.registrationStatus) === group.key);
    if (groupData.length === 0) return;

    wordContent += `
      <h2 style="margin-top: 30px; color: #c5a880;">${group.title} (${groupData.length})</h2>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px;">
        <thead>
          <tr style="background-color: #1a2b47; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd;">م</th>
            <th style="padding: 10px; border: 1px solid #ddd;">الكود</th>
            <th style="padding: 10px; border: 1px solid #ddd;">الاسم</th>
            <th style="padding: 10px; border: 1px solid #ddd;">هاتف مصري</th>
            <th style="padding: 10px; border: 1px solid #ddd;">هاتف سعودي</th>
            <th style="padding: 10px; border: 1px solid #ddd;">تاريخ التسجيل</th>
            <th style="padding: 10px; border: 1px solid #ddd;">عدد العمرة</th>
            <th style="padding: 10px; border: 1px solid #ddd;">عدد الحج</th>
            <th style="padding: 10px; border: 1px solid #ddd;">ملاحظات</th>
          </tr>
        </thead>
        <tbody>`;

    let counter = 1;
    groupData.forEach(d => {
      wordContent += `
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${counter++}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${d.code}</td>
          <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${d.nameAr}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${d.phoneEgypt || '-'}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${d.phoneSaudi || '-'}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${d.registrationDate || '-'}</td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${getUmrahCount(d.id)}</td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${getHajjCount(d.id)}</td>
          <td style="padding: 10px; border: 1px solid #ddd;">${d.notes || '-'}</td>
        </tr>`;
    });

    wordContent += `</tbody></table>`;
  });

  wordContent += `<p style="text-align: center; margin-top: 40px; color: #999; font-size: 12px;">تم التقرير بواسطة نظام مايوركا للسياحة</p></div>`;
  exportToWord('Supervisors_Report', 'تقرير تفصيلي للمشرفين', wordContent);
};

export const exportStatsWord = (topUmrah, topHajj) => {
  let statsContent = `<div dir="rtl" style="font-family: 'Arial', sans-serif; padding: 20px;">
    <h1 style="text-align: center; color: #1a2b47;">إحصائيات أداء المشرفين</h1>`;

  if (topUmrah.length > 0) {
    statsContent += `
      <h2 style="margin-top: 30px; color: #c5a880;">أفضل المشرفين في العمرة</h2>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px;">
        <thead>
          <tr style="background-color: #1a2b47; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd;">الترتيب</th>
            <th style="padding: 10px; border: 1px solid #ddd;">الاسم</th>
            <th style="padding: 10px; border: 1px solid #ddd;">عدد المعتمرين</th>
          </tr>
        </thead>
        <tbody>`;
    topUmrah.forEach((d, i) => {
      statsContent += `
        <tr${i === 0 ? ' style="background-color: #fff9e6;"' : ''}>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${i + 1}</td>
          <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${d.nameAr}</td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${d.umrahPilgrimsCount}</td>
        </tr>`;
    });
    statsContent += `</tbody></table>`;
  }

  if (topHajj.length > 0) {
    statsContent += `
      <h2 style="margin-top: 30px; color: #c5a880;">أفضل المشرفين في الحج</h2>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px;">
        <thead>
          <tr style="background-color: #1a2b47; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd;">الترتيب</th>
            <th style="padding: 10px; border: 1px solid #ddd;">الاسم</th>
            <th style="padding: 10px; border: 1px solid #ddd;">عدد الحجاج</th>
          </tr>
        </thead>
        <tbody>`;
    topHajj.forEach((d, i) => {
      statsContent += `
        <tr${i === 0 ? ' style="background-color: #fff9e6;"' : ''}>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${i + 1}</td>
          <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${d.nameAr}</td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${d.hajjCount}</td>
        </tr>`;
    });
    statsContent += `</tbody></table>`;
  }

  statsContent += `<p style="text-align: center; margin-top: 40px; color: #999; font-size: 12px;">تم التقرير بواسطة نظام مايوركا للسياحة</p></div>`;
  exportToWord('Supervisors_Stats', 'إحصائيات أداء المشرفين', statsContent);
};

export const exportExcel = (stats, filtered, resolveStatus, getUmrahCount, getHajjCount) => {
  const groups = [
    { key: 'مسجل ومفعل', title: 'مسجل ومفعل' },
    { key: 'مسجل وغير مفعل', title: 'مسجل وغير مفعل' },
    { key: 'غير مسجل', title: 'غير مسجل' }
  ];

  let excelContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #ccc; }
        th, td { border: 1px solid #ccc; padding: 10px; text-align: right; }
        th { background-color: #1a2b47; color: white; font-weight: bold; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1a2b47; padding-bottom: 20px; }
        .title { font-size: 26px; font-weight: bold; color: #1a2b47; margin-top: 15px; }
        .company { font-size: 22px; font-weight: bold; color: #C5A880; }
        .meta { font-size: 14px; color: #555; margin-top: 10px; }
        .section-title { font-size: 18px; font-weight: bold; background-color: #f2f2f2; padding: 12px; margin-bottom: 15px; border-right: 4px solid #1a2b47; color: #333; margin-top: 30px; }
        .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #999; border-top: 1px solid #ccc; padding-top: 10px; }
      </style>
    </head>
    <body dir="rtl">
      <div class="header">
        <div class="company">MAYORCA ERP</div>
        <div class="title">تقرير بيانات المشرفين</div>
        <div class="meta">تاريخ التصدير: ${new Date().toLocaleDateString('ar-EG')}</div>
      </div>
      
      <table style="width:100%; border:0; margin-bottom:40px;">
        <tr style="text-align:center;">
           <td style="padding:15px; border:1px solid #ccc; background:#f9f9f9; border-top: 3px solid #1a2b47;">إجمالي المشرفين<br/><b style="font-size:20px;">${stats.total}</b></td>
           <td style="padding:15px; border:1px solid #ccc; background:#f9f9f9; border-top: 3px solid #22c55e;">مسجل ومفعل<br/><b style="font-size:20px; color:#16a34a;">${stats.activated}</b></td>
           <td style="padding:15px; border:1px solid #ccc; background:#f9f9f9; border-top: 3px solid #eab308;">مسجل غير مفعل<br/><b style="font-size:20px; color:#ca8a04;">${stats.notActivated}</b></td>
           <td style="padding:15px; border:1px solid #ccc; background:#f9f9f9; border-top: 3px solid #6b7280;">غير مسجل<br/><b style="font-size:20px; color:#4b5563;">${stats.notRegistered}</b></td>
        </tr>
      </table>
  `;

  groups.forEach(group => {
    const groupData = filtered.filter(d => resolveStatus(d.registrationStatus) === group.key);
    if (groupData.length > 0) {
      excelContent += `
        <div class="section-title">${group.title} (${groupData.length})</div>
        <table>
          <thead>
            <tr>
              <th>الكود</th>
              <th>الاسم</th>
              <th>هاتف مصر</th>
              <th>هاتف السعودية</th>
              <th>تاريخ التسجيل</th>
              <th>إجمالي العمرة</th>
              <th>إجمالي الحج</th>
              <th>ملاحظات</th>
            </tr>
          </thead>
          <tbody>
            ${groupData.map(d => `
              <tr>
                <td><b>${d.code}</b></td>
                <td>${d.nameAr}</td>
                <td style="mso-number-format:'\@'">${d.phoneEgypt}</td>
                <td style="mso-number-format:'\@'">${d.phoneSaudi || '-'}</td>
                <td>${d.registrationDate || '-'}</td>
                <td>${getUmrahCount(d.id)}</td>
                <td>${getHajjCount(d.id)}</td>
                <td>${d.notes || '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
  });

  excelContent += `<div class="footer">تم استخراج هذا التقرير آلياً من نظام MAYORCA ERP</div></body></html>`;
  
  const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `supervisors_export_${new Date().toISOString().split('T')[0]}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportPDF = () => {
  window.print();
};

export const exportSupervisorReport = (type, format, supervisorStats, pilgrims, hajjApplicants, settings) => {
  const config = {
    umrah: { reportName: 'كشف إحضار المعتمرين', colLabel: 'عدد المعتمرين', countFn: d => d.umrahPilgrimsCount },
    hajj: { reportName: 'كشف إحضار الحجاج', colLabel: 'عدد الحجاج', countFn: d => d.hajjCount },
    total: { reportName: 'كشف إحضار المشرفين', colLabel: 'إجمالي المعتمرين والحجاج', countFn: d => d.umrahPilgrimsCount + d.hajjCount },
  };
  const { reportName, colLabel, countFn } = config[type];
  
  const reportData = [...supervisorStats]
    .map(d => ({ ...d, count: countFn(d), isOffice: false }))
    .filter(d => d.count > 0)
    .sort((a, b) => b.count - a.count);

  const officeUmrah = pilgrims.filter(p => !p.delegateId).length;
  const officeHajj = hajjApplicants.filter(p => !p.delegateId).length;
  const officeCount = type === 'umrah' ? officeUmrah : type === 'hajj' ? officeHajj : officeUmrah + officeHajj;
  if (officeCount > 0) {
    reportData.push({ id: 'office', nameAr: 'المكتب', code: '', count: officeCount, isOffice: true });
  }
  
  const generateHTML = () => {
    let html = `<div dir="rtl" style="font-family: 'Arial', sans-serif; padding: 20px;">`;
    html += buildExportHeader(settings, reportName);
    
    html += `
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="background-color: #1a2b47; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd; text-align: center; width: 60px;">م</th>
            <th style="padding: 10px; border: 1px solid #ddd;">اسم المشرف</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: center;">${colLabel}</th>
          </tr>
        </thead>
        <tbody>`;
    
    reportData.forEach((d, i) => {
      const isOffice = d.id === 'office';
      html += `
        <tr${isOffice ? ' style="background-color: #e8f4e8; font-weight: bold;"' : i % 2 === 0 ? ' style="background-color: #f9f9f9;"' : ''}>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${i + 1}</td>
          <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${d.nameAr}${isOffice ? ' (بدون مندوب)' : ''}</td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${d.count}</td>
        </tr>`;
    });
    
    html += `</tbody></table>`;
    html += `<p style="text-align: center; margin-top: 40px; color: #999; font-size: 12px;">تم التقرير بواسطة نظام مايوركا للسياحة</p></div>`;
    return html;
  };
  
  if (format === 'word') {
    exportToWord(`Supervisors_${type}_${new Date().toISOString().split('T')[0]}`, reportName, generateHTML());
  } else if (format === 'excel') {
    const bodyContent = generateHTML();
    const excelHTML = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8" /><style>
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: right; }
        th { background-color: #1a2b47; color: white; }
      </style></head>
      <body dir="rtl">${bodyContent}</body></html>`;
    const blob = new Blob([excelHTML], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `supervisors_${type}_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else if (format === 'pdf') {
    const printWindow = window.open('', '_blank');
    const htmlContent = generateHTML();
    printWindow.document.write(`
      <html>
        <head>
          <title>${escapeHtml(reportName)}</title>
          <style>
            @media print {
              * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            body { margin: 0; padding: 0; }
          </style>
        </head>
        <body>${htmlContent}</body>
      </html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
  }
};
