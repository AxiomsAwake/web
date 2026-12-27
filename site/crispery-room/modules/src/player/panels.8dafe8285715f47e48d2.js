import {matches} from '../core/rules.js';
import {deskDescription} from '../rendering/desk-prints.js';
import {knownPrint} from '../core/print-catalog.js';
import {paintPrint} from '../rendering/prints.js';
import {souvenir} from '../rendering/souvenir.js';
import {paperTable} from './paper-table.js';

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
export function playGuide(parent){
  const help=document.createElement('details'),label=document.createElement('summary');
  help.className='play-guide';
  label.textContent='How to play';
  help.append(label);
  paragraph(help,'Use the arrows at the sides to turn. Tap furniture to look closer. Step back returns to the room. Pinch or scroll to zoom. Reset restores the view.');
  paragraph(help,'Tap an item in the bag to select it. Examine it or tap where you want to use it. You can also drag it straight from the bag.');
  paragraph(help,'Views lists close-ups. Walk lets you move freely. Guides marks objects within reach.');
  heading(help,'Keyboard');
  paragraph(help,'WASD moves, arrows turn and number keys choose views. E uses the centre dot. Press F to focus an object or I for a bag item. Repeat to cycle, hold Shift to go back, then press Enter.');
  paragraph(help,'V shows views, X examines an item and G toggles guides. M opens Paths, J your notebook and H a hint. + and − zoom. Escape closes a page or opens the menu.');
  parent.append(help);
}
function illustration(parent,kind,alt=''){
  if(!knownPrint(kind))return;
  const sheet=parent.tagName==='BUTTON'?paintPrint(kind,162,110):paintPrint(kind,648,440);
  if(alt){sheet.setAttribute('role','img');sheet.setAttribute('aria-label',alt);}
  else sheet.setAttribute('aria-hidden','true');
  sheet.className='clue-art';parent.append(sheet);
}
function noteOf(action){return action.effects.find(effect=>effect.op==='note')?.text;}

