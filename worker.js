const PROVIDERS = {
  openai:    { url: "https://api.openai.com/v1/chat/completions", key: "OPENAI_API_KEY" },
  openrouter:{ url: "https://openrouter.ai/api/v1/chat/completions", key: "OPENROUTER_API_KEY" },
  deepseek:  { url: "https://api.deepseek.com/chat/completions", key: "DEEPSEEK_API_KEY" },
  groq:      { url: "https://api.groq.com/openai/v1/chat/completions", key: "GROQ_API_KEY" },
  mistral:   { url: "https://api.mistral.ai/v1/chat/completions", key: "MISTRAL_API_KEY" },
  together:  { url: "https://api.together.xyz/v1/chat/completions", key: "TOGETHER_API_KEY" },
  fireworks: { url: "https://api.fireworks.ai/inference/v1/chat/completions", key: "FIREWORKS_API_KEY" }
};
const cors = origin => ({
  "Access-Control-Allow-Origin": origin || "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});
function json(data,status,origin){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json",...cors(origin)}})}
export default {
 async fetch(request,env){
  const origin=request.headers.get("Origin")||"";
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors(env.ALLOWED_ORIGIN||origin)});
  if(request.method!=="POST")return json({error:"Use POST /chat"},405,env.ALLOWED_ORIGIN||origin);
  if(env.ALLOWED_ORIGIN && origin!==env.ALLOWED_ORIGIN)return json({error:"Origin not allowed"},403,env.ALLOWED_ORIGIN);
  const url=new URL(request.url);if(url.pathname!=="/chat")return json({error:"Not found"},404,env.ALLOWED_ORIGIN||origin);
  try{
   const body=await request.json();
   const provider=String(body.provider||"");const config=PROVIDERS[provider];
   if(!config)return json({error:"Unsupported provider"},400,env.ALLOWED_ORIGIN||origin);
   const apiKey=env[config.key];if(!apiKey)return json({error:`Server secret ${config.key} is not configured`},503,env.ALLOWED_ORIGIN||origin);
   const model=String(body.model||"").trim();if(!model||model.length>160)return json({error:"Invalid model"},400,env.ALLOWED_ORIGIN||origin);
   const messages=Array.isArray(body.messages)?body.messages.slice(-30):[];
   const safeMessages=messages.filter(m=>["user","assistant"].includes(m.role)&&typeof m.content==="string").map(m=>({role:m.role,content:m.content.slice(0,12000)}));
   if(typeof body.system==="string"&&body.system.trim())safeMessages.unshift({role:"system",content:body.system.slice(0,4000)});
   if(!safeMessages.length)return json({error:"No messages"},400,env.ALLOWED_ORIGIN||origin);
   const upstream=await fetch(config.url,{method:"POST",headers:{"Authorization":`Bearer ${apiKey}`,"Content-Type":"application/json"},body:JSON.stringify({model,messages:safeMessages,temperature:0.7})});
   const data=await upstream.json().catch(()=>({}));
   if(!upstream.ok)return json({error:data.error?.message||`Provider error ${upstream.status}`},upstream.status,env.ALLOWED_ORIGIN||origin);
   const text=data.choices?.[0]?.message?.content;
   if(typeof text!=="string")return json({error:"Unexpected provider response"},502,env.ALLOWED_ORIGIN||origin);
   return json({text,model:data.model||model,provider},200,env.ALLOWED_ORIGIN||origin);
  }catch(e){return json({error:e.message||"Bad request"},400,env.ALLOWED_ORIGIN||origin)}
 }
};