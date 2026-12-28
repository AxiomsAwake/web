// Geometry in local metres. +X runs along the wall, +Y rises from the
// landing, +Z faces the observer. Styles attach details to moving leaves.
// The supplied Fit instance owns the body, tolerances and motion model.
const freeze=Object.freeze;
const epsilon=1e-8;
function length(n,label,allowZero=false) {
  if (!Number.isFinite(n) || (allowZero?n<0:n<=0)) throw RangeError('Invalid '+label);
  return n;
}
function box(x,y,z,w,h,d) {
  const position=[x,y,z];
  if (!position.every(Number.isFinite)) throw RangeError('Invalid fixture position');
  return freeze({position:freeze(position),size:freeze([w,h,d].map(n=>length(n,'fixture')))});
}

// A reachable band common to the whole cast. Hands can line up with the
// latch. Bodies need space in front of it even when they are seated.
function grip(occupants,standOff,preference,level,top) {
  let low=level,high=top;
  for (const {shoulder,depth,reach} of occupants) {
    const distance=depth*.5+standOff;
    const vertical=Math.sqrt(reach*reach-distance*distance);
    if (![shoulder,vertical].every(Number.isFinite)) throw RangeError('No reachable handle');
    low=Math.max(low,shoulder-vertical);
    high=Math.min(high,shoulder+vertical);
  }
  if (high<low) throw RangeError('No common reach for handle');
  return Math.max(low,Math.min(high,length(preference,'handle height')));
}

