import test from 'node:test';
import assert from 'node:assert/strict';
import {productionSiteOrigin,authCallbackUrl,emailConfirmationUrl,googleCallbackUrl,passwordResetUrl,safeReturnTo} from '../src/lib/authRedirects.mjs';
import {beginGoogleSignIn} from '../src/lib/googleSignIn.mjs';
test('Cosmetic callback stays on its own HTTPS storefront',()=>{
 assert.equal(new URL(authCallbackUrl('https://cosmetic.test','/checkout')).origin,'https://cosmetic.test');
 assert.equal(new URL(emailConfirmationUrl('/checkout')).origin,productionSiteOrigin);
 assert.equal(passwordResetUrl(),`${productionSiteOrigin}/reset-password`);
});
test('Original Bella origin is never a Cosmetic auth destination',()=>{
 for(const origin of ['https://bellabyrt.com','https://www.bellabyrt.com'])assert.equal(new URL(authCallbackUrl(origin)).origin,productionSiteOrigin);
});
test('Sign-in return paths reject external targets and authentication loops',()=>{
 for(const target of ['https://evil.test','//evil.test','/\\evil.test','/\nevil.test','/auth/callback','/login?returnTo=/checkout','/register',null])assert.equal(safeReturnTo(target),'/account');
 assert.equal(safeReturnTo('/checkout?step=payment'),'/checkout?step=payment');
});
test('Google sign-in checks enabled provider and preserves the current shop',async()=>{
 let requested;
 await beginGoogleSignIn({auth:{signInWithOAuth:async input=>{requested=input;return {data:{provider:'google'},error:null};}},supabaseUrl:'https://project.supabase.co',publishableKey:'public-test-key',origin:'https://cosmetic.test',returnTo:'/checkout',fetcher:async()=>({ok:true,json:async()=>({external:{google:true}})})});
 const url=new URL(requested.options.redirectTo);assert.equal(url.origin,'https://cosmetic.test');assert.equal(url.pathname,'/auth/callback');assert.equal(url.searchParams.get('returnTo'),'/checkout');
});
test('Disabled Google provider never starts OAuth',async()=>{
 let calls=0;
 await assert.rejects(()=>beginGoogleSignIn({auth:{signInWithOAuth:async()=>{calls++;}},supabaseUrl:'https://project.supabase.co',publishableKey:'test',origin:'https://cosmetic.test',fetcher:async()=>({ok:true,json:async()=>({external:{google:false}})})}),/currently unavailable/);assert.equal(calls,0);
});
test('Confirmation and recovery stay on the configured or current Cosmetic origin',()=>{
 const confirmation=new URL(emailConfirmationUrl('/checkout?step=payment#details'));assert.equal(confirmation.origin,productionSiteOrigin);assert.equal(confirmation.searchParams.get('returnTo'),'/checkout?step=payment#details');assert.equal(new URL(passwordResetUrl()).origin,productionSiteOrigin);
});
test('Encoded and normalized auth loops are rejected',()=>{
 for(const target of ['/./login','/%6cogin','/reset-password','/a/../register','/%5cevil.test','/%2f%2fevil.test','/%0aevil.test'])assert.equal(safeReturnTo(target),'/account');
});
test('Google development callbacks retain the exact loopback host and port',()=>{
 for(const origin of ['http://localhost:4173','http://127.0.0.1:5173','http://[::1]:4173','https://localhost:4173'])assert.equal(new URL(googleCallbackUrl(origin)).origin,origin);
});
test('HTTPS preview callbacks keep their host',()=>{assert.equal(new URL(googleCallbackUrl('https://preview.vercel.app')).origin,'https://preview.vercel.app');});
test('Unsafe origins and return destinations cannot redirect outside the store',()=>{
 for(const origin of ['http://localhost.evil.test','ftp://localhost','javascript://localhost','https://user:pass@evil.test',undefined])assert.equal(new URL(googleCallbackUrl(origin)).origin,productionSiteOrigin);
 for(const dest of ['https://evil.test','//evil.test','/%2f%2fevil.test','/login'])assert.equal(new URL(googleCallbackUrl('http://localhost:4173',dest)).searchParams.get('returnTo'),'/account');
});
test('Google provider status is checked again after configuration changes',async()=>{
 let enabled=false,calls=0;const args={auth:{signInWithOAuth:async()=>{calls++;return {data:{provider:'google'},error:null};}},supabaseUrl:'https://project.supabase.co',publishableKey:'test',origin:'http://localhost:4173',fetcher:async()=>({ok:true,json:async()=>({external:{google:enabled}})})};
 await assert.rejects(()=>beginGoogleSignIn(args),/currently unavailable/);enabled=true;await beginGoogleSignIn(args);assert.equal(calls,1);
});
