import { AudioTrackMetadata, StoredAudioTrack } from '../types/birthday';

const DB_NAME = 'sanea_16th_audio_library_db';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('เบราว์เซอร์นี้ไม่รองรับการจัดเก็บไฟล์เสียงแบบออฟไลน์ (IndexedDB)'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new Error('ไม่สามารถเปิดฐานข้อมูลเสียงได้ กรุณาลองใหม่อีกครั้ง'));
  });
}

export async function listAudioTracks(): Promise<AudioTrackMetadata[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();

    req.onsuccess = () => {
      const items = (req.result as StoredAudioTrack[]) ?? [];
      const sorted = items
        .map(({ blob: _blob, ...meta }) => meta)
        .sort((a, b) => b.createdAt - a.createdAt);
      resolve(sorted);
    };

    req.onerror = () => reject(new Error('ไม่สามารถโหลดรายการเสียงจากคลังได้'));
    tx.oncomplete = () => db.close();
  });
}

export async function getAudioTrack(id: string): Promise<StoredAudioTrack | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);

    req.onsuccess = () => resolve((req.result as StoredAudioTrack) ?? null);
    req.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์เสียงจากคลังได้'));
    tx.oncomplete = () => db.close();
  });
}

export async function saveAudioTrack(track: StoredAudioTrack): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(track);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(new Error('บันทึกไฟล์เสียงไม่สำเร็จ พื้นที่จัดเก็บอาจเต็ม'));
    tx.oncomplete = () => db.close();
  });
}

export async function renameAudioTrack(id: string, newName: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);

    getReq.onsuccess = () => {
      const existing = getReq.result as StoredAudioTrack | undefined;
      if (!existing) {
        reject(new Error('ไม่พบไฟล์เสียงที่ต้องการเปลี่ยนชื่อ'));
        return;
      }
      const updated: StoredAudioTrack = {
        ...existing,
        name: newName.trim() || existing.name,
      };
      const putReq = store.put(updated);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(new Error('เปลี่ยนชื่อไฟล์เสียงไม่สำเร็จ'));
    };

    getReq.onerror = () => reject(new Error('ไม่สามารถเข้าถึงไฟล์เสียงได้'));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteAudioTrack(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(new Error('ลบไฟล์เสียงไม่สำเร็จ'));
    tx.oncomplete = () => db.close();
  });
}

export async function probeAudioDuration(blob: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio();
    const cleanup = () => {
      audio.src = '';
      URL.revokeObjectURL(url);
    };
    const timeout = window.setTimeout(() => {
      cleanup();
      resolve(0);
    }, 3000);

    audio.onloadedmetadata = () => {
      window.clearTimeout(timeout);
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      cleanup();
      resolve(dur);
    };
    audio.onerror = () => {
      window.clearTimeout(timeout);
      cleanup();
      resolve(0);
    };
    audio.src = url;
  });
}
