export function useIndexedDB<T>() {
  function openDB(
    dbName: string,
    storeName: string,
    indexField?: string
  ): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 1);

      request.onupgradeneeded = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains(storeName)) {
          const store = db.createObjectStore(storeName, { keyPath: 'id' });

          // Создаём индекс, если указано поле
          if (indexField) {
            store.createIndex(indexField, indexField, { unique: false });
          }
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function set(
    dbName: string,
    storeName: string,
    value: T,
    indexField?: string
  ): Promise<void> {
    const db = await openDB(dbName, storeName, indexField);
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(value);

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function get(
    dbName: string,
    storeName: string,
    key: IDBValidKey
  ): Promise<T | null> {
    const db = await openDB(dbName, storeName);
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.get(key);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error);
    });
  }

  async function getByIndex(
    dbName: string,
    storeName: string,
    indexField: string,
    value: IDBValidKey
  ): Promise<T[]> {
    const db = await openDB(dbName, storeName, indexField);
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const index = store.index(indexField);
    const request = index.getAll(value);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result ?? []);
      request.onerror = () => reject(request.error);
    });
  }

  async function remove(
    dbName: string,
    storeName: string,
    key: IDBValidKey
  ): Promise<void> {
    const db = await openDB(dbName, storeName);
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.delete(key);

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  return { set, get, getByIndex, remove };
}
