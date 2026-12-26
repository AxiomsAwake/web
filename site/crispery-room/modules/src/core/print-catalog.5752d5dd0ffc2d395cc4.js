// A closed print catalogue. A room may choose a print, never a URL or canvas program.
export const signs=new Map([
  ['hall','Entrance hall'],['parlour','Sitting room'],['kitchen','Kitchen'],
  ['dining','Dining room'],['pantry','Pantry'],['glasshouse','Glasshouse']
]);
const printNames=new Set([
  'crayons','height-chart','aneroid','boxed','upright',
  'cordial','jug-8','jug-5','jug-3','picnic-pack','picnic-reset','crossing',
  'oil-label','spice-label','jam-label',
  'fresco','china-bird','china-sail','china-orange','china-record','damask','cane',
  'reflection','shutter','horizon','brick','plaster-brick','terracotta','sky',
  'canal-sails','canal-roofs','canal-oranges','waterworks','catch','pump','drop',
  'azulejo','satin','celadon','vitreous','market',
  'foyer','claret','almanac','calf','herringbone','silk','west-bay','east-bay','ticking','botanical','foliage',
  'teal','peach','green','lime','runner','carpet','cloth','linen','velvet','parquet','tiles',
  'coast','garden','villa','orchard','garden-door','album','cushion','poppy','letter','recipe',
  'swallow','balance','tag','float','lock','places','target','weigh','slice','cake','plate','frost','flourish',
  'name-—','name-Ada','name-Gran','name-Kit','mass-60','mass-90','mass-120','mass-160',
  'postcards','oranges','sails','roofs',...[...signs.keys()].map(id=>'sign-'+id)
]);
export function knownPrint(id) { return printNames.has(id); }
