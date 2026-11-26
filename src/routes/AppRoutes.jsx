import {lazy,Suspense} from 'react';
import {Navigate,Route,Routes} from 'react-router-dom';
import PublicRoute from '../components/PublicRoute';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminRoute from '../components/AdminRoute';
import StoreLayout from '../layouts/StoreLayout';
import Home from '../pages/Home';
import {Auth} from '../pages/auth/index.js';
import NotFound from '../pages/NotFound';
import AuthCallback from '../pages/AuthCallback';


function lazyPage(load,label="Opening your page…"){
 const Component=lazy(load);
 return function DeferredPage(props){return <Suspense fallback={<div className="route-loading" role="status">{label}</div>}><Component {...props}/></Suspense>;};
}
const AdminLayout=lazyPage(()=>import('../layouts/AdminLayout'));
const About=lazyPage(()=>import('../pages/About'));
const Account=lazyPage(()=>import('../pages/Account'),'Loading your account…');
const Cart=lazyPage(()=>import('../pages/Cart'));
const CategoryProducts=lazyPage(()=>import('../pages/CategoryProducts'));
const Checkout=lazyPage(()=>import('../pages/Checkout'));
const Collections=lazyPage(()=>import('../pages/Collections'));
const OrderConfirmation=lazyPage(()=>import('../pages/OrderConfirmation'));
const Orders=lazyPage(()=>import('../pages/Orders'));
const Product=lazyPage(()=>import('../pages/Product'));
const Shop=lazyPage(()=>import('../pages/Shop'));
const Wishlist=lazyPage(()=>import('../pages/Wishlist'));
const Analytics=lazyPage(()=>import('../admin/Analytics'));
const Customers=lazyPage(()=>import('../admin/Customers'));
const Dashboard=lazyPage(()=>import('../admin/Dashboard'));
const Inventory=lazyPage(()=>import('../admin/Inventory'));
const AdminOrders=lazyPage(()=>import('../admin/Orders'));
const ProductEditor=lazyPage(()=>import('../pages/admin/ProductEditor'));
const Products=lazyPage(()=>import('../pages/admin/Products'));
const Reviews=lazyPage(()=>import('../admin/Reviews'));
const InstagramReels=lazyPage(()=>import('../admin/InstagramReels'));
const AdminCatalogSection=lazyPage(()=>import('../pages/admin/AdminCatalogSection'));
const ContactSupport=lazyPage(()=>import('../pages/ContactSupport'));
const SupportManagement=lazyPage(()=>import('../pages/admin/SupportManagement'));
const Payments=lazyPage(()=>import('../admin/Payments'));
const Newsletter=lazyPage(()=>import('../admin/Newsletter'));
const Unsubscribe=lazyPage(()=>import('../pages/Unsubscribe'));
const CustomGift=lazyPage(()=>import('../pages/CustomGift'));
const LoveGalleryAdmin=lazyPage(()=>import('../admin/LoveGallery'));

export default function AppRoutes({location}){
  return <Routes location={location}>
    <Route element={<StoreLayout/>}>
      <Route element={<PublicRoute/>}>
        <Route index element={<Home/>}/>
        <Route path="unsubscribe" element={<Unsubscribe/>}/>
        <Route path="shop" element={<Shop/>}/>
        <Route path="custom-gift" element={<CustomGift/>}/>
        <Route path="search" element={<Shop/>}/>
        <Route path="about" element={<About/>}/>
        <Route path="contact-support" element={<ContactSupport/>}/>
        <Route path="support" element={<Navigate to="/contact-support" replace/>}/>
        <Route path="collections" element={<Collections/>}/>
        <Route path="accessories" element={<Collections isAccessory/>}/>
        <Route path="collections/:category" element={<CategoryProducts section="collections"/>}/>
        <Route path="accessories/:category" element={<CategoryProducts section="accessories"/>}/>
        <Route path="product/:id" element={<Product/>}/>
        <Route element={<PublicRoute guestOnly/>}>
          <Route path="login" element={<Auth/>}/>
          <Route path="register" element={<Auth/>}/>
        </Route>
        <Route path="reset-password" element={<Auth/>}/>
        <Route path="auth" element={<Auth/>}/>
        <Route path="auth/callback" element={<AuthCallback/>}/>
      </Route>
      <Route element={<ProtectedRoute/>}>
        <Route path="cart" element={<Cart/>}/>
        <Route path="checkout" element={<Checkout/>}/>
        <Route path="order-confirmation/:orderId" element={<OrderConfirmation/>}/>
        <Route path="orders" element={<Orders/>}/>
        <Route path="wishlist" element={<Wishlist/>}/>
        <Route path="account" element={<Account/>}/>
      </Route>
      <Route path="*" element={<NotFound/>}/>
    </Route>
    <Route path="admin" element={<AdminRoute><AdminLayout/></AdminRoute>}>
      <Route index element={<Dashboard/>}/>
      <Route path="products" element={<Products/>}/>
      <Route path="products/create" element={<ProductEditor/>}/>
      <Route path="products/:id/edit" element={<ProductEditor/>}/>
      <Route path="products/new" element={<ProductEditor/>}/>
      <Route path="products/:id" element={<ProductEditor/>}/>
      <Route path="collections" element={<AdminCatalogSection isAccessory={false}/>}/>
      <Route path="accessories" element={<AdminCatalogSection isAccessory/>}/>
      <Route path="instagram-reels" element={<InstagramReels/>}/>
      <Route path="love-gallery" element={<LoveGalleryAdmin/>}/>
      <Route path="categories" element={<Navigate to="/admin/collections?tab=categories" replace/>}/>
      <Route path="orders" element={<AdminOrders/>}/>
      <Route path="payments" element={<Payments/>}/>
      <Route path="newsletter" element={<Newsletter/>}/>
      <Route path="customers" element={<Customers/>}/>
      <Route path="inventory" element={<Inventory/>}/>
      <Route path="analytics" element={<Analytics/>}/>
      <Route path="reviews" element={<Reviews/>}/>
      <Route path="support" element={<SupportManagement/>}/>
      <Route path="*" element={<NotFound/>}/>
    </Route>
  </Routes>;
}
