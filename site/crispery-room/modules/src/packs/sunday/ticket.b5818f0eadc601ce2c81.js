// One source for the marks on paper, the brass wheels and the optional hint.
// Holes count from the top of the ticket, one row for each column.
export function ticketDesign(ticket){
  const {rows,holes}=ticket||{};
  if(!Array.isArray(rows)||rows.length!==3||!rows.every(r=>typeof r==='string'&&/^[0-9]{3}$/.test(r))||
     !Array.isArray(holes)||holes.length!==3||!holes.every(i=>Number.isInteger(i)&&i>=0&&i<=2)){
    throw Error('Use three rows of three digits and three hole rows from 0 to 2.');
  }
  for(let i=0;i<3;i++){
    if(new Set(rows.map(r=>r[i])).size!==3)throw Error('Use different digits down each column of the ticket.');
  }
  const code=holes.map((r,i)=>Number(rows[r][i]));
  if(code.every(n=>n===0))throw Error('The case must start locked.');
  const ink=rows.join(''),cuts=holes.join('');
  return {code,grid:'ticket-'+ink,mask:'mask-'+cuts,sketch:'ticket-back-'+cuts,joined:'ticket-'+ink+'-'+cuts};
}

// Recompile all representations together when a designer changes the ticket.
// Pack controls and actions stay ordinary room-kit data in the player.
export function applyTicket(pack,ticket){
  const {grid,mask,sketch,joined,code}=ticketDesign(ticket);
  const hall=pack.rooms.find(r=>r.id==='hall');
  const prints={'console-stencil':mask,'console-ticket':grid,'console-matched':joined};
  for(const n of hall.nodes)if(Object.hasOwn(prints,n.id))n.print=prints[n.id];
  pack.items.stencil.examine=mask;
  pack.items.stencil.reverse.print=sketch;
  pack.actions.ticket.page.illustration=grid;
  for(const id of ['fit-card','read-pair'])pack.actions[id].page.illustration=joined;
  pack.actions['open-case'].when={all:code.map((n,i)=>({fact:['wheel-'+i,n]}))};
  pack.hints.find(h=>h.when?.not?.done==='open-case').answer='Set the three wheels to '+code.join(' · ')+' and press the catch below.';
}
