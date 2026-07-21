/* =================================================================
   SCRIPT.JS — menu, cart, search, save (bookmark), views
   ================================================================= */

/* ---------------- DATA ---------------- */
const MENU = [
  {id:1, name:"Smoked Baby Back Ribs", desc:"12-hour hickory smoked, fall-off-the-bone tender", price:24.99, rating:4.9, reviews:312, time:"25–35 min", cat:"ribs", badge:"Bestseller", img:"https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop"},
  {id:2, name:"Crispy BBQ Wings", desc:"Charred dry-rub wings with house hot sauce", price:16.99, rating:4.7, reviews:204, time:"20–30 min", cat:"wings", badge:"", img:"https://images.unsplash.com/photo-1608039755401-742074f0548d?q=80&w=600&auto=format&fit=crop"},
  {id:3, name:"Beef Brisket Plate", desc:"18-hour mesquite brisket, pickles & onions", price:28.99, rating:4.8, reviews:178, time:"30–40 min", cat:"brisket", badge:"Chef's Pick", img:"https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?q=80&w=600&auto=format&fit=crop"},
  {id:4, name:"Mixed Grill Platter", desc:"Ribs, sausage, and half chicken — feeds two", price:34.99, rating:4.9, reviews:421, time:"35–45 min", cat:"combos", badge:"Popular", img:"https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?q=80&w=600&auto=format&fit=crop"},
  {id:5, name:"Charred Rack of Ribs", desc:"St. Louis cut with apple cider glaze", price:29.99, rating:4.6, reviews:156, time:"30–40 min", cat:"ribs", badge:"", img:"https://plus.unsplash.com/premium_photo-1664478272084-532c1bfebd25?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8Q2hhcnJlZCUyMFJhY2slMjBvZiUyMFJpYnN8ZW58MHx8MHx8fDA%3D"},
  {id:6, name:"Smoke House Wings", desc:"Carolina mustard glaze, celery slaw", price:18.49, rating:4.5, reviews:89, time:"20–30 min", cat:"wings", badge:"New", img:"https://images.unsplash.com/photo-1567620832903-9fc6debc209f?q=80&w=600&auto=format&fit=crop"},
  {id:7, name:"Pulled Pork Sandwich", desc:"Slow-smoked pork shoulder, brioche bun", price:14.99, rating:4.7, reviews:233, time:"15–25 min", cat:"brisket", badge:"", img:"https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=600&auto=format&fit=crop"},
  {id:8, name:"Smokehouse Combo", desc:"Brisket + ribs + two sides of your choice", price:42.99, rating:4.9, reviews:511, time:"40–50 min", cat:"combos", badge:"Fan Fave", img:"https://images.unsplash.com/photo-1607330289024-1535c6b4e1c1?q=80&w=600&auto=format&fit=crop"},
  {id:9, name:"BBQ Baked Beans", desc:"Slow-cooked in smoky molasses sauce", price:6.99, rating:4.6, reviews:97, time:"10–15 min", cat:"sides", badge:"", img:"https://images.unsplash.com/photo-1600335895229-6e75511892c8?q=80&w=600&auto=format&fit=crop"},
  {id:10, name:"Buttermilk Cornbread", desc:"Warm honey butter, cast-iron baked", price:5.49, rating:4.8, reviews:142, time:"10–15 min", cat:"sides", badge:"", img:"https://images.unsplash.com/photo-1664339031047-970bf639e43f?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"},
];

const CATS = ["All","Ribs","Wings","Brisket","Sides","Combos"];

let cart = {};       // id -> qty
let saved = new Set(); // ids currently saved/bookmarked
let activeCat = "All";
let searchTerm = "";
let currentView = "home";

/* ---------------- Bookmark SVG (outline vs filled) ---------------- */
function bookmarkSVG(isSaved){
  return isSaved
    ? `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h12a1 1 0 0 1 1 1v18l-7-4.5L5 21V3a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-7-4.5L6 21V3z"/></svg>`;
}

/* ---------------- Render helpers ---------------- */
function starRow(r){return `<span class="star">★</span> ${r}`;}

function cardHTML(item){
  const isSaved = saved.has(item.id);
  return `
  <div class="food-card" data-id="${item.id}">
    <div class="card-img-wrap">
      ${item.badge ? `<span class="card-badge">${item.badge}</span>` : ""}
      <button class="save-btn ${isSaved ? 'saved' : ''}" data-save="${item.id}" aria-label="Save item" title="Save for later">
        ${bookmarkSVG(isSaved)}
      </button>
      <img src="${item.img}" alt="${item.name}" loading="lazy">
      <span class="time-chip">⏱ ${item.time}</span>
    </div>
    <div class="card-body">
      <h3>${item.name}</h3>
      <div class="desc">${item.desc}</div>
      <div class="rating">${starRow(item.rating)} <span style="color:var(--text-mute)">(${item.reviews} reviews)</span></div>
      <div class="card-foot">
        <span class="price">$${item.price.toFixed(2)}</span>
        <button class="add-btn" data-add="${item.id}">+</button>
      </div>
    </div>
  </div>`;
}

