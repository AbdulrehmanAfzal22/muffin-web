export function purchaseBannerText(value){
  const count=Number(value);
  if(!Number.isSafeInteger(count)||count<1)return 'Be the first to shop this piece';
  return `${count.toLocaleString('en-US')} ${count===1?'person has':'people have'} purchased`;
}
