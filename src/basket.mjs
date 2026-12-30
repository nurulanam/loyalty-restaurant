export function setQuantity(cart, product, requested){
  if(!Number.isSafeInteger(requested))throw new TypeError('Whole quantities only');
  const n=Math.max(0,Math.min(product.max,requested));
  if(n)cart.set(product.id,n);else cart.delete(product.id);
}
export function subtotal(products,cart){return products.reduce((sum,p)=>sum+p.amount*(cart.get(p.id)||0),0)}
export const basketLines=cart=>Array.from(cart,([id,qty])=>`${id}:${qty}`).join(',');
