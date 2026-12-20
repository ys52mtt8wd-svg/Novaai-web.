const $=id=>document.getElementById(id), chat=$("chat");
const KEYS=["provider","model","gateway","system"];
let history=JSON.parse(localStorage.getItem("nova_history")||"[]");
function saveHistory(){localStorage.setItem("nova_history",JSON.stringify(history))}
function draw(){chat.innerHTML="";history.forEach(m=>{const d=document.createElement("div");d.className="msg "+(m.role==="user"?"user":"bot")+(m.error?" error":"");d.textContent=m.content;chat.append(d)});chat.scrollTop=chat.scrollHeight}
KEYS.forEach(k=>{const v=localStorage.getItem("nova_"+k);if(v!==null)$(k).value=v});
$("save").onclick=()=>{KEYS.forEach(k=>localStorage.setItem("nova_"+k,$(k).value.trim()));alert("Настройки сохранены на этом устройстве.")};
$("clear").onclick=()=>{history=[];saveHistory();draw()};
$("export").onclick=()=>{const a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(history,null,2)],{type:"application/json"}));a.href=u;a.download="novaai-history.json";a.click();URL.revokeObjectURL(u)};
$("form").onsubmit=async e=>{
 e.preventDefault();const text=$("prompt").value.trim();if(!text)return;
 const gateway=($("gateway").value||localStorage.getItem("nova_gateway")||"").trim();
 const provider=$("provider").value,model=$("model").value.trim(),system=$("system").value.trim();
 history.push({role:"user",content:text});$("prompt").value="";draw();saveHistory();
 if(!gateway||!model){history.push({role:"assistant",content:"Укажи адрес серверного шлюза и модель в настройках. API-ключ на сайте вводить не нужно.",error:true});draw();saveHistory();return}
 $("send").disabled=true;
 try{
  const response=await fetch(gateway.replace(/\/$/,"")+"/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({provider,model,system,messages:history.filter(m=>!m.error)})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||("HTTP "+response.status));
  history.push({role:"assistant",content:data.text||"Сервер вернул пустой ответ."});
 }catch(err){history.push({role:"assistant",content:"Ошибка подключения: "+err.message,error:true})}
 finally{$("send").disabled=false;saveHistory();draw()}
};
draw();