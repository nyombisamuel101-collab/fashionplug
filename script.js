// THE FASHION PLUG - script.js
const WHATSAPP="256778211232";
const UGX=n=>"UGX "+Number(n).toLocaleString();
let products=[];
/* legacy local seed
{id:1,name:"Oversized Graphic Tee",cat:"Men",price:45000,old:65000,stock:20,sizes:["S","M","L","XL","XXL"],colors:["Black","White","Maroon"],isNew:true,best:true,sale:true,img:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",desc:"Premium cotton oversized tee."},
{id:2,name:"Streetwear Hoodie",cat:"Men",price:85000,old:110000,stock:8,sizes:["M","L","XL"],colors:["Black","Blue"],isNew:true,best:true,sale:true,img:"https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800",desc:"Heavyweight fleece hoodie."},
{id:3,name:"Cargo Pants",cat:"Men",price:75000,old:0,stock:15,sizes:["S","M","L","XL"],colors:["Black"],best:true,img:"https://images.unsplash.com/photo-1517438476312-10d79c077509?w=800",desc:"6-pocket cargo pants."},
{id:4,name:"Denim Jacket",cat:"Women",price:95000,old:130000,stock:5,sizes:["S","M","L"],colors:["Blue"],isNew:true,sale:true,img:"https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800",desc:"Classic denim jacket."},
{id:5,name:"Summer Dress",cat:"Women",price:68000,old:0,stock:12,sizes:["S","M","L","XL"],colors:["Maroon","Red"],isNew:true,best:true,img:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800",desc:"Light & stylish dress."},
{id:6,name:"Women Handbag",cat:"Accessories",price:90000,old:120000,stock:9,sizes:["M"],colors:["Black"],best:true,sale:true,img:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800",desc:"Premium handbag."},
{id:7,name:"Running Sneakers",cat:"Shoes",price:150000,old:180000,stock:14,sizes:["39","40","41","42","43","44","45"],colors:["White","Black"],isNew:true,best:true,sale:true,img:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",desc:"Comfort running sneakers."},
{id:8,name:"White Sneakers",cat:"Shoes",price:120000,old:0,stock:3,sizes:["40","41","42","43"],colors:["White"],best:true,img:"https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800",desc:"Clean white sneakers."},
{id:9,name:"Heels",cat:"Shoes",price:85000,old:100000,stock:7,sizes:["37","38","39","40","41"],colors:["Black","Red"],sale:true,img:"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800",desc:"Elegant heels."},
{id:10,name:"Snapback Cap",cat:"Accessories",price:35000,old:0,stock:30,sizes:["M"],colors:["Black","Maroon"],isNew:true,img:"https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800",desc:"Adjustable cap."},
{id:11,name:"Sunglasses",cat:"Accessories",price:40000,old:55000,stock:25,sizes:["M"],colors:["Black"],sale:true,best:true,img:"https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800",desc:"UV protection sunglasses."},
{id:12,name:"Luxury Watch",cat:"Accessories",price:180000,old:0,stock:4,sizes:["M"],colors:["Black"],isNew:true,img:"https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800",desc:"Premium watch."},
{id:13,name:"Women Blazer",cat:"Women",price:110000,old:0,stock:6,sizes:["S","M","L"],colors:["Black","White"],best:true,img:"https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=800",desc:"Smart blazer."},
{id:14,name:"Men Shirt",cat:"Men",price:55000,old:70000,stock:18,sizes:["S","M","L","XL"],colors:["White","Blue"],sale:true,img:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800",desc:"Smart casual shirt."},
{id:15,name:"Jeans",cat:"Women",price:70000,old:0,stock:0,sizes:["S","M","L"],colors:["Blue"],img:"https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800",desc:"Slim fit jeans."},
{id:16,name:"Boots",cat:"Shoes",price:160000,old:190000,stock:6,sizes:["41","42","43","44"],colors:["Black"],isNew:true,sale:true,img:"https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=800",desc:"Strong boots."}
*/
async function loadProducts(){try{products=await fetch("/api/products").then(r=>r.json());}catch{products=[]}renderHome()}
let cart=JSON.parse(localStorage.getItem("fp_cart")||"[]");                   
let wishlist=JSON.parse(localStorage.getItem("fp_wish")||"[]");
let orders=JSON.parse(localStorage.getItem("fp_orders")||"[]");
let discountRate=0, current=null, selSize="", selColor="", qty=1;
const save=()=>{localStorage.setItem("fp_cart",JSON.stringify(cart));localStorage.setItem("fp_wish",JSON.stringify(wishlist));localStorage.setItem("fp_orders",JSON.stringify(orders))};
function toast(m){let t=document.getElementById("toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2500)}
function toggleMenu(){document.getElementById("nav").classList.toggle("open")}
function showPage(p){document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));document.getElementById("page-"+p).classList.add("active");window.scrollTo(0,0);document.getElementById("nav").classList.remove("open");if(p==="shop")renderShop();if(p==="cart"||p==="checkout")renderCart();if(p==="wishlist")renderWish();if(p==="admin")renderAdmin()}
function card(p){return `<div class="card"><img src="${p.img}" onclick="openProduct(${p.id})"><div class="body">
${p.isNew?'<span class="tag">NEW</span>':''} ${p.best?'<span class="tag">BEST SELLER</span>':''} ${p.sale?'<span class="tag">SALE</span>':''}
<h3 onclick="openProduct(${p.id})">${p.name}</h3><p class="price">${UGX(p.price)} ${p.old?`<span class="old">${UGX(p.old)}</span>`:''}</p>
<p>${p.stock==0?'❌ Out of Stock':p.stock<=5?'⚠️ Low Stock':'✅ In Stock'}</p>
<button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
<button class="btn outline" onclick="toggleWish(${p.id})">♡</button><br>
<a class="btn outline" target="_blank" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hi THE FASHION PLUG, I want '+p.name+' - '+UGX(p.price))}">Order on WhatsApp</a>
</div></div>`}
function renderHome(){
 document.getElementById("categories").innerHTML=["Men","Women","Shoes","Accessories"].map(c=>`<div class="card pad" onclick="filterCat('${c}')"><h3>${c}</h3><p>Shop ${c} →</p></div>`).join("");
 document.getElementById("newArrivals").innerHTML=products.filter(p=>p.isNew).map(card).join("");
 document.getElementById("bestSellers").innerHTML=products.filter(p=>p.best).slice(0,8).map(card).join("");
 const saleProducts=document.getElementById("saleProducts");
 if(saleProducts)saleProducts.innerHTML=products.filter(p=>p.sale).slice(0,8).map(card).join("");
 updateCounts();
}
function filterCat(c){showPage("shop");document.getElementById("fCat").value=c;renderShop()}
function renderShop(){
 let q=document.getElementById("search").value.toLowerCase(),cat=document.getElementById("fCat").value,
 size=document.getElementById("fSize").value,color=document.getElementById("fColor").value,
 price=+document.getElementById("fPrice").value,sort=document.getElementById("sort").value;
 document.getElementById("priceLabel").textContent=price.toLocaleString();
 let list=products.filter(p=>(cat==="All"||p.cat===cat)&&p.name.toLowerCase().includes(q)&&(!size||p.sizes.includes(size))&&(!color||p.colors.includes(color))&&p.price<=price);
 if(sort==="low")list.sort((a,b)=>a.price-b.price); if(sort==="high")list.sort((a,b)=>b.price-a.price); if(sort==="new")list.sort((a,b)=>b.id-a.id);
 document.getElementById("shopGrid").innerHTML=list.length?list.map(card).join(""):"<p>No products found.</p>";
}
function openProduct(id){current=products.find(p=>p.id===id);selSize=current.sizes[0];selColor=current.colors[0];qty=1;
 document.getElementById("productDetail").innerHTML=`<div class="detail"><img class="main" src="${current.img}"><div>
 <h1>${current.name}</h1><p class="price">${UGX(current.price)} ${current.old?`<span class="old">${UGX(current.old)}</span>`:''}</p>
 <p>${current.stock==0?'❌ Out of Stock':current.stock<=5?'⚠️ Low Stock ('+current.stock+' left)':'✅ In Stock'}</p><p>${current.desc}</p>
 <h3>Size</h3>${current.sizes.map(s=>`<button class="sizeBtn ${s===selSize?'active':''}" onclick="selSize='${s}';openProduct(${id})">${s}</button>`).join("")}
 <h3>Color</h3>${current.colors.map(c=>`<button class="colorBtn ${c===selColor?'active':''}" onclick="selColor='${c}';openProduct(${id})">${c}</button>`).join("")}
 <h3>Quantity</h3><button class="sizeBtn" onclick="qty=Math.max(1,qty-1);document.getElementById('q').textContent=qty">-</button> <b id="q">1</b> <button class="sizeBtn" onclick="qty++;document.getElementById('q').textContent=qty">+</button><br>
 <button class="btn" onclick="addToCart(${id},selSize,selColor,qty)">Add to Cart</button>
 <button class="btn" onclick="addToCart(${id},selSize,selColor,qty);showPage('checkout')">Buy Now</button>
 <a class="btn outline" target="_blank" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hi, I want '+current.name+' Size '+selSize+' Color '+selColor)}">Order on WhatsApp</a>
 </div></div>`;
 document.getElementById("related").innerHTML=products.filter(p=>p.cat===current.cat&&p.id!==id).slice(0,4).map(card).join("");
 showPage("product");
}
function addToCart(id,size,color,q=1){let p=products.find(x=>x.id===id);if(p.stock==0)return toast("Out of stock");
 let key=id+"-"+(size||p.sizes[0])+"-"+(color||p.colors[0]);let ex=cart.find(x=>x.key===key);
 if(ex)ex.qty+=q;else cart.push({key,id,name:p.name,price:p.price,img:p.img,size:size||p.sizes[0],color:color||p.colors[0],qty:q});
 save();updateCounts();toast("Added to cart 🛒")}
