const tg=window.Telegram?.WebApp;tg?.ready();tg?.expand();const socket=io(),$=id=>document.getElementById(id);
let mode=2,me=null,state=null,selected=null;
const guestId=localStorage.durakGuestId||(localStorage.durakGuestId="guest-"+Math.random().toString(36).slice(2));
function toast(t){$("toast").textContent=t;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",3000)}
function ask(event,data){return new Promise(resolve=>socket.emit(event,data,resolve))}
async function enter(){const r=await ask("enter",{initData:tg?.initData||"",guestId,name:tg?.initDataUnsafe?.user?.first_name||"Гость"});if(!r.ok)return toast(r.error);me=r.player;$("balance").textContent=r.balance.toLocaleString("ru-RU")}
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;document.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("active",x===b))});
$("create").onclick=async()=>{const r=await ask("create",{mode,stake:+$("stake").value});if(!r.ok)return toast(r.error);toast("Комната "+r.code+" создана. Отправь код другу.")};
$("join").onclick=async()=>{const r=await ask("join",{code:$("code").value});if(!r.ok)toast(r.error)};
$("find").onclick=async()=>{const r=await ask("find",{mode,stake:+$("stake").value});if(!r.ok)toast(r.error)};
$("take").onclick=()=>socket.emit("action",{action:"take"});$("pass").onclick=()=>socket.emit("action",{action:"pass"});
$("attack").onclick=()=>{if(!selected)return toast("Выбери карту.");socket.emit("action",{action:"attack",cardId:selected});selected=null};
$("back").onclick=()=>{$("game").classList.add("hidden");$("lobby").classList.remove("hidden")};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function card(c,click=false){return `<div class="card ${["♥","♦"].includes(c.suit)?"red":""} ${selected===c.id?"selected":""}" ${click?`data-id="${c.id}"`:""}><span>${c.rank}${c.suit}</span><b style="text-align:center;font-size:22px">${c.suit}</b><span style="text-align:right">${c.rank}</span></div>`}
function render(s){state=s;$("lobby").classList.add("hidden");$("game").classList.remove("hidden");$("room").textContent=s.code;$("trump").textContent=s.trump||"—";$("deck").textContent=s.deckCount;$("balance").textContent=s.balance.toLocaleString("ru-RU");$("message").textContent=s.message+(s.creatorView?" · Личный режим создателя включён":"");
$("players").innerHTML=s.players.map(p=>`<div class="player">${esc(p.name)}<br>${p.id===s.turnId?"Атакует":p.id===s.defenderId?"Защищается":"Карт: "+p.handCount}${p.hand.length&&p.id!==s.viewerId?" · карты видны создателю":""}</div>`).join("");
$("cards").innerHTML=s.table.map(t=>`<span class="pair">${card(t.a)}${t.d?card(t.d):""}</span>`).join("");
const own=s.players.find(p=>p.id===s.viewerId);$("hand").innerHTML=(own?.hand||[]).map(c=>card(c,true)).join("");$("hand").querySelectorAll("[data-id]").forEach(el=>el.onclick=()=>{selected=el.dataset.id;render(state)});
$("take").disabled=s.defenderId!==s.viewerId;$("pass").disabled=s.turnId!==s.viewerId;$("attack").disabled=s.turnId!==s.viewerId;
if(s.status==="waiting")$("message").textContent=`Ожидание игроков: ${s.players.length}/${s.mode}. Код: ${s.code}`;
if(s.status==="finished")$("message").textContent=s.message;
}
socket.on("state",render);socket.on("connect",enter);socket.on("disconnect",()=>toast("Соединение потеряно, переподключаемся."));
