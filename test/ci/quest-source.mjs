// Independent original author leaves, never a copied output snapshot.
import {parseShardfileField} from '@wildshard/format/shardSchema';
import content from '../../src/data/questContent.json' with {type:'json'};
import feats from '../../src/data/feats.json' with {type:'json'};
import finds from '../../src/data/finds.json' with {type:'json'};
import { haPort } from '../../src/generators/haPorts.ts';
// HOST-AUDIT HA19 (switch `panels`; off until the live session's page draws the panel; on only for 0.0.19): the finds book's two sections are quest-table collections that pay
// nothing, and their finds join the declared flags (elites felled, places seen), in the book's order.
function findsBook(){
 const collections=[
  {id:'elites',title:finds.labels.elites,finds:finds.elites.map(row=>finds.flags.elite+row.id),rewards:[]},
  {id:'places',title:finds.labels.places,finds:content.places.map(row=>finds.flags.place+row.id),rewards:[]},
 ];
 const declared=new Set(content.quests.flags);
 return {flags:[...content.quests.flags,...collections.flatMap(row=>row.finds).filter(flag=>!declared.has(flag))],collections};
}
export function questSource(slug){return parseShardfileField('quests',{...content.quests,achievements:feats,...haPort('panels')?findsBook():{}});}
