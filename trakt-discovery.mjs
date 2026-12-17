import {getTrakt,uniqueTitles,calendarStart} from "./trakt-api.mjs";
import {findPreview,previewButton,viewingLink} from "./cinema-experience.mjs";
const $=id=>document.getElementById(id);
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const link=(text,url)=>{const a=el("a",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
let page=1, request, results=[], busy=false;
const status=$("traktStatus"), grid=$("traktResults"), form=$("traktForm");
let posterObserver,objectUrls=new Set(),renderId=0;
async function cachedPoster(raw){
 if(!raw||!window.caches)return null;
 let url;try{url=new URL(raw.startsWith("https://")?raw:"https://"+raw);}catch{return null;}
 if(url.protocol!=="https:"||url.hostname!=="walter-r2.trakt.tv"||url.username||url.password||url.port||!/^\/images\/(movies|shows)\//.test(url.pathname))return null;
 const store=await caches.open("rol-trakt-art-v1");let response=await store.match(url.href);
 if(response&&Date.now()-Number(response.headers.get("x-rol-cached-at"))>7*86400000){await store.delete(url.href);response=null;}
 if(!response){const res=await fetch(url.href,{mode:"cors",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(8000)});if(!res.ok||!res.headers.get("content-type")?.startsWith("image/"))return null;const blob=await res.blob();if(blob.size>2500000)return null;response=new Response(blob,{headers:{"content-type":blob.type,"x-rol-cached-at":String(Date.now())}});await store.put(url.href,response.clone());const keys=await store.keys();for(const key of keys.slice(0,Math.max(0,keys.length-48)))await store.delete(key);}
 return response.blob();
}
function render(){
  const id=++renderId;posterObserver?.disconnect();for(const url of objectUrls)URL.revokeObjectURL(url);objectUrls.clear();grid.replaceChildren();
  posterObserver=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{if(id!==renderId)return;for(const e of entries){if(!e.isIntersecting)continue;posterObserver.unobserve(e.target);const box=e.target;cachedPoster(box.dataset.poster).then(blob=>{if(!blob||id!==renderId||!box.isConnected)return;const url=URL.createObjectURL(blob);objectUrls.add(url);const img=el("img");img.alt="";img.src=url;box.replaceChildren(img);}).catch(()=>{});}}, {rootMargin:"120px"}):null;
  for(const t of results){
    const article=el("article");article.className="rol-trakt-card";
    const art=el("div",t.title);art.className="cinema-title-art";art.dataset.poster=t.poster||"";article.append(art);if(t.poster)posterObserver?.observe(art);
    article.append(el("h3",t.title),el("p",[t.year,t.date,t.rating===null?"":"Trakt "+t.rating.toFixed(1)+"/10",t.language].filter(Boolean).join(" · ")),el("p",t.genres.join(" · ")));
    if(t.overview){const detail=el("details");detail.className="cinema-description";detail.append(el("summary","Synopsis"),el("p",t.overview));article.append(detail);}
    article.append(el("p",t.date&&t.date.slice(0,10)>new Date().toISOString().slice(0,10)?"Coming soon · streaming not confirmed":"Discovery · streaming availability not confirmed"));
    const actions=el("div");actions.className="links";
    const p=findPreview(t);if(p)actions.append(previewButton(p));
    const watch=link("↗ Where to watch",viewingLink(t)),info=link("ⓘ Movie details","https://trakt.tv/"+(t.type==="movie"?"movies":"shows")+"/"+encodeURIComponent(t.slug||t.id));watch.className="cinema-action cinema-primary";info.className="cinema-action";actions.append(watch,info);
    article.append(actions);grid.append(article);
  }
}
function controls(){const calendar=["recent","upcoming"].includes($("traktMode").value);$("traktDays").disabled=!calendar;$("traktMedia").disabled=calendar;$("traktQuery").disabled=$("traktMode").value!=="search";$("traktPrevious").disabled=busy||calendar||page<=1;$("traktNext").disabled=busy||calendar||results.length<20;}
async function load(){
  request?.abort();const current=new AbortController();request=current;busy=true;results=[];render();controls();status.textContent="Loading Trakt discovery…";
  const timeout=setTimeout(()=>current.abort(),15000);
  try{
    const mode=$("traktMode").value, calendar=["recent","upcoming"].includes(mode),type=calendar?"movie":$("traktMedia").value;
    const params={extended:"full",years:$("traktYear").value.trim(),genres:$("traktGenre").value,languages:$("traktLanguage").value,ratings:$("traktRating").value};
    if(params.years&&!/^\d{4}(-\d{4})?$/.test(params.years))throw Error("Enter a four-digit year or range (for example 2024-2026).");
    const q=$("traktQuery").value.trim();
    let rows;
    if(calendar){const days=Number($("traktDays").value);rows=await getTrakt("/calendars/all/movies/"+calendarStart(mode,days)+"/"+days,params,{signal:current.signal});}
    else if(mode==="search"){if(!q)throw Error("Enter a movie or TV title.");rows=await getTrakt("/search/"+type,{...params,query:q,page,limit:20},{signal:current.signal});}
    else{rows=await getTrakt("/"+(type==="movie"?"movies":"shows")+"/"+mode,{...params,page,limit:20},{signal:current.signal});}
    if(request!==current)return;
    results=uniqueTitles(rows,type);
    if(calendar)results.sort((a,b)=>mode==="recent"?b.date.localeCompare(a.date):a.date.localeCompare(b.date));
    render();status.textContent=results.length?results.length+" titles · "+(calendar?"release calendar (UTC; dates can change)":"page "+page):"No matching titles. Try a different filter.";
  }catch(e){if(request===current)status.textContent=e.name==="AbortError"?"Trakt request timed out. Try again.":e.message||"Trakt unavailable. Try again.";}
  finally{clearTimeout(timeout);if(request===current){busy=false;controls();}}
}
form.addEventListener("submit",e=>{e.preventDefault();page=1;load();});
$("traktMode").addEventListener("change",()=>{request?.abort();request=null;busy=false;page=1;results=[];render();status.textContent="Select filters and press Discover.";controls();});
$("traktPrevious").addEventListener("click",()=>{if(page>1&&!busy){page--;load();}});
$("traktNext").addEventListener("click",()=>{if(!busy){page++;load();}});
controls();

for(const b of document.querySelectorAll("[data-cinema-mode]"))b.addEventListener("click",()=>{form.reset();$("traktMode").value=b.dataset.cinemaMode;$("traktYear").value=b.dataset.cinemaYear||"";if(b.dataset.cinemaDays)$("traktDays").value=b.dataset.cinemaDays;page=1;load();});
$("traktMode").value="anticipated";controls();load();
