import {CLIENT_ID,REDIRECT_URI,AUTH,getTrakt,uniqueTitles} from "./trakt-api.mjs";
const $=id=>document.getElementById(id),stateKey="rol-trakt-pkce-v1";
let token=null,expires=0,generation=0,activeRequest;
const PAGE_SIZE=50;
let page=1,feed=null,busy=false,hasNext=false;
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const b64url=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const status=$("status");
function controls(){const ok=!!token&&Date.now()<expires;$("connect").disabled=ok;$("clear").disabled=!token;for(const id of ["watchlist","history","mediaType"])$(id).disabled=!ok||busy;$("previous").disabled=!ok||busy||!feed||page<=1;$("next").disabled=!ok||busy||!feed||!hasNext;$("pageNumber").textContent=feed?"Page "+page:"";}
function clear(){token=null;expires=0;page=1;feed=null;busy=false;hasNext=false;generation++;activeRequest?.abort();activeRequest=null;$("results").replaceChildren();try{sessionStorage.removeItem(stateKey)}catch{}controls();}
$("clear").onclick=()=>{clear();status.textContent="Local session ended. To revoke app access at Trakt, use your Trakt account settings.";};
$("connect").onclick=async()=>{
  if(location.origin+location.pathname!==REDIRECT_URI){status.textContent="Sign-in is only available at the registered HTTPS callback.";return;}
  if(!crypto.subtle||!window.isSecureContext){status.textContent="Secure browser context required.";return;}
  $("connect").disabled=true;
  try{const verifier=b64url(bytes(48)),state=b64url(bytes(32)),challenge=b64url(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))));
    sessionStorage.setItem(stateKey,JSON.stringify({verifier,state,created:Date.now()}));
    const url=new URL(AUTH+"/oauth/authorize");url.search=new URLSearchParams({response_type:"code",client_id:CLIENT_ID,redirect_uri:REDIRECT_URI,state,code_challenge:challenge,code_challenge_method:"S256"});location.assign(url.href);
  }catch{clear();status.textContent="Unable to start secure sign-in. Check browser storage and try again.";}
};
async function finish(){
  const q=new URLSearchParams(location.search);
  if(!q.has("code")&&!q.has("error"))return;
  const code=q.get("code"),state=q.get("state");
  history.replaceState(null,"",location.pathname);
  let saved;try{saved=JSON.parse(sessionStorage.getItem(stateKey)||"null");sessionStorage.removeItem(stateKey);}catch{}
  if(location.origin+location.pathname!==REDIRECT_URI||!code||!state||!saved||saved.state!==state||typeof saved.verifier!=="string"||!Number.isFinite(saved.created)||Date.now()-saved.created>600000||Date.now()<saved.created){clear();status.textContent="Sign-in canceled, expired, or invalid. Start again.";return;}
  $("connect").disabled=true;status.textContent="Completing secure authorization…";
  try{const r=await fetch(AUTH+"/oauth/token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({grant_type:"authorization_code",client_id:CLIENT_ID,redirect_uri:REDIRECT_URI,code,code_verifier:saved.verifier}),credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error("Token exchange rejected");const data=await r.json();
    if(typeof data.access_token!=="string"||!Number.isFinite(data.expires_in)||data.expires_in<=0)throw Error("Invalid token response");
    token=data.access_token;expires=Date.now()+data.expires_in*1000;status.textContent="Connected for this page session. Choose what you want to read.";controls();
  }catch{clear();status.textContent="Sign-in exchange failed. Check registered redirect URI and browser/API access.";}
}
async function read(kind,requestedPage=1){
  if(!token||Date.now()>=expires){clear();status.textContent="Session expired. Connect again.";return;}
  const type=$("mediaType").value==="show"?"show":"movie";
  const path=kind==="watchlist"?"/sync/watchlist/"+(type==="show"?"shows":"movies"):"/sync/history/"+(type==="show"?"episodes":"movies");
  const id=++generation;activeRequest?.abort();activeRequest=new AbortController();const controller=activeRequest;
  const timer=setTimeout(()=>controller.abort(),15000);busy=true;status.textContent="Loading your data…";controls();
  try{
    const rows=await getTrakt(path,{page:requestedPage,limit:PAGE_SIZE},{token,signal:controller.signal});if(id!==generation)return;
    const items=uniqueTitles(rows,type);
    page=requestedPage;feed=kind;hasNext=rows.length===PAGE_SIZE;
    $("results").replaceChildren();
    for(const item of items){
      const li=document.createElement("li");li.textContent=item.title+" ("+(item.year||"year unknown")+")";
      $("results").append(li);
    }
    status.textContent=items.length?items.length+" unique "+(type==="show"?"TV show":"movie")+" titles on this page. "+(kind==="history"?"Repeated viewings are grouped per page.":""):(page===1?"No titles returned.":"No more titles on this page. Use Previous to return.");
  }catch(e){if(id===generation){feed=null;page=1;hasNext=false;$("results").replaceChildren();status.textContent=e.message||"Unable to read account data.";}}
  finally{clearTimeout(timer);if(id===generation){busy=false;controls();}}
}
$("watchlist").onclick=()=>read("watchlist");
$("history").onclick=()=>read("history");
$("previous").onclick=()=>{if(feed&&page>1&&!busy)read(feed,page-1);};
$("next").onclick=()=>{if(feed&&hasNext&&!busy)read(feed,page+1);};
$("mediaType").onchange=()=>{feed=null;page=1;hasNext=false;$("results").replaceChildren();status.textContent="Choose Watchlist or Viewing history.";controls();};
controls();finish();
