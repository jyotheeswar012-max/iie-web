import type { Receipt } from './assessmentReceipt';
export type HistoryRecord={id:string;createdAt:string;district:string;event:string;matched:number;available:number;receipt:Receipt};
function db():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('agroshield-assessments',1);
    request.onupgradeneeded=()=>{request.result.createObjectStore('assessments',{keyPath:'id'});};
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
  });
}
async function transaction<T>(mode:IDBTransactionMode,fn:(store:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
  const database=await db();
  return new Promise((resolve,reject)=>{
    const tx=database.transaction('assessments',mode),request=fn(tx.objectStore('assessments'));
    tx.oncomplete=()=>{database.close();resolve(request.result);};
    tx.onabort=tx.onerror=()=>{database.close();reject(tx.error??request.error);};
  });
}
export async function historyRecords(){return (await transaction<HistoryRecord[]>('readonly',s=>s.getAll())).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));}
export async function saveHistory(record:HistoryRecord){await transaction('readwrite',s=>s.put(record));}
export async function removeHistory(id:string){await transaction('readwrite',s=>s.delete(id));}
export function downloadReceipt(receipt:Receipt){
  const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='agroshield-'+receipt.payload.assessmentId+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
