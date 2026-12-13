import { Read, Field } from './generated/nalatiAdmission';
import { onSignal as admission } from './admission';
import { onSignal as king } from './goldenKing';
// HOST-AUDIT HA18 (`king` on): one module answers admission and the Golden King's brain (the per-level module budget).
// Only the King's calls carry his frame, `present` among it; admission's (its bare `begin` too) never do.
export function onSignal(signal:i32,value:f64,source:i32):void {
  if(Read.present(0,Field.present))king(signal,value,source);
  else admission(signal,value,source);
}
