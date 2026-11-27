const cfg = window.QOVI_CONFIG || {};
const hasSupabase = !!(window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
  !cfg.SUPABASE_URL.includes("PASTE_") && !cfg.SUPABASE_ANON_KEY.includes("PASTE_"));
const db = hasSupabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
const demoProducts = [
  {id:"demo-1",name:"Essential Oversized Hoodie",category:"Hoodies",price:1250,compare_at_price:null,description:"A relaxed everyday hoodie with a clean, minimal silhouette.",sizes:["M","L","XL","XXL"],colors:["Black"],image_url:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900",featured:true,stock:20},
  {id:"demo-2",name:"Classic Street Hoodie",category:"Hoodies",price:1450,compare_at_price:null,description:"Comfort-first streetwear for cooler days.",sizes:["M","L","XL","XXL"],colors:["Grey"],image_url:"https://images.unsplash.com/photo-1578681994506-b8f463449011?w=900",featured:false,stock:15},
  {id:"demo-3",name:"Everyday Essential Tee",category:"T-Shirts",price:650,compare_at_price:null,description:"An easy-to-style staple for your everyday rotation.",sizes:["M","L","XL"],colors:["White"],image_url:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900",featured:true,stock:30}
];
let products = [];
let cart = JSON.parse(localStorage.getItem("qovi_cart") || "[]");
let activeCategory = "All";
const $ = s => document.querySelector(s);
const money = n => `${cfg.CURRENCY || "৳"}${Number(n || 0).toLocaleString("en-BD")}`;
const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),2400)}
async function loadProducts(){
  if(db){const {data,error}=await db.from("products").select("*").eq("active",true).order("created_at",{ascending:false});if(!error)products=data||[];else{console.error(error);products=demoProducts}}
  else products=demoProducts;
  renderProducts();
}
function renderProducts(){
  const shown=products.filter(p=>activeCategory==="All"||p.category===activeCategory);
  $("#product-grid").innerHTML=shown.length?shown.map(p=>`<article class="product-card" data-id="${safe(p.id)}"><div class="product-image"><img loading="lazy" src="${safe(p.image_url||"")}" alt="${safe(p.name)}">${p.featured?'<span class="product-tag">FEATURED</span>':""}</div><div class="product-info"><div><div class="product-name">${safe(p.name)}</div><div class="product-category">${safe(p.category||"Collection")}</div></div><div class="product-price">${money(p.price)}</div></div></article>`).join(""):'<div class="empty-state">No products in this collection yet. Check back soon.</div>';
  document.querySelectorAll(".product-card").forEach(el=>el.addEventListener("click",()=>openProduct(el.dataset.id)));
}
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeCategory=b.dataset.category;renderProducts()}));
function openProduct(id){
  const p=products.find(x=>String(x.id)===String(id));if(!p)return;
  const sizes=Array.isArray(p.sizes)?p.sizes:["M","L","XL","XXL"];
  $("#modal-content").innerHTML=`<div class="modal-layout"><img src="${safe(p.image_url||"")}" alt="${safe(p.name)}"><div class="modal-details"><p class="eyebrow">${safe(p.category||"QOVI COLLECTION")}</p><h2>${safe(p.name)}</h2><div class="modal-price">${money(p.price)} ${p.compare_at_price?`<del class="muted">${money(p.compare_at_price)}</del>`:""}</div><p>${safe(p.description||"A considered everyday essential from QOVI BD.")}</p><label>SELECT SIZE</label><div class="size-options">${sizes.map((s,i)=>`<button data-size="${safe(s)}" class="${i===0?"selected":""}">${safe(s)}</button>`).join("")}</div><button class="button button-dark full" id="add-to-bag">ADD TO BAG</button></div></div>`;
  let selected=sizes[0]||"One Size";
  document.querySelectorAll(".size-options button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".size-options button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");selected=b.dataset.size}));
  $("#add-to-bag").addEventListener("click",()=>{addToCart(p,selected);$("#product-modal").classList.remove("open")});
  $("#product-modal").classList.add("open");
}
function addToCart(p,size){const found=cart.find(x=>x.id===p.id&&x.size===size);if(found)found.qty++;else cart.push({id:p.id,name:p.name,price:Number(p.price),size,image_url:p.image_url,qty:1});saveCart();toast("Added to your bag")}
function saveCart(){localStorage.setItem("qovi_cart",JSON.stringify(cart));renderCart()}
function renderCart(){
  $("#cart-count").textContent=cart.reduce((n,x)=>n+x.qty,0);
  $("#cart-items").innerHTML=cart.length?cart.map((x,i)=>`<div class="cart-line"><img src="${safe(x.image_url)}" alt=""><div><strong>${safe(x.name)}</strong><small>Size: ${safe(x.size)} · ${money(x.price)}</small><div class="quantity-controls"><button data-i="${i}" data-action="minus">−</button><span>${x.qty}</span><button data-i="${i}" data-action="plus">+</button><button data-i="${i}" data-action="remove">×</button></div></div><strong>${money(x.price*x.qty)}</strong></div>`).join(""):'<p class="muted">Your bag is empty.</p>';
  $("#cart-total").textContent=money(cart.reduce((n,x)=>n+x.price*x.qty,0));
  document.querySelectorAll(".quantity-controls button").forEach(b=>b.addEventListener("click",()=>{const i=Number(b.dataset.i),a=b.dataset.action;if(a==="plus")cart[i].qty++;if(a==="minus")cart[i].qty--;if(a==="remove"||cart[i].qty<=0)cart.splice(i,1);saveCart()}));
}
function toggleCart(open){$("#cart-drawer").classList.toggle("open",open);$("#cart-overlay").classList.toggle("open",open)}
$("#cart-open").addEventListener("click",()=>toggleCart(true));$("#cart-close").addEventListener("click",()=>toggleCart(false));$("#cart-overlay").addEventListener("click",()=>toggleCart(false));$("#modal-close").addEventListener("click",()=>$("#product-modal").classList.remove("open"));$("#product-modal").addEventListener("click",e=>{if(e.target.id==="product-modal")e.currentTarget.classList.remove("open")});
$("#checkout-button").addEventListener("click",async()=>{
  if(!cart.length)return toast("Your bag is empty");
  const number=(cfg.WHATSAPP_NUMBER||"").replace(/\D/g,"");
  if(!number||number==="8801XXXXXXXXX")return toast("Store WhatsApp number is not configured yet");
  const total=cart.reduce((n,x)=>n+x.price*x.qty,0);
  const lines=cart.map(x=>`• ${x.name} | Size: ${x.size} | Qty: ${x.qty} | ${money(x.price*x.qty)}`).join("\n");
  const message=`Hello ${cfg.STORE_NAME||"QOVI BD"}, I want to place an order:\n\n${lines}\n\nSubtotal: ${money(total)}\n\nPlease confirm delivery details and Cash on Delivery.`;
  if(db){try{await db.from("orders").insert({items:cart,total,status:"New"})}catch(e){console.warn("Order database save failed",e)}}
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`,"_blank");
});
$("#year").textContent=new Date().getFullYear();
renderCart();loadProducts();
