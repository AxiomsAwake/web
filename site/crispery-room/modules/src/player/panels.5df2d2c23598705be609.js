import {knownPrint} from '../core/print-catalog.js';
import {paintPrint} from '../rendering/prints.js';
import {souvenir} from '../rendering/souvenir.js';

export function button(parent,label,fn,{className='panel-action',dataset={}}={}){
  const b=document.createElement('button');
  b.type='button';b.className=className;b.textContent=label;
  Object.assign(b.dataset,dataset);
  b.onclick=fn;parent.append(b);return b;
}
export function paragraph(parent,text){
  const p=document.createElement('p');p.textContent=text;parent.append(p);return p;
}
export function heading(parent,text){
  const h=document.createElement('h3');h.textContent=text;parent.append(h);return h;
}
function illustration(parent,kind,alt=''){
  if(!knownPrint(kind))return;
  const sheet=parent.tagName==='BUTTON'?paintPrint(kind,162,110):paintPrint(kind,648,440);
  if(alt){sheet.setAttribute('role','img');sheet.setAttribute('aria-label',alt);}
  else sheet.setAttribute('aria-hidden','true');
  sheet.className='clue-art';parent.append(sheet);
}
function noteOf(action){return action.effects.find(effect=>effect.op==='note')?.text;}

// The notebook contains only records the player has actually found. Images are
// drawn from the same closed set used on walls and objects in the 3D scenes.
export function showPage(modal,action,back){
  const {title,illustration:print}=action.page;
  const body=modal(title,'paper-page');
  const note=noteOf(action);
  if(print==='postcards'){
    const cards=document.createElement('div');cards.className='postcards';body.append(cards);
    illustration(cards,'roofs','Three red roofs on a hill');
    illustration(cards,'oranges','Five oranges on a bough');
    illustration(cards,'sails','Two sails in a bay');
    const desc=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Picture descriptions';
    desc.append(summary);paragraph(desc,'Three red roofs on a hill. Five oranges on a bough. Two sails in a bay.');
    body.append(desc);
  } else illustration(body,print);
  paragraph(body,note.startsWith(title+'\n')?note.slice(title.length+1):note).className='note-copy';
  if(action.page.help){
    for(const [label,text] of [['A nudge',action.page.help.nudge],['Show the solution',action.page.help.answer]]){
      const fold=document.createElement('details'),heading=document.createElement('summary');
      heading.textContent=label;
      fold.append(heading);paragraph(fold,text);body.append(fold);
    }
  }
  if(back)button(body,'Back to the notebook',back);
  else paragraph(body,'Filed in your notebook').className='page-mark';
}

export function notebook(modal,pack,state,returnTo){
  const body=modal('Notebook','notebook');
  const pages=new Map(),titles=new Set(),repeated=new Set();
  for(const [id,action] of Object.entries(pack.actions))if(action.page){
    const {title}=action.page;
    if(titles.has(title))repeated.add(title);
    titles.add(title);
    pages.set(noteOf(action),{id,action});
  }
  if(!state.notes.length)paragraph(body,'Your notebook is empty. Look for a letter, a photograph or a clue.');
  const priority=note=>pages.get(note)?.action.page.checklist?0:1;
  let focus;
  for(const note of [...state.notes].sort((a,b)=>priority(a)-priority(b))){
    const {id,action}=pages.get(note)||{};
    if(!action)paragraph(body,note);
    else {
      const entry=document.createElement('article');
      body.append(entry);
      const {title}=action.page;
      const room=repeated.has(title)&&pack.rooms.find(r=>r.controls.some(c=>c.action===id));
      const label=room?.title?title+' · '+room.title:title;
      const b=button(entry,label,()=>showPage(modal,action,()=>notebook(modal,pack,state,id)));
      if(returnTo===id)focus=b;
      illustration(b,action.page.illustration==='postcards'?'sails':action.page.illustration);
      if(action.page.checklist){
        const list=document.createElement('ul');list.className='checklist';
        for(const step of action.page.checklist){
          const li=document.createElement('li');
          li.textContent=step.text;const done=state.completed.includes(step.action);
          li.classList.toggle('done',done);
          li.setAttribute('aria-label',(done?'Done. ':'Still to do. ')+step.text);list.append(li);
        }
        entry.append(list);
      }
      const mark=document.createElement('span');mark.textContent='↗';mark.setAttribute('aria-hidden','true');b.append(mark);
    }
  }
  if(focus){
    focus.focus({preventScroll:true});
    focus.scrollIntoView({block:'center'});
  }
}

export function showHint(modal,hint){
  const body=modal('A nudge','hint-page');
  paragraph(body,hint?.text||'Look around the room and use what you can physically reach.');
  const reveal=(label,copy,next)=>{
    if(!copy)return;
    const b=button(body,label,()=>{
      b.remove();
      paragraph(body,copy);
      next?.();
    });
  };
  reveal('A little more',hint?.more,()=>reveal('Show the solution',hint.answer));
}

