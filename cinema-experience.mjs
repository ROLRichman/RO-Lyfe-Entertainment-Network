export const previews=[
  {
    "title": "Avengers: Doomsday",
    "year": 2026,
    "date": "2026-12-18",
    "video": "Wb8Tq_HD4E8",
    "studio": "Marvel Entertainment",
    "watch": "https://www.justwatch.com/us/movie/avengers-the-kang-dynasty"
  },
  {
    "title": "Dune: Part Three",
    "year": 2026,
    "date": "2026-12-18",
    "video": "uJqaGLmZpGo",
    "studio": "Warner Bros.",
    "watch": "https://www.justwatch.com/us/movie/dune-part-three"
  },
  {
    "title": "Spider-Man: Beyond the Spider-Verse",
    "year": 2027,
    "date": "2027-06-18",
    "video": "pDFKv81BxFU",
    "studio": "Sony Pictures Entertainment",
    "watch": "https://www.justwatch.com/us/movie/spider-man-beyond-the-spider-verse"
  },
  {
    "title": "Shrek 5",
    "year": 2027,
    "date": "2027-06-30",
    "video": "Swiz1XyfhcI",
    "studio": "Universal Pictures",
    "watch": "https://www.justwatch.com/us/movie/shrek-5"
  }
];
const titleKey=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,"");
export function findPreview(t){return t.type==="movie"?previews.find(p=>p.year===Number(t.year)&&titleKey(p.title)===titleKey(t.title)):undefined;}
export function viewingLink(t){const p=findPreview(t);return p?.watch|| (t.type==="movie"&&titleKey(t.title)==="thelegendofzelda"&&Number(t.year)===2027?"https://www.justwatch.com/us/movie/the-legend-of-zelda":"https://www.justwatch.com/us/search?q="+encodeURIComponent(t.title));}
export function previewButton(p){const b=document.createElement("button");b.type="button";b.className="cinema-action cinema-primary";b.textContent="▶ Official preview";b.addEventListener("click",()=>openPreview(p));return b;}
export function openPreview(p){if(!previews.includes(p))return;document.getElementById("playerClose")?.click();document.getElementById("radioStop")?.click();const d=document.getElementById("cinemaPreview"),slot=document.getElementById("cinemaPreviewMount");if(d.open)d.close();slot.replaceChildren();document.getElementById("cinemaPreviewTitle").textContent=p.title+" · Official trailer";document.getElementById("cinemaPreviewSource").textContent=p.studio+" · Trailer only, not the full movie";document.getElementById("cinemaPreviewExternal").href="https://www.youtube.com/watch?v="+p.video;const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+p.video+"?playsinline=1&rel=0";frame.title=p.title+" official trailer";frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";slot.append(frame);d.showModal();}
function init(){const dialog=document.getElementById("cinemaPreview");document.getElementById("cinemaPreviewClose").onclick=()=>dialog.close();dialog.addEventListener("close",()=>document.getElementById("cinemaPreviewMount").replaceChildren());const rail=document.getElementById("cinemaPreviewRail");for(const p of previews){const card=document.createElement("article");card.className="cinema-preview-card";const img=document.createElement("img");img.src="https://i.ytimg.com/vi/"+p.video+"/hqdefault.jpg";img.alt=p.title+" official trailer thumbnail";img.loading="lazy";img.onerror=()=>img.hidden=true;const title=document.createElement("h3");title.textContent=p.title;const date=document.createElement("p");date.textContent=p.date+" · "+p.studio;card.append(img,title,date,previewButton(p));rail.append(card);}const slot=document.getElementById("radioMount");const start=document.getElementById("radioStart"),stop=document.getElementById("radioStop");function closeRadio(){slot.replaceChildren();start.disabled=false;stop.disabled=true;}stop.onclick=closeRadio;start.onclick=()=>{document.getElementById("playerClose")?.click();if(dialog.open)dialog.close();const iframe=document.createElement("iframe");iframe.src="https://rolrichman.github.io/rolyfe-just-listening/";iframe.title="RO’Lyfe JUST LISTENING radio";iframe.loading="lazy";slot.replaceChildren(iframe);start.disabled=true;stop.disabled=false;};const mount=document.getElementById("playerMount");new MutationObserver(()=>{if(mount.childElementCount)closeRadio();}).observe(mount,{childList:true});document.getElementById("cinemaRadio").addEventListener("toggle",e=>{if(!e.target.open)closeRadio();});}
if(typeof document!=="undefined")init();
