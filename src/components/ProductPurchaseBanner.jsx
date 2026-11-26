import {purchaseBannerText} from '../lib/purchaseBanner';
import '../styles/product-purchase-banner.css';

export default function ProductPurchaseBanner({product,className=''}){
  if(product?.price_defined===false || product?.purchase_count===null || product?.purchase_count===undefined)return null;
  return <div className={`product-purchase-banner ${className}`.trim()}>
    <span className="product-purchase-banner__shoppers" aria-hidden="true">{['rose','lilac','peach'].map(avatar=><span key={avatar}><img src={`/assets/shoppers/${avatar}.svg`} alt="" width="32" height="32" loading="lazy" decoding="async" draggable={false}/></span>)}</span>
    <span className="product-purchase-banner__text">{purchaseBannerText(product.purchase_count)}</span>
  </div>;
}
