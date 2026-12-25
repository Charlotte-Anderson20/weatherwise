export type Hour = {time:string;temperature:number;precipitation:number;wind:number;humidity:number;code:number};
export async function getForecast(lat:number,lon:number){
 const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,wind_speed_10m,relative_humidity_2m,weather_code&daily=sunrise,sunset&timezone=auto&forecast_days=3`;
 const res=await fetch(url); if(!res.ok) throw new Error('Weather provider is temporarily unavailable.');
 const d=await res.json(); return {hourly:d.hourly,daily:d.daily,timezone:d.timezone,updated:new Date().toISOString()};
}
export async function getNasaPower(lat:number,lon:number){
 const date=new Date(); const end=new Date(date.getTime()-86400000), start=new Date(end.getTime()-6*86400000);
 const fmt=(x:Date)=>`${x.getUTCFullYear()}${String(x.getUTCMonth()+1).padStart(2,'0')}${String(x.getUTCDate()).padStart(2,'0')}`;
 const url=`https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M,RH2M,PRECTOTCORR,WS10M&community=RE&longitude=${lon}&latitude=${lat}&start=${fmt(start)}&end=${fmt(end)}&format=JSON`;
 const res=await fetch(url); if(!res.ok) throw new Error('NASA POWER dataset could not be reached.');
 const data=await res.json(); return data.properties.parameter;
}
