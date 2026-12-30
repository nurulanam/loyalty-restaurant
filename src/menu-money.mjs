export function menuMoney(amount,currency,digits,locale){
  const number=new Intl.NumberFormat(locale,{style:'currency',currency,minimumFractionDigits:digits,maximumFractionDigits:digits});
  return number.formatToParts(amount/10**digits).map(p=>p.type==='currency'&&currency==='BDT'?'৳':p.value).join('');
}
