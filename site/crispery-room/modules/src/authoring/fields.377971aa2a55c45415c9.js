// Data from the edited document is always plain text, never markup.
export function element(parent,tag,content='',className=''){
  const el=document.createElement(tag);
  if(className)el.className=className;
  if(content)el.textContent=content;
  parent.append(el);
  return el;
}
export function button(parent,label,click,kind=''){
  const b=element(parent,'button',label,kind);
  b.type='button';b.onclick=click;
  return b;
}
export function field(parent,label,value='',type='text'){
  const line=element(parent,'label',label);
  const el=element(line,type==='textarea'?'textarea':'input');
  if(type!=='textarea')el.type=type;
  el.setAttribute('aria-label',label);el.value=value;
  if(type==='number')el.step='.01';
  return el;
}
export function select(parent,label,entries,id,onChange){
  const line=element(parent,'label',label),el=element(line,'select');
  for(const [key,name] of entries){
    const option=element(el,'option',name);
    option.value=key;
  }
  el.setAttribute('aria-label',label);el.value=id;
  if(onChange)el.onchange=()=>onChange(el.value);
  return el;
}
export function vector(parent,label,values){
  const row=element(parent,'fieldset');
  element(row,'legend',label);
  const fields=values.map((n,i)=>field(row,'XYZ'[i],n,'number'));
  return ()=>fields.map(f=>f.valueAsNumber);
}
export function line(parent){return element(parent,'div','','ed-line');}
export function section(parent,title){
  const d=element(parent,'details');
  element(d,'summary',title);
  return d;
}
