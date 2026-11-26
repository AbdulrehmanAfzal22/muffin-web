// This validates shape only. Meta verifies the actual token before it is stored.
export function validateInstagramToken(value){
 if(typeof value!=='string')throw new Error('Enter an Instagram access token.');
 const token=value.trim();
 if(token.length<20||token.length>4096||/\s|[<>]/.test(token))throw new Error('Enter a valid Instagram access token without spaces.');
 return token;
}
export function instagramProfile(profile){
 const row=profile?.data?.[0]||profile;
 const userId=String(row?.user_id||row?.id||'');
 const username=String(row?.username||'');
 if(!/^\d+$/.test(userId)||!/^\w[\w.]{0,29}$/.test(username))throw new Error('The token did not return a valid Instagram professional profile.');
 return {instagram_user_id:userId,username,profile_image_url:typeof row.profile_picture_url==='string'?row.profile_picture_url:null};
}
