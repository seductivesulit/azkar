import {answerSchema,validateAnswer} from "./azkar-ai-answer";
export async function askLocalModel(model:string,prompt:string,message:string,count:number,request:typeof fetch=fetch){
 const response=await request("http://127.0.0.1:11434/api/chat",{method:"POST",redirect:"error",cache:"no-store",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(120000),body:JSON.stringify({model,stream:false,think:false,format:answerSchema,options:{temperature:0.1,num_ctx:8192,num_predict:2000},messages:[{role:"system",content:prompt+" Return JSON matching the supplied schema. Use only existing reference numbers. Keep the output concise."},{role:"user",content:message}]})});
 if(!response.ok)throw Error("AI_LOCAL_PROVIDER");
 const raw=await response.text();
 if(raw.length>120000)throw Error("AI_LOCAL_RESPONSE_LIMIT");
 const data=JSON.parse(raw);
 const content=data?.message?.content;
 if(data?.done!==true||data.done_reason==="length"||typeof content!=="string"||!content.trim()||content.length>35000)throw Error("AI_LOCAL_INCOMPLETE");
 const structured=validateAnswer(JSON.parse(content),count);
 const usage=Number.isSafeInteger(data.prompt_eval_count)&&Number.isSafeInteger(data.eval_count)&&data.prompt_eval_count>=0&&data.eval_count>=0?{promptTokens:data.prompt_eval_count,completionTokens:data.eval_count}:null;
 return {structured,usage};
}
