import { RELATIONSHIPS, TABLES } from './tableSchema';

function followRelationship(primaryEntity, fromTable, toTable, allData) {
  if (fromTable === toTable) return primaryEntity;

  const rels = RELATIONSHIPS[fromTable];
  if (!rels) return null;

  for (const [fromField, rel] of Object.entries(rels)) {
    if (rel.table === toTable) {
      const fkValue = primaryEntity[fromField];
      if (fkValue === null || fkValue === undefined || fkValue === '') return null;
      const tableData = allData[toTable];
      if (!tableData) return null;
      if (rel.isArray) {
        return tableData.filter(item => (fkValue || []).includes(item[rel.field]));
      }
      return tableData.find(item => item[rel.field] === fkValue);
    }
  }

  for (const [fromField, rel] of Object.entries(rels)) {
    const fkValue = primaryEntity[fromField];
    if (fkValue === null || fkValue === undefined || fkValue === '') continue;
    const tableData = allData[rel.table];
    if (!tableData) continue;
    let intermediate;
    if (rel.isArray) {
      intermediate = tableData.filter(item => (fkValue || []).includes(item[rel.field]));
    } else {
      intermediate = tableData.find(item => item[rel.field] === fkValue);
    }
    if (!intermediate) continue;
    if (Array.isArray(intermediate)) {
      const results = intermediate.map(item => followRelationship(item, rel.table, toTable, allData)).filter(Boolean);
      if (results.length > 0) return results.length === 1 ? results[0] : results;
    } else {
      const result = followRelationship(intermediate, rel.table, toTable, allData);
      if (result) return result;
    }
  }

  return null;
}

export function resolveCellValue(primaryEntity, primaryEntityTable, columnConfig, allData) {
  const { table, field } = columnConfig;
  if (!primaryEntity || !table || !field) return '';

  if (table === primaryEntityTable) {
    return primaryEntity[field] ?? '';
  }

  const resolved = followRelationship(primaryEntity, primaryEntityTable, table, allData);
  if (!resolved) return '';
  if (Array.isArray(resolved)) {
    return resolved.map(r => r[field]).filter(Boolean).join(' + ') || '';
  }
  return resolved[field] ?? '';
}

export function buildRows(templateConfig, allData) {
  const { primaryEntityTable, columns, rowCount = 1 } = templateConfig;
  if (!primaryEntityTable || !columns || columns.length === 0) return [];

  const primaryCol = columns.find(c => c.isPrimaryEntity);
  if (!primaryCol) return [];

  const primaryTableData = allData[primaryEntityTable] || [];
  const maxRows = Math.min(rowCount || 1, primaryTableData.length);

  const rows = [];
  for (let i = 0; i < maxRows; i++) {
    const entity = primaryTableData[i];
    const row = {};
    for (const col of columns) {
      row[col.id] = resolveCellValue(entity, primaryEntityTable, col, allData);
    }
    row.__primaryEntity = entity;
    rows.push(row);
  }

  return rows;
}

export function buildGridGroups(config, allData) {
  const { primaryEntityTable, groupByField } = config;
  const primaryData = allData[primaryEntityTable] || [];

  if (!groupByField) {
    // No grouping: each item is its own group
    return primaryData.map(item => ({
      groupKey: item.id || '',
      items: [item],
      mainEntity: item
    }));
  }

  const groupsMap = {};
  primaryData.forEach(item => {
    const key = item[groupByField] || 'غير محدد';
    if (!groupsMap[key]) {
      groupsMap[key] = [];
    }
    groupsMap[key].push(item);
  });

  return Object.entries(groupsMap).map(([key, items]) => ({
    groupKey: key,
    items,
    mainEntity: items[0]
  }));
}

export function resolveVariableText(text, entity, primaryTable, allData) {
  if (!text) return '';
  if (!entity) return text;
  
  return text.replace(/\{([^}]+)\}/g, (match, varName) => {
    const trimmed = varName.trim();
    
    if (primaryTable === 'pilgrims') {
      if (trimmed === 'الاسم') return entity.name || '';
      if (trimmed === 'الجنس') return entity.gender || '';
      if (trimmed === 'العمر') return entity.age || '';
      if (trimmed === 'رقم_الهاتف') return entity.phone || '';
      if (trimmed === 'رقم_الجواز') return entity.passportNumber || '';
      if (trimmed === 'رقم_الغرفة') return entity.roomNumber || '';
      if (trimmed === 'نوع_الغرفة') return entity.roomType || '';
      if (trimmed === 'حالة_التأشيرة') return entity.visaStatus || '';
      if (trimmed === 'الباركود') return entity.barcodeStatus || '';
      if (trimmed === 'تصريح_السفر') return entity.travelPermit || '';
      if (trimmed === 'تذكرة_الطيران') return entity.flightTicket || '';
      if (trimmed === 'ملاحظات') return entity.notes || '';
      
      if (trimmed === 'المندوب') {
        const delegateId = entity.delegateId;
        const delegates = allData.delegates || [];
        const delegate = delegates.find(d => d.id === delegateId);
        return delegate ? delegate.nameAr || delegate.name || '' : '';
      }
      if (trimmed === 'الرحلة') {
        const tripId = entity.tripId;
        const trips = allData.trips || [];
        const trip = trips.find(t => t.id === tripId);
        return trip ? trip.tripName || '' : '';
      }
    }
    
    if (entity[trimmed] !== undefined) {
      return entity[trimmed] ?? '';
    }
    
    const fields = TABLES[primaryTable]?.fields || {};
    for (const [fKey, fCfg] of Object.entries(fields)) {
      if (fCfg.label === trimmed) {
        return entity[fKey] ?? '';
      }
    }
    
    return '';
  });
}

export function resolveStatsVariables(text, items) {
  if (!text) return '';
  const list = items || [];
  
  return text.replace(/\{([^}]+)\}/g, (match, varName) => {
    const trimmed = varName.trim();
    
    if (trimmed === 'إجمالي_الكل') return list.length.toString();
    if (trimmed === 'إجمالي_الذكور') {
      return list.filter(p => p.gender === 'ذكر' || p.gender === 'الذكور' || p.gender === 'Male').length.toString();
    }
    if (trimmed === 'إجمالي_الإناث') {
      return list.filter(p => p.gender === 'أنثى' || p.gender === 'الإناث' || p.gender === 'Female').length.toString();
    }
    if (trimmed === 'إجمالي_الأطفال') {
      return list.filter(p => {
        const age = parseInt(p.age);
        const isChild = !isNaN(age) && age < 12;
        const isChildCat = p.category && (p.category.includes('طفل') || p.category.includes('أطفال'));
        return isChild || isChildCat;
      }).length.toString();
    }
    if (trimmed === 'إجمالي_الرضع') {
      return list.filter(p => p.category && (p.category.includes('رضيع') || p.category.includes('رضع'))).length.toString();
    }
    
    return '';
  });
}


