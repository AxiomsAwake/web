// Single-colour pen drawings inherit the current button and focus colours.
const strokes={
  'house-map':'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
  'pack-journal':'M7 3h12v18H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z M4 18a3 3 0 0 1 3-3h12 M9 3v12 M13 3v7l1.5-1.5L16 10V3',
  'pack-hint':'M8.5 15a7 7 0 1 1 7 0v1.5h-7z M9.5 19.5h5 M11 22h2 M12 16v-5l-2-2m2 2l2-2',
  'pack-guides':'M3 9V4h5 M16 4h5v5 M21 15v5h-5 M8 20H3v-5 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  'pack-settings':'M3 6h18M3 12h18M3 18h18'
};
const namespace='http://www.w3.org/2000/svg';
export function toolIcons(){
  for(const [id,d] of Object.entries(strokes)){
    const button=document.getElementById(id);
    if(button.firstElementChild)continue;
    if(!button.title)button.title=button.textContent;
    const icon=document.createElementNS(namespace,'svg'),pen=document.createElementNS(namespace,'path');
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
    icon.setAttribute('width','18');icon.setAttribute('height','18');
    pen.setAttribute('d',d);icon.append(pen);button.prepend(icon);
  }
}
