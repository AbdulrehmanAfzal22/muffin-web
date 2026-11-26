import './BrandLogo.css';
/** Uses the customer-supplied rainbow MELLOW MUFFIN artwork, not a recreated wordmark. */
export default function BrandLogo({className='',alt='Mellow Muffin',full=false}){
 return <span className={`mellow-brand mellow-brand--original ${className}`} role="img" aria-label={alt||'Mellow Muffin'}>
   <img className="mellow-brand__original" src="/assets/mellow-brand/mellow-muffin-logo-display.png" alt="" width="174" height="126" loading="eager"/>
 </span>;
}
