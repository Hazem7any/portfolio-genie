export type ChatHistoryEntry={role:"user"|"assistant";text:string};
export function normalizeChatMessage(value:string){return value.trim().slice(0,700);}
export function chatHistoryFor(items:ChatHistoryEntry[]):ChatHistoryEntry[]{return items.slice(-4).map(m=>({role:m.role,text:m.text.trim().slice(0,400)})).filter(m=>m.text.length>0);}
export function isChatSubmitKey(key:string,shift:boolean,composing:boolean,keyCode:number){return key==="Enter"&&!shift&&!composing&&keyCode!==229;}
export function fitChatPayload<T extends {history:ChatHistoryEntry[]}>(payload:T):T{
 const result={...payload,history:[...payload.history]};
 while(new TextEncoder().encode(JSON.stringify(result)).length>18000&&result.history.length)result.history.shift();
 return result;
}
