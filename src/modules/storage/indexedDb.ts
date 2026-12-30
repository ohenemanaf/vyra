import type {
  CustomPaletteRecord,
  ProjectRecord,
  PromptHistoryRecord,
  SavedConfigurationRecord,
} from '@/types/schema';

const DB_NAME = 'visual-prompt-studio-db';
const DB_VERSION = 1;

export type StoreName =
  | 'projects'
  | 'savedConfigurations'
  | 'customPalettes'
  | 'promptHistory';

export interface StoreRecordMap {
  projects: ProjectRecord;
  savedConfigurations: SavedConfigurationRecord;
  customPalettes: CustomPaletteRecord;
  promptHistory: PromptHistoryRecord;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this environment.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains('projects')) {
        const projectsStore = db.createObjectStore('projects', { keyPath: 'id' });
        projectsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('savedConfigurations')) {
        const configsStore = db.createObjectStore('savedConfigurations', {
          keyPath: 'id',
        });
        configsStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('customPalettes')) {
        const palettesStore = db.createObjectStore('customPalettes', {
          keyPath: 'id',
        });
        palettesStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains('promptHistory')) {
        const historyStore = db.createObjectStore('promptHistory', {
          keyPath: 'id',
        });
        historyStore.createIndex('createdAt', 'createdAt', { unique: false });
        historyStore.createIndex('projectId', 'projectId', { unique: false });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open IndexedDB database.'));
    };
  });

  return dbPromise;
}

function runRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

export async function dbGetAll<K extends StoreName>(
  storeName: K,
): Promise<StoreRecordMap[K][]> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  const result = await runRequest(store.getAll());
  return result as StoreRecordMap[K][];
}

export async function dbGetById<K extends StoreName>(
  storeName: K,
  id: string,
): Promise<StoreRecordMap[K] | undefined> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readonly');
  const store = tx.objectStore(storeName);
  const result = await runRequest(store.get(id));
  return result as StoreRecordMap[K] | undefined;
}

export async function dbPut<K extends StoreName>(
  storeName: K,
  record: StoreRecordMap[K],
): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  const store = tx.objectStore(storeName);
  await runRequest(store.put(record));
}

export async function dbDelete<K extends StoreName>(
  storeName: K,
  id: string,
): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  const store = tx.objectStore(storeName);
  await runRequest(store.delete(id));
}

export async function dbClear<K extends StoreName>(storeName: K): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(storeName, 'readwrite');
  const store = tx.objectStore(storeName);
  await runRequest(store.clear());
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
