const meals=[
 {date:"12/24 (목) 저녁",name:"스테이크 + 구운 채소",icon:"🥩",items:[["스테이크용 소고기","400g","meat"],["아스파라거스","1팩","veg"],["양송이버섯","1팩","veg"],["버터","1개","dairy"]]},
 {date:"12/25 (금) 점심",name:"베이컨 토마토 파스타",icon:"🍝",items:[["스파게티면","1팩","pantry"],["베이컨","150g","meat"],["토마토 파스타소스","1병","pantry"]]},
 {date:"12/25 (금) 저녁",name:"소고기 샤브샤브",icon:"🍲",items:[["샤브샤브용 소고기","400g","meat"],["알배추","1개","veg"],["숙주","1봉","veg"],["버섯 모둠","1팩","veg"],["코인육수","1팩","pantry"]]},
 {date:"12/26 (토) 점심",name:"샤브샤브 칼국수",icon:"🍜",items:[["칼국수면","2인분","pantry"]],note:"전날 남겨둔 샤브샤브 육수와 채소 활용"},
 {date:"12/26 (토) 저녁",name:"제육볶음 + 쌈채소",icon:"🥬",items:[["돼지 앞다리살","400g","meat"],["양파","3개","veg"],["대파","1단","veg"],["쌈채소","1팩","veg"],["고추장","500g","pantry"],["다진 마늘","200g","veg"]]},
 {date:"12/27 (일) 점심",name:"참치 김치볶음밥",icon:"🍚",items:[["참치캔","1개","pantry"],["계란","10구","dairy"]]},
 {date:"12/27 (일) 저녁",name:"순두부찌개 + 계란말이",icon:"🥘",items:[["순두부","1봉","dairy"],["애호박","1개","veg"],["찌개용 돼지고기","150g","meat"]]},
 {date:"12/24–12/27",name:"아침 및 간식",icon:"🍓",items:[["딸기","1팩","veg"],["그릭요거트","","dairy"],["식빵","","bakery"],["우유","","dairy"],["크리스마스 케이크","","bakery"]]}
].map((group,i)=>({...group,items:group.items.map(([name,qty,category],j)=>({id:i+"-"+j,name,qty,category}))}));
const categories=[["meat","육류","🥩"],["veg","채소·과일","🥬"],["dairy","계란·두부·유제품","🥛"],["pantry","면·양념·가공식품","🧂"],["bakery","베이커리·디저트","🍞"]];
const allItems=meals.flatMap(g=>g.items);
const key="our-grocery-2026-12-24-v1";
let checked=new Set(),filter="all",mode="meals";
try{const state=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(state))checked=new Set(state.filter(id=>allItems.some(x=>x.id===id)));}catch(e){document.querySelector("#storageStatus").textContent="기기 저장을 사용할 수 없어요";}
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
function save(){try{localStorage.setItem(key,JSON.stringify([...checked]));}catch(e){$("storageStatus").textContent="기기 저장을 사용할 수 없어요";}}
function render(){
 const n=checked.size,total=allItems.length,left=total-n,pct=Math.round(n/total*100);
 $("count").textContent=n;$("total").textContent=total;$("fill").style.width=pct+"%";
 document.querySelector(".bar").setAttribute("aria-valuenow",pct);
 $("remaining").textContent=left?left+"개 더 담으면 장보기 완료!":"모두 담았어요!";
 $("footerCount").textContent=left?left+"개 남음":"장보기 완료!";
 for(const id of ["all","todo"]){$(id).classList.toggle("active",id===filter);$(id).setAttribute("aria-pressed",id===filter);}
 $("view").textContent=mode==="meals"?"매장별 보기":"메뉴별 보기";$("view").setAttribute("aria-label",$("view").textContent);
 const groups=mode==="meals"?meals:categories.map(([id,name,icon])=>({name,icon,date:"",items:allItems.filter(x=>x.category===id)}));
 const container=$("list");container.replaceChildren();
 for(const group of groups){
  const items=group.items.filter(x=>filter==="all"||!checked.has(x.id));
  if(!items.length)continue;
  const section=el("section","meal");
  const header=el("div","meal-header"),icon=el("span","meal-icon",group.icon);icon.setAttribute("aria-hidden","true");header.append(icon);
  const info=el("div","meal-info");if(group.date)info.append(el("div","meal-date",group.date));info.append(el("h2","",group.name));header.append(info);
  const num=group.items.filter(x=>checked.has(x.id)).length;header.append(el("span","meal-count"+(num===group.items.length?" done":""),num+"/"+group.items.length));section.append(header);
  const rows=el("div","items");
  for(const item of items){
   const done=checked.has(item.id);const button=el("button","item"+(done?" checked":""));button.type="button";button.setAttribute("role","checkbox");button.setAttribute("aria-checked",done);button.setAttribute("aria-label",item.name+(item.qty?" "+item.qty:""));button.dataset.itemId=item.id;
   const box=el("span","checkbox",done?"✓":"");box.setAttribute("aria-hidden","true");button.append(box,el("span","name",item.name),el("span","qty",item.qty));button.addEventListener("click",()=>{if(checked.has(item.id))checked.delete(item.id);else checked.add(item.id);save();render();if(filter==="all"){document.querySelector('[data-item-id="'+item.id+'"]')?.focus({preventScroll:true})}});rows.append(button);
  }
  section.append(rows);if(group.note)section.append(el("p","note",group.note));container.append(section);
 }
 if(!container.children.length){const empty=el("div","empty");empty.append(el("strong","","모두 구매했어요! 🎉"),el("p","","이제 맛있는 식사만 남았어요."));container.append(empty);}
}
$("all").onclick=()=>{filter="all";render()};$("todo").onclick=()=>{filter="todo";render()};$("view").onclick=()=>{mode=mode==="meals"?"categories":"meals";render()};$("reset").onclick=()=>{if(checked.size&&confirm("구매 체크를 모두 초기화할까요?")){checked.clear();save();render()}};
let installPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e});
$("install").onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else $("installDialog").showModal()};
$("closeInstall").onclick=()=>$("installDialog").close();
if(window.matchMedia("(display-mode: standalone)").matches||navigator.standalone)$("install").hidden=true;
window.addEventListener("appinstalled",()=>$("install").hidden=true);
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();
