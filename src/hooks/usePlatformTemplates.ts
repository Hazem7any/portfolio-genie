import {useEffect,useState} from "react";
import {themeNames} from "../data/themes";
import type {ThemeName} from "../types/portfolio";
export function usePlatformTemplates(){
 const [available,setAvailable]=useState<ThemeName[]>(themeNames.slice());
 const [ready,setReady]=useState(false);
 useEffect(()=>{const c=new AbortController();let active=true;
  const timer=window.setTimeout(()=>{c.abort();if(active)setReady(true);},3500);
  fetch("/api/platform",{credentials:"omit",cache:"no-store",signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(!active||c.signal.aborted)return;const names=Array.isArray(d.templateOrder)?d.templateOrder.filter((n:unknown):n is ThemeName=>typeof n==="string"&&themeNames.includes(n as ThemeName)):[];if(names.length)setAvailable([...new Set<ThemeName>(names)]);}).catch(()=>{}).finally(()=>{clearTimeout(timer);if(active)setReady(true);});
  return()=>{active=false;clearTimeout(timer);c.abort();};
 },[]);
 return {available,ready};
}
