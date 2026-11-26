import {useEffect,useState} from 'react';
export function useArrivalClock(){
  const [now,setNow]=useState(()=>Date.now());
  useEffect(()=>{
    const update=()=>setNow(Date.now());
    const timer=window.setInterval(update,60000);
    window.addEventListener('focus',update);
    return()=>{window.clearInterval(timer);window.removeEventListener('focus',update);};
  },[]);
  return now;
}
