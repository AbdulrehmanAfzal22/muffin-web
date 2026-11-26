import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';
import {ensureImportedImages,importedCatalogImages} from '../../lib/importedCatalogImages.mjs';

export default function ImportedCatalogMediaSync(){
 const [attempt,setAttempt]=useState(0),[state,setState]=useState('syncing');
 useEffect(()=>{let active=true;
  async function sync(){try{
   // Only sync photos whose editable database records still exist.
   const {data,error}=await supabase.from('product_images').select('path').in('path',Object.keys(importedCatalogImages));
   if(error)throw error;
   await ensureImportedImages(supabase,data||[]);
   if(active)setState('done');
  }catch{if(active)setState('error');}}
  sync();return()=>{active=false;};
 },[attempt]);
 if(state==='done')return null;
 return <p role="status" style={{fontSize:12,lineHeight:1.6,padding:'12px 16px',border:'1px solid #c7ad94',borderRadius:10,color:'inherit'}}>{state==='syncing'?'Syncing imported product photos to your media library…':<>Product photo sync needs a retry. Your catalog is available. <button type="button" onClick={()=>{setState('syncing');setAttempt(n=>n+1);}}>Retry photo sync</button></>}</p>;
}
