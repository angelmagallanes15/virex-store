// Sample products: edit names, prices and descriptions here.
const PRODUCTS = [
  {id:"p1",name:"Virex Redmi Pro 5G",price:14999,img:"images/pro.jpg",desc:"Our flagship with a 108MP AI camera and 5G."},
  {id:"p2",name:"Virex Redmi Lite",price:8999,img:"images/lite.jpg",desc:"Everyday phone with a long-lasting battery."},
  {id:"p3",name:"Virex Buds",price:1499,img:"images/c-buds.jpg",desc:"Wireless earbuds for calls and music."},
  {id:"p4",name:"Virex Power Bank",price:999,img:"images/c-power.jpg",desc:"10,000 mAh backup for long days."},
  {id:"p5",name:"Virex Fast Charger",price:699,img:"images/c-cable.jpg",desc:"Compact USB-C wall charger."},
  {id:"p6",name:"Virex Watch",price:2499,img:"images/c-watch.jpg",desc:"Tracks steps, time and notifications."}
  ,{id:"p7",name:"Virex Redmi Ultra",price:18999,img:"images/ultra.jpg",desc:"Powerful performance for gamers and creators."},
  {id:"p8",name:"Virex Redmi Note Series",price:12999,img:"images/note.jpg",desc:"More features. More possibilities."}
];
const $ = s => document.querySelector(s);
const peso = n => "₱" + n.toLocaleString("en-PH");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const demo = window.FIREBASE_CONFIG.apiKey.startsWith("PASTE");
let cart = store.get("cart", {}), user = null, fb = null, mode = "in";

// Products
const card = p => `<article class="card"><div class="art">${p.img ? `<img src="${p.img}" alt="${p.name}">` : p.icon}</div><h3>${p.name}</h3><p>${p.desc}</p><b>${peso(p.price)}</b><div class="acts"><button data-view="${p.id}">View Details</button><button class="btn" data-add="${p.id}">Add to Cart</button></div></article>`;
$("#featured").innerHTML = PRODUCTS.filter(p => ["p1","p2","p7","p8"].includes(p.id)).map(card).join("");
$("#grid").innerHTML = PRODUCTS.map(card).join("");
PRODUCTS.forEach(p => $(`#grid [data-add="${p.id}"]`).closest("article").id = p.id);

