/* Local metres, Y up. An actor supplies its current occupied space. Motion
 * belongs to the opening. The consumer owns permissions, intent and time. */
(function (root, factory) {
  const api = factory({});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AxiomsFit = api;
})(globalThis, function dimensions(model) {
  'use strict';
  const extent = ['height','width','depth'];
  const anatomy = [...extent,'eye','shoulder','reach','stride','step'];
  const positive = (x,label) => {
    if (!Number.isFinite(x) || x<=0) throw RangeError('Expected a positive '+label);
    return x;
  };
  const nonnegative = (x,label) => {
    if (!Number.isFinite(x) || x<0) throw RangeError('Expected a nonnegative '+label);
    return x;
  };
  const progress = x => {
    if (nonnegative(x,'opening fraction')>1) throw RangeError('Opening fraction exceeds one');
    return x;
  };
  const freeze = Object.freeze;
  const EPS=1e-8;

  // Authored game references, not population measurements or building codes.
  // Rig origin at sole, reach from shoulder and stride per complete cycle.
  const profiles = freeze({
    walker:body({height:1.75,width:.58,depth:.36,eye:1.61,shoulder:1.39,reach:.73,stride:1.5,step:.21,...model.walker}),
    seated:body({height:1.42,width:.68,depth:1.08,eye:1.28,shoulder:1.08,reach:.70,stride:0,step:.03,...model.seated})
  });

  positive(profiles.walker.stride,'stride');
  function withProfiles(overrides) {
    if (!overrides || Object.keys(overrides).some(k=>!Object.hasOwn(profiles,k)))
      throw RangeError('Unknown body profile');
    const next={};
    for (const [name,base] of Object.entries(profiles)) {
      const edits=overrides[name]??{};
      if (Object.keys(edits).some(k=>!anatomy.includes(k))) throw RangeError('Unknown measurement');
      next[name]={...base,...edits};
    }
    return dimensions(next);
  }

  // Each road vehicle has a body and two axles about the same centre.
  // All four wheel contacts must lie inside the plan. Artwork may change
  // silhouette or material while retaining the occupied space and sockets.
  function vehicle({length,width,height,radius,front,rear,floor=0}) {
    const envelope=body({depth:length,width,height,step:0});
    positive(radius,'wheel radius');
    if (nonnegative(floor,'floor')>=height) throw RangeError('Floor outside vehicle');
    if (!Array.isArray(front) || !Array.isArray(rear) ||
        ![front,rear].every(x=>x.length===2 && Number.isFinite(x[0]) && Number.isFinite(x[1]) &&
          x[0]>0 && x[0]<width/2 && Math.abs(x[1])+radius<=length/2+EPS) ||
        front[1]<=rear[1] || radius*2>height)
      throw RangeError('Wheel contacts outside vehicle');
    return freeze({length,width,height,floor,envelope,radius,front:freeze([...front]),rear:freeze([...rear]),
      wheelbase:front[1]-rear[1]});
  }
  const roadVehicles=freeze({
    sedan:vehicle({length:4.66,width:1.94,height:1.55,radius:.31,front:[.82,1.32],rear:[.82,-1.30]}),
    hatchback:vehicle({length:4.20,width:1.90,height:1.58,radius:.29,front:[.79,1.15],rear:[.79,-1.16]}),
    bus:vehicle({floor:.313,length:10.40,width:2.55,height:3.32,radius:.46,front:[1.09,2.68],rear:[1.09,-2.64]}),
    van:vehicle({length:5.50,width:2.08,height:2.25,radius:.35,front:[.90,1.58],rear:[.90,-1.56]})
  });
  const roadSpace=freeze({side:.46,above:1.5,front:0});

  function body(source=profiles.walker,scale=1) {
    positive(scale,'scale');
    const out={};
    for (const key of anatomy) {
      if (source[key]===undefined && !extent.includes(key)) continue;
      const n=source[key]*scale;
      if (!Number.isFinite(source[key])) throw RangeError('Invalid '+key);
      out[key]=extent.includes(key)?positive(n,key):nonnegative(n,key);
    }
    if (out.eye>out.height || out.shoulder>out.height) throw RangeError('Landmark outside body');
    return freeze(out);
  }

  // Carry an object or vary posture without lengthening the host's stride
  // and arms. Centre the combined bounds around the original path.
  function carry(occupant,load,{x=0,y=0,z=0}={}) {
    const a=body(occupant),b=body(load);
    nonnegative(y,'load height');
    return body({...a,width:Math.max(a.width,b.width+2*Math.abs(x)),
      depth:Math.max(a.depth,b.depth+2*Math.abs(z)),height:Math.max(a.height,y+b.height)});
  }

  function passage(occupants,{side=0,above=0,front=0,yaw=0}={}) {
    if (!Array.isArray(occupants) || !occupants.length || !Number.isFinite(yaw))
      throw RangeError('Expected occupants and a finite yaw');
    const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
    let width=0,height=0,depth=0;
    for (const source of occupants) {
      const a=body(source);
      width=Math.max(width,a.width*c+a.depth*s);
      depth=Math.max(depth,a.depth*c+a.width*s);
      height=Math.max(height,a.height);
    }
    return body({width:width+2*nonnegative(side,'side allowance'),
      height:height+nonnegative(above,'head allowance'),
      depth:depth+2*nonnegative(front,'approach allowance')});
  }

  // The range describes one authored cast. A different cast, posture, or
  // carried load can size the very same construction algorithms.
  const cast = freeze({min:.92,max:1.07});
  const pedestrians = freeze([body(profiles.walker,cast.max),profiles.seated]);
  const walkSpace = freeze({side:.16,above:.35,front:.10,grade:.2});
  // Grade is rise over horizontal run. The turn starts beyond the slope.
  function slopeRun(rise,grade=walkSpace.grade) {
    if (!Number.isFinite(rise)) throw RangeError('Invalid rise');
    return nonnegative(Math.abs(rise)/positive(grade,'grade'),'run');
  }
  const quantize = (x,unit) => Math.ceil(x/positive(unit,'module')-EPS)*unit;
  function clearance(occupants=pedestrians,allowance=walkSpace,unit=.05) {
    const space=passage(occupants,allowance);
    return body(Object.fromEntries(extent.map(k=>[k,quantize(space[k],unit)])));
  }

  // One full-size reference in metres. A smaller local signal uses the
  // same proportions. Raising a mast does not stretch its lamps or post.
  const signalStock=freeze({embed:.06,boardHalf:.524,halfWidth:.223,halfDepth:.136,
    postRise:.38,postScale:.72,pitch:.29,glass:.116,front:.168,roadRise:.16,shaft:.066});
  function signalHead({overhead=false,room=overhead ?
      clearance(Object.values(roadVehicles).map(v=>v.envelope),roadSpace).height :
      clearance().height}={}) {
    const s=signalStock,k=overhead?1:s.postScale;
    const base=positive(room,'clear span')+s.embed+(overhead?s.roadRise:s.postRise);
    const y=base+s.boardHalf*k,width=2*s.halfWidth*k,depth=2*s.halfDepth*k;
    return freeze({base,y,width,depth,top:2*y-base,height:2*s.boardHalf*k,
      embed:s.embed,pitch:s.pitch*k,lens:s.glass*k,shaft:s.shaft,
      projection:2*(s.front-s.halfDepth)*k,radius:Math.hypot(width/2,s.front*k)});
  }

  function canReach(actor,{across=0,height,distance=0}) {
    const {shoulder,reach}=body(actor);
    if (![shoulder,reach,height,distance,across].every(Number.isFinite))
      throw RangeError('Specify shoulder, reach and a target in metres');
    return Math.hypot(across,height-shoulder,distance)<=reach+EPS;
  }

  function cadence(actor,speed) {
    const {stride}=body(actor);
    return 2*Math.PI*nonnegative(speed,'speed')/positive(stride,'stride');
  }

  // The way to a threshold has a length, not a timer. A gait supplies
  // cycles per second. A wheeled or carried body can supply its own speed.
  function journey(actor,distance,{cycles=1,speed,minimum=0}={}) {
    const stride=body(actor).stride;
    const rate=positive(speed??stride*positive(cycles,'gait'),'cruise speed');
    const duration=Math.max(nonnegative(minimum,'dwell'),positive(distance,'path length')/rate);
    const speedMps=distance/duration;
    return freeze({duration,speedMps,phase:stride?cadence(actor,speedMps):0,
      progress:seconds=>Math.min(1,nonnegative(seconds,'elapsed')/duration)});
  }

  // An authored rig may use any model units. Its sole-to-crown length
  // maps to the actor's height. One stride is the distance between
  // successive contacts by the same foot, including the recovery step.
  function walkingRig(actor,modelHeight) {
    const {height,stride,width,eye}=body(actor);
    const scale=height/positive(modelHeight,'rig height');
    const radiansPerMetre=cadence(actor,1);
    return freeze({scale,radiansPerMetre,eye,width,height,stride,
      stanceRadius:1/(scale*radiansPerMetre),
      phase:distance=>{
        if (!Number.isFinite(distance)) throw RangeError('Invalid distance');
        return distance*radiansPerMetre;
      }});
  }

  // A rigid distant leg includes the foot. The closest point to the
  // ground changes from heel to toe with the direction of the stride.
  // Solve the leg drop and angle together, preserving the position of
  // the animated ankle and the height of the planted edge.
  function solePose({length,heel,toe},reach,drop) {
    positive(length,'rest length');positive(drop,'vertical span');
    nonnegative(heel,'heel');nonnegative(toe,'toe');
    if (!Number.isFinite(reach)) throw RangeError('Invalid leg reach');
    const edge=reach<0?toe:heel;
    if (edge>=drop) throw RangeError('Foot exceeds available leg drop');
    let dy=drop;
    const z=Math.abs(reach);
    for (let i=0;i<24;i++) {
      const next=drop-edge*z/Math.sqrt(dy*dy+z*z);
      if (Math.abs(dy-next)<1e-10*drop)
        return {pitch:-Math.atan2(reach,next),scale:Math.hypot(reach,next)/length};
      dy=next;
    }
    throw RangeError('Cannot resolve the sole contact');
  }

  // Resolve one set of leaves, their pivots and usable interval. Positive
  // offset is right of centre looking into the opening. The hinge sweeps
  // towards +Z. Stowed leaves consume their real thickness.
  function opening({width,height,sill=0,leaves=2,motion='slide',hand=1,normal=1,
                    thickness=.04,travel,duration=.5,reveal=0,standOff=0}) {
    positive(width,'opening width');positive(height,'opening height');nonnegative(sill,'sill');
    positive(thickness,'leaf thickness');positive(duration,'opening duration');
    nonnegative(reveal,'jamb intrusion');nonnegative(standOff,'panel stand-off');
    if (standOff && motion!=='slide') throw RangeError('Stand-off requires a sliding leaf');
    if (![1,2].includes(leaves) || ![1,-1].includes(hand) || ![1,-1].includes(normal) ||
        !['slide','swing','lift'].includes(motion) || (motion==='lift' && leaves!==1) ||
        reveal*2>=width) throw RangeError('Unsupported opening configuration');
    const span=width/leaves;
    const limit=motion==='slide'?span:motion==='lift'?height:Math.PI/2;
    const stroke=travel===undefined?limit:nonnegative(travel,'travel');
    if (stroke>limit+EPS || thickness>span) throw RangeError('Leaf exceeds its travel envelope');
    function sample(fraction) {
      // Plug doors leave the seal before sliding over the facade.
      // Both legs share the stroke clock so the aperture cannot lead the mesh.
      const distance=progress(fraction)*(stroke+standOff);
      const amount=Math.max(0,distance-standOff);
      let left=-width/2+reveal,right=-left;
      const panels=[];
      for (const sign of leaves===2?[-1,1]:[hand]) {
        const hinge=sign*width/2;
        const angle=motion==='swing'?sign*normal*amount:0;
        const x=hinge-sign*span*.5*Math.cos(angle)+(motion==='slide'?sign*amount:0);
        const z=normal*(span*.5*Math.abs(Math.sin(angle))+Math.min(distance,standOff));
        const y=sill+height*.5+(motion==='lift'?amount:0);
        const half=(span*Math.cos(angle)+thickness*Math.abs(Math.sin(angle)))*.5;
        if (motion!=='lift') {
          if (sign<0) left=Math.max(left,x+half);
          else right=Math.min(right,x-half);
        }
        panels.push(freeze({sign,x,y,z,angle,hinge,width:span,height,thickness}));
      }
      const free=motion==='lift'?amount:height;
      return freeze({fraction,panels:freeze(panels),left,right,width:Math.max(0,right-left),
        height:free,sill,centre:(left+right)*.5});
    }
    function check(occupant,fraction,options={}) {
      const a=body(occupant),space=passage([a],options),gap=sample(fraction);
      const x=options.offset??gap.centre;
      const run=options.approach??space.depth;
      const step=options.step??a.step??0;
      if (!Number.isFinite(x)) throw RangeError('Invalid approach offset');
      const reasons=[];
      if (gap.left>x-space.width*.5+EPS || gap.right<x+space.width*.5-EPS) reasons.push('width');
      if (gap.height+EPS<space.height) reasons.push('height');
      if (sill>nonnegative(step,'step')+EPS) reasons.push('sill');
      if (nonnegative(run,'approach')+EPS<space.depth) reasons.push('approach');
      if (options.target && !canReach(a,options.target)) reasons.push('reach');
      return freeze({fits:!reasons.length,reasons:freeze(reasons),space,gap});
    }
    // Closing may never cut through an occupant in the throat. A swing
    // additionally reserves its swept approach until the path is clear.
    function advance(fraction,open,seconds,occupants=[]) {
      const delta=nonnegative(seconds,'elapsed time')/duration;
      if (typeof open!=='boolean' || !Array.isArray(occupants)) throw RangeError('Invalid motion');
      const raw=progress(fraction)+(open?delta:-delta);
      const next=raw<1e-9?0:raw>1-1e-9?1:raw;
      const current=sample(fraction);
      const blocked=next!==fraction && occupants.some(({actor,options={}})=>
        motion==='swing' || (next<fraction && !check(actor,next,{
          ...options,offset:options.offset??current.centre
        }).fits));
      return freeze({blocked,...sample(blocked?fraction:next)});
    }
    // A changing destination cannot relocate an engaged mechanism.
    // Carry the returned state through the last instant of closing.
    function operate({fraction,attached},{open,requested},seconds,occupants) {
      if (requested==null || fraction && attached==null) throw RangeError('Missing attachment');
      const pose=advance(fraction,open,seconds,occupants);
      return freeze({...pose,attached:fraction && pose.fraction ? attached : requested,
        remaining:pose.fraction===Number(open)?Math.max(0,seconds-Math.abs(pose.fraction-fraction)*duration):0});
    }
    return freeze({sample,check,advance,operate,duration,width,height,sill,leaves,motion,stroke,thickness,standOff});
  }

  // Size a centred accessible path first. A one-sided hinge needs room
  // for its thickness even though the opposite jamb is unobstructed.
  // Authored constraints are hard limits. Reject them at composition.
  function designOpening(occupants=pedestrians,options={}) {
    const {allowance=walkSpace,unit=.05,motion='slide',leaves=motion==='lift'?1:2,
      reveal=0,thickness=.04,available,...rest}=options;
    const required=clearance(occupants,allowance,unit);
    const edge=Math.max(reveal,motion==='swing'?thickness*.5:0);
    const width=quantize(required.width+edge*2,unit);
    const door=opening({width,height:required.height,...rest,reveal,thickness,motion,leaves});
    const gap=door.sample(1);
    const failures=new Set();
    if (Math.min(-gap.left,gap.right)*2+EPS<required.width) failures.add('width');
    if (gap.height+EPS<required.height) failures.add('height');
    if (occupants.some(a=>door.sill>(a.step??0)+EPS)) failures.add('sill');
    // Pocket space, overhead space, and the swing sweep are part of
    // installation, distinct from the unobstructed passage itself.
    const layout=body({
      width:door.width+(motion==='slide'?leaves*door.stroke:0),
      height:door.sill+door.height+(motion==='lift'?door.stroke:0),
      depth:motion==='swing'
        ?Math.hypot(door.width/leaves,thickness*.5)+thickness*.5:thickness+door.standOff,
    });
    if (available) {
      const limits=body(available);
      for (const k of extent) if (layout[k]>limits[k]+EPS) failures.add('installation '+k);
    }
    if (failures.size) throw RangeError('Incompatible opening ('+[...failures].join(', ')+')');
    return freeze({door,required,layout});
  }

  // The horizontal top of a sill in its host's depth coordinate.
  // A connecting surface starts at the exposed edge, never inside it.
  function threshold(depth,centre=0) {
    positive(depth,'threshold depth');
    if (!Number.isFinite(Math.abs(centre)+depth/2)) throw RangeError('Invalid threshold centre');
    return freeze({centre,depth,start:centre-depth/2,end:centre+depth/2});
  }

  // Bay is the part of the wall that can be cut. A moving panel may
  // travel along the larger surface beyond it, e.g. over a wheel housing.
  // The cut, the pose of every leaf and the passage share a single datum.
  function mountOpening(occupants=pedestrians, options={}) {
    const {bay,surface=bay,floor=0,ceiling,centre,thresholdDepth,thresholdCentre, ...recipe}=options;
    const {door,layout,required}=designOpening(occupants,recipe);
    if (!Number.isFinite(floor) || !Number.isFinite(ceiling) || ceiling-floor+EPS<layout.height)
      throw RangeError('Insufficient overhead space for opening');
    for (const pair of [bay,surface]) {
      if (!Array.isArray(pair) || pair.length!==2 || !Number.isFinite(pair[0]) ||
          !Number.isFinite(pair[1]) || pair[0]>=pair[1]) throw RangeError('Expected mounting interval');
    }
    const half=door.width/2, target=centre??(bay[0]+bay[1])/2;
    if (!Number.isFinite(target)) throw RangeError('Invalid opening centre');
    const run=freeze([-1,1].map(sign=>{
      const active=door.leaves===2 || (recipe.hand??1)===sign;
      if (!active) return half;
      if (door.motion==='slide') return half+door.stroke;
      return half+(door.motion==='swing'?door.thickness/2:0);
    }));
    const start=Math.max(bay[0]+half,surface[0]+run[0]);
    const end=Math.min(bay[1]-half,surface[1]-run[1]);
    if (start>end+EPS) throw RangeError('Insufficient wall space for opening or travel');
    const x=Math.min(end,Math.max(start,target));
    const sill=floor+door.sill, head=sill+door.height;
    function at(fraction) {
      const gap=door.sample(fraction);
      return freeze({...gap,left:x+gap.left,right:x+gap.right,centre:x+gap.centre,sill,
        panels:freeze(gap.panels.map(p=>freeze({...p,x:p.x+x,y:p.y+floor,hinge:p.hinge+x})))});
    }

    // A crossing needs a continuous floor. A bridge (e.g. a ramp) adds
    // its own clear width and must actually meet both landings.
    function crossing(actor,fraction,{landing=floor,bridge,treads=[],...limits}={}) {
      if (!Number.isFinite(landing)) throw RangeError('Invalid landing height');
      const check=door.check(actor,fraction,{...limits,offset:limits.offset??0});
      const reasons=[...check.reasons];
      const step=limits.step??actor.step??0;
      if (!Array.isArray(treads) || treads.length>64 || (bridge && treads.length))
        throw RangeError('Expected a single path across the threshold');
      if (bridge!==undefined) {
        const {start,end,width}=bridge;
        if (!Number.isFinite(start) || !Number.isFinite(end) ||
            Math.abs(start-landing)>step+EPS || Math.abs(end-sill)>step+EPS) reasons.push('landing');
        if (positive(width,'bridge width')+EPS<check.space.width+2*Math.abs(limits.offset??0))
          reasons.push('bridge width');
        if (Number.isFinite(start) && Number.isFinite(end) &&
            nonnegative(bridge.run,'bridge run')+EPS<slopeRun(end-start,limits.grade))
          reasons.push('grade');
      } else {
        let y=landing;
        for (const tread of [...treads,sill]) {
          if (!Number.isFinite(tread)) throw RangeError('Invalid tread height');
          if (Math.abs(tread-y)>step+EPS && !reasons.includes('sill')) reasons.push('sill');
          y=tread;
        }
      }
      return freeze({fits:!reasons.length,space:check.space,reasons:freeze(reasons)});
    }
    const ramp=(start,width,grade)=>freeze({start,end:sill,width:positive(width,'deck'),run:slopeRun(sill-start,grade)});
    return freeze({door,layout,required,centre:x,sill,head,at,crossing,ramp,
      threshold:threshold(thresholdDepth??door.thickness,thresholdCentre),
      cut:freeze([x-half,x+half]),travel:freeze([x-run[0],x+run[1]])});
  }

  // Cover every cut, including the limits of relative travel.
  function supportSpan(intervals,{travel=0,edge=0,unit=.5}={}) {
    positive(unit,'module');nonnegative(edge,'edge');nonnegative(travel,'travel');
    if (!Array.isArray(intervals) || !intervals.length || intervals.length>10000 || !intervals.every(pair=>
        Array.isArray(pair) && pair.length===2 && pair.every(Number.isFinite) && pair[0]<pair[1]))
      throw RangeError('Expected ordered support intervals');
    const margin=travel+edge;
    const start=Math.floor((Math.min(...intervals.map(a=>a[0]))-margin)/unit)*unit;
    const end=Math.ceil((Math.max(...intervals.map(a=>a[1]))+margin)/unit)*unit;
    const count=Math.round((end-start)/unit);
    if (!(Number.isSafeInteger(count)&&count>0)) throw RangeError('Invalid support span');
    return freeze({start,end,centre:(start+end)/2,length:end-start,unit,count});
  }

  // A crown, sign or overhang can be much wider than its support.
  // Bin triangles once per prototype, including faces crossing a band
  // without any vertex in it. Each band conservatively covers the solid.
  function radialProfile(xyz,indices,pitch=.5) {
    positive(pitch,'pitch');
    if (!xyz?.length || xyz.length%3 || !indices?.length || indices.length%3)
      throw RangeError('Expected indexed triangles');
    const cells=new Map();
    for (let i=0;i<indices.length;i+=3) {
      let bottom=Infinity,top=-Infinity,radius=0;
      for (let k=0;k<3;k++) {
        const v=indices[i+k];
        if (!Number.isInteger(v)||v<0||v*3>=xyz.length) throw RangeError('Unknown vertex');
        const j=v*3,y=xyz[j+1];
        bottom=Math.min(bottom,y);top=Math.max(top,y);
        radius=Math.max(radius,Math.hypot(xyz[j],xyz[j+2]));
      }
      const a=Math.floor(bottom/pitch),b=Math.floor(top/pitch);
      if (!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||b-a>1024||!Number.isFinite(radius))
        throw RangeError('Unbounded face');
      for (let n=a;n<=b;n++) {
        const band=cells.get(n)??{bottom:Infinity,top:-Infinity,radius:0};
        band.bottom=Math.min(band.bottom,Math.max(bottom,n*pitch));
        band.top=Math.max(band.top,Math.min(top,(n+1)*pitch));
        band.radius=Math.max(radius,band.radius);
        cells.set(n,band);
      }
    }
    const sections=freeze([...cells.values()].filter(b=>b.radius>0).map(freeze));
    if (!sections.length) throw RangeError('Empty profile');
    return sections;
  }

  // Install an upright profile under a column-major affine transform.
  // The largest horizontal stretch covers rotation, shear and reflection.
  function placeProfile(profile,m,add) {
    if (m.length!==16 || !m.every(Number.isFinite) ||
        [1,3,4,6,7,9,11].some(i=>Math.abs(m[i])>EPS) || m[15]!==1 || m[5]<=0)
      throw RangeError('Expected upright placement');
    const scale=positive((Math.hypot(m[0]+m[10],m[2]-m[8])+
      Math.hypot(m[0]-m[10],m[2]+m[8]))/2,'horizontal scale');
    for (const {bottom,top,radius} of profile)
      add(m[12],m[13]+bottom*m[5],m[14],radius*scale,(top-bottom)*m[5]);
  }

  // A facing owns its physical projection. Place from the bare edge
  // exactly once, then reserve the same projection around occupied space.
  // Points are in scene units, winding is positive for CCW in the XZ plane.
  function facing(depth=.018) {
    nonnegative(depth,'projection');
    function onEdge(a,b,t,winding,unit=1) {
      const dx=b.x-a.x,dz=b.z-a.z;
      if (![a.x,a.z,b.x,b.z,t].every(Number.isFinite) || !Number.isFinite(winding) || Math.abs(winding)!==1 ||
          t<0 || t>1 || !Number.isFinite(Math.hypot(dx,dz)) || !(dx || dz)) throw RangeError('Invalid mounting edge');
      return {x:a.x+t*dx,z:a.z+t*dz,yaw:Math.atan2(-dz,dx),facing:-winding,
        normalOffset:depth*positive(unit,'scene unit')};
    }
    return freeze({depth,onEdge});
  }
  const glazing=facing();

  // Reserve the strip first. Place new furniture from its outer edge
  // and test existing footprints against the same edge and both ends.
  // Offsets start on the approach side. Local queries use the centre.
  function corridor(width,{offset=0,approach=0,side=walkSpace.side}={}) {
    positive(width,'width');nonnegative(offset,'offset');
    nonnegative(approach,'approach');nonnegative(side,'padding');
    const half=width/2,centre=offset+half;
    const setback=radius=>centre+half+side+nonnegative(radius,'footprint');
    // Keep a surveyed edge as the common datum for the lane and the
    // fixtures beyond it. Move out only where the occupying body needs it.
    function beside(edge,occupiedWidth) {
      if (!Number.isFinite(edge)) throw RangeError('Invalid edge');
      return Math.max(edge,positive(occupiedWidth,'occupied width')/2+side);
    }
    function reserve(length,finish={depth:0}) {
      const end=positive(length,'length')/2;
      const pad=side+nonnegative(finish.depth,'projection');
      function blocks(across,along,radius) {
        if (![across,along].every(Number.isFinite)) throw RangeError('Invalid position');
        const gap=nonnegative(radius,'footprint')+pad;
        const x=Math.max(-half-approach-across,across-half),z=Math.abs(along)-end;
        return (x<0&&z<0) || Math.hypot(Math.max(x,0),Math.max(z,0))+EPS<gap;
      }
      return freeze({width:width+2*pad,length:length+2*pad,blocks,reach:Math.hypot(half+approach,end)+pad});
    }
    return freeze({centre,width,setback,beside,reserve});
  }

  // Lay out occupied volumes before choosing a floor or finish. The widest
  // item in a column and deepest in a row own their respective pitches.
  // Coordinates start at the outside corner, including edge clearance.
  function grid(rows,{gap=0,edge=0}={}) {
    if (!Array.isArray(rows) || !rows.length || !rows.every(row=>Array.isArray(row) &&
        row.length && row.length===rows[0].length)) throw RangeError('Expected occupied rows');
    nonnegative(gap,'gap'); nonnegative(edge,'edge');
    const sizes=Array.from(rows,row=>Array.from(row,o=>body(o||{})));
    const max=list=>list.reduce((a,b)=>Math.max(a,b),0);
    function line(spans) {
      let cursor=edge;
      const centres=spans.map(span=>{
        cursor+=span+gap;
        return cursor-gap-span/2;
      });
      return {centres:freeze(centres),size:cursor-gap+edge};
    }
    const x=line(sizes[0].map((_,i)=>max(sizes.map(row=>row[i].width))));
    const z=line(sizes.map(row=>max(row.map(o=>o.depth))));
    return freeze({width:x.size,depth:z.size,height:max(sizes.flat().map(o=>o.height)),
      x:x.centres,z:z.centres});
  }

  // Full reach on a triangular gait is a quarter stride at each extreme.
  // On a tangent turn the swept width projects by sin(turn), so a radius
  // of half the width keeps even the inside corner beyond that reach.
  const runout=a=>a.depth/2+(a.stride??0)/4;
  function approachSpace(occupants=pedestrians,margin=walkSpace.front) {
    nonnegative(margin,'margin');
    if (!Array.isArray(occupants) || !occupants.length) throw RangeError('Expected users of the landing');
    let reach=0;
    for (const occupant of occupants) {
      const a=body(occupant);
      reach=Math.max(reach,runout(a)+Math.max(margin,a.stride?a.width/2:0));
    }
    return reach;
  }

  // Reserve the grade and the full flat turn before placing walls or
  // furniture. Count any existing setback to the first place exactly once.
  function landingSpace({rise,grade,setback=0,occupants,margin}) {
    const landing=approachSpace(occupants,margin);
    const run=slopeRun(rise,grade);
    const lead=Math.max(0,run-nonnegative(setback,'setback'));
    return freeze({landing,run,lead,depth:landing+lead});
  }

  // A straight deck joins two measured surfaces. A rigid wheelbase rides
  // the slope between its two supports, pitching through the grade breaks.
  // The returned origin is on the contact line, independent of model units.
  function connector({start,end,run,width,landing=0}) {
    if (![start,end].every(Number.isFinite)) throw RangeError('Expected two support heights');
    positive(run,'run');positive(width,'width');nonnegative(landing,'landing');
    const rise=end-start, length=Math.hypot(run,rise), angle=Math.atan2(rise,run);
    const y=x=>start+rise*Math.max(0,Math.min(1,x/run));
    function roll(distance,rear,front) {
      if (![distance,rear,front].every(Number.isFinite) || rear>=front)
        throw RangeError('Expected ordered supports');
      let low=Math.min(0,angle), high=Math.max(0,angle), pitch=angle;
      for (let i=0;i<32;i++) {
        const c=Math.cos(pitch), h=y(distance+c*front)-y(distance+c*rear);
        const error=h-(front-rear)*Math.sin(pitch);
        if (Math.abs(error)<EPS) break;
        if (error>0) low=pitch;
        else high=pitch;
        pitch=(low+high)/2;
      }
      return {angle:pitch,height:y(distance+rear*Math.cos(pitch))-rear*Math.sin(pitch)};
    }
    // A solid shoe or skid can touch between its endpoints as it crests
    // a grade. Rotate about the ankle and include the two slope breaks.
    // rear and front are signed sole extents along the direction of run.
    function plant(distance,rear,front,ankle) {
      nonnegative(ankle,'ankle');
      const {angle}=roll(distance,rear,front);
      const c=Math.cos(angle), origin=distance+ankle*Math.sin(angle);
      const a=origin+c*rear,b=origin+c*front, slope=Math.tan(angle);
      const limit=x=>y(x)-(x-distance)*slope;
      let base=Math.max(limit(a),limit(b));
      for (const x of [0,run]) if (a<x && x<b) base=Math.max(base,limit(x));
      return {height:base+ankle/c,angle};
    }
    // Move at a constant surface speed across the slope and the level
    // approach. The device stops before the waiting area.
    const travel=length+landing;
    function point(fraction) {
      const d=progress(fraction)*travel;
      const x=d<length ? d*run/length : run+d-length;
      return {distance:x,height:y(x)};
    }
    // An offset destination can be approached in one continuous turn on
    // the level surface. Keep the whole slope and the reserved runout
    // straight, then follow a tangent arc and, if needed, a lateral line.
    function approach(offset,clear=0) {
      nonnegative(clear,'runout');
      const room=landing-clear,side=Math.abs(offset);
      if (!Number.isFinite(offset) || room<0 || (side && !room))
        throw RangeError('Expected space to turn on the landing');
      const sign=Math.sign(offset),arcSide=Math.min(side,room);
      const turn=2*Math.atan2(arcSide,room);
      const radius=arcSide ? (room**2+arcSide**2)/(2*arcSide) : 0;
      const straight=side ? length+clear : travel;
      const total=straight+radius*turn+side-arcSide;
      positive(total,'approach distance');
      function pose(fraction) {
        const d=progress(fraction)*total;
        if (d<=straight) return {...point(d/travel),across:0,turn:0};
        const theta=Math.min(turn,(d-straight)/radius);
        const tail=Math.max(0,d-straight-radius*turn);
        return {distance:run+clear+radius*Math.sin(theta),height:end,
          across:sign*(2*radius*Math.sin(theta/2)**2+tail),turn:sign*theta};
      }
      return freeze({travel:total,point:pose});
    }
    return freeze({start,end,run,width,length,angle,grade:Math.abs(rise/run),roll,plant,landing,travel,point,approach});
  }

  // Project a destination onto the outward normal of a threshold. Keep
  // the turn on the landing so the deck can also take a straight wheelbase.
  function landingPath({from,to,yaw,width,height,actor=pedestrians[0],grade,landing=approachSpace([...pedestrians,actor])}) {
    const {x,y,z}=from;
    if (![x,y,z,yaw,to.x,to.y,to.z].every(Number.isFinite))
      throw RangeError('Expected two measured anchors and a heading');
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    const span=(to.x-x)*dx+(to.z-z)*dz;
    const foot={x:x+dx*span,y:to.y,z:z+dz*span};
    if (height) foot.y=height(foot);
    const link=connector({start:y,end:foot.y,run:span-landing,width,landing});
    const lateral=(to.z-z)*dx-(to.x-x)*dz;
    const rise=to.y-foot.y;
    const alignment=Math.hypot(lateral,rise);
    if (Math.abs(lateral)<EPS && Math.abs(rise)>=EPS)
      throw RangeError('Discontinuous landing');
    const offset=alignment<EPS ? 0 : alignment*Math.sign(lateral);
    const a=body(actor);
    if (offset && landing+EPS<runout(a)+a.width/2)
      throw RangeError('Insufficient turning space on landing');
    const turn=link.approach(offset,runout(a));
    const along=offset ? lateral/offset : 0, up=offset ? rise/offset : 0;
    function point(fraction) {
      const p=turn.point(fraction), step=p.across*along;
      return {x:x+dx*p.distance-dz*step,y:p.height+p.across*up,z:z+dz*p.distance+dx*step,
        yaw:yaw-p.turn,distance:p.distance,turn:p.turn};
    }
    const fitsGrade=link.run+EPS>=slopeRun(foot.y-y,grade);
    return freeze({link,fitsGrade,foot:freeze(foot),walk:turn.travel,roll:link.travel,alignment,point});
  }

  // Scale only uniformly. Bounds come from a measured asset in the intended
  // pose. A thin opening is never solved by flattening the occupant.
  function fitAsset(measured,required,available,{scale=1}={}) {
    const actual=body(measured,scale),a=body(required),b=body(available);
    const short=extent.filter(k=>actual[k]+EPS<a[k]);
    const over=extent.filter(k=>actual[k]>b[k]+EPS);
    return freeze({fits:!short.length&&!over.length,actual,short:freeze(short),over:freeze(over)});
  }
  return freeze({profiles,withProfiles,cast,pedestrians,walkSpace,body,carry,passage,clearance,
    canReach,cadence,journey,walkingRig,solePose,supportSpan,facing,glazing,corridor,radialProfile,placeProfile,grid,approachSpace,landingSpace,slopeRun,connector,landingPath,opening,designOpening,mountOpening,threshold,fitAsset,vehicle,roadVehicles,roadSpace,signalHead,signalStock});
});
