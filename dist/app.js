import {CUISINES,DIETS,MEALS,SPICES,PANTRY,AI_PROMPT,uid,str,normalizeRecipe,parseAI,parsePlain,parseIngredient,ingredientKey,formatQuantity,scaleIngredient,matchRecipe,BLANK_FILTERS,filterRecipes,SAMPLE_RECIPES} from './core.mjs';

const $=(s,scope=document)=>scope.querySelector(s);
const $$=(s,scope=document)=>Array.from(scope.querySelectorAll(s));
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICONS={
 book:'<path d="M4 19V5a2 2 0 0 1 2-2h7a3 3 0 0 1 3 3v15H6a2 2 0 0 1-2-2Zm0 0a2 2 0 0 1 2-2h10M16 7h3v14h-3"/>',
 chef:'<path d="M6 13.5a4.5 4.5 0 0 1 .7-8.2A5.2 5.2 0 0 1 16.9 5a4.5 4.5 0 0 1 1.1 8.5V20H6Z"/><path d="M6 16h12M9 13v3m6-3v3"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 minus:'<path d="M5 12h14"/>',
 heart:'<path d="M20.8 8.6a5 5 0 0 1-1.5 3.6L12 19.5l-7.3-7.3a5.1 5.1 0 1 1 7.3-7.1 5.1 5.1 0 0 1 8.8 3.5Z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 4v2"/>',
 flame:'<path d="M12 3c1 4-4 5-4 9 0 1 .5 2 1 2.5-1-5 6-5 5-10 4 3 6 7 6 10a8 8 0 1 1-16 0c0-3 2-6 4-8"/>',
 spark:'<path d="m12 2 2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2ZM19 3v5m-2.5-2.5h5M5 17v5m-2.5-2.5h5"/>',
 basket:'<path d="M3 10h18l-2 9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2l-2-9ZM8 10l4-7 4 7M9 14v3m6-3v3"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21h-3v-.8a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H5v-3h.6a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V4h3v.8a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.5v3H21a1.7 1.7 0 0 0-1.6 1Z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="currentColor" stroke="none"/><circle cx="15" cy="17" r="2.5" fill="currentColor" stroke="none"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 upload:'<path d="M12 16V4M7 9l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
 download:'<path d="M12 4v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 18 6-6 4 4 3-3 4 4"/>',
 edit:'<path d="m14 5 5 5M5 19l2-6L17 3l4 4-10 10-6 2Z"/>',
 trash:'<path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 leaf:'<path d="M20 4c-9 0-15 4-15 10 0 3 3 6 6 6 6 0 10-6 9-16ZM4 21 15 10"/>',
 utensils:'<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M16 21V3c3 1 4 4 4 7v3h-4"/>',
 arrow:'<path d="m9 18 6-6-6-6"/>',
 box:'<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M3 4h18v4H3zM10 12h4"/>',
 wifi:'<path d="M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0m-3 3h.01"/>'
};
const ic=(name,size='')=>`<svg aria-hidden="true" class="icon ${size?'icon-'+size:''}" viewBox="0 0 24 24">${ICONS[name]||ICONS.book}</svg>`;
const btn=(label,action,opts={})=>`<button type="button" class="btn ${opts.kind||'btn-secondary'} ${opts.small?'btn-small':''} ${opts.full?'btn-full':''}" data-action="${esc(action)}"${opts.id?` data-id="${esc(opts.id)}"`:''}${opts.disabled?' disabled':''}>${opts.icon?ic(opts.icon):''}<span>${esc(label)}</span></button>`;
const iconBtn=(name,label,action,id='',selected=false)=>`<button type="button" class="icon-btn${selected?' selected':''}" aria-label="${esc(label)}" title="${esc(label)}" data-action="${esc(action)}"${id?` data-id="${esc(id)}"`:''}>${ic(name)}</button>`;
const options=(list,value,blank='Any')=>`<option value="">${esc(blank)}</option>${[...new Set([...list,...(value&&!list.includes(value)?[value]:[])])].map(v=>`<option value="${esc(v)}"${value===v?' selected':''}>${esc(v)}</option>`).join('')}`;
const num=(n)=>n==null?'':esc(n);
const emptyState=(icon,title,description,actions='')=>`<section class="empty"><div class="empty-inner"><div class="empty-symbol">${ic(icon)}</div><h2>${esc(title)}</h2><p>${esc(description)}</p>${actions?`<div class="actions" style="justify-content:center">${actions}</div>`:''}</div></section>`;
const notice=(text,type='')=>`<div class="notice ${type}">${ic(type==='warning'?'info':'checkcircle')}<span>${esc(text)}</span></div>`;
let db=null,storageMode='indexeddb',state={recipes:[],pantry:[],shopping:[],lastBackup:null};
let view='recipes',filters={...BLANK_FILTERS,tags:[]},finderFilters={...BLANK_FILTERS,tags:[]},pantryQuery='',offlineReady=false,modalType='',activeEdit=null,activeDetail=null,detailServings=null,checkedIngredients=new Set(),importQueue=[],toastTimer,saveChain=Promise.resolve();
const app=$('#app'),modal=$('#modal');
function announce(message){const el=$('#toast');el.textContent=message;el.className='toast show';const status=document.querySelector('#dialog-status');if(modal.open&&status){status.textContent=message;status.className='dialog-status';}clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.className='toast';if(status)status.className='hide'},3600)}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('recipe-app-cookbook',1);req.onupgradeneeded=()=>{req.result.createObjectStore('data')};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Database blocked'))})}
function dbGet(){return new Promise((resolve,reject)=>{const t=db.transaction('data','readonly').objectStore('data').get('cookbook');t.onsuccess=()=>resolve(t.result);t.onerror=()=>reject(t.error)})}
function dbPut(value){return new Promise((resolve,reject)=>{const t=db.transaction('data','readwrite');t.objectStore('data').put(value,'cookbook');t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Storage aborted'))})}
function restoreState(data){
 if(!data||typeof data!=='object')return;
 state.recipes=Array.isArray(data.recipes)?data.recipes.filter(x=>x&&typeof x==='object').map(x=>normalizeRecipe(x,true)).filter(x=>x.title):[];
 state.pantry=Array.isArray(data.pantry)?[...new Set(data.pantry.map(x=>str(x,150)).filter(Boolean))].slice(0,1000):[];
 state.shopping=Array.isArray(data.shopping)?data.shopping.filter(x=>x&&typeof x==='object'&&str(x.text)).map(x=>({id:str(x.id,120)||uid(),text:str(x.text,500),checked:x.checked===true,recipe:str(x.recipe,180)})).slice(0,3000):[];
 state.lastBackup=typeof data.lastBackup==='number'?data.lastBackup:null;
}
async function loadData(){
 try{db=await openDB();restoreState(await dbGet())}
 catch(e){storageMode='localstorage';try{restoreState(JSON.parse(localStorage.getItem('recipe-app-cookbook')||'null'))}catch{storageMode='memory'}}
}
function persist(){
 const data=JSON.parse(JSON.stringify(state));
 saveChain=saveChain.catch(()=>{}).then(async()=>{if(storageMode==='indexeddb')await dbPut(data);else if(storageMode==='localstorage')localStorage.setItem('recipe-app-cookbook',JSON.stringify(data));else throw Error('Storage unavailable');return true}).catch(()=>{announce('Could not save on this device. Export a backup before closing.');return false;});
 return saveChain;
}
const navData=[['recipes','Recipes','book'],['finder','Find a meal','chef'],['shopping','Shopping','basket'],['settings','Settings','settings']];
function nav(){return navData.map(([key,label,icon])=>`<button type="button" class="nav-btn ${view===key?'active':''}" data-action="navigate" data-id="${key}" ${view===key?'aria-current="page"':''}>${ic(icon)}<span class="nav-label">${label}</span>${key==='shopping'&&state.shopping.some(s=>!s.checked)?`<span class="nav-count">${state.shopping.filter(s=>!s.checked).length}</span>`:''}</button>`).join('')}
function brand(){return '<div class="brand"><div class="brand-mark"><img src="./icon-192.png" alt=""></div><span>Recipe App</span></div>'}
function heading(title,subtitle,actions=''){return `<header class="top-heading"><div><h1>${esc(title)}</h1><p class="muted">${esc(subtitle)}</p></div>${actions?`<div class="actions">${actions}</div>`:''}</header>`}
function render(){
 app.innerHTML=`<aside class="sidebar">${brand()}<nav class="nav-group" aria-label="Main navigation">${nav()}</nav><div class="sidebar-footer"><div class="row">${ic('lock','sm')} Your private cookbook</div><p class="small">Recipes are saved on this device.</p></div></aside><div class="main-wrap"><header class="mobile-top">${brand()}${iconBtn('plus','Add a recipe','new-recipe')}</header><main id="main">${view==='recipes'?recipePage():view==='finder'?finderPage():view==='shopping'?shoppingPage():settingsPage()}</main></div><nav class="bottom-nav" aria-label="Main navigation">${nav()}</nav>`;
}
function recipePage(){
 const f=filters,count=state.recipes.length;
 const filtered=filterRecipes(state.recipes,f);
 return `${heading('My recipes',count?`${count} ${count===1?'recipe':'recipes'} in your cookbook`:'Keep all your favourite recipes in one place.',btn('Import from AI','import-ai',{icon:'spark'})+btn('Add recipe','new-recipe',{kind:'btn-primary',icon:'plus'}))}
 ${storageMode==='memory'?notice('Local storage is unavailable. Save a backup before closing the app.','warning'):''}
 <section class="home-hero"><div class="hero-text"><div class="hero-label">${ic('chef','sm')} What’s for dinner?</div><h2>Cook with what you already have.</h2><p>Pick ingredients in your kitchen and find recipes you can make.</p></div><div class="hero-action">${btn('Find a meal','navigate',{id:'finder',icon:'search'})}</div><div class="hero-decoration">${ic('utensils')}</div></section>
 <section class="toolbar" aria-label="Recipe search and filters"><div class="search-row"><label class="search">${ic('search')}<input type="search" id="recipe-search" placeholder="Search recipes or ingredients" aria-label="Search recipes" value="${esc(f.q)}"><button type="button" data-action="clear-search" aria-label="Clear search">${ic('x','sm')}</button></label>${btn('Filters','filter-recipes',{icon:'sliders'})}</div>
 <div class="chip-row" id="recipe-chips"><button type="button" class="chip ${!f.favorites&&!f.tags.length?'active':''}" data-action="quick-filter" data-id="all">All recipes</button><button type="button" class="chip ${f.favorites?'active':''}" data-action="quick-filter" data-id="favorites">${ic('heart','sm')} Favourites</button>${['High protein','Vegetarian','Low carb'].map(t=>`<button type="button" class="chip ${f.tags.includes(t)?'active':''}" data-action="quick-filter" data-id="${esc(t)}">${esc(t)}</button>`).join('')}${f.cuisine||f.meal||f.spice||f.time?btn('Clear filters','reset-filters',{small:true,kind:'btn-plain'}):''}</div></section>
 <section class="section-space"><div class="row between"><h2>Your cookbook</h2><span class="count" id="recipe-count">${filtered.length} ${filtered.length===1?'recipe':'recipes'}</span></div><div id="recipe-results">${recipeResults(filtered)}</div></section>`;
}
function recipeResults(recipes){
 if(!state.recipes.length)return emptyState('book','Your cookbook is ready','Add a recipe manually or use ChatGPT to turn a photo into a recipe.',btn('Import from AI','import-ai',{kind:'btn-primary',icon:'spark'})+btn('Try example recipes','load-examples',{small:true,kind:'btn-plain'}));
 if(!recipes.length)return emptyState('search','No matching recipes','Try a different search or clear the filters.',btn('Clear filters','reset-filters',{small:true,icon:'x'}));
 return `<div class="recipe-grid">${recipes.map(r=>recipeCard(r)).join('')}</div>`;
}
function recipeCard(r,match=null){
 const tone=[...r.title].reduce((a,c)=>a+c.charCodeAt(0),0)%4;
 return `<article class="recipe-card"><button type="button" class="recipe-photo ${r.photo?'':'no-photo tone-'+tone}" data-action="detail" data-id="${esc(r.id)}" aria-label="Open ${esc(r.title)}">${r.photo?`<img src="${esc(r.photo)}" alt="" loading="lazy">`:`<span class="photo-icon">${ic(r.meal==='Dessert'?'chef':'utensils')}</span>`}</button><button type="button" class="fav-btn ${r.favorite?'selected':''}" data-action="favorite" data-id="${esc(r.id)}" aria-label="${r.favorite?'Remove from':'Add to'} favourites" aria-pressed="${r.favorite}">${ic('heart')}</button><div class="recipe-body"><button type="button" class="recipe-title" data-action="detail" data-id="${esc(r.id)}">${esc(r.title)}</button><div class="meta-row">${r.cuisine?`<span>${esc(r.cuisine)}</span>`:''}${r.minutes?`<span>${ic('clock','sm')}${r.minutes} min</span>`:''}${r.servings?`<span>${ic('users','sm')}${r.servings}</span>`:''}</div><div class="tags">${r.tags.slice(0,3).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}${r.example?'<span class="tag example">Example</span>':''}</div>${match?`<div class="match-strip"><div class="match-label">${match.total?Math.round(match.score*100)+'% match':'Ingredients not listed'}${match.total?` · ${match.matched.length}/${match.total}`:''}</div><div class="match-bar"><span style="width:${Math.round(match.score*100)}%"></span></div><div class="missing">${match.total&&match.missing.length?`Missing: ${esc(match.missing.slice(0,3).map(x=>parseIngredient(x).name).join(', '))}${match.missing.length>3?' +'+(match.missing.length-3)+' more':''}`:match.total?'All listed ingredients selected.':''}</div>${match.missing.length?btn('Add missing items','add-missing',{id:r.id,small:true,icon:'basket'}):''}</div>`:''}</div></article>`;
}
function updateRecipeResults(){
 const results=filterRecipes(state.recipes,filters);
 const box=$('#recipe-results');if(box)box.innerHTML=recipeResults(results);
 const c=$('#recipe-count');if(c)c.textContent=`${results.length} ${results.length===1?'recipe':'recipes'}`;
}
function pantryItems(){
 const common=[...PANTRY];
 const keys=new Set(common.map(ingredientKey));
 for(const r of state.recipes)for(const raw of r.ingredients){const name=parseIngredient(raw).name.trim(),key=ingredientKey(name);if(key&&name.length<=100&&!keys.has(key)){common.push(name.charAt(0).toUpperCase()+name.slice(1));keys.add(key)}}
 for(const x of state.pantry)if(!keys.has(ingredientKey(x))){common.unshift(x);keys.add(ingredientKey(x))}
 return common;
}
function pantryOptions(){
 const q=pantryQuery.toLowerCase();
 const list=pantryItems().filter(v=>!q||v.toLowerCase().includes(q)||ingredientKey(v).includes(q)).slice(0,160);
 if(!list.length)return `<p class="small muted">No ingredients found. Add your own using the button above.</p>`;
 return list.map(x=>`<label class="pantry-option"><input type="checkbox" data-pantry="${esc(x)}" ${state.pantry.some(p=>ingredientKey(p)===ingredientKey(x))?'checked':''}><span>${esc(x)}</span></label>`).join('');
}
function pantrySelected(){
 return state.pantry.length?state.pantry.map(x=>`<button type="button" class="removable-chip" data-action="remove-pantry" data-id="${esc(x)}">${esc(x)} ${ic('x','sm')}</button>`).join(''):'<span class="muted small">Nothing selected yet.</span>';
}
function finderResults(){
 if(!state.recipes.length)return emptyState('book','Add some recipes first','Meal matching searches your personal collection.',btn('Import a recipe','import-ai',{kind:'btn-primary',icon:'spark'}));
 if(!state.pantry.length)return emptyState('chef','What ingredients do you have?','Choose your ingredients above to see suitable meals.');
 const results=filterRecipes(state.recipes,finderFilters).map(r=>({r,m:matchRecipe(r,state.pantry)})).filter(x=>x.m.matched.length>0).sort((a,b)=>b.m.score-a.m.score||b.m.matched.length-a.m.matched.length||a.r.title.localeCompare(b.r.title));
 if(!results.length)return emptyState('search','No matching meals yet','Try adding more ingredients or changing your filters.',btn('Reset meal filters','reset-finder',{small:true}));
 return `<div class="recipe-grid">${results.map(({r,m})=>recipeCard(r,m)).join('')}</div>`;
}
function finderPage(){
 const ff=finderFilters,active=!!(ff.cuisine||ff.meal||ff.spice||ff.time||ff.tags.length||ff.favorites);
 return `${heading('Find a meal','Find something to cook using ingredients you already have.')}
 <section class="card pantry-card"><div class="panel-heading"><h2>Your ingredients <span class="count" id="pantry-count">(${state.pantry.length})</span></h2>${btn('Clear all','clear-pantry',{kind:'btn-plain',small:true})}</div><div class="pantry-selected" id="pantry-selected">${pantrySelected()}</div><div class="search-row"><label class="search">${ic('search')}<input id="pantry-search" type="search" value="${esc(pantryQuery)}" placeholder="Search or add an ingredient" aria-label="Search available ingredients"></label>${btn('Add','add-pantry-custom',{icon:'plus'})}</div><div class="pantry-choice" id="pantry-options">${pantryOptions()}</div><p class="small muted">Select basics too, like oil, salt and spices. Matches are approximate; check quantities and ingredients before cooking.</p></section>
 <div class="row between wrap"><div><h2>Suggested meals</h2><p class="small muted">Ranked by ingredient availability.</p></div>${btn(active?'Filters applied':'Meal filters','filter-finder',{icon:'sliders'})}</div><div id="finder-results">${finderResults()}</div>`;
}
function updateFinder(){
 const sel=$('#pantry-selected'),count=$('#pantry-count'),results=$('#finder-results'),opts=$('#pantry-options');
 if(sel)sel.innerHTML=pantrySelected();
 if(count)count.textContent=`(${state.pantry.length})`;
 if(opts)opts.innerHTML=pantryOptions();
 if(results)results.innerHTML=finderResults();
}
function shoppingPage(){
 const n=state.shopping.filter(s=>!s.checked).length;
 return `${heading('Shopping list',state.shopping.length?`${n} item${n===1?'':'s'} left to buy`:'Add missing ingredients from recipes, or type your own.')}
 <form id="shopping-form" class="shopping-add"><label class="search">${ic('basket')}<input type="text" name="item" placeholder="Add an ingredient or item" aria-label="Shopping item" required maxlength="500"></label><button type="submit" class="btn btn-primary">${ic('plus')} Add</button></form>
 ${state.shopping.length?`<div class="row between wrap"><div class="count">${state.shopping.filter(s=>s.checked).length} of ${state.shopping.length} bought</div>${btn('Clear bought','clear-bought',{small:true,kind:'btn-plain',icon:'trash'})}</div><section class="card shopping-list">${[...state.shopping].sort((a,b)=>Number(a.checked)-Number(b.checked)).map(s=>`<div class="shopping-item ${s.checked?'checked':''}"><label><input type="checkbox" data-shopping="${esc(s.id)}" ${s.checked?'checked':''}><span>${esc(s.text)}</span></label>${iconBtn('x','Remove '+s.text,'remove-shopping',s.id)}</div>`).join('')}</section><div class="actions">${btn('Copy list','copy-shopping',{icon:'copy'})}${btn('Clear list','clear-shopping',{kind:'btn-plain',icon:'trash'})}</div>`:emptyState('basket','Your list is empty','Add items here or send missing ingredients directly from a recipe.',btn('Find a meal','navigate',{id:'finder',kind:'btn-primary',icon:'chef'}))}`;
}
function settingsRow(icon,title,desc,action){return `<div class="settings-row"><div class="settings-symbol">${ic(icon)}</div><div class="grow"><h3>${esc(title)}</h3><p>${esc(desc)}</p></div>${action||''}</div>`}
function settingsPage(){
 const backup=state.lastBackup?new Date(state.lastBackup).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'No backup exported yet';
 const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 return `${heading('Settings','Manage your cookbook, installation and backup.')}
 <section class="stats"><div class="stat"><div class="stat-value">${state.recipes.length}</div><div class="stat-label">Recipes</div></div><div class="stat"><div class="stat-value">${state.recipes.filter(r=>r.favorite).length}</div><div class="stat-label">Favourites</div></div><div class="stat"><div class="stat-value">${state.pantry.length}</div><div class="stat-label">Ingredients</div></div></section>
 <section class="section-space"><h2>Data & backups</h2><div class="card settings-list">${settingsRow('lock','Stored on this device','No account or cloud recipe database. Your recipes are stored locally.',null)}${settingsRow('download','Export backup',backup+'. Includes recipes, photos, favourites and lists.',btn('Export','export-backup',{small:true,icon:'download'}))}${settingsRow('upload','Restore backup','Merge recipes and lists from a previously saved backup file.',btn('Restore','restore-backup',{small:true}))}${settingsRow('box','Request persistent storage','Ask the browser to retain your cookbook when possible.',btn('Request','persist-storage',{small:true}))}</div>${notice('Back up your cookbook regularly. Clearing browser data or replacing your phone may remove local recipes.','warning')}</section>
 <section class="section-space"><h2>Using the app</h2><div class="card settings-list">${settingsRow('phone','Add to Home Screen',standalone?'You are using the installed web app.':'Install through Safari for a convenient app icon.',btn('How to','install-guide',{small:true}))}${settingsRow('wifi','Offline access',offlineReady?'Core app files are cached. Recipes, search and lists work offline.':'Offline cache is preparing or unavailable on this browser.',btn('Check','check-offline',{small:true}))}${settingsRow('spark','Import from AI','Copy the recipe extraction prompt and scan a photo with ChatGPT.',btn('Open','import-ai',{small:true}))}${settingsRow('book','Example recipes','Try the app with example recipes. Remove them any time.',btn(state.recipes.some(r=>r.example)?'Remove':'Load','toggle-examples',{small:true}))}</div></section>
 <p class="small muted">Recipe App · Version 1.0</p>`;
}
function showModal(title,body,footer='',type=''){
 modalType=type;
 modal.innerHTML=`<div class="dialog-header"><h2>${esc(title)}</h2>${iconBtn('x','Close','close-dialog')}</div><div id="dialog-status" class="hide" role="status" aria-live="polite"></div><div class="dialog-body">${body}</div>${footer?`<div class="dialog-footer">${footer}</div>`:''}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function closeModal(){modal.close();modalType='';activeEdit=null;activeDetail=null;importQueue=[]}
function openFilter(which){
 const f=which==='finder'?finderFilters:filters;
 const cuisines=[...new Set([...CUISINES,...state.recipes.map(r=>r.cuisine).filter(Boolean)])];
 const field=(label,name,opts,value,blank)=>`<div class="field"><label for="f-${name}">${label}</label><select id="f-${name}" name="${name}">${options(opts,value,blank)}</select></div>`;
 showModal('Filter recipes',`<form id="filter-form" data-which="${which}" class="stack"><div class="fields-grid">${field('Cuisine','cuisine',cuisines,f.cuisine,'Any cuisine')}${field('Meal type','meal',MEALS,f.meal,'Any meal')}${field('Spiciness','spice',SPICES,f.spice,'Any spiciness')}<div class="field"><label for="f-time">Cooking time</label><select id="f-time" name="time"><option value="">Any time</option>${[15,30,45,60,90].map(t=>`<option value="${t}" ${String(f.time)===String(t)?'selected':''}>Up to ${t} min</option>`).join('')}</select></div></div><div class="field"><span class="field-label">Dietary preferences</span><div class="check-tags">${DIETS.map(t=>`<label class="check-tag"><input type="checkbox" name="tags" value="${esc(t)}" ${f.tags.includes(t)?'checked':''}>${esc(t)}</label>`).join('')}</div><p class="field-help">Tags are saved recipe labels, not verified nutritional or allergy advice.</p></div><label class="check-tag"><input type="checkbox" name="favorites" ${f.favorites?'checked':''}> Favourites only</label></form>`,`${btn('Reset','reset-modal-filter',{kind:'btn-secondary'})}<button type="submit" form="filter-form" class="btn btn-primary">Apply filters</button>`,'filters');
}
function openImport(){
 activeEdit=null;
 showModal('Import from AI',`<div class="guide">
 <div class="guide-item"><span class="guide-number">1</span><div><h3>Copy the recipe prompt</h3><p>It tells ChatGPT exactly how to format a recipe for this app.</p></div></div>
 ${btn('Copy AI prompt','copy-prompt',{kind:'btn-primary',icon:'copy',full:true})}
 <div class="guide-item"><span class="guide-number">2</span><div><h3>Open ChatGPT and add a recipe photo</h3><p>Attach a photo of a printed or handwritten recipe, paste the prompt and send it.</p></div></div>
 <a class="btn btn-secondary btn-full" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">${ic('spark')} Open ChatGPT</a>
 <div class="guide-item"><span class="guide-number">3</span><div><h3>Copy the answer and paste below</h3><p>Check the quantities and any unclear handwriting before saving.</p></div></div>
 </div><form id="ai-import-form" class="stack"><div class="field"><label for="import-text">Recipe text or JSON</label><textarea id="import-text" name="raw" rows="7" placeholder="Paste ChatGPT’s reply here…" required></textarea></div><div class="actions">${btn('Paste from clipboard','paste-ai',{small:true,icon:'copy'})}</div><div id="import-error" class="hide"></div></form><details><summary class="small strong">View the reusable prompt</summary><pre class="prompt-preview">${esc(AI_PROMPT)}</pre></details><p class="small muted">Recipe photos sent to ChatGPT are handled by ChatGPT, not this app. Only what you paste and save stays in your local cookbook.</p>`,`${btn('Cancel','close-dialog')}<button class="btn btn-primary" type="submit" form="ai-import-form">${ic('check')} Review recipe</button>`,'import');
}
function openEditor(recipe=null,queueMode=false){
 activeEdit=recipe?{...recipe,tags:[...recipe.tags],ingredients:[...recipe.ingredients],steps:[...recipe.steps]}:normalizeRecipe({});
 activeEdit._editing=!!recipe&&state.recipes.some(r=>r.id===recipe.id);
 const r=activeEdit;
 const selected=(t)=>r.tags.includes(t)?'checked':'';
 const title=r._editing?'Edit recipe':queueMode?'Review imported recipe':'Add a recipe';
 showModal(title,`${queueMode?notice(importQueue.length?`Check this recipe before saving. ${importQueue.length} more recipe${importQueue.length===1?'':'s'} to review after this.`:'Check the AI output, especially quantities, unclear handwriting and dietary labels.','warning'):''}
 <form id="recipe-form" class="stack"><div class="field"><label for="r-title">Recipe name</label><input id="r-title" name="title" placeholder="e.g. Grandma’s lasagne" value="${esc(r.title)}" maxlength="180" required></div>
 <div class="photo-field"><div class="photo-preview" id="photo-preview">${r.photo?`<img src="${esc(r.photo)}" alt="Recipe photo">`:ic('image','lg')}</div><div class="grow"><div class="row wrap"><label class="btn btn-secondary btn-small" for="recipe-photo">${ic('image','sm')} ${r.photo?'Change photo':'Add photo'}</label><input type="file" accept="image/*" id="recipe-photo" hidden>${btn('Remove','remove-photo',{small:true,kind:'btn-plain'})}</div><p class="field-help">Optional photo of the meal or original recipe. Stored only on this device.</p></div></div>
 <div class="fields-grid"><div class="field"><label for="r-cuisine">Cuisine</label><select id="r-cuisine" name="cuisine">${options(CUISINES,r.cuisine,'Not specified')}</select></div><div class="field"><label for="r-meal">Meal type</label><select id="r-meal" name="meal">${options(MEALS,r.meal,'Not specified')}</select></div>
 <div class="field"><label for="r-spice">Spiciness</label><select id="r-spice" name="spice">${options(SPICES,r.spice,'Not specified')}</select></div><div class="field"><label for="r-time">Total time (min)</label><input id="r-time" name="minutes" type="number" min="1" max="1440" inputmode="numeric" placeholder="Optional" value="${num(r.minutes)}"></div>
 <div class="field"><label for="r-servings">Serves</label><input id="r-servings" name="servings" type="number" inputmode="numeric" min="1" max="1000" placeholder="Optional" value="${num(r.servings)}"><span class="field-help">Scaling works for basic leading quantities only.</span></div></div>
 <div class="field"><span class="field-label">Dietary tags</span><div class="check-tags">${DIETS.map(t=>`<label class="check-tag"><input type="checkbox" name="tags" value="${esc(t)}" ${selected(t)}>${esc(t)}</label>`).join('')}</div><span class="field-help">Only select tags you have checked. They are not allergen guarantees.</span></div>
 <div class="field"><label for="r-ingredients">Ingredients</label><textarea id="r-ingredients" name="ingredients" rows="7" placeholder="200 g pasta&#10;1 onion&#10;2 tbsp olive oil">${esc(r.ingredients.join('\n'))}</textarea><span class="field-help">One ingredient per line, with its quantity and unit when known.</span></div>
 <div class="field"><label for="r-steps">Instructions</label><textarea id="r-steps" name="steps" rows="8" placeholder="One step per line">${esc(r.steps.join('\n'))}</textarea></div>
 <div class="field"><label for="r-notes">Notes</label><textarea id="r-notes" name="notes" rows="3" placeholder="Substitutions, family tips, anything to check…">${esc(r.notes)}</textarea></div><div id="edit-error" class="hide"></div></form>`,`${btn('Cancel','close-dialog')}<button type="submit" form="recipe-form" class="btn btn-primary">${ic('check')} Save recipe</button>`,'editor');
}
function getRecipe(id){return state.recipes.find(r=>r.id===id)}
function showDetail(id,reset=true){
 const r=getRecipe(id);if(!r)return;
 activeDetail=id;
 if(reset){detailServings=r.servings;checkedIngredients=new Set()}
 const factor=r.servings&&detailServings?detailServings/r.servings:1;
 const lines=r.ingredients.map(x=>scaleIngredient(x,factor));
 const currentMatch=state.pantry.length?matchRecipe(r,state.pantry):null;
 showModal('Recipe',`<article class="recipe-detail stack">
 ${r.photo?`<div class="dialog-photo"><img src="${esc(r.photo)}" alt="Recipe photo"></div>`:''}
 <div class="row between"><h1 class="grow">${esc(r.title)}</h1>${iconBtn('heart',r.favorite?'Remove from favourites':'Add to favourites','favorite-detail',r.id,r.favorite)}</div>
 <div class="meta-row">${r.cuisine?`<span>${esc(r.cuisine)}</span>`:''}${r.meal?`<span>${esc(r.meal)}</span>`:''}${r.minutes?`<span>${ic('clock')}${r.minutes} min</span>`:''}${r.spice?`<span>${ic('flame')}${esc(r.spice)}</span>`:''}${r.servings?`<span>${ic('users')}${r.servings} original servings</span>`:''}</div><div class="chip-row">${r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}${r.example?'<span class="tag example">Example recipe</span>':''}</div>
 <div class="detail-section"><div class="row between wrap"><h2>Ingredients</h2>${r.servings?`<div class="servings-control" aria-label="Servings"><button type="button" data-action="serving-minus" aria-label="Decrease servings" ${detailServings<=1?'disabled':''}>−</button><strong>${detailServings} ${detailServings===1?'serve':'serves'}</strong><button type="button" data-action="serving-plus" aria-label="Increase servings" ${detailServings>=1000?'disabled':''}>+</button></div>`:''}</div>
 ${factor!==1?notice('Only clear leading quantities are scaled. Check ranges, pack sizes, seasoning and cooking times yourself.','warning'):''}
 ${lines.length?`<ul class="ingredients-list">${lines.map((x,i)=>`<li><label><input type="checkbox" data-detail-check="${i}" ${checkedIngredients.has(i)?'checked':''}><span>${esc(x)}</span></label></li>`).join('')}</ul>`:'<p class="muted">No ingredients listed.</p>'}
 ${lines.length?`<div class="row wrap">${btn('Add ingredients to list','add-detail-shopping',{icon:'basket',small:true})}${currentMatch?.missing.length?btn('Add missing only','add-detail-missing',{icon:'plus',small:true}):''}</div>`:''}</div>
 <div class="detail-section"><h2>Method</h2>${r.steps.length?`<ol class="steps-list">${r.steps.map(x=>`<li><span>${esc(x)}</span></li>`).join('')}</ol>`:'<p class="muted">No instructions listed.</p>'}</div>
 ${r.notes?`<div class="detail-section"><h2>Notes</h2><p class="detail-notes">${esc(r.notes)}</p></div>`:''}
 </article>`,`${btn('Delete','delete-recipe',{id:r.id,kind:'btn-danger',icon:'trash'})}${btn('Edit recipe','edit-recipe',{id:r.id,kind:'btn-primary',icon:'edit'})}`,'detail');
 activeDetail=id;
}
function addShoppingLines(lines,recipe=''){
 let added=0;
 for(const line of lines){
  const text=str(line,500);
  if(!text)continue;
  const existing=state.shopping.find(x=>x.text.toLowerCase()===text.toLowerCase()&&!x.checked);
  if(!existing){state.shopping.push({id:uid(),text,checked:false,recipe});added++}
 }
 persist();render();
 announce(added?`Added ${added} item${added===1?'':'s'} to your shopping list.`:'These items are already on your list.');
}
async function copyText(text){
 try{await navigator.clipboard.writeText(text);return true}catch{
  // The text remains visible/selectable in the app if system clipboard permissions are blocked.
  const target=document.createElement('textarea');target.value=text;target.style.position='fixed';target.style.opacity='0';const parent=modal.open?modal:document.body;parent.append(target);target.select();let ok=false;try{ok=document.execCommand('copy')}catch{}target.remove();return ok;
 }
}
function showError(selector,message){const e=$(selector);if(e){e.textContent=message;e.className='error-message'}}
async function photoToData(file){
 if(file.size>35*1024*1024)throw Error('This photo is too large. Try a smaller image.');
 const url=URL.createObjectURL(file),img=new Image();
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Could not open this photo. Try a JPEG or PNG.'));img.src=url});const ratio=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.84)}
 finally{URL.revokeObjectURL(url)}
}
function loadExamples(){
 if(state.recipes.some(r=>r.example)){announce('Example recipes are already in your cookbook.');return}
 state.recipes.push(...SAMPLE_RECIPES.map(r=>({...r,id:uid(),created:Date.now(),updated:Date.now()})));persist();render();announce('Example recipes added.');
}
function addPantry(x){
 const text=str(x,100);if(!text)return;
 if(!state.pantry.some(p=>ingredientKey(p)===ingredientKey(text)))state.pantry.push(text);
 pantryQuery='';const inp=$('#pantry-search');if(inp)inp.value='';persist();updateFinder();
}
function removePantry(x){state.pantry=state.pantry.filter(p=>ingredientKey(p)!==ingredientKey(x));persist();updateFinder()}
async function exportBackup(){
 const backup={format:'recipe-app-backup',version:1,exportedAt:new Date().toISOString(),recipes:state.recipes,pantry:state.pantry,shopping:state.shopping,lastBackup:Date.now()};
 const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
 const filename=`recipe-app-backup-${new Date().toISOString().slice(0,10)}.json`;
 const file=new File([blob],filename,{type:'application/json'});
 let shared=false;
 try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Recipe App backup'});shared=true}}
 catch(e){if(e.name==='AbortError'){announce('Backup export cancelled.');return}}
 if(!shared){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 state.lastBackup=Date.now();await persist();render();announce('Backup prepared. Keep the file somewhere safe.');
}
function pickBackup(){
 const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.style.display='none';document.body.append(input);
 input.addEventListener('change',async()=>{try{const file=input.files?.[0];if(!file)return;if(file.size>100*1024*1024)throw Error('Backup file is too large.');const b=JSON.parse(await file.text());if(b.format!=='recipe-app-backup'||!Array.isArray(b.recipes))throw Error('This is not a Recipe App backup. Use Import from AI for recipe JSON.');
 const records=b.recipes.map(x=>normalizeRecipe(x,true)).filter(r=>r.title);
 if(!confirm(`Merge ${records.length} recipe${records.length===1?'':'s'} and saved lists from this backup? Your current recipes will be kept.`))return;
 const ids=new Set(state.recipes.map(r=>r.id));let added=0;for(const r of records)if(!ids.has(r.id)){state.recipes.push(r);ids.add(r.id);added++}
 for(const item of Array.isArray(b.pantry)?b.pantry:[]){const x=str(item,150);if(x&&!state.pantry.some(p=>ingredientKey(p)===ingredientKey(x)))state.pantry.push(x)}
 for(const item of Array.isArray(b.shopping)?b.shopping:[]){if(item&&str(item.text)&&!state.shopping.some(x=>x.id===item.id||x.text.toLowerCase()===str(item.text).toLowerCase()))state.shopping.push({id:uid(),text:str(item.text,500),checked:item.checked===true,recipe:str(item.recipe,180)})}
 await persist();render();announce(`Restored ${added} new recipe${added===1?'':'s'}.`)}catch(e){announce(e.message||'Could not restore this backup.')}finally{input.remove()}},{once:true});input.click();
}
function installGuide(){
 showModal('Install on your iPhone',`<div class="guide"><div class="guide-item"><span class="guide-number">1</span><div><h3>Open the link in Safari</h3><p>If you opened it inside another app, open the same link in Safari.</p></div></div><div class="guide-item"><span class="guide-number">2</span><div><h3>Tap Share</h3><p>Choose Add to Home Screen from the share menu. Turn on Open as Web App if offered.</p></div></div><div class="guide-item"><span class="guide-number">3</span><div><h3>Tap Add</h3><p>Open Recipe App from the home-screen icon and start adding recipes.</p></div></div></div>${notice('Install before adding recipes. Safari and the home-screen app may have separate local storage. If moving between them, export a backup first.','warning')}`,btn('Done','close-dialog',{kind:'btn-primary'}),'guide');
}
async function verifyOffline(){
 try{if(!('serviceWorker'in navigator)||!('caches'in window)){offlineReady=false;return false}const list=await caches.keys();offlineReady=list.some(x=>x.startsWith('recipe-app-v'));return offlineReady}catch{return false}
}
async function initOffline(){
 if('serviceWorker'in navigator){try{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;await verifyOffline();if(view==='settings')render()}catch{offlineReady=false}}
}
document.addEventListener('input',e=>{
 if(e.target.id==='recipe-search'){filters.q=e.target.value;updateRecipeResults()}
 if(e.target.id==='pantry-search'){pantryQuery=e.target.value;const box=$('#pantry-options');if(box)box.innerHTML=pantryOptions()}
});
document.addEventListener('keydown',e=>{if(e.target.id==='pantry-search'&&e.key==='Enter'){e.preventDefault();addPantry(e.target.value)}});
document.addEventListener('change',async e=>{
 const target=e.target;
 if(target.dataset.pantry!==undefined){target.checked?addPantry(target.dataset.pantry):removePantry(target.dataset.pantry);return}
 if(target.dataset.shopping!==undefined){const s=state.shopping.find(x=>x.id===target.dataset.shopping);if(s){s.checked=target.checked;persist();render()}return}
 if(target.dataset.detailCheck!==undefined){const i=Number(target.dataset.detailCheck);target.checked?checkedIngredients.add(i):checkedIngredients.delete(i);return}
 if(target.id==='recipe-photo'&&target.files?.[0]){try{const current=activeEdit;const data=await photoToData(target.files[0]);if(activeEdit===current&&activeEdit){activeEdit.photo=data;$('#photo-preview').innerHTML=`<img src="${esc(data)}" alt="Recipe photo">`;announce('Photo added. Save the recipe to keep it.')}}catch(e){announce(e.message)}}
});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!['recipe-form','ai-import-form','filter-form','shopping-form'].includes(f.id))return;e.preventDefault();
 const data=new FormData(f);
 if(f.id==='recipe-form'){
  const draft=normalizeRecipe({...activeEdit,title:data.get('title'),cuisine:data.get('cuisine'),meal:data.get('meal'),spice:data.get('spice'),minutes:data.get('minutes'),servings:data.get('servings'),tags:data.getAll('tags'),ingredients:data.get('ingredients'),steps:data.get('steps'),notes:data.get('notes'),updated:Date.now()},true);
  if(!draft.title||(!draft.ingredients.length&&!draft.steps.length)){showError('#edit-error','Please add a name and at least one ingredient or instruction.');return}
  const index=state.recipes.findIndex(r=>r.id===draft.id);
  if(index>=0)state.recipes[index]=draft;else state.recipes.unshift(draft);
  const saved=await persist();view='recipes';filters={...BLANK_FILTERS,tags:[]};render();announce(saved?(index>=0?'Recipe updated.':'Recipe saved to your cookbook.'):'Recipe held in memory only. Export a backup before closing.');
  if(importQueue.length){const next=importQueue.shift();openEditor(next,true)}else{closeModal()}
 }
 if(f.id==='ai-import-form'){
  const raw=str(data.get('raw'),1000000);
  if(!raw){showError('#import-error','Paste a recipe first.');return}
  try{let recipes;
   if(raw.startsWith('{')||raw.startsWith('[')||raw.includes('```')||raw.includes('"ingredients"')||raw.includes('"title"'))recipes=parseAI(raw);
   else recipes=[parsePlain(raw)];
   importQueue=recipes.slice(1);openEditor(recipes[0],true)
  }catch(err){showError('#import-error',err.message)}
 }
 if(f.id==='filter-form'){
  const target=f.dataset.which==='finder'?finderFilters:filters;
  Object.assign(target,{cuisine:data.get('cuisine'),meal:data.get('meal'),spice:data.get('spice'),time:data.get('time'),tags:data.getAll('tags'),favorites:data.has('favorites')});closeModal();render()
 }
 if(f.id==='shopping-form'){addShoppingLines([data.get('item')])}
});
modal.addEventListener('cancel',e=>{e.preventDefault();if(modalType!=='editor'||confirm('Discard unsaved changes?'))closeModal()});
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-action]');if(!target)return;
 const action=target.dataset.action,id=target.dataset.id||'';
 switch(action){
  case 'navigate': if(navData.some(x=>x[0]===id)){view=id;render();window.scrollTo({top:0,behavior:'instant'})}break;
  case 'new-recipe':importQueue=[];openEditor();break;
  case 'import-ai':importQueue=[];openImport();break;
  case 'close-dialog':if(modalType!=='editor'||confirm('Discard unsaved changes?'))closeModal();break;
  case 'detail':showDetail(id);break;
  case 'edit-recipe':{const r=getRecipe(id);if(r){importQueue=[];openEditor(r)}}break;
  case 'delete-recipe':{const r=getRecipe(id);if(r&&confirm('Delete "'+r.title+'"? This cannot be undone without a backup.')){state.recipes=state.recipes.filter(x=>x.id!==id);await persist();closeModal();render();announce('Recipe deleted.')}}break;
  case 'favorite':
  case 'favorite-detail':{const r=getRecipe(id);if(r){r.favorite=!r.favorite;persist();render();if(action==='favorite-detail')showDetail(id,false);announce(r.favorite?'Added to favourites.':'Removed from favourites.')}}break;
  case 'serving-minus':if(detailServings>1){detailServings--;showDetail(activeDetail,false)}break;
  case 'serving-plus':if(detailServings<1000){detailServings++;showDetail(activeDetail,false)}break;
  case 'add-detail-shopping':
  case 'add-detail-missing':{const r=getRecipe(activeDetail);if(r){const lines=action==='add-detail-missing'?matchRecipe(r,state.pantry).missing:r.ingredients;addShoppingLines(lines.map(x=>scaleIngredient(x,r.servings&&detailServings?detailServings/r.servings:1)),r.title)}}break;
  case 'add-missing':{const r=getRecipe(id);if(r)addShoppingLines(matchRecipe(r,state.pantry).missing,r.title)}break;
  case 'filter-recipes':openFilter('recipes');break;
  case 'filter-finder':openFilter('finder');break;
  case 'reset-modal-filter':{const f=$('#filter-form');if(f){for(const el of $$('select',f))el.value='';for(const el of $$('input[type=checkbox]',f))el.checked=false}}break;
  case 'reset-filters':filters={...BLANK_FILTERS,tags:[]};render();break;
  case 'reset-finder':finderFilters={...BLANK_FILTERS,tags:[]};render();break;
  case 'quick-filter':if(id==='all'){filters={...BLANK_FILTERS,tags:[],q:filters.q}}else if(id==='favorites'){filters.favorites=!filters.favorites;filters.tags=[]}else if(DIETS.includes(id)){filters.favorites=false;filters.tags=filters.tags.includes(id)?filters.tags.filter(x=>x!==id):[id]}render();break;
  case 'clear-search':filters.q='';if($('#recipe-search'))$('#recipe-search').value='';updateRecipeResults();break;
  case 'add-pantry-custom':{const val=$('#pantry-search')?.value;if(val?.trim())addPantry(val);else announce('Type the name of an ingredient first.')}break;
  case 'remove-pantry':removePantry(id);break;
  case 'clear-pantry':state.pantry=[];persist();updateFinder();break;
  case 'remove-shopping':state.shopping=state.shopping.filter(x=>x.id!==id);persist();render();break;
  case 'clear-bought':state.shopping=state.shopping.filter(x=>!x.checked);persist();render();break;
  case 'clear-shopping':if(confirm('Clear the entire shopping list?')){state.shopping=[];persist();render()}break;
  case 'copy-shopping':{const ok=await copyText(state.shopping.filter(s=>!s.checked).map(s=>'• '+s.text).join('\n'));announce(ok?'Shopping list copied.':'Could not copy the list.')}break;
  case 'copy-prompt':{const ok=await copyText(AI_PROMPT);announce(ok?'AI prompt copied. Open ChatGPT and paste it with your photo.':'Could not copy automatically. Open “View the reusable prompt” and copy it manually.');if(!ok){const details=$('details',modal);if(details)details.open=true}}break;
  case 'paste-ai':try{const copied=await navigator.clipboard.readText();const input=$('#import-text');if(input){input.value=copied;input.focus()}}catch{$('#import-text')?.focus();announce('Touch and hold inside the field and choose Paste.')}break;
  case 'remove-photo':if(activeEdit){activeEdit.photo='';$('#photo-preview').innerHTML=ic('image','lg');$('#recipe-photo').value=''}break;
  case 'load-examples':loadExamples();break;
  case 'toggle-examples':if(state.recipes.some(r=>r.example)){if(confirm('Remove all example recipes? Your own recipes will remain.')){state.recipes=state.recipes.filter(r=>!r.example);persist();render();announce('Example recipes removed.')}}else loadExamples();break;
  case 'export-backup':await exportBackup();break;
  case 'restore-backup':pickBackup();break;
  case 'persist-storage':try{const granted=await navigator.storage?.persist?.();announce(granted?'Persistent storage granted. Still export backups.':'Persistent storage not granted. Please keep regular backups.')}catch{announce('Storage persistence is unavailable on this browser.')}break;
  case 'install-guide':installGuide();break;
  case 'check-offline':{const ready=await verifyOffline();render();announce(ready?'Core files are cached for offline use.':'Offline caching is not ready on this browser.')}break;
 }
});
await loadData();render();initOffline();