export function showLock(modal,dialog,control,attempt){
  const body=modal(control.label,'lock-page'),input=document.createElement('input');
  illustration(body,control.illustration);
  if(control.prompt)paragraph(body,control.prompt);
  const label=document.createElement('label');
  label.textContent=control.input.label||'Code';label.htmlFor='combination';
  input.maxLength=control.input.maxLength;input.id='combination';input.autocomplete='off';
  body.append(label,input);
  if(control.input.numeric){
    input.inputMode='numeric';
    const pad=document.createElement('div');pad.className='keypad';body.append(pad);
    const clean=()=>{input.value=input.value.replace(/\D/g,'').slice(0,input.maxLength);};
    input.oninput=clean;
    for(const digit of '1234567890')button(pad,digit,()=>{input.value+=digit;clean();},{className:'digit'});
    button(pad,'⌫',()=>{input.value=input.value.slice(0,-1);},{className:'digit'}).setAttribute('aria-label','Delete last digit');
  }
  const feedback=paragraph(body,'');feedback.setAttribute('role','status');
  const submit=()=>{
    const result=attempt(input.value);
    if(result.changed)dialog.close();
    else {feedback.textContent=result.message;input.value='';input.focus();}
  };
  button(body,'Submit',submit);
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit();}};
  if(!control.input.numeric||!matchMedia('(pointer:coarse)').matches)input.focus();
}

function result(pack,state){
  const found=pack.keepsakes.filter(id=>state.completed.includes(id)).length;
  const clock=Math.floor(state.seconds/60)+' min '+Math.floor(state.seconds%60)+' sec';
  const summary=clock+'   ·   '+found+' / '+pack.keepsakes.length+' '+pack.finale.collectible;
  return {found,summary};
}

export function showPostcard(modal,pack,state,back,second=false){
  const first=pack.finale.postcard,bonus=first.bonus;
  const unlocked=bonus&&state.completed.includes(bonus.action);
  const card=second&&unlocked?bonus:first;
  const body=modal(card===first?'A postcard to keep':'A second postcard','souvenir-page');
  const {found,summary}=result(pack,state);
  const sheet=souvenir(pack,found,summary,card);
  body.append(sheet);
  paragraph(body,card.message+'  — '+card.signature);
  button(body,'Save postcard (PNG)',()=>{
    const link=document.createElement('a');
    link.download=pack.id+(card===first?'-postcard.png':'-bonus-postcard.png');
    link.href=sheet.toDataURL('image/png');
    link.click();
  });
  if(unlocked)button(body,second?'See the first postcard':'See the second postcard',()=>showPostcard(modal,pack,state,back,!second));
  button(body,'Read the ending',back);
}

export function showEnding(modal,dialog,pack,state,testing,replay,postcard){
  const closing=Object.values(pack.actions).find(a=>a.effects.some(e=>e.op==='end'));
  const body=modal(testing?'Test ending reached':pack.finale?.title||'You escaped.','ending-page');
  if(pack.finale)illustration(body,pack.finale.print);
  paragraph(body,closing?.message||'You escaped.');
  if(pack.keepsakes){
    const {found,summary}=result(pack,state);
    paragraph(body,summary).className='page-mark';
    if(found===pack.keepsakes.length)paragraph(body,pack.finale.extra).className='bonus';
    const bonus=pack.finale.postcard?.bonus;
    if(bonus&&state.completed.includes(bonus.action))paragraph(body,bonus.ending).className='bonus';
  }
  button(body,pack.finale?.explore||'Review the room',()=>dialog.close());
  if(!testing&&pack.finale){
    if(pack.finale.postcard)button(body,'Open your postcard',postcard);
    button(body,'Play again',replay);
    button(body,'More stories',()=>{dialog.close();document.getElementById('room-library').click();});
  }
}

// A record of discovered connections. A door can appear once it is usable
// from here, and a visited room stays on the sketch when you leave it.
export function floorPlan(body,pack,state,exits){
  if(!pack.plan)return;
  const open=exits.map(c=>pack.actions[c.action].effects.find(e=>e.op==='goto')?.room);
  const known=pack.plan.filter(v=>v.room===state.room||state.facts[v.visited]||open.includes(v.room));
  const diagram=document.createElement('div');
  diagram.className='house-plan';diagram.setAttribute('aria-label','Rooms explored and open doors');
  const x0=Math.min(...known.map(v=>v.position[0])),y0=Math.min(...known.map(v=>v.position[1]));
  for(const v of known){
    const cell=document.createElement('span');
    const [x,y]=v.position;
    cell.style.gridColumn=String(1+x-x0);cell.style.gridRow=String(1+y-y0);
    cell.textContent=pack.rooms.find(r=>r.id===v.room).title;
    if(v.room===state.room){cell.className='here';cell.setAttribute('aria-current','location');}
    else if(open.includes(v.room))cell.className='adjacent';
    // Show only real mapped relationships, even when tiles happen to touch.
    const room=pack.rooms.find(r=>r.id===v.room);
    for(const edge of room.controls.filter(c=>c.kind==='portal')){
      const dest=pack.actions[edge.action].effects.find(e=>e.op==='goto')?.room;
      const other=known.find(u=>u.room===dest);
      if(other?.position[0]===x+1&&other.position[1]===y)cell.classList.add('east');
      if(other?.position[1]===y+1&&other.position[0]===x)cell.classList.add('south');
    }
    diagram.append(cell);
  }
  body.prepend(diagram);
}