function filteredMenu(){
  return MENU.filter(m=>{
    const catOk = activeCat === "All" || m.cat === activeCat.toLowerCase();
    const searchOk = !searchTerm || m.name.toLowerCase().includes(searchTerm) || m.desc.toLowerCase().includes(searchTerm);
    return catOk && searchOk;
  });
}

function renderGrid(targetId){
  const el = document.getElementById(targetId);
  if(!el) return;
  const items = filteredMenu();
  if(items.length === 0){
    el.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
      <div class="emoji">🍽️</div>
      <h3>Nothing found</h3>
      <p>Try a different search or category.</p>
    </div>`;
    return;
  }
  el.innerHTML = items.map((it,i)=>{
    return cardHTML(it).replace('class="food-card"', `class="food-card" style="animation-delay:${i*0.04}s"`);
  }).join("");
}

function renderCats(targetId){
  const el = document.getElementById(targetId);
  if(!el) return;
  el.innerHTML = CATS.map(c=>`<button class="cat-pill ${c===activeCat?'active':''}" data-cat="${c}">${c}</button>`).join("");
}

function renderSaved(){
  const el = document.getElementById("gridSaved");
  const items = MENU.filter(m=>saved.has(m.id));
  if(items.length === 0){
    el.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
      <div class="emoji">🔖</div>
      <h3>No saved items yet</h3>
      <p>Tap the bookmark icon on any dish to save it here.</p>
    </div>`;
  } else {
    el.innerHTML = items.map((it,i)=>{
      return cardHTML(it).replace('class="food-card"', `class="food-card" style="animation-delay:${i*0.04}s"`);
    }).join("");
  }
  const statEl = document.getElementById("savedCountStat");
  if(statEl) statEl.innerHTML = items.length + "<span>Saved</span>";
}

/* keep every rendered copy of a card (home/menu/saved) in sync after a save toggle */
function syncSaveButtons(id){
  document.querySelectorAll(`.save-btn[data-save="${id}"]`).forEach(btn=>{
    const isSaved = saved.has(id);
    btn.classList.toggle("saved", isSaved);
    btn.innerHTML = bookmarkSVG(isSaved);
    btn.classList.remove("pop");
    void btn.offsetWidth; // restart animation
    btn.classList.add("pop");
  });
}

function renderCart(){
  const body = document.getElementById("cartBody");
  const ids = Object.keys(cart).filter(id=>cart[id]>0);
  const totalCount = ids.reduce((s,id)=>s+cart[id],0);

  const mc = document.getElementById("cartCountMobile");
  mc.textContent = totalCount;
  mc.classList.toggle("show", totalCount>0);

  if(ids.length === 0){
    body.innerHTML = `
      <div class="cart-empty">
        <div class="ic">🛒</div>
        <h4>Your cart is empty</h4>
        <p>Add items from the menu to get started</p>
      </div>`;
    return;
  }

  let subtotal = 0;
  const itemsHTML = ids.map(id=>{
    const item = MENU.find(m=>m.id == id);
    const qty = cart[id];
    subtotal += item.price * qty;
    return `
    <div class="cart-item" data-cid="${id}">
      <img src="${item.img}" alt="${item.name}">
      <div class="ci-info">
        <h5>${item.name}</h5>
        <div class="ci-price">$${item.price.toFixed(2)} each</div>
        <div class="ci-controls">
          <button class="qty-btn" data-dec="${id}">−</button>
          <span class="qty-val">${qty}</span>
          <button class="qty-btn" data-inc="${id}">+</button>
          <button class="remove-btn" data-remove="${id}">Remove</button>
        </div>
      </div>
    </div>`;
  }).join("");

  const delivery = subtotal >= 30 ? 0 : 4.99;
  const total = subtotal + delivery;

  body.innerHTML = `
    <div class="cart-items">${itemsHTML}</div>
    <div class="cart-summary">
      <div class="sum-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
      <div class="sum-row"><span>Delivery</span><span>${delivery === 0 ? 'Free' : '$' + delivery.toFixed(2)}</span></div>
      <div class="sum-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
      <button class="checkout-btn" id="checkoutBtn">Checkout · $${total.toFixed(2)}</button>
    </div>
  `;
}

/* ---------------- Toast ---------------- */
let toastTimer;
function showToast(msg){
  const t = document.getElementById("toast");
  t.innerHTML = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove("show"), 2200);
}

