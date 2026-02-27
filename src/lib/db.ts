import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

interface SpeedTestDB extends DBSchema {
  results: {
    key: string;
    value: {
      id: string;
      timestamp: number;
      testSize: number;
      ping: number;
      jitter: number;
      downloadSpeed: number;
      uploadSpeed: number;
      downloadPeak: number;
      uploadPeak: number;
    };
    indexes: { 'by-timestamp': number };
  };
}

const DB_NAME = 'SpeedTestDB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<SpeedTestDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<SpeedTestDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SpeedTestDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const resultStore = db.createObjectStore('results', { keyPath: 'id' });
        resultStore.createIndex('by-timestamp', 'timestamp');
      },
    });
  }
  return dbPromise;
}

export async function saveResult(result: Omit<SpeedTestDB['results']['value'], 'id' | 'timestamp'>): Promise<string> {
  const db = await getDB();
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  await db.put('results', { ...result, id, timestamp: Date.now() });
  return id;
}

export async function getAllResults(): Promise<SpeedTestDB['results']['value'][]> {
  const db = await getDB();
  return db.getAllFromIndex('results', 'by-timestamp');
}

export async function deleteResult(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('results', id);
}

export async function clearAllResults(): Promise<void> {
  const db = await getDB();
  await db.clear('results');
}

export async function exportToCSV(): Promise<string> {
  const results = await getAllResults();
  if (results.length === 0) return '';

  const headers = ['时间', '测试大小(MB)', 'Ping(ms)', 'Jitter(ms)', '下载速度(Mbps)', '上传速度(Mbps)', '下载峰值(Mbps)', '上传峰值(Mbps)'];
  
  const rows = results.map(r => [
    new Date(r.timestamp).toLocaleString('zh-CN'),
    r.testSize,
    r.ping.toFixed(1),
    r.jitter.toFixed(1),
    r.downloadSpeed.toFixed(2),
    r.uploadSpeed.toFixed(2),
    r.downloadPeak.toFixed(2),
    r.uploadPeak.toFixed(2),
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  return csv;
}
