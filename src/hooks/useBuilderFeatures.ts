import {useEffect,useState} from "react";
export type Feature = "hero"|"skills"|"description"|"about" |"analyzer" |"jobmatch"|"assistant"|"interview" ;
const keys:Feature[]=["hero","skills","description","about" ,"analyzer" ,"jobmatch","assistant","interview" ];
export function useBuilderFeatures(){
 const [features,setFeatures]=useState<Partial<Record<Feature,boolean>>>({});
 useEffect(()=>{const c=new AbortController();const timer=window.setTimeout(()=>c.abort(),5000);fetch("/api/platform",{credentials:"omit",cache:"no-store",signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(c.signal.aborted)return;setFeatures(Object.fromEntries(keys.map(k=>[k,d.aiEnabled===true&&d.ai?.[k]===true])));}).catch(()=>{}).finally(()=>clearTimeout(timer));return()=>{clearTimeout(timer);c.abort();};},[]);
 return (key:Feature)=>features[key]===true;
}
