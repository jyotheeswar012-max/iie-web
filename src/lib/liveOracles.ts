/** Live district-scale readings. No synthetic values and no silent fallback. */
export const LIVE_DISTRICTS: Record<string,{lat:number;lon:number;state:string}> = {
  Barmer:{lat:25.75,lon:71.39,state:'Rajasthan'}, Jodhpur:{lat:26.29,lon:73.02,state:'Rajasthan'},
  Latur:{lat:18.40,lon:76.58,state:'Maharashtra'}, Nashik:{lat:19.99,lon:73.79,state:'Maharashtra'},
  Warangal:{lat:17.97,lon:79.59,state:'Telangana'}, Khammam:{lat:17.24,lon:80.15,state:'Telangana'},
  // Telangana Statistical Year Book 2015, district HQ reference points.
  Nalgonda:{lat:17.065,lon:79.271,state:'Telangana'}, Karimnagar:{lat:18.439,lon:79.127,state:'Telangana'},
  Nizamabad:{lat:18.674,lon:78.096,state:'Telangana'}, Mahabubnagar:{lat:16.748,lon:77.991,state:'Telangana'},
  // Ministry of Earth Sciences, weather-station locations (LS 5419, 05 Apr 2023).
  Anantapur:{lat:14.607,lon:77.6441,state:'Andhra Pradesh'}, Tirupati:{lat:13.7079,lon:79.5954,state:'Andhra Pradesh'},
  Kurnool:{lat:15.7619,lon:78.0363,state:'Andhra Pradesh'}, Visakhapatnam:{lat:17.721,lon:83.329,state:'Andhra Pradesh'},
  Adilabad:{lat:19.67,lon:78.53,state:'Telangana'}, Puri:{lat:19.81,lon:85.83,state:'Odisha'},
  Ludhiana:{lat:30.90,lon:75.85,state:'Punjab'},
};
export const PERILS = ['drought','flood','heatwave','cyclone'] as const;
export type Peril = typeof PERILS[number];
export type Reading = {value:number|null;source:'live'|'unavailable';unit:string;provider:string;observedAt:string|null;url:string;note:string};
export type DailyWeather = {date:string;rain:number|null;temperature:number|null};
export type Snapshot = {district:string;state:string;coordinates:{lat:number;lon:number};fetchedAt:string;readings:Record<'rainfall_mm'|'temp_c'|'soil_moisture'|'ndvi',Reading>;wind:Reading;daily?:DailyWeather[];corroboration?:{nasaRain:Reading;modelRain:Reading};satelliteAlternatives?:Reading[]};
const weatherProvider='Open-Meteo (recent weather model data)';
const modisProvider='NASA MODIS MOD13Q1 via ORNL DAAC';
const powerProvider='NASA POWER MERRA-2';
const day=86400000;
const iso=(date:Date)=>date.toISOString().slice(0,10);
const shift=(date:Date,n:number)=>new Date(date.getTime()+n*day);
const round=(n:number,d=1)=>Number(n.toFixed(d));
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
export function resolveDistrict(value:unknown){return typeof value==='string'?Object.keys(LIVE_DISTRICTS).find(k=>k.toLowerCase()===value.toLowerCase()):undefined;}
function missing(unit:string,provider:string,url:string,note:string):Reading{return {value:null,source:'unavailable',unit,provider,observedAt:null,url,note};}
function live(value:number,unit:string,provider:string,observedAt:string,url:string,note:string):Reading{return {value,source:'live',unit,provider,observedAt,url,note};}
async function getJson(url:string,fetcher:typeof fetch){const r=await fetcher(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(8500),cache:'no-store'});if(!r.ok)throw new Error(`Provider HTTP ${r.status}`);return r.json();}
const message=(e:unknown)=>e instanceof Error?e.message:'Provider unavailable';
function url(base:string,params:Record<string,string|number>){const u=new URL(base);for(const [k,v] of Object.entries(params))u.searchParams.set(k,String(v));return u.toString();}