function toggleWish(id){wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];save();updateCounts();toast("Wishlist updated ♡")}
function renderWish(){document.getElementById("wishGrid").innerHTML=products.filter(p=>wishlist.includes(p.id)).map(card).join("")||"<p>No favorites yet.</p>"}
function updateCounts(){let n=cart.reduce((a,b)=>a+b.qty,0);document.getElementById("cartCount").textContent=n;document.getElementById("wishCount").textContent=wishlist.length;
 document.getElementById("stickyTotal").textContent=UGX(cart.reduce((a,b)=>a+b.price*b.qty,0))}
function renderCart(){
 document.getElementById("cartItems").innerHTML=cart.length?cart.map((i,idx)=>`<div class="cartRow"><img src="${i.img}"><div style="flex:1"><b>${i.name}</b><br>Size ${i.size} · ${i.color}<br>${UGX(i.price)}</div>
 <button onclick="changeQty(${idx},-1)">-</button><b>${i.qty}</b><button onclick="changeQty(${idx},1)">+</button>
 <button onclick="cart.splice(${idx},1);save();renderCart()">🗑️</button></div>`).join(""):"<p>Cart is empty.</p>";
 let sub=cart.reduce((a,b)=>a+b.price*b.qty,0);
 let delivery=document.querySelector('input[name="delivery"]:checked')?.value==="Pickup"?0:10000;
 let disc=Math.round(sub*discountRate);
 document.getElementById("subtotal").textContent=UGX(sub);document.getElementById("deliveryFee").textContent=UGX(delivery);
 document.getElementById("discount").textContent="- "+UGX(disc);document.getElementById("total").textContent=UGX(sub+delivery-disc);
 updateCounts();
}
function changeQty(i,d){cart[i].qty+=d;if(cart[i].qty<1)cart.splice(i,1);save();renderCart()}
function applyPromo(){let c=document.getElementById("promo").value.trim().toUpperCase();
 discountRate=c==="FASHION10"?0.10:c==="PLUG20"?0.20:0;toast(discountRate?"Promo applied!":"Invalid code");renderCart()}
