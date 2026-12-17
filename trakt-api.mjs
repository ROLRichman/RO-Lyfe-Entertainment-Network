/* RO'Lyfe Trakt development configuration. Public OAuth identifier, not a secret. */
export const CLIENT_ID = "t-y5BFTymRszRwmillzYcinm59sHAn0RJBkTagISLz0";
export const REDIRECT_URI = "https://rolrichman.github.io/RO-Lyfe-Entertainment-Network/trakt-callback.html";
export const API = "https://api.trakt.tv";
export const AUTH = "https://auth.trakt.tv";
const cache = new Map();
export async function getTrakt(path, params={}, {signal,token,object=false}={}) {
  if (!/^\/(movies|shows|search|calendars|sync)\//.test(path) || path.includes("..")) throw Error("Invalid API route");
  const url=new URL(API+path);
  Object.entries(params).forEach(([k,v])=>{if(v!=="" && v!=null)url.searchParams.set(k,String(v));});
  const key=url.href, now=Date.now();
  if(!token && cache.has(key)){const entry=cache.get(key);if(now-entry.at<900000)return entry.data;cache.delete(key);}
  const headers={"Content-Type":"application/json","trakt-api-key":CLIENT_ID,"trakt-api-version":"2"};
  if(token)headers.Authorization="Bearer "+token;
  const response=await fetch(url,{headers,signal,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
  if(!response.ok)throw Error(response.status===429?"Trakt rate limit reached. Try again later.":response.status===403?"Trakt denied access. Check development registration and endpoint permissions.":response.status===401?"Trakt authorization required or expired.":"Trakt request failed ("+response.status+").");
  const data=await response.json();
  if(object?(!data||typeof data!=="object"||Array.isArray(data)):!Array.isArray(data))throw Error("Unexpected Trakt response.");
  if(!token){if(cache.size>=24)cache.delete(cache.keys().next().value);cache.set(key,{at:now,data});}
  return data;
}
export function normalizeTrakt(row,type){
  const item=row?.[type]||row;
  const id=item?.ids?.trakt;
  if(!Number.isSafeInteger(id)||id<1||typeof item.title!=="string")return null;
  return {id,type,title:item.title,year:item.year||"",date:row.released||item.released||item.first_aired||"",genres:Array.isArray(item.genres)?item.genres:[],language:item.language||"",rating:typeof item.rating==="number"?item.rating:null,overview:typeof item.overview==="string"?item.overview:"",slug:typeof item.ids.slug==="string"?item.ids.slug:"",poster:posterReference(item),imdb:typeof item.ids.imdb==="string"&&/^tt\d+$/.test(item.ids.imdb)?item.ids.imdb:"",tvdb:Number.isSafeInteger(item.ids.tvdb)?item.ids.tvdb:null,votes:Number.isSafeInteger(item.votes)?item.votes:null};
}
export function uniqueTitles(rows,type){const result=new Map();for(const r of rows){const item=normalizeTrakt(r,type);if(item&&!result.has(item.id))result.set(item.id,item);}return [...result.values()];}
export function calendarStart(mode,days,now=new Date()){
  const start=new Date(now);if(mode==="recent")start.setUTCDate(start.getUTCDate()-days+1);return start.toISOString().slice(0,10);
}

export function posterReference(item){const p=item?.images?.poster;return typeof p==="string"?p:Array.isArray(p)?p.find(x=>typeof x==="string")||"":"";}
export async function getPosterReference(type,id,signal){if(!["movie","show"].includes(type)||!Number.isSafeInteger(id)||id<1)throw Error("Invalid media ID");const path="/"+(type==="movie"?"movies":"shows")+"/"+id;let data=await getTrakt(path,{extended:"full,images"},{signal,object:true});let poster=posterReference(data);if(!poster){data=await getTrakt(path,{extended:"images"},{signal,object:true});poster=posterReference(data);}return poster;}
