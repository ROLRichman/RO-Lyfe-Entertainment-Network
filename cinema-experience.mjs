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
export const library=[
  {
    "title": "A Storybook Christmas",
    "year": 2019,
    "video": "lV1nW_BwoVE",
    "studio": "FilmRise Movies",
    "kind": "film",
    "media": "movie"
  },
  {
    "title": "Run",
    "year": 2013,
    "video": "FPD1LCR-Ugc",
    "studio": "FilmRise Movies",
    "kind": "film",
    "media": "movie"
  },
  {
    "title": "A Song for Christmas",
    "year": 2017,
    "video": "iUmhSUMZDgY",
    "studio": "FilmRise Movies",
    "kind": "film",
    "media": "movie"
  },
  {
    "title": "The Rifleman",
    "year": 1958,
    "episode": "S1 E12",
    "video": "SIOt0AuP474",
    "studio": "FilmRise Television",
    "kind": "episode",
    "media": "show"
  },
  {
    "title": "The Rifleman",
    "year": 1958,
    "episode": "S1 E28 · The Challenge",
    "video": "1sPXjVRRRkw",
    "studio": "FilmRise Television",
    "kind": "episode",
    "media": "show"
  },
  {
    "title": "Sherlock Hound",
    "year": 1984,
    "episode": "E1 · A Small Client · English dub",
    "video": "hRQSoaSZWpQ",
    "studio": "TMS Entertainment",
    "kind": "episode",
    "media": "anime"
  },
  {
    "title": "Stranger Things",
    "year": 2016,
    "episode": "Season 5",
    "video": "PssKpzB0Ah0",
    "studio": "Netflix",
    "kind": "trailer",
    "media": "show"
  }
];
library.push({title:"Lupin the 3rd Part 4",year:2015,video:"Pzi0mSDfy0g",studio:"TMS Entertainment",kind:"trailer",media:"anime"});
const titleKey=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,"");
export function matchesMedia(t){const name=titleKey(t.title||t.name),year=Number(t.year);return [...previews,...library].filter(p=>titleKey(p.title)===name&&(Number(p.year)===year&&year>0)&&((p.media||"movie")==="movie"?t.type==="movie":t.type==="show"));}
export function findPreview(t){return matchesMedia(t).find(p=>!p.kind||p.kind==="trailer");}
export function viewingLink(t){const p=findPreview(t);return p?.watch|| (t.type==="movie"&&titleKey(t.title)==="thelegendofzelda"&&Number(t.year)===2027?"https://www.justwatch.com/us/movie/the-legend-of-zelda":"https://www.justwatch.com/us/search?q="+encodeURIComponent(t.title||t.name));}
const kindLabel=p=>p.kind==="film"?"Full movie":p.kind==="episode"?"Full episode":"Trailer";
export function thumbnail(p){return "https://i.ytimg.com/vi/"+p.video+"/hqdefault.jpg";}
export function previewButton(p){const b=document.createElement("button");b.type="button";b.className="cinema-action cinema-primary";b.textContent=p.kind==="film"?"▶ Watch here · movie":p.kind==="episode"?"▶ Watch here · episode":"▶ Watch trailer";b.addEventListener("click",()=>openPreview(p));return b;}
export function openPreview(p){if(![...previews,...library].includes(p))return;document.getElementById("playerClose")?.click();document.getElementById("radioStop")?.click();if(document.getElementById("detail")?.open)document.getElementById("detail").close();const d=document.getElementById("cinemaPreview"),slot=document.getElementById("cinemaPreviewMount");slot.replaceChildren();document.getElementById("cinemaPreviewTitle").textContent=p.title+" · "+kindLabel(p)+(p.episode?" · "+p.episode:"");document.getElementById("cinemaPreviewSource").textContent=p.studio+" · "+kindLabel(p)+" · Provider-hosted video; ads and regional restrictions may apply.";document.getElementById("cinemaPreviewExternal").href="https://www.youtube.com/watch?v="+p.video;document.getElementById("cinemaPreviewExternal").textContent="↗ Open official YouTube player";const frame=document.createElement("iframe");frame.src="https://www.youtube-nocookie.com/embed/"+p.video+"?playsinline=1&rel=0";frame.title=p.title+" "+kindLabel(p);frame.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";slot.append(frame);if(!d.open)d.showModal();}
export function mediaOptions(t){const d=document.getElementById("cinemaPreview"),slot=document.getElementById("cinemaPreviewMount");document.getElementById("playerClose")?.click();document.getElementById("radioStop")?.click();if(document.getElementById("detail")?.open)document.getElementById("detail").close();slot.replaceChildren();document.getElementById("cinemaPreviewTitle").textContent=t.title||t.name;document.getElementById("cinemaPreviewSource").textContent="Choose a verified source. Full playback is available only for listed videos; other titles require their streaming provider.";const ext=document.getElementById("cinemaPreviewExternal");ext.href="https://www.youtube.com/results?search_query="+encodeURIComponent((t.title||t.name)+" official trailer");ext.textContent="↗ Search official trailers on YouTube";for(const p of matchesMedia(t)){const row=document.createElement("div");row.className="cinema-option-row";const img=document.createElement("img");img.src=thumbnail(p);img.alt="";const label=document.createElement("span");label.textContent=kindLabel(p)+(p.episode?" · "+p.episode:"")+" · "+p.studio;row.append(img,label,previewButton(p));slot.append(row);}const a=document.createElement("a");a.className="cinema-action";a.href=viewingLink(t);a.target="_blank";a.rel="noopener noreferrer";a.textContent="↗ Check streaming providers";slot.append(a);if(!d.open)d.showModal();}
function libraryCard(p){const a=document.createElement("article");a.className="cinema-preview-card";const img=document.createElement("img");img.src=thumbnail(p);img.alt=p.title+" video thumbnail";img.loading="lazy";img.onerror=()=>img.hidden=true;const h=document.createElement("h3");h.textContent=p.title;const meta=document.createElement("p");meta.textContent=[kindLabel(p),p.episode,p.studio].filter(Boolean).join(" · ");a.append(img,h,meta,previewButton(p));return a;}
function init(){document.getElementById("cinemaMovieLibrary").replaceChildren(...library.filter(p=>p.kind==="film").map(libraryCard));document.getElementById("cinemaTvLibrary").replaceChildren(...library.filter(p=>p.kind==="episode").map(libraryCard));document.getElementById("cinemaTvTrailers").replaceChildren(...library.filter(p=>p.kind==="trailer").map(libraryCard));document.addEventListener("rol-media-options",e=>mediaOptions(e.detail));const dialog=document.getElementById("cinemaPreview");document.getElementById("cinemaPreviewClose").onclick=()=>dialog.close();dialog.addEventListener("close",()=>document.getElementById("cinemaPreviewMount").replaceChildren());const rail=document.getElementById("cinemaPreviewRail");for(const p of previews){const card=document.createElement("article");card.className="cinema-preview-card";const img=document.createElement("img");img.src="https://i.ytimg.com/vi/"+p.video+"/hqdefault.jpg";img.alt=p.title+" official trailer thumbnail";img.loading="lazy";img.onerror=()=>img.hidden=true;const title=document.createElement("h3");title.textContent=p.title;const date=document.createElement("p");date.textContent=p.date+" · "+p.studio;card.append(img,title,date,previewButton(p));rail.append(card);}const slot=document.getElementById("radioMount");const start=document.getElementById("radioStart"),stop=document.getElementById("radioStop");function closeRadio(){slot.replaceChildren();start.disabled=false;stop.disabled=true;}stop.onclick=closeRadio;start.onclick=()=>{document.getElementById("playerClose")?.click();if(dialog.open)dialog.close();const iframe=document.createElement("iframe");iframe.src="https://rolrichman.github.io/rolyfe-just-listening/";iframe.title="RO’Lyfe JUST LISTENING radio";iframe.loading="lazy";slot.replaceChildren(iframe);start.disabled=true;stop.disabled=false;};const mount=document.getElementById("playerMount");new MutationObserver(()=>{if(mount.childElementCount)closeRadio();}).observe(mount,{childList:true});document.getElementById("cinemaRadio").addEventListener("toggle",e=>{if(!e.target.open)closeRadio();});}
if(typeof document!=="undefined")init();
