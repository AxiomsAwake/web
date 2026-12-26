// Let input pre-empt the next clock tick. A mechanical motion gets consecutive
// frames. A room at rest gets only its requested wake-ups, even at 120 Hz.
// "resumed" records time since the request so an idle wait is never applied
// to the first step of a newly opened drawer or a held movement key.
export function roomLoop(step,host=window){
  let timer=null,request=null,running=false,sleeping=true,resumed;
  function pause(){
    if(timer!==null)host.clearTimeout(timer);
    if(request!==null)host.cancelAnimationFrame(request);
    timer=request=null;sleeping=true;
  }
  function wake(){
    if(running||host.document.hidden||request!==null)return;
    if(timer!==null){host.clearTimeout(timer);timer=null;}
    resumed=sleeping?host.performance.now():undefined;
    sleeping=false;
    request=host.requestAnimationFrame(run);
  }
  function run(){
    request=null;
    if(host.document.hidden){pause();return;}
    running=true;
    let delay;
    try{delay=step(resumed);}finally{running=false;}
    if(delay<=0)wake();
    else{
      sleeping=true;
      if(Number.isFinite(delay))timer=host.setTimeout(wake,delay);
    }
  }
  return {pause,wake};
}
