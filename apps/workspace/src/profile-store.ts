import type { ProfilePack } from "@camttools/camt-profiles";

const databaseName = "camttools-local-profiles";
const storeName = "profile-packs";

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.addEventListener("upgradeneeded", () => request.result.createObjectStore(storeName, { keyPath: "id" }));
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}

async function request<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const operation = action(transaction.objectStore(storeName));
    operation.addEventListener("success", () => resolve(operation.result));
    operation.addEventListener("error", () => reject(operation.error));
    transaction.addEventListener("complete", () => db.close());
  });
}

export const listProfiles = () => request<ProfilePack[]>("readonly", (store) => store.getAll());
export const saveProfile = (profile: ProfilePack) => request<IDBValidKey>("readwrite", (store) => store.put(profile));
export const deleteProfile = (id: string) => request<undefined>("readwrite", (store) => store.delete(id));
export const clearProfiles = () => request<undefined>("readwrite", (store) => store.clear());
