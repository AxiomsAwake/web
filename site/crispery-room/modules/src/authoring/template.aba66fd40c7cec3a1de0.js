// Play loads the finished room pack. The editor needs the unmodified
// kit as well, so importing an earlier design can remove an addition.
// Retain only the affected records, in the editor's lazy module.
const groups=['actions','items','variables'];
const lists=['nodes','controls','views'];
const fields=['title','spawn','target'];

function changed(before,after){
  const keys=Object.keys(after).filter(k=>JSON.stringify(before[k])!==JSON.stringify(after[k]));
  return Object.fromEntries(keys.map(k=>[k,before[k]??null]));
}

// Build time only. A null entry marks an object introduced by the design.
export function originals(base,pack){
  const data={rooms:{}};
  for(const k of groups)data[k]=changed(base[k],pack[k]);
  for(const room of base.rooms){
    const next=pack.rooms.find(r=>r.id===room.id);
    const saved={};
    for(const key of fields)if(JSON.stringify(room[key])!==JSON.stringify(next[key]))saved[key]=room[key];
    for(const key of lists){
      // The house compiler keeps the order of kit objects and appends additions.
      const changes=changed(room[key]||[],next[key]||[]);
      if(Object.keys(changes).length)saved[key]=changes;
    }
    if(Object.keys(saved).length)data.rooms[room.id]=saved;
  }
  return data;
}

// Only the local build can supply originals. Imported JSON has no path
// to this function. It goes through readSource and assembleHouse.
export function recoverTemplate(pack,data){
  const base=structuredClone(pack);
  for(const key of groups)for(const [id,entry] of Object.entries(data[key])){
    if(entry===null)delete base[key][id];
    else base[key][id]=entry;
  }
  for(const room of base.rooms){
    const saved=data.rooms[room.id];
    if(!saved)continue;
    for(const key of fields)if(key in saved)room[key]=saved[key];
    for(const key of lists)if(saved[key]){
      room[key]=room[key].map((record,i)=>Object.hasOwn(saved[key],i)?saved[key][i]:record).filter(Boolean);
    }
  }
  return base;
}
