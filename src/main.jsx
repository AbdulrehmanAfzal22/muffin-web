import React from 'react';
import './styles/storefront.css';
import {createRoot} from 'react-dom/client';
import {useEffect,useRef} from 'react';
import {useLocation} from 'react-router-dom';
import {BrowserRouter} from 'react-router-dom';
import {AnimatePresence,LayoutGroup} from 'framer-motion';
import {Toaster} from 'sonner';
import {SessionProvider} from './context/SessionContext';
import CursorProvider from './components/CursorProvider';
import AppRoutes from './routes/AppRoutes';
import AuthRedirectGate from './components/AuthRedirectGate';
// Preserve old prototype bookmarks while moving to real routes.
if(['#home','#shop','#admin','#account'].includes(location.hash)){history.replaceState(null,'',location.hash==='#home'?'/':location.hash.slice(1));}

function App(){
  return (
    <BrowserRouter>
      <CursorProvider>
        <SessionProvider>
          <AuthRedirectGate><RouteTransitions/></AuthRedirectGate>
          <Toaster richColors position="bottom-right"/>
        </SessionProvider>
      </CursorProvider>
    </BrowserRouter>
  );
}

function RouteTransitions(){
  const location=useLocation();
  const initialRender=useRef(true);
  useEffect(()=>{
    if(initialRender.current){initialRender.current=false;return undefined;}
    const timer=window.setTimeout(()=>window.scrollTo(0,0),0);
    return()=>window.clearTimeout(timer);
  },[location.pathname]);
  return <LayoutGroup id="maison-elan-routes"><AnimatePresence mode="popLayout" initial={false}><AppRoutes location={location}/></AnimatePresence></LayoutGroup>;
}

createRoot(document.getElementById('root')).render(<App/>);
