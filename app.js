const $=id=>document.getElementById(id), chat=$("chat");
let history=JSON.parse(localStorage.getItem("nova_history")||"[]");
function draw(){chat.innerHTML="";if(!history.length)history=[{role:"assistant",content:"Привет! Я NovaAI."}];history.forEach(m=>{let d=document.createElement("div");d.className="msg "+(m.role==="user"?"user":"bot");d.textContent=m.content;chat.append(d)});chat.scrollTop=chat.scrollHeight}
function save(){localStorage.setItem("nova_history",JSON.stringify(history))}
$("save").onclick=()=>{["mode","endpoint","model","key","system"].forEach(k=>localStorage.setItem("nova_"+k,$(k).value));alert("Настройки сохранены в этом браузере.")};
["mode","endpoint","model","key","system"].forEach(k=>{let v=localStorage.getItem("nova_"+k);if(v!==null)$(k).value=v});
$("clear").onclick=()=>{history=[];save();draw()};
$("export").onclick=()=>{let a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(history,null,2)],{type:"application/json"}));a.href=u;a.download="novaai-history.json";a.click();URL.revokeObjectURL(u)};
$("form").onsubmit=async e=>{e.preventDefault();let q=$("prompt").value.trim();if(!q)return;$("prompt").value="";history.push({role:"user",content:q});draw();save();
let answer="Демонстрационный режим: подключи API в настройках, чтобы получать ответы модели.";
if(localStorage.getItem("nova_mode")==="api"){
try{let endpoint=localStorage.getItem("nova_endpoint"),key=localStorage.getItem("nova_key"),model=localStorage.getItem("nova_model"),system=localStorage.getItem("nova_system")||"Ты полезный помощник.";
if(!endpoint||!model)throw Error("Укажи адрес API и модель в настройках.");
let messages=[{role:"system",content:system},...history.filter(x=>x.role!=="assistant"||x.content!=="Привет! Я NovaAI.")];
let r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",...(key?{Authorization:"Bearer "+key}:{})},body:JSON.stringify({model,messages,temperature:.7})});
let data=await r.json();if(!r.ok)throw Error(data.error?.message||"Ошибка API "+r.status);
answer=data.choices?.[0]?.message?.content||"Пустой ответ API.";
}catch(err){answer="Не удалось получить ответ: "+err.message}
}
history.push({role:"assistant",content:answer});save();draw()};
draw();
if("serviceWorker"in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
