import {icon} from './bag.js';
import {deskDescription} from '../rendering/desk-prints.js';
import {paintPrint} from '../rendering/prints.js';
import {paragraph,button} from './panels.js';

// Inspecting is never an exchange. The bag and selection stay exactly
// where they were, including on cancellation or a keyboard close.
export function examineItem(modal,pack,id){
  const item=pack.items[id];
  if(!item)return;
  const {name,examine,reverse,detail}=item;
  const body=modal(name,'item-study');
  let front=true;
  const picture=examine?paintPrint(examine,920,626):icon(item.icon,540);
  if(picture){
    const alt=deskDescription(examine);
    if(alt){picture.setAttribute('role','img');picture.setAttribute('aria-label',alt);}
    else picture.setAttribute('aria-hidden','true');
    body.append(picture);
  }
  const caption=paragraph(body,detail||name);
  if(picture&&reverse){
    // A single solid card, with a separate printed face on each side.
    const mount=document.createElement('div'),card=document.createElement('div');
    const back=paintPrint(reverse.print,picture.width,picture.height);
    mount.className='examine-card';back.setAttribute('aria-hidden','true');
    picture.replaceWith(mount);mount.append(card);card.append(picture,back);
    const flip=button(body,'Turn over',()=>{
      front=!front;
      card.classList.toggle('reversed',!front);
      picture.setAttribute('aria-hidden',String(!front||!picture.hasAttribute('aria-label')));
      caption.textContent=front?detail:reverse.detail;
      flip.textContent=front?'Turn over':'Turn back';
      flip.setAttribute('aria-pressed',String(!front));
    });
    mount.onclick=()=>flip.click();
  }
}