function paymentChange(){let v=document.getElementById("payment").value;
 document.getElementById("payExtra").innerHTML=v==="Mobile Money"?'<input placeholder="MTN / Airtel Number">':v==="Card"?'<input placeholder="Card Number"><input placeholder="MM/YY"><input placeholder="CVV">':''}
function placeOrder(e){e.preventDefault();if(!cart.length)return toast("Cart is empty");
 let num="FP-"+Math.floor(100000+Math.random()*900000);
 let order={num,name:document.getElementById("cName").value,phone:document.getElementById("cPhone").value,address:document.getElementById("cAddress").value,payment:document.getElementById("payment").value,items:[...cart],total:document.getElementById("total").textContent,status:"Pending",date:new Date().toLocaleString()};
 orders.push(order);cart=[];save();updateCounts();
 document.getElementById("confirmBox").innerHTML=`<h1>✅ Order Confirmed!</h1><p>Order Number: <b>${num}</b></p><p>Total: ${order.total}</p><p>We will call ${order.phone} to confirm.</p><a class="btn" target="_blank" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hi, my order is '+num)}">Confirm on WhatsApp</a>`;
 showPage("confirm")}
function trackOrder(e){e.preventDefault();let n=document.getElementById("trackInput").value.trim().toUpperCase();let o=orders.find(x=>x.num===n);
 document.getElementById("trackResult").innerHTML=o?`<h3>${o.num} - ${o.status}</h3><p>Pending → Processing → Shipped → Delivered</p>`:"<p>Order not found. Try demo: place an order first.</p>"}
