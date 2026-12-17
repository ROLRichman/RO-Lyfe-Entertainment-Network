import {getTrakt,uniqueTitles,calendarStart} from "./trakt-api.mjs";
const $=id=>document.getElementById(id);
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const link=(text,url)=>{const a=el("a",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
let page=1, request, results=[], busy=false;
const status=$("traktStatus"), grid=$("traktResults"), form=$("traktForm");
function render(){
  grid.replaceChildren();
  for(const t of results){
    const article=el("article");article.className="rol-trakt-card";
    article.append(el("h3",t.title),el("p",[t.year,t.date,t.rating===null?"":"Trakt "+t.rating.toFixed(1)+"/10",t.language].filter(Boolean).join(" · ")),el("p",t.genres.join(" · ")),el("p",t.overview.slice(0,250)),el("p","Discovery only — playback not verified"));
    const actions=el("div");actions.className="links";
    actions.append(link("Trakt details","https://trakt.tv/"+(t.type==="movie"?"movies":"shows")+"/"+encodeURIComponent(t.slug||t.id)),link("Find authorized viewing options","https://www.justwatch.com/us/search?q="+encodeURIComponent(t.title)));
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
