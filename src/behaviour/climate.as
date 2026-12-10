// HOST-AUDIT HA9 (switch `weather`): the steppe sky's numbers and register actions as a climate program: the old weather
// program's data (data/weather.json) written out: the numbers each step (values), the step, enter, force and lightning
// actions. A range draws a+(b-a)*random, as the old chain's Rng.range did, on the same stream. The storm's own signals
// (arm, pick, low, tick, hit, wind) stay in weather.as: the switched build compiles this file onto the end of weather.as
// (weatherDecisionSource.ts), one module whose onSignal also calls `climate`.
@inline function on(id:i32):bool{return f(id)!=0;}
@inline function ss(a:f64,b:f64,x:f64):f64{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
@inline function lerp(a:f64,b:f64,u:f64):f64{return a+(b-a)*u;}
@inline function range(a:f64,b:f64):f64{return a+(b-a)*Read.random();}

@inline function climate(signal:i32):void {
 if(signal==Signal.values){
  const u=f(Field.u),t=f(Field.t),dt=f(Field.dt),prev=f(Field.prevWet);
  const building=on(Field.building),gust=on(Field.gust),storm=on(Field.storm),clearing=on(Field.clearing),after=on(Field.after);
  const rain=gust?.35*ss(.45,1,u):storm?lerp(.35,1,ss(0,15,t))*lerp(1,.8,ss(.85,1,u)):clearing?.8*(1-ss(0,.8,u)):0;
  Do.channel(Channel.front,building?lerp(0,.55,ss(0,1,u)):gust?lerp(.55,1,ss(0,1,u)):storm?1:clearing?lerp(1,1.5,ss(0,1,u)):after?1.5:0);
  Do.channel(Channel.overcast,building?.35*ss(.35,1,u):gust?lerp(.35,.88,ss(0,.8,u)):storm?lerp(.88,1,ss(0,10,t)):clearing?lerp(1,.2,ss(0,1,u)):after?.2*(1-ss(0,.5,u)):0);
  Do.channel(Channel.rain,rain);
  Do.channel(Channel.wet,storm||gust?Math.min(1,prev+dt*rain/30):clearing?Math.max(prev,.9):after?Math.min(prev,1-.4*ss(.3,1,u)):Math.max(0,prev-dt/90));
  Do.channel(Channel.rainbow,after?ss(0,.08,u)*(1-ss(.75,1,u)):0);
 }else if(signal==Signal.actions){
  // the old step actions, in order: the gust clock runs in a storm; when it runs out, the next gust and its wind
  const dt=f(Field.dt),u=f(Field.u),storm=on(Field.storm);
  let nextGust=f(Field.nextGust),windTarget=f(Field.windTarget);
  if(storm)nextGust=nextGust-dt;
  const ready=storm&&!(nextGust>0);
  if(ready){nextGust=range(3,7);windTarget=range(18,24);}
  const building=on(Field.building),gust=on(Field.gust),clearing=on(Field.clearing),after=on(Field.after);
  Do.channel(Channel.nextGust,nextGust);Do.channel(Channel.ready,ready?1:0);Do.channel(Channel.windTarget,windTarget);
  Do.channel(Channel.windSpeed,building?lerp(7,12,ss(0,1,u)):gust?lerp(14,18,ss(0,.4,u)):storm?windTarget:clearing?lerp(12,6,ss(0,1,u)):after?lerp(5,3.5,u):-1);
  Do.channel(Channel.windGustiness,building?.7:gust?.95:storm?.9:clearing?.7:after?.5:.6);
  Do.channel(Channel.flash,Math.max(0,f(Field.flash)-dt*4.5));
 }else if(signal==Signal.enter){
  const storm=on(Field.storm);
  Do.channel(Channel.nextBolt,range(storm?2:6,storm?5:14));Do.channel(Channel.nextGust,0);Do.channel(Channel.armed,0);
 }else if(signal==Signal.force){
  const storm=on(Field.storm),prev=f(Field.prevWet);
  Do.channel(Channel.wet,storm?Math.max(prev,ss(0,40,f(Field.t))):on(Field.clearing)||on(Field.after)?1:prev);
  Do.channel(Channel.nextBolt,storm?2.5:4);
 }else if(signal==Signal.lightning){
  // the old storm ran its lightning actions unless a strike was armed
  if(on(Field.armed))return;
  const live=!on(Field.clear)&&!on(Field.after);let nextBolt=f(Field.nextBolt);
  if(live)nextBolt=nextBolt-f(Field.dt);
  const ready=live&&!(nextBolt>0);
  if(ready){const storm=on(Field.storm),gust=on(Field.gust);nextBolt=range(storm?6:gust?4:7,storm?15:gust?8:16);}
  Do.channel(Channel.ready,ready?1:0);Do.channel(Channel.nextBolt,nextBolt);
 }
}
