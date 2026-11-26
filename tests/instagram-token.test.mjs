import test from 'node:test';
import assert from 'node:assert/strict';
import {validateInstagramToken,instagramProfile} from '../supabase/functions/instagram-feed/token-input.mjs';
test('token input rejects missing, oversized and malformed values before storage',()=>{
 for(const token of [null,{},'', 'too-short','x'.repeat(4097),'A'.repeat(25)+' token','<'+ 'x'.repeat(30)+'>'])assert.throws(()=>validateInstagramToken(token));
 assert.equal(validateInstagramToken('  '+ 'A'.repeat(50)+'  '),'A'.repeat(50));
});
test('profile validation accepts Meta account identifiers and refuses invalid profiles',()=>{
 assert.deepEqual(instagramProfile({user_id:'123456789',username:'cosmetics.atelier'}),{instagram_user_id:'123456789',username:'cosmetics.atelier',profile_image_url:null});
 assert.equal(instagramProfile({data:[{id:'987654321',username:'my_shop'}]}).username,'my_shop');
 for(const p of [{},{user_id:'bad-id',username:'shop'},{user_id:'123',username:'bad/name'}])assert.throws(()=>instagramProfile(p));
});
