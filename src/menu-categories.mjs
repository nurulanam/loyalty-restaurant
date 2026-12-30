const sections=['Drinks','Snacks','Desserts','Coffee beans'];
const aliases=new Map([
  ...sections.flatMap(label=>[[label.toLowerCase(),label],[label.toLowerCase().replace(/s$/,''),label]]),
  ['other','Other'],['others','Other'],['uncategorized','Other'],['all','Other']
]);
export function categoryOf(product){
  const name=typeof product.category==='string'?product.category.trim().replace(/\s+/g,' '):'';
  return aliases.get(name.toLowerCase())||name||'Other';
}
export function menuCategories(products){
  const present=new Set(products.map(categoryOf));
  return ['All',...sections.filter(s=>present.has(s)),...[...present].filter(s=>!sections.includes(s)&&s!=='Other').sort(),...(present.has('Other')?['Other']:[])];
}
