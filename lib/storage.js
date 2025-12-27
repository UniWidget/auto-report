import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');
const SNAPSHOTS_FILE = path.join(DATA_DIR, 'snapshots.json');

/**
 * 确保数据目录存在
 */
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

/**
 * 读取所有快照数据
 * @returns {Promise<Array>} 快照数组
 */
export async function loadSnapshots() {
  await ensureDataDir();
  
  try {
    const data = await fs.readFile(SNAPSHOTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // 文件不存在，返回空数组
      return [];
    }
    throw new Error(`读取快照文件失败: ${error.message}`);
  }
}

/**
 * 保存快照数据
 * @param {Array} snapshots - 快照数组
 */
export async function saveSnapshots(snapshots) {
  await ensureDataDir();
  
  try {
    await fs.writeFile(SNAPSHOTS_FILE, JSON.stringify(snapshots, null, 2), 'utf-8');
  } catch (error) {
    throw new Error(`保存快照文件失败: ${error.message}`);
  }
}

/**
 * 根据日期查找快照
 * @param {string} date - 日期字符串 (YYYY-MM-DD)
 * @returns {Promise<Object|null>} 快照对象或 null
 */
export async function findSnapshotByDate(date) {
  const snapshots = await loadSnapshots();
  return snapshots.find(s => s.date === date) || null;
}

/**
 * 保存新的快照
 * @param {string} date - 日期字符串 (YYYY-MM-DD)
 * @param {Object} data - 控件数据对象
 */
export async function saveSnapshot(date, data) {
  const snapshots = await loadSnapshots();
  
  // 检查是否已存在该日期的快照
  const existingIndex = snapshots.findIndex(s => s.date === date);
  
  const snapshot = {
    date,
    data
  };
  
  if (existingIndex >= 0) {
    // 更新现有快照
    snapshots[existingIndex] = snapshot;
  } else {
    // 添加新快照
    snapshots.push(snapshot);
  }
  
  // 按日期排序
  snapshots.sort((a, b) => a.date.localeCompare(b.date));
  
  await saveSnapshots(snapshots);
}

