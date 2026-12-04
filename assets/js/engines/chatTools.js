export const TOOLS = [
  {name:'search_products', args:{query:'string',filters:'object'}},
  {name:'recommend_products', args:{preferences:'object',limit:'number'}},
  {name:'get_product', args:{id:'string'}},
  {name:'check_stock', args:{productId:'string',size:'string',area:'string'}},
  {name:'get_store_ranking', args:{productId:'string',size:'string',area:'string'}},
  {name:'create_reservation', args:{storeId:'string',productId:'string',size:'string'}},
  {name:'get_order', args:{id:'string'}},
  {name:'get_user_profile', args:{}},
  {name:'faq_search', args:{query:'string'}}
];
export function executeTool(name,args,ctx){
  // ctx provides state; minimal stubs
  switch(name){
    case 'faq_search': return {results: (ctx.kb||[]).filter(x=>x.q.toLowerCase().includes((args.query||'').toLowerCase())).slice(0,3)};
    case 'get_user_profile': return ctx.user||null;
    default: return {ok:true,tool:name,args};
  }
}
export function ownsOrder(order,user){ return !!order && !!user && order.userId===user.id; }
