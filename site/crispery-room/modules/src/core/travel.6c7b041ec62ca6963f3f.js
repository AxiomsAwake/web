import * as dimensions from '../vendor/axioms/composable-assemblies/fit.js';
import {doorwayKit} from '../vendor/axioms/composable-assemblies/doorway.mjs';
import {roomTravel} from '../vendor/axioms/composable-assemblies/room-travel.mjs';

// The self-contained player wraps modules. Native modules load the same
// selected bytes directly and the fit library supplies its browser export.
export const fit=dimensions.default??(dimensions.profiles?dimensions:globalThis.AxiomsFit);
export const travel=roomTravel(fit);
export const doors=doorwayKit(fit);

export function doorwayBlock(action,event){
  if(!action?.passage)return null;
  const check=doors.check(action.passage,event.actor??fit.profiles.walker);
  if(check.fits)return null;
  const reason=check.reasons[0];
  const message=reason==='reach'?'I can’t reach the handle.':reason==='sill'?
    'The doorstep is too high.':'There isn’t room to get through.';
  return {available:false,reason:'passage-'+reason,message};
}