/** Fetch completed local days only. Meteorological values are model estimates, not farm sensors. */
async function weather(d:{lat:number;lon:number},now:Date,fetcher:typeof fetch){
  const today=now.toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'});
  const end=iso(shift(new Date(`${today}T00:00:00Z`),-1));
  const start=iso(shift(new Date(`${end}T00:00:00Z`),-6));
  const api=url('https://api.open-meteo.com/v1/forecast',{latitude:d.lat,longitude:d.lon,past_days:7,forecast_days:1,timezone:'Asia/Kolkata',daily:'precipitation_sum,temperature_2m_max,wind_speed_10m_max',hourly:'soil_moisture_3_to_9cm'});
  const daily:DailyWeather[]=[];
  const result={rainfall_mm:missing('mm / 7 days',weatherProvider,api,'Seven complete days required'),temp_c:missing('°C max / 7 days',weatherProvider,api,'Seven complete days required'),soil_moisture:missing('% vol (3–9 cm)',weatherProvider,api,'Complete hourly day required'),wind:missing('km/h max / 7 days',weatherProvider,api,'Seven complete days required')};
  try{
    const data=await getJson(api,fetcher);
    const dates=Array.from({length:7},(_,i)=>iso(shift(new Date(`${start}T00:00:00Z`),i)));
    const collect=(field:string,min:number,max:number)=>dates.map(date=>data.daily?.[field]?.[data.daily?.time?.indexOf(date)]).filter((x:unknown):x is number=>finite(x)&&x>=min&&x<=max);
    for(const date of dates){const i=data.daily?.time?.indexOf(date);const r=data.daily?.precipitation_sum?.[i],t=data.daily?.temperature_2m_max?.[i];daily.push({date,rain:finite(r)&&r>=0&&r<=1500?round(r):null,temperature:finite(t)&&t>=-60&&t<=65?round(t):null});}
    const rain=collect('precipitation_sum',0,1500),temp=collect('temperature_2m_max',-60,65),wind=collect('wind_speed_10m_max',0,400);
    if(rain.length===7)result.rainfall_mm=live(round(rain.reduce((a:number,b:number)=>a+b,0)),'mm / 7 days',weatherProvider,end,api,`Model estimates, ${start} to ${end}`);
    if(temp.length===7)result.temp_c=live(round(Math.max(...temp)),'°C max / 7 days',weatherProvider,end,api,`Model estimates, ${start} to ${end}`);
    if(wind.length===7)result.wind=live(round(Math.max(...wind)),'km/h max / 7 days',weatherProvider,end,api,`Model estimates, ${start} to ${end}`);
    const soil=(data.hourly?.time??[]).flatMap((t:unknown,i:number)=>typeof t==='string'&&t.startsWith(`${end}T`)?[data.hourly?.soil_moisture_3_to_9cm?.[i]]:[]);
    if(soil.length===24&&soil.every((v:unknown)=>finite(v)&&v>=0&&v<=1))result.soil_moisture=live(round(soil.reduce((a:number,b:number)=>a+b,0)/24*100),'% vol (3–9 cm)',weatherProvider,end,api,`Modelled shallow soil moisture, daily mean for ${end}`);
  }catch(e){for(const item of Object.values(result))item.note=message(e);}
  return {...result,daily};
}
/** NASA daily rain independently retrieved where recent, complete data are available. */
async function nasaRain(d:{lat:number;lon:number},now:Date,fetcher:typeof fetch){
  const end=iso(shift(now,-1)),start=iso(shift(now,-18));
  const api=url('https://power.larc.nasa.gov/api/temporal/daily/point',{parameters:'PRECTOTCORR',community:'AG',latitude:d.lat,longitude:d.lon,start:start.replace(/-/g,''),end:end.replace(/-/g,''),format:'JSON', 'time-standard':'UTC'});
  try{
    const data=await getJson(api,fetcher),values=data.properties?.parameter?.PRECTOTCORR??{};
    for(let offset=1;offset<=7;offset++){
      const last=shift(now,-offset);const dates=Array.from({length:7},(_,i)=>iso(shift(last,i-6)));const nums=dates.map(t=>values[t.replace(/-/g,'')]);
      if(nums.every(v=>finite(v)&&v>=0&&v<=1500))return live(round(nums.reduce((a,b)=>a+b,0)),'mm / 7 days',powerProvider,dates[6],api,`Reanalysis precipitation, ${dates[0]} to ${dates[6]} UTC`);
    }
    return missing('mm / 7 days',powerProvider,api,'No recent complete seven-day window');
  }catch(e){return missing('mm / 7 days',powerProvider,api,message(e));}
}
/** Retrieve actual satellite vegetation composite and quality-filter it; scale raw NDVI. */
async function vegetation(d:{lat:number;lon:number},now:Date,fetcher:typeof fetch){
  const base='https://modis.ornl.gov/rst/api/v1/MOD13Q1';
  const datesUrl=url(`${base}/dates`,{latitude:d.lat,longitude:d.lon});
  const band='250m_16_days_NDVI',quality='250m_16_days_pixel_reliability';
  try{
    const dates=await getJson(datesUrl,fetcher);
    const recent=(dates.dates??[]).filter((x:{calendar_date?:string;modis_date?:string})=>typeof x.calendar_date==='string'&&typeof x.modis_date==='string'&&/^A\d{7}$/.test(x.modis_date)&&Date.parse(x.calendar_date)<=now.getTime()-15*day&&Date.parse(x.calendar_date)>=now.getTime()-62*day).sort((a:{calendar_date:string},b:{calendar_date:string})=>b.calendar_date.localeCompare(a.calendar_date));
    if(!recent.length)throw new Error('No completed satellite composite within 62 days');
    const params={latitude:d.lat,longitude:d.lon,startDate:recent[recent.length-1].modis_date,endDate:recent[0].modis_date,kmAboveBelow:1,kmLeftRight:1};
    const dataUrl=url(`${base}/subset`,{...params,band}),qaUrl=url(`${base}/subset`,{...params,band:quality});
    const [data,qa]=await Promise.all([getJson(dataUrl,fetcher),getJson(qaUrl,fetcher)]);
    const scale=Number(data.scale??0.0001);if(scale!==0.0001)throw new Error('Unexpected NDVI scale');
    for(const date of recent){
      const row=data.subset?.find((x:{modis_date:string})=>x.modis_date===date.modis_date),q=qa.subset?.find((x:{modis_date:string})=>x.modis_date===date.modis_date);
      if(!Array.isArray(row?.data)||!Array.isArray(q?.data)||row.data.length!==q.data.length)continue;
      const clean=row.data.filter((v:unknown,i:number)=>finite(v)&&v>=-2000&&v<=10000&&q.data[i]===0) as number[];
      if(clean.length<Math.max(1,Math.ceil(row.data.length/2)))continue;
      return live(round(clean.reduce((a,b)=>a+b,0)/clean.length*scale,3),'NDVI index',modisProvider,date.calendar_date,dataUrl,`16-day composite beginning ${date.calendar_date}; ${clean.length}/${row.data.length} good pixels within centroid subset (QA: ${qaUrl})`);
    }
    throw new Error('Satellite composite did not pass pixel quality checks');
  }catch(e){return missing('NDVI index',modisProvider,datesUrl,message(e));}
}
/** Independent satellite fallback: cloud-screened Sentinel-2 surface reflectance at the district centroid.
 * Uses Planetary Computer's public STAC and pixel-value API, without a user token. */
