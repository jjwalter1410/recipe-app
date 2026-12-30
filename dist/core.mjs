export const CUISINES=['British','Italian','Indian','Chinese','Thai','Mexican','Mediterranean','French','Spanish','Middle Eastern','Japanese','Korean','American','Other'];
export const DIETS=['High protein','Vegetarian','Vegan','Low carb','Gluten free','Dairy free'];
export const MEALS=['Breakfast','Lunch','Dinner','Snack','Dessert','Side'];
export const SPICES=['Mild','Medium','Hot'];
export const PANTRY=['Chicken','Beef','Pork','Lamb','Salmon','White fish','Tuna','Prawns','Eggs','Tofu','Chickpeas','Lentils','Beans','Pasta','Rice','Potatoes','Bread','Oats','Flour','Onion','Garlic','Carrots','Broccoli','Peppers','Tomatoes','Spinach','Mushrooms','Courgette','Cauliflower','Cucumber','Lettuce','Lemon','Lime','Ginger','Milk','Butter','Cheese','Yoghurt','Cream','Olive oil','Salt','Black pepper','Soy sauce','Stock','Chilli','Cumin','Paprika','Basil','Parsley','Honey'];
export const AI_PROMPT = `Please extract the recipe(s) from my attached photo or text for my Recipe App. Be faithful to the original; do not invent ingredients, measurements, timings, or steps. If handwriting is unclear, mark it [unclear] so I can check it. If a fact is unknown, use null or leave it empty. Only add dietary tags when you can reasonably verify them from the ingredients; don't assume an allergy-safe recipe. Return ONLY one valid JSON object (no Markdown or explanation) with this exact structure:
{
  "title": "Recipe name",
  "cuisine": "Italian",
  "meal": "Dinner",
  "spice": "Mild",
  "minutes": null,
  "servings": null,
  "tags": [],
  "ingredients": ["200 g pasta", "1 onion"],
  "steps": ["Step one.", "Step two."],
  "notes": ""
}
Allowed dietary tags: High protein, Vegetarian, Vegan, Low carb, Gluten free, Dairy free. Spice: Mild, Medium, Hot, or blank. Minutes is total cooking/preparation time, if known. Ingredients must be exactly one item per string and preserve units. Steps must be one instruction per string. Keep multiple pages of one recipe together. If there are multiple separate recipes, return a JSON array of these objects. I will copy your JSON into my Recipe App's Import from AI screen.`;
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export const str=(s,max=20000)=>String(s??'').trim().slice(0,max);
const arrayFrom=(v)=>Array.isArray(v)?v:typeof v==='string'?v.split(/\r?\n/):[];
export function normalizeRecipe(input={},preserveId=false){
 const title=str(input.title??input.name,180);
 const positive=(n,max)=>n!==null&&n!==''&&Number.isFinite(Number(n))&&Number(n)>0?Math.min(Math.round(Number(n)),max):null;
 const ingredients=arrayFrom(input.ingredients).map(i=>typeof i==='object'&&i!==null?[i.quantity,i.unit,i.name??i.ingredient].filter(x=>x!=null&&String(x).trim()).join(' '):str(i,500)).map(x=>str(x,500).replace(/^[-•]\s*/, '')).filter(Boolean).slice(0,200);
 const steps=arrayFrom(input.steps??input.instructions??input.method).map(i=>typeof i==='object'&&i!==null?str(i.text??i.instruction,5000):str(i,5000)).map(v=>v.replace(/^\s*\d+[.)]\s*/, '')).filter(Boolean).slice(0,150);
 const normOption=(v,opts,other='')=>opts.find(o=>o.toLowerCase()===str(v).toLowerCase())||other;
 return {id:preserveId&&typeof input.id==='string'&&input.id?str(input.id,120):uid(),title,cuisine:normOption(input.cuisine,CUISINES,str(input.cuisine,80)),meal:normOption(input.meal??input.mealType,MEALS,str(input.meal??input.mealType,80)),spice:normOption(input.spice??input.spiciness,SPICES),minutes:positive(input.minutes??input.cookTime??input.totalMinutes,1440),servings:positive(input.servings,1000),tags:[...new Set(arrayFrom(input.tags??input.dietaryTags).map(t=>normOption(t,DIETS)).filter(Boolean))],ingredients,steps,notes:str(input.notes,10000),photo:typeof input.photo==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=\n]+$/.test(input.photo)&&input.photo.length<8000000?input.photo:'',favorite:input.favorite===true,example:input.example===true,created:positive(input.created,Number.MAX_SAFE_INTEGER)||Date.now(),updated:positive(input.updated,Number.MAX_SAFE_INTEGER)||Date.now()};
}
export function parseAI(raw){
 const text=str(raw,1000000).replace(/^\uFEFF/,'');
 let parsed;
 for(const candidate of [text,text.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''),text.slice(text.indexOf('{'),text.lastIndexOf('}')+1),text.slice(text.indexOf('['),text.lastIndexOf(']')+1)]){
  if(!candidate)continue;
  try{parsed=JSON.parse(candidate);break}catch{}
 }
 if(parsed===undefined)throw Error('That does not look like the JSON from the recipe prompt. Try Copy AI prompt, or paste a plain recipe instead.');
 if(parsed&&Array.isArray(parsed.recipes))parsed=parsed.recipes;
 const items=Array.isArray(parsed)?parsed:[parsed];
 if(!items.length||items.length>50||items.some(x=>!x||typeof x!=='object'||Array.isArray(x)))throw Error('Please paste between 1 and 50 recipe objects.');
 const result=items.map(x=>normalizeRecipe(x));
 if(result.some(r=>!r.title||(!r.ingredients.length&&!r.steps.length)))throw Error('Each recipe needs a name and some ingredients or instructions. Check the copied response.');
 return result;
}
export function parsePlain(raw){
 const lines=str(raw,30000).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(!lines.length)throw Error('Paste some recipe text first.');
 let title='',section='',ingredients=[],steps=[],notes=[],servings=null,minutes=null;
 for(const item of lines){let line=item.replace(/^#{1,6}\s*/,'').replace(/^\*\*|\*\*$/g,'').trim();
  const head=line.match(/^(ingredients?|method|instructions?|directions?|steps?|preparation|notes?|tips?)\s*[:–-]?\s*(.*)$/i);
  if(head){section=/ingredient/i.test(head[1])?'ingredients':/notes?|tips?/i.test(head[1])?'notes':'steps';line=head[2].trim();if(!line)continue;}
  if(/^(serves|servings|yield)\s*:?\s*\d+/i.test(line)){servings=Number(line.match(/\d+/)[0]);continue;}
  if(/^(total time|time|ready in)\s*:?\s*\d+\s*(min|minutes)/i.test(line)){minutes=Number(line.match(/\d+/)[0]);continue;}
  if(!title&&!section){title=line;continue;}
  if(section==='ingredients')ingredients.push(line.replace(/^[-•]\s*/, ''));
  else if(section==='steps')steps.push(line.replace(/^[-•]\s*/, '').replace(/^\d+[.)]\s*/,''));
  else if(section==='notes')notes.push(line);
  else if(/^[-•]?\s*(?:\d|[¼½¾⅓⅔⅛])/.test(line)&&!/^\d+[.)]\s/.test(line))ingredients.push(line.replace(/^[-•]\s*/,''));
  else if(/^\d+[.)]\s/.test(line))steps.push(line.replace(/^\d+[.)]\s*/,''));
  else notes.push(line);
 }
 return normalizeRecipe({title,ingredients,steps,notes:notes.join('\n'),servings,minutes});
}
const fractions={'¼':0.25,'½':0.5,'¾':0.75,'⅓':1/3,'⅔':2/3,'⅛':0.125,'⅜':0.375,'⅝':0.625,'⅞':0.875};
const unitPattern=/^\s*(kilograms?|kgs?|grams?|g|millilit(?:re|er)s?|ml|lit(?:re|er)s?|l|tablespoons?|tbsp\.?|teaspoons?|tsp\.?|cups?|ounces?|oz|pounds?|lbs?|cloves?|pinch(?:es)?|handfuls?|sprigs?|slices?|tins?|cans?|packets?|bunch(?:es)?)\b\.?/i;
const unitMap={kilogram:'kg',kilograms:'kg',kgs:'kg',gram:'g',grams:'g',millilitre:'ml',millilitres:'ml',milliliter:'ml',milliliters:'ml',litre:'l',litres:'l',liter:'l',liters:'l',tablespoon:'tbsp',tablespoons:'tbsp',teaspoon:'tsp',teaspoons:'tsp',cups:'cup',ounces:'oz',ounce:'oz',pound:'lb',pounds:'lb',lbs:'lb',cloves:'clove',pinches:'pinch',handfuls:'handful',sprigs:'sprig',slices:'slice',tins:'tin',cans:'can',packets:'packet',bunches:'bunch'};
export function parseIngredient(raw){
 const text=str(raw,500).replace(/^[-•]\s*/,'');
 let quantity=null,rest=text,rawQuantity='';
 const match=rest.match(/^(?:(\d+)\s+(\d+)\/(\d+)|(\d+)?\s*([¼½¾⅓⅔⅛⅜⅝⅞])|(\d+)\/(\d+)|(\d+(?:[.,]\d+)?))(?=\s|[a-zA-Z]|$)/);
 if(match){
  const m=match;
  if(m[1]!=null)quantity=Number(m[1])+Number(m[2])/Number(m[3]);else if(m[5])quantity=Number(m[4]||0)+fractions[m[5]];else if(m[6]!=null)quantity=Number(m[6])/Number(m[7]);else quantity=Number(m[8].replace(',','.'));
  rawQuantity=match[0].trim();rest=rest.slice(match[0].length).trim();
  if(!Number.isFinite(quantity)||quantity<=0||/^(?:[-–—]|to\b|x\b|×|\/)/i.test(rest)){return {raw:text,quantity:null,unit:'',name:text,rawQuantity:''};}
 }
 let unit='';
 if(quantity!==null){const u=rest.match(unitPattern);if(u){const name=u[1].toLowerCase().replace(/\./g,'');unit=unitMap[name]||name;rest=rest.slice(u[0].length).trim();}}
 return {raw:text,quantity,unit,name:rest||text,rawQuantity};
}
const alias={'spring onions':'scallion','spring onion':'scallion','scallions':'scallion','bell peppers':'pepper','bell pepper':'pepper','capsicum':'pepper','scotch bonnet':'chilli','chili':'chilli','chiles':'chilli','chillies':'chilli','garbanzo beans':'chickpea','garbanzo bean':'chickpea','aubergine':'eggplant','courgette':'zucchini','coriander leaves':'cilantro','fresh coriander':'cilantro','caster sugar':'sugar','plain flour':'flour','self raising flour':'flour','self-raising flour':'flour','minced beef':'beef mince','ground beef':'beef mince','chicken breasts':'chicken breast','chicken thighs':'chicken thigh','tomatoes':'tomato','potatoes':'potato','leaves':'leaf','mushrooms':'mushroom','eggs':'egg','onions':'onion','carrots':'carrot','lentils':'lentil','beans':'bean','chickpeas':'chickpea','peppers':'pepper','prawns':'prawn','shrimp':'prawn','aubergines':'eggplant','courgettes':'zucchini','noodles':'noodle'};
const cleaned=(s)=>str(s,500).toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[,;].*$/,' ').replace(/\b(?:fresh|large|small|medium|finely|roughly|thinly|chopped|sliced|diced|crushed|minced|grated|peeled|drained|optional|organic|ripe|for serving|to taste|extra virgin|boneless|skinless)\b/g,' ').replace(/[^a-z0-9 -]/g,' ').replace(/\s+/g,' ').trim();
export function ingredientKey(s){
 let n=cleaned(parseIngredient(s).name);
 n=alias[n]||n;
 n=n.split(' ').map(x=>alias[x]||((x.length>3&&x.endsWith('s')&&!/(ss|us|is)$/.test(x))?x.slice(0,-1):x)).join(' ');
 return alias[n]||n;
}
export function formatQuantity(q){
 if(!Number.isFinite(q))return '';
 const rounded=Math.round(q*100)/100;
 const i=Math.floor(rounded), f=rounded-i;
 for(const [v,glyph] of [[0.125,'⅛'],[0.25,'¼'],[0.33,'⅓'],[0.375,'⅜'],[0.5,'½'],[0.625,'⅝'],[0.67,'⅔'],[0.75,'¾'],[0.875,'⅞']])if(Math.abs(f-v)<0.012)return (i?i+' ':'')+glyph;
 return String(rounded);
}
export function scaleIngredient(raw,factor){
 const p=parseIngredient(raw);
 if(p.quantity===null||factor===1||!Number.isFinite(factor)||factor<=0)return p.raw;
 // Keep original wording and units; only replace a clearly recognised leading quantity.
 return formatQuantity(p.quantity*factor)+p.raw.slice(p.raw.indexOf(p.rawQuantity)+p.rawQuantity.length);
}
const excludedPairs = [['rice','rice vinegar'],['oil','olive oil'],['pepper','black pepper'],['milk','coconut milk'],['milk','oat milk'],['flour','corn flour'],['tomato','tomato paste'],['tomato','tomato puree'],['chicken','chicken stock'],['beef','beef stock'],['fish','fish sauce']];
export function isAvailable(raw,pantry){
 const ingredient=ingredientKey(raw);
 if(!ingredient)return false;
 return pantry.some(x=>{
  const p=ingredientKey(x);
  if(!p)return false;
  if(ingredient===p)return true;
  if(excludedPairs.some(([a,b])=>p===a&&ingredient===b||ingredient===a&&p===b))return false;
  // Broad selection such as "chicken" can cover a more specific chicken cut. Never match arbitrary substrings.
  const iw=ingredient.split(' '),pw=p.split(' ');
  return pw.length===1&&iw.includes(p)&&!/(sauce|stock|powder|flour|paste|vinegar|oil|juice)\b/.test(ingredient);
 });
}
export function matchRecipe(r,pantry){
 const matched=[],missing=[];
 for(const raw of r.ingredients)(isAvailable(raw,pantry)?matched:missing).push(raw);
 return {matched,missing,total:r.ingredients.length,score:r.ingredients.length?matched.length/r.ingredients.length:0};
}
export const BLANK_FILTERS={q:'',cuisine:'',meal:'',spice:'',time:'',tags:[],favorites:false};
export function filterRecipes(recipes,f){
 const q=str(f.q,180).toLowerCase();
 return recipes.filter(r=>(!q||[r.title,r.cuisine,r.meal,...r.tags,...r.ingredients].some(v=>v.toLowerCase().includes(q)))&&(!f.cuisine||r.cuisine===f.cuisine)&&(!f.meal||r.meal===f.meal)&&(!f.spice||r.spice===f.spice)&&(!f.time||(r.minutes!==null&&r.minutes<=Number(f.time)))&&(!f.favorites||r.favorite)&&(!f.tags?.length||f.tags.every(tag=>r.tags.includes(tag))));
}
export const SAMPLE_RECIPES=[
 {title:'Lemon & herb chicken traybake',cuisine:'Mediterranean',meal:'Dinner',spice:'Mild',minutes:45,servings:2,tags:['High protein','Gluten free','Dairy free'],ingredients:['2 chicken breasts','350 g potatoes','1 red onion','1 lemon','2 tbsp olive oil','2 cloves garlic','1 tsp dried oregano','salt and black pepper'],steps:['Preheat the oven to 200°C (180°C fan).','Cut the potatoes into small pieces and slice the onion. Toss with oil, crushed garlic and oregano in a roasting tray.','Roast the vegetables for 15 minutes. Add the chicken and lemon wedges and season.','Roast until the chicken is cooked through and the potatoes are golden, about 20–25 minutes.','Serve with the roasted lemon and any tray juices.'],notes:'Example recipe to demonstrate the app.',example:true},
 {title:'Tomato & basil pasta',cuisine:'Italian',meal:'Dinner',spice:'Mild',minutes:25,servings:2,tags:['Vegetarian'],ingredients:['200 g pasta','400 g chopped tomatoes','2 cloves garlic','1 onion','1 tbsp olive oil','1 handful basil','30 g vegetarian hard cheese'],steps:['Cook the pasta following the packet instructions.','Soften the chopped onion and garlic in the olive oil.','Add the tomatoes and simmer for 12–15 minutes.','Toss the drained pasta in the sauce and finish with basil and cheese.'],notes:'Example recipe to demonstrate the app.',example:true},
 {title:'Chickpea & spinach curry',cuisine:'Indian',meal:'Dinner',spice:'Medium',minutes:30,servings:4,tags:['Vegan','Vegetarian','Gluten free','Dairy free'],ingredients:['2 tins chickpeas','200 g spinach','1 onion','2 cloves garlic','1 tbsp olive oil','2 tsp curry powder','400 g chopped tomatoes','200 ml coconut milk'],steps:['Soften the onion and garlic in oil.','Stir in the curry powder for a minute, then add tomatoes, drained chickpeas and coconut milk.','Simmer gently for 15 minutes. Stir in spinach until wilted.','Taste and season. Serve with your preferred side.'],notes:'Example recipe to demonstrate the app.',example:true}
].map(r=>normalizeRecipe(r));