// Links
for (const [label, url] of window.SITE_LINKS) {
  const a = document.createElement("a");
  a.textContent = label; a.href = url;
  if (url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  $("#links").append(a);
}

// Carousel
const slides = [...document.querySelectorAll(".slide")];
let at = 0;
function show(i) {
  at = i;
  slides.forEach((s, n) => s.classList.toggle("on", n === i));
  [...$("#dots").children].forEach((d, n) => d.classList.toggle("on", n === i));
}
slides.forEach((_, i) => {
  const b = document.createElement("button");
  b.ariaLabel = "Show slide " + (i + 1); b.onclick = () => show(i);
  $("#dots").append(b);
});
show(0);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  setInterval(() => show((at + 1) % slides.length), 6000);

// Cart
const lines = () => PRODUCTS.filter(p => cart[p.id]).map(p => ({id:p.id, name:p.name, price:p.price, qty:cart[p.id]}));
const total = () => lines().reduce((s, l) => s + l.price * l.qty, 0);
function render() {
  $("#items").innerHTML = lines().map(l => `<div class="item"><span>${l.name}<br>${peso(l.price)}</span><span><button data-q="${l.id}" data-d="-1" aria-label="Less">−</button> ${l.qty} <button data-q="${l.id}" data-d="1" aria-label="More">+</button></span></div>`).join("") || "<p>Your cart is empty. Add a product to start.</p>";
  $("#subtotal").textContent = peso(total());
  $("#count").textContent = lines().reduce((s, l) => s + l.qty, 0);
  $("#checkout").disabled = !lines().length;
  store.set("cart", cart);
}
function openCart(open) { $("#cart").classList.toggle("open", open); $("#cart").inert = !open; }
function change(id, d) { cart[id] = Math.max(0, (cart[id] || 0) + d); if (!cart[id]) delete cart[id]; render(); }

// Accounts
function setUser(u) {
  user = u;
  $("#who").textContent = u ? u.email.split("@")[0] : "";
  document.querySelectorAll("[data-auth]").forEach(b => b.hidden = !!u);
  $("#out").hidden = !u;
}
function openAuth(m) {
  mode = m;
  const up = m === "up";
  $("#authTitle").textContent = $("#authGo").textContent = up ? "Sign Up" : "Sign In";
  $("#swap").textContent = up ? "Have an account? Sign In" : "New here? Sign Up";
  $("#authMsg").textContent = demo ? "Demo mode: accounts are not real and passwords are not saved." : "";
  if (!$("#auth").open) $("#auth").showModal();
}
async function initFirebase() {
  if (demo) return setUser(store.get("demoUser", null));
  const base = "https://www.gstatic.com/firebasejs/10.12.2/firebase-";
  const [app, auth, db] = await Promise.all(["app", "auth", "firestore"].map(n => import(base + n + ".js")));
  const a = app.initializeApp(window.FIREBASE_CONFIG);
  fb = {auth, db, a:auth.getAuth(a), d:db.getFirestore(a)};
  auth.onAuthStateChanged(fb.a, setUser);
}
const ready = initFirebase().catch(() => { $("#newsMsg").textContent = "Couldn’t connect to Firebase. Check your connection and config."; });

async function save(name, data) {
  await ready;
  if (demo) return store.set(name, [...store.get(name, []), data]);
  await fb.db.addDoc(fb.db.collection(fb.d, name), data);
}

$("#authForm").onsubmit = async e => {
  e.preventDefault();
  const {email, password} = Object.fromEntries(new FormData(e.target));
  try {
    await ready;
    if (demo) { setUser({email, uid:"demo"}); store.set("demoUser", user); }
    else await fb.auth[mode === "up" ? "createUserWithEmailAndPassword" : "signInWithEmailAndPassword"](fb.a, email, password);
    e.target.reset(); $("#auth").close();
  } catch (err) {
    const known = {"auth/email-already-in-use":"That email already has an account. Sign in instead.","auth/invalid-credential":"Wrong email or password.","auth/weak-password":"Use at least 6 characters.","auth/too-many-requests":"Too many tries. Wait a few minutes."};
    $("#authMsg").textContent = known[err.code] || "That didn’t work (" + (err.code || "no connection") + "). Try again.";
  }
};

$("#order").onsubmit = async e => {
  e.preventDefault();
  const button = e.target.querySelector(".btn");
  button.disabled = true;
  try {
    await save("orders", {...Object.fromEntries(new FormData(e.target)), userId:user.uid, items:lines(), total:total(), at:new Date().toISOString()});
    cart = {}; render(); e.target.reset();
    $("#orderMsg").textContent = demo ? "Order placed (demo, saved in this browser only)." : "Order placed. Thank you!";
  } catch { $("#orderMsg").textContent = "Order not saved. Check your connection and try again."; }
  button.disabled = false;
};

$("#news").onsubmit = async e => {
  e.preventDefault();
  try {
    await save("subscribers", {email:e.target.email.value, at:new Date().toISOString()});
    e.target.reset(); $("#newsMsg").textContent = "Subscribed.";
  } catch { $("#newsMsg").textContent = "Not subscribed. Try again."; }
};

document.addEventListener("click", e => {
  const t = e.target.closest("button,a");
  if (!t) return;
  if (t.dataset.add) { change(t.dataset.add, 1); openCart(true); }
  if (t.dataset.view) {
    $("#detailBody").innerHTML = card(PRODUCTS.find(p => p.id === t.dataset.view));
    $("#detailBody [data-view]").remove();
    $("#detail").showModal();
  }
  if (t.dataset.add) t.closest("dialog")?.close();
  if (t.dataset.q) change(t.dataset.q, +t.dataset.d);
  if (t.dataset.auth) openAuth(t.dataset.auth);
  if ("close" in t.dataset) t.closest("dialog").close();
  if (t.getAttribute("href") === "#privacy" || t.id === "privacyBtn") { e.preventDefault(); $("#privacy").showModal(); }
  if (t.closest("nav")) { $("#nav").classList.remove("open"); $("#menu").ariaExpanded = false; }
});
$("#menu").onclick = () => $("#menu").ariaExpanded = $("#nav").classList.toggle("open");
$("#cartBtn").onclick = () => openCart(true);
$("#closeCart").onclick = () => openCart(false);
$("#swap").onclick = () => openAuth(mode === "up" ? "in" : "up");
$("#out").onclick = async () => {
  if (demo) { store.set("demoUser", null); setUser(null); } else await fb.auth.signOut(fb.a);
};
$("#checkout").onclick = () => {
  openCart(false);
  if (!user) return openAuth("in");
  $("#orderMsg").textContent = "";
  $("#order").email.value = user.email;
  $("#pay").showModal();
};
$("#privacy").addEventListener("close", () => store.set("privacyOk", true));
render();
if (!store.get("privacyOk", false)) $("#privacy").showModal();

$("#search").oninput = e => {
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll("#grid .card").forEach(c => c.hidden = !c.querySelector("h3").textContent.toLowerCase().includes(q));
  if (q) $("#collection").scrollIntoView();
};