async function sentinelVegetation(d:{lat:number;lon:number},now:Date,fetcher:typeof fetch):Promise<Reading>{
  const provider='Copernicus Sentinel-2 L2A via Microsoft Planetary Computer';
  const catalog=url('https://planetarycomputer.microsoft.com/api/stac/v1/search',{collections:'sentinel-2-l2a',bbox:`${d.lon-0.001},${d.lat-0.001},${d.lon+0.001},${d.lat+0.001}`,datetime:`${iso(shift(now,-45))}T00:00:00Z/${iso(now)}T23:59:59Z`,limit:12,sortby:'-properties.datetime'});
  try{
    const data=await getJson(catalog,fetcher);
    const candidates=(data.features??[]).filter((x:{id?:string;properties?:Record<string,unknown>;assets?:Record<string,unknown>})=>typeof x.id==='string'&&x.properties&&typeof x.properties.datetime==='string'&&Date.parse(x.properties.datetime)>=now.getTime()-46*day&&Date.parse(x.properties.datetime)<=now.getTime()&&x.assets?.B04&&x.assets?.B08&&x.assets?.SCL).sort((a:{properties:{datetime:string}},b:{properties:{datetime:string}})=>b.properties.datetime.localeCompare(a.properties.datetime)).slice(0,3);
    const tries=await Promise.all(candidates.map(async(item:{id:string;properties:{datetime:string};assets:Record<string,{['raster:bands']?:Array<{scale?:number;offset?:number;nodata?:number}>}>})=>{
      const point=new URL(`https://planetarycomputer.microsoft.com/api/data/v1/item/point/${d.lon},${d.lat}`);
      point.searchParams.set('collection','sentinel-2-l2a');point.searchParams.set('item',item.id);
      for(const asset of ['B04','B08','SCL'])point.searchParams.append('assets',asset);
      try{
        const pixel=await getJson(point.toString(),fetcher);
        if(!Array.isArray(pixel.values)||pixel.values.length!==3)return null;
        if(!Array.isArray(pixel.band_names)||pixel.band_names.length!==3)return null;
        const names=pixel.band_names;
        const get=(name:string)=>{const i=names.findIndex((b:unknown)=>typeof b==='string'&&(b===name||b.startsWith(name+'_')||b.startsWith(name+':')));const v=pixel.values[i];return Array.isArray(v)&&v.length===1?v[0]:v;};
        const red=get('B04'),nir=get('B08'),scene=get('SCL');
        if(!finite(red)||!finite(nir)||!finite(scene)||![4,5].includes(scene))return null;
        const reflectance=(v:number,band:string)=>{const meta=item.assets[band]?.['raster:bands']?.[0];if(finite(meta?.scale)&&v!==meta.nodata&&v>0)return v*meta.scale+(finite(meta.offset)?meta.offset:0);return null;};
        const r=reflectance(red,'B04'),n=reflectance(nir,'B08');
        if(r===null||n===null||r<0||n<0||r>1.5||n>1.5||r+n<=0)return null;
        return live(round((n-r)/(n+r),3),'NDVI index',provider,item.properties.datetime,point.toString(),'Sentinel-2 surface reflectance (one centroid pixel), scene classification verified as vegetation or bare ground');
      }catch{return null;}
    }));
    const good=tries.find((x:Reading|null):x is Reading=>x!==null);if(good)return good;
    return missing('NDVI index',provider,catalog,'No recent cloud-screened, calibrated satellite pixel');
  }catch(e){return missing('NDVI index',provider,catalog,message(e));}
}
export async function fetchLiveSnapshot(district:string,fetcher:typeof fetch=fetch,now=new Date()):Promise<Snapshot>{
  const key=resolveDistrict(district);if(!key)throw new Error('Unsupported district');const d=LIVE_DISTRICTS[key];
  const [w,rain,modis,sentinel]=await Promise.all([weather(d,now,fetcher),nasaRain(d,now,fetcher),vegetation(d,now,fetcher),sentinelVegetation(d,now,fetcher)]);
  // Prefer the more recent quality-screened observation; show both if available.
  const ndvi=sentinel.source==='live'&&(modis.source!=='live'||Date.parse(sentinel.observedAt!)>Date.parse(modis.observedAt!))?sentinel:modis.source==='live'?modis:{...sentinel,note:`Sentinel-2: ${sentinel.note}; MODIS: ${modis.note}`};
  // Prefer the matching recent period; NASA is an explicit alternative if weather rain is missing.
  const rainfall=rain.source==='live'&&(!w.rainfall_mm.observedAt||rain.observedAt===w.rainfall_mm.observedAt)?rain:w.rainfall_mm.source==='live'?w.rainfall_mm:rain;
  return {district:key,state:d.state,coordinates:{lat:d.lat,lon:d.lon},fetchedAt:now.toISOString(),readings:{rainfall_mm:rainfall,temp_c:w.temp_c,soil_moisture:w.soil_moisture,ndvi},wind:w.wind,daily:w.daily,corroboration:{nasaRain:rain,modelRain:w.rainfall_mm},satelliteAlternatives:[sentinel,modis]};
}
/** Equal-weight rule-based screening, not calibrated probabilities or proof of actual loss. */
export function evaluateLiveQuorum(s:Snapshot,event:Peril,acreage=4.5,sumInsured=15700){
  const {rainfall_mm:r,temp_c:t,soil_moisture:m,ndvi:n}=s.readings;
  const wet=event==='flood'||event==='cyclone';
  const rules=[
    {key:'rainfall_analyst',reading:r,match:(v:number)=>wet?v>=100:v<10,rule:wet?'≥100 mm in 7 days':'<10 mm in 7 days'},
    {key:'heatwave_analyst',reading:t,match:(v:number)=>!wet&&v>=40,rule:wet?'Not a flood/cyclone indicator':'≥40°C weekly maximum'},
    {key:'soil_moisture_analyst',reading:m,match:(v:number)=>wet?v>=40:v<15,rule:wet?'≥40% near-surface moisture':'<15% near-surface moisture'},
    {key:'ndvi_analyst',reading:n,match:(v:number)=>v<0.28,rule:'NDVI <0.28 (low greenness; not proof of loss)'},
  ];
  const votes=rules.map(({key,reading,match,rule})=>{const available=reading.source==='live'&&finite(reading.value);const yes=available&&match(reading.value!);return {key,available,yes,agent:{decision:!available?'UNAVAILABLE':yes?'YES — TRIGGER':'NO — HOLD',confidence:yes?100:0,weight:'25%',deliberation:[available?`${reading.value} ${reading.unit} · ${reading.provider} · ${reading.observedAt}`:`${reading.provider}: ${reading.note}`,`Prototype rule: ${rule}`]}};});
  const available=votes.filter(v=>v.available).length,yes=votes.filter(v=>v.yes).length,score=yes*25;
  const primary=event==='heatwave'?votes[1].yes:votes[0].yes;
  const windOk=event!=='cyclone'||(s.wind.source==='live'&&finite(s.wind.value)&&s.wind.value>=63);
  // Local wind and rain cannot identify a tropical cyclone. Never approve cyclone from these proxies.
  const met=available===4&&yes>=3&&primary&&windOk&&event!=='cyclone';
  const review=available<4||event==='cyclone';
  const payout=met?Math.round(acreage*sumInsured*Math.min(1,score/100)*0.5):null;
  return {contract_state:met?'TRIGGERED':review?'FRAUD_REVIEW':'ACTIVE',payout_amount:payout,agent_quorum:{agents:Object.fromEntries(votes.map(v=>[v.key,v.agent])),yes_count:yes,total_agents:4,available_count:available,weighted_confidence:score,confidence_pct:score,quorum_met:met,quorum_rule:'At least 3 of 4 YES (75%), all 4 readings available, primary trigger required; cyclone requires independent event verification'},reason:review?(event==='cyclone'?'Cyclone verification needs an official event track; no automatic decision.':'Missing or unusable data; decision on hold.'):(met?'Prototype screening conditions met.':'Prototype screening conditions not met.'),payout_math:{triggered:met,total_payout_inr:payout??0,explanation:['Illustrative amount only: coverage × affirmative vote share × 50%; not an insurance policy or actual payout.']}};
}