function subscribe(e){e.preventDefault();toast("Subscribed! Welcome to The Plug 🔌");e.target.reset()}
// ADMIN
async function adminLogin(e){
 e.preventDefault();
 const response=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:document.getElementById("aEmail").value,password:document.getElementById("aPass").value})});
 const result=await response.json();
 if(response.ok&&result.authenticated){document.getElementById("aPass").value="";renderAdmin();toast("Welcome Admin")}
 else toast(result.error||"Wrong login")}
async function logoutAdmin(){await fetch("/api/admin/logout",{method:"POST"});renderAdmin()}
async function renderAdmin(){
 const session=await fetch("/api/admin/session").then(r=>r.json()).catch(()=>({authenticated:false}));
 const logged=session.authenticated;
 document.getElementById("adminLogin").style.display=logged?"none":"block";
 document.getElementById("adminDash").style.display=logged?"block":"none";if(!logged)return;
 let sales=orders.reduce((a,o)=>a+parseInt((o.total||"0").replace(/[^0-9]/g,"")),0);
 document.getElementById("stats").innerHTML=`
 <div class="card"><b>${orders.length}</b><p>Total Orders</p></div>
 <div class="card"><b>${UGX(sales)}</b><p>Total Sales</p></div>
 <div class="card"><b>${products.length}</b><p>Total Products</p></div>
 <div class="card"><b>${products.filter(p=>p.stock<=5).length}</b><p>Low Stock Alerts</p></div>`;
 document.getElementById("adminProducts").innerHTML=products.map(p=>`<div class="cartRow"><img src="${p.img}"><div style="flex:1"><b>${p.name}</b><br>${p.cat} · ${UGX(p.price)} · Stock ${p.stock}</div>
 <button class="btn" onclick="editProduct(${p.id})">Edit</button><button class="btn outline" onclick="deleteProduct(${p.id})">Delete</button></div>`).join("");
 document.getElementById("adminOrders").innerHTML=orders.length?orders.map((o,i)=>`<div class="card pad"><b>${o.num}</b> - ${o.name} (${o.phone})<br>${o.address} · ${o.payment} · ${o.total}<br>
 <select onchange="orders[${i}].status=this.value;save();toast('Status updated')">${["Pending","Processing","Shipped","Delivered","Cancelled"].map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join("")}</select></div>`).join(""):"<p>No orders yet.</p>";
}
function previewImg(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{document.getElementById("pImg").value=r.result;document.getElementById("pPreview").src=r.result};r.readAsDataURL(f)}
function editProduct(id){let p=products.find(x=>x.id===id);
 pId.value=p.id;pName.value=p.name;pCat.value=p.cat;pPrice.value=p.price;pOld.value=p.old||"";pStock.value=p.stock;pImg.value=p.img;pDesc.value=p.desc;pNew.checked=!!p.isNew;pBest.checked=!!p.best;pSale.checked=!!p.sale;window.scrollTo(0,400)}
async function deleteProduct(id){if(!confirm("Delete?"))return;let response=await fetch("/api/products/"+id,{method:"DELETE"});if(!response.ok)return toast("Delete failed");await loadProducts();renderAdmin();toast("Product deleted")}
async function saveProduct(e){e.preventDefault();let id=pId.value?+pId.value:Date.now();
 let data={id,name:pName.value,cat:pCat.value,price:+pPrice.value,old:+pOld.value||0,stock:+pStock.value,img:pImg.value||"https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800",desc:pDesc.value,isNew:pNew.checked,best:pBest.checked,sale:pSale.checked,sizes:pCat.value==="Shoes"?["40","41","42","43","44"]:["S","M","L","XL","XXL"],colors:["Black","White"]};
 let response=await fetch("/api/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 if(!response.ok)return toast("Could not save product");
 await loadProducts();renderAdmin();toast("Product saved! Live on store ✅");e.target.reset();pId.value=""}
loadProducts();
