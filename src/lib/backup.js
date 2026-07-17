import { getToken } from './session';

export async function exportAllData() {
  const data = {};
  const keys = ['pilgrims', 'trips', 'delegates', 'hajj-applicants', 'flight-routes', 'contracts', 'templates', 'employees', 'documents', 'tasks', 'settings'];
  for (const key of keys) {
    try {
      const res = await fetch(`/api/${key}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) continue;
      const json = await res.json();
      if (json.success) data[key] = json.data;
    } catch {}
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mayocira-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importAllData(jsonStr) {
  const data = JSON.parse(jsonStr);
  if (!data || typeof data !== 'object') throw new Error('Invalid format');
  const token = getToken();
  for (const [key, items] of Object.entries(data)) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      try {
        const res = await fetch(`/api/${key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(item),
        });
        if (!res.ok) console.warn('Import item failed for', key, 'status:', res.status);
      } catch (e) { console.error('Import failed for', key, e); }
    }
  }
}
