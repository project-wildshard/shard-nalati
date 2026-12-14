// HOST-AUDIT HA18 (lane f114): the King's old room continuation (its portal, phased brain and save) went with the engine's
// old room fight (7c27d7e84, v0.1.147). What stays is the read surface the King pilot (`proof/nalati-grasslands/king.ts`)
// steers by, now answered only by the King's encounter brain.
/** Detached data; controllers cannot retain a mutable body or a kernel method. */
export interface KingBodyObservation {
  readonly id:string;readonly position:readonly[number,number,number];readonly head:readonly[number,number,number];
  readonly hp:number;readonly maxHp:number;readonly alive:boolean;readonly scale:number;readonly yaw:number;readonly attackPhase:number;readonly act:number;
}
export interface KingObservation {
  readonly inside:boolean;readonly state:string;readonly phase:number;readonly shielded:boolean;readonly armourBroken:boolean;readonly mode:string;
  readonly body:KingBodyObservation|null;readonly adds:readonly KingBodyObservation[];
}