/* ---------------- Fly-to-cart animation ---------------- */
function flyToCart(startEl){
  const cartIcon = window.innerWidth <= 1200 ? document.getElementById("cartToggle") : document.getElementById("cartPanel");
  if(!cartIcon || !startEl) return;
  const s = startEl.getBoundingClientRect();
  const e = cartIcon.getBoundingClientRect();
  const dot = document.createElement("div");
  dot.className = "fly-dot";
  dot.style.left = s.left + s.width/2 + "px";
  dot.style.top = s.top + s.height/2 + "px";
  document.body.appendChild(dot);
  requestAnimationFrame(()=>{
    dot.style.transition = "all .6s cubic-bezier(.2,.9,.25,1)";
    dot.style.left = e.left + e.width/2 + "px";
    dot.style.top = e.top + e.height/2 + "px";
    dot.style.opacity = "0.2";
    dot.style.transform = "scale(0.3)";
  });
  setTimeout(()=>dot.remove(), 650);
}

/* ---------------- Views ---------------- */
function showView(view){
  currentView = view;
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active", n.dataset.view === view));
  ["home","menu","saved","profile"].forEach(v=>{
    document.getElementById("view-"+v).style.display = (v === view) ? "" : "none";
  });
  if(view === "menu"){ renderCats("catsMenu"); renderGrid("gridMenu"); }
  if(view === "saved"){ renderSaved(); }
  if(view === "home"){ renderCats("catsHome"); renderGrid("gridHome"); }

  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
  window.scrollTo({top:0, behavior:"smooth"});
}

/* ---------------- Event delegation ---------------- */
document.body.addEventListener("click", (e)=>{

  const navBtn = e.target.closest(".nav-item");
  if(navBtn){ showView(navBtn.dataset.view); return; }

  const catBtn = e.target.closest(".cat-pill");
  if(catBtn){
    activeCat = catBtn.dataset.cat;
    if(currentView === "home"){ renderCats("catsHome"); renderGrid("gridHome"); }
    if(currentView === "menu"){ renderCats("catsMenu"); renderGrid("gridMenu"); }
    return;
  }

  const addBtn = e.target.closest(".add-btn");
  if(addBtn){
    const id = addBtn.dataset.add;
    cart[id] = (cart[id] || 0) + 1;
    addBtn.textContent = "✓";
    addBtn.classList.add("added");
    flyToCart(addBtn);
    setTimeout(()=>{ addBtn.textContent = "+"; addBtn.classList.remove("added"); }, 700);
    renderCart();
    const item = MENU.find(m=>m.id == id);
    showToast(`✓ ${item.name} added to cart`);
    return;
  }

  /* ---- SAVE / BOOKMARK (fixed) ---- */
  const saveBtn = e.target.closest(".save-btn");
  if(saveBtn){
    const id = parseInt(saveBtn.dataset.save, 10);
    if(saved.has(id)){
      saved.delete(id);
      showToast("Removed from saved");
    } else {
      saved.add(id);
      showToast("🔖 Saved for later");
    }
    syncSaveButtons(id);              // update icon + fill state everywhere it's shown
    if(currentView === "saved") renderSaved();
    return;
  }

  const inc = e.target.closest("[data-inc]");
  if(inc){ const id = inc.dataset.inc; cart[id]++; renderCart(); return; }
  const dec = e.target.closest("[data-dec]");
  if(dec){ const id = dec.dataset.dec; cart[id] = Math.max(0, cart[id]-1); if(cart[id] === 0) delete cart[id]; renderCart(); return; }
  const rem = e.target.closest("[data-remove]");
  if(rem){ const id = rem.dataset.remove; delete cart[id]; renderCart(); return; }

  if(e.target.id === "checkoutBtn"){
    showToast("🎉 Order placed! Your feast is on the way.");
    cart = {};
    renderCart();
    document.getElementById("cartPanel").classList.remove("open");
    document.getElementById("overlay").classList.remove("show");
    return;
  }

  if(e.target.id === "orderNowBtn"){
    document.getElementById("view-home").scrollIntoView({behavior:"smooth", block:"start"});
    return;
  }

  if(e.target.closest("#bellBtn")){
    showToast("🔔 No new notifications");
    return;
  }
});

/* mobile sidebar toggle */
document.getElementById("hamburger").addEventListener("click", ()=>{
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("overlay").classList.add("show");
});
document.getElementById("overlay").addEventListener("click", ()=>{
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("cartPanel").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
});

/* mobile cart toggle */
document.getElementById("cartToggle").addEventListener("click", ()=>{
  document.getElementById("cartPanel").classList.add("open");
  document.getElementById("overlay").classList.add("show");
});
document.getElementById("closeCart").addEventListener("click", ()=>{
  document.getElementById("cartPanel").classList.remove("open");
  document.getElementById("overlay").classList.remove("show");
});

/* search */
document.getElementById("searchInput").addEventListener("input", (e)=>{
  searchTerm = e.target.value.trim().toLowerCase();
  if(currentView === "home") renderGrid("gridHome");
  if(currentView === "menu") renderGrid("gridMenu");
});

/* ---------------- init ---------------- */
renderCats("catsHome");
renderGrid("gridHome");
renderCart();