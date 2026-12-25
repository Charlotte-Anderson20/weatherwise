export type Conditions = { temperature:number; precipitation:number; wind:number; humidity:number };
export type Activity = 'hiking'|'cycling'|'outdoor event';
export function suitabilityScore(c:Conditions, activity:Activity):number {
  let score=100;
  const ideal= activity==='cycling'? [12,27,25,75] : activity==='hiking'?[8,25,30,80]:[15,29,20,75];
  const [low,high,maxWind,maxHumidity]=ideal;
  if(c.temperature<low) score-=Math.min(28,(low-c.temperature)*2.2);
  if(c.temperature>high) score-=Math.min(35,(c.temperature-high)*3);
  score-=Math.min(45,c.precipitation*9);
  score-=Math.min(35,Math.max(0,c.wind-maxWind)*1.5);
  score-=Math.min(18,Math.max(0,c.humidity-maxHumidity)*.45);
  return Math.max(0,Math.min(100,Math.round(score)));
}
export function scoreLabel(score:number){return score>=80?'Excellent':score>=60?'Good':score>=40?'Fair':'Poor';}
export function scoreReasons(c:Conditions, activity:Activity):string[]{
 const reasons:string[]=[];
 if(c.precipitation<1) reasons.push('Low chance of rain');
 else reasons.push('Rain may interrupt plans');
 if(c.wind<20) reasons.push('Comfortable wind conditions');
 else reasons.push('Wind may affect comfort');
 if(c.temperature>=12&&c.temperature<=28) reasons.push('Comfortable temperature range');
 else reasons.push('Temperature may feel extreme');
 if(c.humidity>80) reasons.push('High humidity may increase exertion');
 return reasons.slice(0,3);
}
