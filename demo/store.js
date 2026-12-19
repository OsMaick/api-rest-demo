const key='osmaick-catalog-demo-v1';
const initial=[
  {id:1,sku:'CAT-101',name:'Teclado inalámbrico',category:'Periféricos',price:'39.90',stock:18},
  {id:2,sku:'CAT-102',name:'Monitor 24 pulgadas',category:'Pantallas',price:'185.00',stock:9},
  {id:3,sku:'CAT-103',name:'Cable USB-C',category:'Accesorios',price:'9.50',stock:42},
  {id:4,sku:'CAT-104',name:'Mouse ergonómico',category:'Periféricos',price:'24.90',stock:12}
];
let memory=structuredClone(initial);
try { const saved=localStorage.getItem(key); if(saved) memory=JSON.parse(saved); } catch {}
function persist() { try { localStorage.setItem(key,JSON.stringify(memory)); } catch {} }
export async function request(path, options={}) {
  const url=new URL(path,location.origin), id=Number(url.pathname.split('/')[2]), method=options.method||'GET';
  if(method==='GET') {
    const category=url.searchParams.get('category'), offset=Number(url.searchParams.get('offset')||0), limit=Number(url.searchParams.get('limit')||25);
    return structuredClone(memory.filter(p=>!category||p.category===category).slice(offset,offset+limit));
  }
  const index=memory.findIndex(p=>p.id===id);
  if(method==='DELETE') { if(index<0) throw Error('Producto no encontrado.'); memory.splice(index,1); persist(); return null; }
  if(method==='POST'||method==='PUT') {
    const data=JSON.parse(options.body||'{}');
    if(!data.name?.trim()||!data.sku?.trim()||!data.category?.trim()||!Number.isFinite(Number(data.price))||Number(data.price)<0||!Number.isInteger(data.stock)||data.stock<0) throw Error('Revisa los datos ingresados.');
    if(memory.some(p=>p.sku.toLowerCase()===data.sku.trim().toLowerCase() && p.id!==id)) throw Error('El SKU ya existe.');
    if(method==='PUT'&&index<0) throw Error('Producto no encontrado.');
    const product={...data,id:method==='PUT'?id:Math.max(0,...memory.map(p=>p.id))+1};
    if(method==='PUT') memory[index]=product; else memory.push(product);
    persist(); return structuredClone(product);
  }
  throw Error('Operación no disponible.');
}
