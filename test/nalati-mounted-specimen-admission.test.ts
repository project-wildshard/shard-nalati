import {expect,test} from 'vitest';
import * as v from 'valibot';
import {MountedSpecimenSeatSchema} from '@wildshard/format/mountedSpecimenRows';
import {MOUNTED_FIGURE as source} from './fixtures/nalati-poi-paint-original';

// Format 0.122 (HA17) retired the `riding/mounted-figure.json` file: the figure rides on the horse's mount session
// (`figure`), admitted by the same seat schema, so the seat is checked there.
test('the actual mounted figure keeps every clip and rejects invalid seats before native construction',()=>{
  expect(v.parse(MountedSpecimenSeatSchema,source)).toEqual(source);
  for(const input of [{...source,mount:''},{...source,material:{...source.material,rim:'bright'}},
    {...source,gestures:[{cue:'crack',clock:'crackT',duration:0}]},{...source,gestures:Array.from({length:17},()=>({cue:'crack',clock:'crackT',duration:.2}))}]){
    expect(v.safeParse(MountedSpecimenSeatSchema,input).success).toBe(false);
  }
});
