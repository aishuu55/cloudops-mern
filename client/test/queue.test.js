import test from 'node:test';
import assert from 'node:assert/strict';
import { filterQueue, summarize } from '../src/queue.js';

const items = [
  { title: 'Latency', service: 'API', description: 'Slow requests', severity: 'Critical', status: 'Open', createdAt: '2026-01-01', history: [{at:'2026-01-01'}] },
  { title: 'Outage', service: 'API', severity: 'Low', status: 'In Progress', createdAt: '2026-01-03' },
  { title: 'Timeout', service: 'DB', severity: 'Critical', status: 'Resolved', createdAt: '2026-01-02', history: [{at:'2026-01-04'}] }
];

test('search spans title, service and description and respects both filters', () => {
  assert.deepEqual(filterQueue(items, {search:'  aPi ', status:'Open', severity:'Critical'}), [items[0]]);
  assert.equal(filterQueue(items, {search:'slow'}).length, 1);
  assert.equal(filterQueue(items, {search:'timeout', severity:'Low'}).length, 0);
  assert.equal(filterQueue(items, {search:'timeout'}).length, 1);
});

test('newest and priority sorts break ties by creation time', () => {
  assert.deepEqual(filterQueue(items), [items[1],items[2],items[0]]);
  assert.deepEqual(filterQueue(items,{sort:'Priority'}), [items[2],items[0],items[1]]);
});

test('dashboard excludes resolved critical incidents and handles empty queues', () => {
  const {active, resolved, critical, pct, activity} = summarize(items);
  assert.deepEqual([active.length, resolved, critical, pct], [2,1,1,33]);
  assert.equal(summarize([]).pct, 0);
  assert.deepEqual(activity.map(event => event.title), ['Timeout','Latency']);
});
