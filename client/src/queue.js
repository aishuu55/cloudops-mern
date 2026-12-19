export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];

export function filterQueue(items, { search = '', status = 'All statuses', severity = 'All severities', sort } = {}) {
  const query = search.trim().toLowerCase();
  return items.filter(item =>
    (status === 'All statuses' || item.status === status) &&
    (severity === 'All severities' || item.severity === severity) &&
    [item.title, item.service, item.description].join(' ').toLowerCase().includes(query)
  ).sort((a, b) => {
    const priority = SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity);
    if (sort === 'Priority' && priority) return priority;
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}

export function summarize(items) {
  const active = items.filter(item => item.status !== 'Resolved');
  const resolved = items.length - active.length;
  const critical = active.filter(item => item.severity === 'Critical').length;
  const pct = items.length ? Math.round(resolved * 100 / items.length) : 0;
  const activity = items.flatMap(item =>
    (item.history || []).map(event => ({ ...event, title: item.title }))
  ).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 5);
  return { active, resolved, critical, pct, activity };
}