export function doorwayKit(fit) {
  // Installation is exact. In particular, a smaller visitor must never
  // bring the handle down or raise the threshold of an existing door.
  function install(spec,cast=fit.pedestrians,{room,unit=.05,allowance}={}) {
    if (!spec || typeof spec!=='object' || Array.isArray(spec)) throw TypeError('Expected a doorway');
    const {jamb,trimDepth,thresholdDepth,leverInset,handleHeight,reachMargin,
      motion,hand,normal,width,height,sill,leaves,thickness,standOff,reveal,duration,travel}=spec;
    for (const key of ['width','height','sill','motion','hand','normal','leaves','thickness',
                       'handleHeight','leverInset','reachMargin','standOff','reveal','duration']) {
      if (spec[key]==null) throw RangeError('Missing doorway '+key);
    }
    return construct({jamb,trimDepth,thresholdDepth,leverInset,handleHeight,reachMargin,unit,
      motion,hand,leaves,thickness,room,threshold:sill,
      opening:{normal,standOff,reveal,duration,travel,allowance}},cast,{width,height});
  }

  function plan(options={},cast=fit.pedestrians) {
    return construct(options,cast);
  }

  function construct(options,cast,fixed) {
    const occupants=cast.map(a=>fit.body(a));
    const {jamb=.1,trimDepth=.13,threshold=.02,thresholdDepth=.3,leverInset=.11,
      reachMargin=.04,handleHeight=fit.profiles.walker.shoulder*.75,minimum={},
      hand=-1,leaves=1,motion='swing',thickness=.06,unit=.05,opening={},room}=options;
    for (const n of [jamb,trimDepth,thresholdDepth,leverInset]) length(n,'joinery');
    length(reachMargin,'reach margin',true);
    let sill=length(threshold,'threshold',true);
    if (!fixed) sill=Math.min(sill,...occupants.map(a=>a.step??0));
    const recipe={...opening,hand,leaves,motion,thickness,sill,unit};
    // Meet style minima without losing a millimetre of the designed passage.
    const design=fixed||fit.designOpening(occupants,recipe).door;
    const width=Math.max(design.width,length(minimum.width??0,'minimum width',true));
    const height=Math.max(design.height,length(minimum.height??0,'minimum height',true));
    const actual=fit.designOpening(occupants,{...recipe,width,height});
    const half=width/2,head=sill+height;
    const outer=width+jamb*2;
    if (room) {
      const needed={width:Math.max(outer,actual.layout.width),
        height:Math.max(head+jamb,actual.layout.height),depth:Math.max(trimDepth,thresholdDepth,actual.layout.depth)};
      for (const k of Object.keys(needed)) {
        if (length(room[k],k)+epsilon<needed[k]) throw RangeError('Insufficient room for '+k);
      }
    }
    const mechanism=actual.door;
    const y=grip(occupants,reachMargin,handleHeight,sill+leverInset,head-leverInset);
    if (fixed && Math.abs(y-handleHeight)>epsilon) throw RangeError('Existing handle outside common reach');
    const leafWidth=width/leaves;
    if (leverInset*2>=leafWidth) throw RangeError('Lever crosses hinge');
    const support=fit.threshold(thresholdDepth);
    const frame=freeze({
      jambs:freeze([-1,1].map(sign=>box(sign*(half+jamb/2),head/2,0,jamb,head,trimDepth))),
      lintel:box(0,head+jamb/2,0,outer,jamb,trimDepth),
      threshold:sill?box(0,sill/2,support.centre,width,sill,support.depth):null
    });
    // Keep authored data numeric and portable. Reconstruct the exact same
    // mechanism at the rule boundary even when the player changes posture.
    const spec=freeze({jamb,trimDepth,thresholdDepth,width,height,sill,hand,leaves,motion,thickness,leverInset,normal:recipe.normal??1,
      ...(recipe.travel==null?{}:{travel:mechanism.stroke}),
      reveal:recipe.reveal??0,standOff:mechanism.standOff,duration:mechanism.duration,handleHeight:y,reachMargin});
    function face(sign) {
      const own=sign===1 ? spec : freeze({...spec,hand:-hand,normal:-spec.normal});
      const model=sign===1 ? mechanism : fit.opening(own);
      function at(fraction=0) {
        const gap=model.sample(fraction);
        const panels=freeze(gap.panels.map(p=>{
          function locate(u,v,depth=0) {
            if (![u,v,depth].every(Number.isFinite)) throw RangeError('Invalid panel coordinates');
            const offset=u*p.width, z=thickness/2+depth;
            return freeze([p.x+offset*Math.cos(p.angle)+z*Math.sin(p.angle),
              p.y+(v-.5)*height,p.z-offset*Math.sin(p.angle)+z*Math.cos(p.angle)]);
          }
          const lever=locate(-p.sign*(.5-leverInset/p.width),(y-sill)/height);
          return freeze({...box(p.x,p.y,p.z,p.width,height,thickness),
            angle:p.angle,hinge:p.hinge,locate,handle:lever});
        }));
        return freeze({...gap,panels});
      }
      return freeze({required:actual.required,layout:actual.layout,frame,support,head,outer,spec:own,at,
        check:(actor,options)=>check(own,actor,options),opposite:()=>sign===1?back:front});
    }
    const front=face(1),back=face(-1);
    return front;
  }

  // Each build owns its own small registry. A second side looks up the
  // first, including when two different routes connect the same spaces.
  function connections(create=plan) {
    const links=new Map();
    return (from,to,installation,channel='')=>{
      if (![from,to].every(k=>typeof k==='string'&&k.trim()) || from===to || typeof channel!=='string')
        throw Error('Invalid doorway endpoints');
      const key=JSON.stringify([...[from,to].sort(),channel]);
      if (!links.has(key)) {
        const door=installation??create();
        if (typeof door?.opposite!=='function') throw Error('Expected an installed doorway');
        links.set(key,new Map([[from,door],[to,door.opposite()]]));
      }
      const existing=links.get(key).get(from);
      if (installation && existing!==installation) throw Error('Doorway already installed');
      return existing;
    };
  }

  function compatible(front,back,tolerance=.00002) {
    length(tolerance,'assembly tolerance',true);
    if (!front || !back) return false;
    const keys=['width','height','sill','thickness','duration','reveal','standOff',
      'handleHeight','leverInset','reachMargin'];
    return front.motion===back.motion && front.leaves===back.leaves &&
      front.hand===-back.hand && front.normal===-back.normal &&
      keys.every(k=>Math.abs(front[k]-back[k])<=tolerance) &&
      Object.entries({jamb:.1,trimDepth:.13,thresholdDepth:.3}).every(([k,v])=>
        Math.abs((front[k]??v)-(back[k]??v))<=tolerance) &&
      Math.abs(fit.opening(front).stroke-fit.opening(back).stroke)<=tolerance;
  }

  function check(spec,actor=fit.profiles.walker,{fraction=1,operate=true,...limits}={}) {
    const a=fit.body(actor);
    const {handleHeight,reachMargin,...opening}=spec;
    const target=operate?{height:length(handleHeight,'handle height'),
      distance:a.depth*.5+length(reachMargin,'reach margin',true)}:null;
    return fit.opening(opening).check(a,fraction,{offset:0,...limits,target});
  }
  return freeze({plan,install,check,connections,compatible});
}