// A cut exactly between two paragraphs can look like the end of a recipe.
// Leave the heading stationary. Measure the bottom of the paper itself, so
// turning a phone or opening a folded hint can bring the cue back.
export function pageTurn(dialog){
  const top=dialog.querySelector('.panel-top'),body=dialog.querySelector('#dialog-body');
  const next=button(top,'Read on ↓',()=>{
    const step=dialog.clientHeight-top.offsetHeight-42;
    dialog.scrollBy({top:Math.max(60,step),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },{className:'read-on'});
  next.setAttribute('aria-controls','dialog-body');
  next.hidden=true;
  top.querySelector('#dialog-close').before(next);
  function update(){
    const end=body.getBoundingClientRect().bottom<=dialog.getBoundingClientRect().bottom-6;
    if(end&&next===document.activeElement)top.querySelector('#dialog-close').focus({preventScroll:true});
    next.hidden=end;
  }
  const size=new ResizeObserver(update);
  size.observe(body);size.observe(dialog);
  dialog.addEventListener('scroll',update);
  return ()=>{
    size.disconnect();
    dialog.removeEventListener('scroll',update);
    next.remove();
  };
}

// The notebook contains only records the player has actually found. Images are
// drawn from the same closed set used on walls and objects in the 3D scenes.
// Only print what was actually collected. A discovered scrap can always
// be compared again, with the same wording as the original margin.
function compareClippings(modal,pack,state,back){
  const info=pack.clippings;
  const body=modal(info.title,'paper-page letter-page clippings');
  const held=pack.keepsakes.filter(id=>state.completed.includes(id));
  const solved=state.completed.includes(info.until);
  paragraph(body,solved?info.solved:held.length===pack.keepsakes.length?info.complete:info.incomplete);
  const fragments=document.createElement('ol');
  body.append(fragments);
  for(const id of pack.keepsakes){
    const slip=document.createElement('li');
    fragments.append(slip);
    if(held.includes(id)){
      const text=pack.actions[id].page.margin;
      const prefix=info.title+' · ';
      slip.textContent=text.startsWith(prefix)?text.slice(prefix.length):text;
    }else{
      slip.className='missing';slip.textContent='Still folded';
    }
  }
  button(body,'Back to the notebook',()=>notebook(modal,pack,state,back));
}

export function showPage(modal,action,state,back,pack){
  const {title,illustration:print}=action.page;
  const body=modal(title,'paper-page letter-page'+(print==='swallow'?' folded-paper':'')+(print?.startsWith('ticket-')?' ticket-page':''));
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
  } else illustration(body,print,deskDescription(print));
  paragraph(body,note.startsWith(title+'\n')?note.slice(title.length+1):note).className='note-copy';
  if(action.page.margin)paragraph(body,action.page.margin).className='margin-note';
  const collection=pack?.clippings;
  if(collection&&(pack.actions[collection.source]===action||pack.keepsakes.some(id=>pack.actions[id]===action))){
    button(body,collection.button,()=>compareClippings(modal,pack,state,collection.source));
  }
  if(action.page.help&&!state.completed.includes(action.page.help.until)){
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
  if(pack.keepsakes&&pack.finale?.collectible&&state.notes.length){
    const n=pack.keepsakes.filter(id=>state.completed.includes(id)).length;
    paragraph(body,n+' / '+pack.keepsakes.length+' '+pack.finale.collectible).className='bird-count';
    if(n&&pack.clippings)button(body,pack.clippings.button,()=>compareClippings(modal,pack,state));
  }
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
      const b=button(entry,label,()=>showPage(modal,action,state,()=>notebook(modal,pack,state,id),pack));
      if(returnTo===id)focus=b;
      illustration(b,action.page.illustration==='postcards'?'sails':action.page.illustration);
      if(action.page.margin)paragraph(entry,action.page.margin).className='margin-note';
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

export function showHint(modal,hint,escape){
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
  if(escape&&escape!==hint)button(body,'Hint for the main escape',()=>showHint(modal,escape),{className:'panel-action alternate-hint'});
}

export function showLock(modal,dialog,control,attempt){
  if(control.input.choices){
    const body=modal(control.label,'paper-page reading-choice');
    const prompt=document.createElement('div'),list=document.createElement('div');
    body.append(prompt,list);
    if(control.prompt)paragraph(prompt,control.prompt);
    heading(prompt,control.input.label);
    const feedback=document.createElement('p');
    feedback.setAttribute('role','status');
    for(const option of control.input.choices){
      const row=button(list,option.label,()=>{
        const result=attempt(option.value);
        if(!result.changed)feedback.textContent=result.message;
        else if(body.contains(list))dialog.close();
      });
      const detail=document.createElement('span');
      detail.textContent=option.detail;row.append(detail);
    }
    prompt.append(feedback);
    return;
  }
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

// The loose piece and any saved choice use the same coordinates on screen,
// in the ending illustration and in the downloadable print.
function savedChoice(pack,state){
  const page=pack.finale.afterword;
  if(!page?.remember)return null;
  const fact=pack.actions[page.remember].effects[0].fact;
  return page.choices[state.facts[fact]-1];
}
function picture(pack,state,width){
  const {print,afterword:page}=pack.finale;
  const accent=page.accent&&state.completed.includes(page.accent.action);
  const art=paintPrint(print,width,width*.68,accent);
  art.setAttribute('aria-label',page.subject);art.setAttribute('role','img');
  const prop=paintPrint(page.piece,500,340,accent);
  prop.setAttribute('aria-hidden','true');
  function place(canvas,[x,y,s]){
    const {width:w,height:h}=canvas;
    // The print painter uses paper coordinates. Composite the loose piece
    // in output pixels both on the smaller ending card and in the export.
    const ctx=canvas.getContext('2d');
    ctx.save();ctx.resetTransform();
    ctx.drawImage(prop,(x-s*.5)*w,(y-s*.5)*h,s*w,s*h);
    ctx.restore();
    return canvas;
  }
  return {art,prop,place,accent};
}

export function showAfterword(modal,dialog,pack,state,sound,remember){
  const page=pack.finale.afterword;
  const body=modal(page.question,'paper-page afterword');
  const {art,prop,place,accent}=picture(pack,state,1750);
  const stage=document.createElement('div');stage.className='paper-stage';
  stage.append(art,prop);body.append(stage);
  const choices=document.createElement('div');
  choices.className='pass-it';body.append(choices);
  const chosen=savedChoice(pack,state);
  const table=paperTable(art,prop,chosen?{...page,start:chosen.at}:page,i=>choices.children[i].click());
  const invitation=page.choices.every(c=>c.area)?'Slide the plate or choose a name.':'';
  const reply=paragraph(body,chosen?.text||[accent?page.accent.line:'',invitation].filter(Boolean).join(' '));
  reply.setAttribute('role','status');
  const row=document.createElement('div');row.className='ending-actions';
  body.append(row);
  for(const [i,c] of page.choices.entries()){
    const choice=button(choices,c.label,()=>{
      sound();
      if(page.remember)remember(page.remember,i+1);
      for(const b of choices.children)b.setAttribute('aria-pressed',String(b===choice));
      table.move(c.at);
      reply.textContent=c.text;
    });
    choice.setAttribute('aria-pressed',String(chosen===c));
  }
  button(row,'Save family picture (PNG)',()=>{
    const print=document.createElement('canvas');print.width=art.width;print.height=art.height;
    print.getContext('2d').drawImage(art,0,0);
    const link=document.createElement('a');
    link.download=pack.id+'-family.png';link.href=place(print,table.position()).toDataURL('image/png');link.click();
  });
  button(row,'Back to the garden',()=>dialog.close());
}

export function showEnding(modal,dialog,pack,state,testing,replay,postcard,stay){
  const closing=Object.values(pack.actions).find(a=>a.effects.some(e=>e.op==='end'));
  const chosen=pack.finale&&savedChoice(pack,state);
  const body=modal(testing?'Test ending reached':pack.finale?.title||'You escaped.','ending-page');
  if(pack.finale?.afterword){
    const {art,place}=picture(pack,state,700);
    art.className='clue-art';body.append(place(art,chosen?.at||pack.finale.afterword.start));
  }else if(pack.finale)illustration(body,pack.finale.print);
  paragraph(body,chosen?pack.finale.afterword.recall:closing?.message||'You escaped.');
  if(pack.keepsakes){
    const {found,summary}=result(pack,state);
    paragraph(body,summary).className='page-mark';
    if(pack.finale.revisit&&found<pack.keepsakes.length)paragraph(body,'Missed a bird? You can still go back through the house door or use Paths.').className='bonus';
    if(found===pack.keepsakes.length)paragraph(body,pack.finale.extra).className='bonus';
    const bonus=pack.finale.postcard?.bonus;
    if(bonus&&state.completed.includes(bonus.action))paragraph(body,bonus.ending).className='bonus';
  }
  const actions=document.createElement('div');actions.className='ending-actions';body.append(actions);
  button(actions,pack.finale?.explore||'Review the room',()=>{dialog.close();stay?.();});
  if(!testing&&pack.finale){
    if(pack.finale.postcard)button(actions,'Open your postcard',postcard);
    button(actions,'Play again',replay);
    const library=document.getElementById('room-library');
    if(library&&!library.hidden&&!pack.finale?.afterword)button(actions,'More stories',()=>{dialog.close();library.click();});
  }
}

// Visited rooms stay on the sketch. A visible lock can be faced, but
// only an open, previously travelled door allows retracing steps.
export function floorPlan(body,pack,state,exits,paths=new Map(),goBack,face,doors=new Map()){
  if(!pack.plan)return;
  const open=exits.map(c=>pack.actions[c.action].effects.find(e=>e.op==='goto')?.room);
  const known=pack.plan.filter(v=>v.room===state.room||state.facts[v.visited]||open.includes(v.room)||doors.has(v.room));
  const diagram=document.createElement('div');
  diagram.className='house-plan';diagram.setAttribute('aria-label','Rooms explored and open doors');
  // Keep rooms in the same place even before their neighbours are known.
  const layout=face?pack.plan:known;
  const x0=Math.min(...layout.map(v=>v.position[0])),y0=Math.min(...layout.map(v=>v.position[1]));
  if(face)diagram.style.gridTemplateColumns='repeat('+(1+Math.max(...layout.map(v=>v.position[0]))-x0)+',minmax(0,1fr))';
  for(const v of known){
    const cell=document.createElement('span');
    const [x,y]=v.position;
    cell.style.gridColumn=String(1+x-x0);cell.style.gridRow=String(1+y-y0);
    const room=pack.rooms.find(r=>r.id===v.room);
    const path=paths.get(v.room);
    if(path){
      const target=button(cell,room.title,()=>goBack(v.room),{className:'back-to-room'});
      const via=path.steps.slice(1).map(leg=>leg.room.title).join(' → ');
      target.setAttribute('aria-label','Walk back to '+room.title);
      target.title='Walk back to '+room.title+(via?' via '+via:'');
    }else if(face&&(open.includes(v.room)||doors.has(v.room))&&v.room!==state.room){
      const exit=exits[open.indexOf(v.room)];
      const via=doors.get(v.room);
      const target=button(cell,room.title,exit?()=>face(exit):()=>goBack(via.room.id,via.control),{className:'face-room'});
      target.setAttribute('aria-label','Face door to '+room.title);
      if(exit?.lockControl&&!matches(pack.actions[exit.action].when,state)){
        target.classList.add('locked');
        target.setAttribute('aria-description',exit.waiting);
      }
      if(!exit)target.title='Face the door from '+via.room.title;
    }else if(face&&v.room===state.room){
      const here=document.createElement('strong');
      here.textContent=room.title;cell.append(here);
    }else cell.textContent=room.title;
    if(v.room===state.room){cell.className='here';cell.setAttribute('aria-current','location');}
    else if(open.includes(v.room))cell.className='adjacent';
    // Show only real mapped relationships, even when tiles happen to touch.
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
