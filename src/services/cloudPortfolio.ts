import type { PortfolioData } from "../types/portfolio";
export interface CloudPortfolio { id: string; title: string; data: PortfolioData; revision: number; }
export interface CloudDraft { id: string; title: string; data: PortfolioData; revision: number; }
export class CloudError extends Error {
  constructor(public status: number, public code?: string) { super(code || `HTTP_${status}`); }
}
export async function cloudRequest<T>(path = "", method = "GET", body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/portfolios${path}`, {
    method, credentials: "same-origin", cache: "no-store", signal,
    ...(body ? {headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)} : {}),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new CloudError(response.status, result?.code);
  return result as T;
}
let database: Promise<IDBDatabase> | undefined;
function openDB(): Promise<IDBDatabase> {
  if (!database) database = new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("PortfolioGenieCloudRecovery", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("drafts");
    r.onsuccess = () => { const db = r.result; db.onversionchange = () => {db.close(); database=undefined;}; resolve(db); };
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(new Error("IndexedDB blocked"));
  }).catch(e => {database=undefined; throw e;});
  return database;
}
export const recoveryKey = (owner: string, id: string) => `${owner}:${id}`;
export async function readRecovery(key: string): Promise<CloudDraft | undefined> {
  const db = await openDB();
  return new Promise((resolve,reject) => { const r=db.transaction("drafts","readonly").objectStore("drafts").get(key); r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); });
}
export async function writeRecovery(key: string, draft?: CloudDraft): Promise<void> {
  const db = await openDB();
  return new Promise((resolve,reject) => { const tx=db.transaction("drafts","readwrite"); const store=tx.objectStore("drafts"); if(draft)store.put(draft,key);else store.delete(key); tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(tx.error); });
}
