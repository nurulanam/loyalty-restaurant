// Prices in catalog minor units. Each choice is a real selection, never a free-form price.
export const cafeMenu={currency:'BDT',digits:0,products:[
  {id:1,name:'House Espresso Bar',category:'Drinks',amount:220,image:'/item-0.webp',description:'Freshly pulled espresso with steamed milk.',groups:[['Coffee',['Cappuccino',0],['Latte',20],['Flat white',30]],['Size',['Regular',0],['Large',40]]]},
  {id:2,name:'Butter Croissant',category:'Snacks',amount:160,image:'/item-1.webp',description:'Flaky layers, baked golden and served from the counter.',groups:[['Serving',['Classic',0],['With strawberry jam',30]]]},
  {id:3,name:'Iced Matcha',category:'Drinks',amount:260,image:'/item-2.webp',description:'Stone-ground green tea poured over milk and ice.',groups:[['Milk',['Dairy',0],['Oat',35]],['Size',['Regular',0],['Large',50]]]},
  {id:4,name:'House Coffee Beans',category:'Other',amount:450,description:'Our house espresso blend, packed for brewing at home.',groups:[['Grind',['Whole bean',0],['Ground',0]],['Pack',['200 g',0],['400 g',400]]]}
].map(p=>({...p,max:20}))};
export function customize(p,choices){
  const selected=(p.groups||[]).map((g,i)=>g[choices[i]+1]);
  if(selected.some(o=>!o))throw Error('Invalid selection');
  return {key:JSON.stringify([p.id,...choices]),id:p.id,name:p.name,details:selected.map(o=>o[0]).join(' · '),unit:selected.reduce((sum,o)=>sum+o[1],p.amount)};
}
