import {getTrakt,uniqueTitles,calendarStart,getPosterReference} from "./trakt-api.mjs?v=20261217-3";
import {findPreview,previewButton,viewingLink,matchesMedia,mediaOptions,thumbnail} from "./cinema-experience.mjs?v=20261217-3";
const $=id=>document.getElementById(id);
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const link=(text,url)=>{const a=el("a",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
let page=1, request, results=[], busy=false;
const status=$("traktStatus"), grid=$("traktResults"), form=$("traktForm");
let posterObserver,objectUrls=new Set(),renderId=0,artController=new AbortController(),artQueue=[],artActive=0;
const artStatus=$("traktArtStatus"),artSize=$("traktPosterSize");
let counts={ready:0,preview:0,missing:0,failed:0};
function reportArt(){if(artStatus)artStatus.textContent=results.length?counts.ready+" of "+results.length+" posters loaded"+(counts.preview?" · "+counts.preview+" video thumbnails":"")+(counts.missing?" · "+counts.missing+" unavailable":"")+(counts.failed?" · "+counts.failed+" could not load":""):"";}
function validPoster(raw){
 if(typeof raw!=="string"||!raw)return null;
 let url;try{url=new URL(raw.startsWith("//")?"https:"+raw:raw.includes("://")?raw:"https://"+raw);}catch{return null;}
 if(url.protocol!=="https:"||!["walter-r2.trakt.tv","media.trakt.tv"].includes(url.hostname)||url.username||url.password||url.port||!/^\/images\/(movies|shows)\//.test(url.pathname))return null;
 return url;
}
async function withTimeout(signal,fn){const c=new AbortController();const cancel=()=>c.abort();if(signal.aborted)c.abort();else signal.addEventListener("abort",cancel,{once:true});const timer=setTimeout(cancel,10000);try{return await fn(c.signal);}finally{clearTimeout(timer);signal.removeEventListener("abort",cancel);}}
async function cachedPoster(raw,signal){
 const url=validPoster(raw);if(!url)return null;
 if(!window.caches)throw Error("Artwork cache unavailable");
 const store=await caches.open("rol-trakt-art-v1");let response=await store.match(url.href);
 if(response&&Date.now()-Number(response.headers.get("x-rol-cached-at"))>7*86400000){await store.delete(url.href);response=null;}
 if(!response){const blob=await withTimeout(signal,async s=>{const res=await fetch(url.href,{mode:"cors",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:s});if(!res.ok||!res.headers.get("content-type")?.startsWith("image/"))throw Error("Artwork request failed");return res.blob();});if(blob.size>2500000||!blob.size)throw Error("Artwork size rejected");response=new Response(blob,{headers:{"content-type":blob.type,"x-rol-cached-at":String(Date.now())}});await store.put(url.href,response.clone());const keys=await store.keys();for(const key of keys.slice(0,Math.max(0,keys.length-48)))await store.delete(key);}
 return response.blob();
}
function videoArt(box,t,current){const p=matchesMedia(t)[0];if(!p)return false;const img=el("img");img.alt=t.title+" video thumbnail (not theatrical poster)";img.onload=()=>{if(current()){counts.preview++;box.dataset.artState="preview";reportArt();}};img.onerror=()=>{if(current()){img.remove();counts.failed++;box.dataset.artState="failed";reportArt();}};box.append(img);img.src=thumbnail(p);return true;}
function pumpArt(){while(artActive<3&&artQueue.length){const job=artQueue.shift();artActive++;loadArt(job).finally(()=>{artActive--;pumpArt();});}}
async function loadArt({box,t,id,signal}){
 const current=()=>id===renderId&&box.isConnected&&!signal.aborted;
 try{let raw=t.poster;if(!validPoster(raw))raw=await withTimeout(signal,s=>getPosterReference(t.type,t.id,s));if(!current())return;
 const blob=await cachedPoster(raw,signal);if(!current())return;
 if(!blob){if(videoArt(box,t,current))return;counts.missing++;box.dataset.artState="missing";return;}
 const url=URL.createObjectURL(blob);objectUrls.add(url);
 const img=el("img");img.alt=t.title+" poster";img.decoding="async";
 img.onload=()=>{if(current()){counts.ready++;box.dataset.artState="ready";reportArt();}};
 img.onerror=()=>{if(current()){img.remove();if(!videoArt(box,t,current)){counts.failed++;box.dataset.artState="failed";}reportArt();}};
 box.append(img);img.src=url;
 }catch(e){if(current()&&!videoArt(box,t,current)){counts.failed++;box.dataset.artState="failed";}}finally{if(current())reportArt();}
}
function render(){
 const id=++renderId;artController.abort();artController=new AbortController();artQueue=[];counts={ready:0,preview:0,missing:0,failed:0};posterObserver?.disconnect();for(const url of objectUrls)URL.revokeObjectURL(url);objectUrls.clear();grid.replaceChildren();reportArt();
 const schedule=(box,t)=>{artQueue.push({box,t,id,signal:artController.signal});pumpArt();};
 const media=new WeakMap();
 posterObserver=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{if(id!==renderId)return;for(const e of entries){if(!e.isIntersecting)continue;posterObserver.unobserve(e.target);schedule(e.target,media.get(e.target));}}, {rootMargin:"240px"}):null;
  for(const t of results){
    const article=el("article");article.className="rol-trakt-card";
    const art=el("div",t.title);art.className="cinema-title-art";art.dataset.artState="loading";article.append(art);media.set(art,t);
    article.append(el("h3",t.title));const rating=el("p",t.rating===null?"Not rated":"★ "+t.rating.toFixed(1)+"/10"+(t.votes?" · "+t.votes.toLocaleString()+" votes":""));rating.className="cinema-rating";article.append(rating,el("p",[t.year,t.date,t.language].filter(Boolean).join(" · ")),el("p",t.genres.join(" · ")));
    if(t.overview){const detail=el("details");detail.className="cinema-description";detail.append(el("summary","Synopsis"),el("p",t.overview));article.append(detail);}
    article.append(el("p",t.date&&t.date.slice(0,10)>new Date().toISOString().slice(0,10)?"Coming soon · streaming not confirmed":"Discovery · streaming availability not confirmed"));
    const actions=el("div");actions.className="links";
    const matched=matchesMedia(t);for(const p of matched.slice(0,2))actions.append(previewButton(p));const choose=el("button","▶ Watch & trailer options");choose.type="button";choose.className="cinema-action";choose.onclick=()=>mediaOptions(t);actions.append(choose);
    const watch=link("↗ Where to watch",viewingLink(t)),info=link("ⓘ Movie details","https://trakt.tv/"+(t.type==="movie"?"movies":"shows")+"/"+encodeURIComponent(t.slug||t.id));watch.className="cinema-action cinema-primary";info.className="cinema-action";actions.append(watch,info);
    article.append(actions);grid.append(article);if(posterObserver)posterObserver.observe(art);else schedule(art,t);
  }
}
function controls(){const calendar=["recent","upcoming"].includes($("traktMode").value);$("traktDays").disabled=!calendar;$("traktMedia").disabled=calendar;$("traktQuery").disabled=$("traktMode").value!=="search";$("traktPrevious").disabled=busy||calendar||page<=1;$("traktNext").disabled=busy||calendar||results.length<20;}
async function load(){
  request?.abort();const current=new AbortController();request=current;busy=true;results=[];render();controls();status.textContent="Loading Trakt discovery…";
  const timeout=setTimeout(()=>current.abort(),15000);
  try{
    const mode=$("traktMode").value, calendar=["recent","upcoming"].includes(mode),type=calendar?"movie":$("traktMedia").value;
    const params={extended:"full,images",years:$("traktYear").value.trim(),genres:$("traktGenre").value,languages:$("traktLanguage").value,ratings:$("traktRating").value};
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

for(const b of document.querySelectorAll("[data-cinema-mode]"))b.addEventListener("click",()=>{form.reset();$("traktMode").value=b.dataset.cinemaMode;$("traktYear").value=b.dataset.cinemaYear||"";if(b.dataset.cinemaDays)$("traktDays").value=b.dataset.cinemaDays;if(b.dataset.cinemaMedia)$("traktMedia").value=b.dataset.cinemaMedia;page=1;load();});
$("traktMode").value="anticipated";controls();load();

if(artSize){const applySize=()=>{grid.dataset.posterSize=artSize.value;try{localStorage.setItem("rol-cinema-poster-size",artSize.value);}catch{}};try{const saved=localStorage.getItem("rol-cinema-poster-size");if(["small","normal","large"].includes(saved))artSize.value=saved;}catch{}artSize.addEventListener("change",applySize);applySize();}
