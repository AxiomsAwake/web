// A closed print catalogue. A room may choose a print, never a URL or canvas program.
export const signs=new Map([
  ['hall','Entrance hall'],['parlour','Sitting room'],['kitchen','Kitchen'],
  ['dining','Dining room'],['pantry','Pantry'],['glasshouse','Glasshouse']
]);
const printNames=new Set([
  'pass-card','case-lining','leather-case','ticket-back','case-catch','small-key','crayons','height-chart','chart-back','tiptoes','aneroid','boxed','upright','reunion','first-slice',
  'cordial','jug-8','jug-5','jug-3','picnic-pack','picnic-reset','crossing',
  'oil-label','spice-label','jam-label',
  'jam-checks','jam-stripes','jam-apricots','jam-lemon','jam-pear','jam-plums','jam-cherries','glaze','apricot',
  'fresco','china-bird','china-sail','china-orange','china-record','damask','cane','key-bow',
  'reflection','shutter','horizon','brick','plaster-brick','terracotta','sky',
  'canal-sails','canal-roofs','canal-oranges','crest-sails','crest-roofs','crest-oranges','waterworks','catch','pump','drop',
  'azulejo','satin','celadon','vitreous','market','oven-lamp',
  'foyer','claret','almanac','calf','herringbone','silk','west-bay','east-bay','ticking','botanical','foliage',
  'teal','peach','green','lime','runner','carpet','cloth','linen','velvet','parquet','tiles',
  'coast','garden','villa','orchard','garden-door','album','cushion','poppy','letter','recipe',
  'swallow','balance','tag','float','lock','places','target','weigh','slice','cake','plate','frost','flourish',
  'name-—','name-Ada','name-Gran','name-Kit','mass-60','mass-90','mass-120','mass-160',
  'postcards','oranges','sails','roofs',...[...signs.keys()].map(id=>'sign-'+id)
]);
export function knownPrint(id) { return printNames.has(id)||typeof id==='string'&&/^(?:ticket-\d{9}(?:-[012]{3})?|(?:mask|ticket-back)-[012]{3}|digit-\d)$/.test(id); }
