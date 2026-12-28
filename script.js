(() => {
  const menuItems = document.querySelectorAll(".menu-grid .item");

  menuItems.forEach((item) => {
    const image = item.querySelector(".menu-photo");
    const title = item.querySelector(".menu-item-info h3");
    const price = item.querySelector(".menu-item-info .p");
    const info = item.querySelector(".menu-item-info");

    if (!image || !title || !price || !info) return;

    const orderButton = document.createElement("button");
    orderButton.type = "button";
    orderButton.className = "order-btn";
    orderButton.textContent = "Order";
    orderButton.addEventListener("click", () => openOrder(item));
    info.appendChild(orderButton);
  });

  let currentOrder = null;

  const orderModal = document.getElementById("orderModal");
  const paymentModal = document.getElementById("paymentModal");
  const orderImage = document.getElementById("orderImage");
  const orderName = document.getElementById("orderName");
  const orderPrice = document.getElementById("orderPrice");
  const quantityInput = document.getElementById("orderQuantity");
  const orderTotal = document.getElementById("orderTotal");
  const paymentTotal = document.getElementById("paymentTotal");
  const paymentForm = document.getElementById("paymentForm");
  const paymentStatus = document.getElementById("paymentStatus");

  function money(value) {
    return "₱" + value.toLocaleString("en-PH");
  }

  function getPrice(text) {
    return Number(text.replace(/[^\d.]/g, "")) || 0;
  }

  function updateTotal() {
    if (!currentOrder) return;

    const quantity = Math.max(1, Number(quantityInput.value) || 1);
    quantityInput.value = quantity;

    const total = currentOrder.price * quantity;

    orderTotal.textContent = money(total);
    paymentTotal.textContent = money(total);
  }

  function openOrder(item) {
    const image = item.querySelector(".menu-photo");
    const title = item.querySelector(".menu-item-info h3");
    const price = item.querySelector(".menu-item-info .p");

    currentOrder = {
      name: title.textContent.trim(),
      image: image.src,
      price: getPrice(price.textContent)
    };

    orderImage.src = currentOrder.image;
    orderImage.alt = currentOrder.name;
    orderName.textContent = currentOrder.name;
    orderPrice.textContent = money(currentOrder.price);

    quantityInput.value = 1;
    updateTotal();

    paymentStatus.textContent = "";
    orderModal.hidden = false;
    paymentModal.hidden = true;

    document.body.classList.add("modal-open");
  }

  document.querySelectorAll("[data-close-order]").forEach((button) => {
    button.addEventListener("click", closeModals);
  });

  quantityInput.addEventListener("input", updateTotal);

  document.getElementById("continuePayment").addEventListener("click", () => {
    if (!currentOrder) return;

    updateTotal();

    orderModal.hidden = true;
    paymentModal.hidden = false;
  });

  document.getElementById("backToOrder").addEventListener("click", () => {
    paymentModal.hidden = true;
    orderModal.hidden = false;
  });

  paymentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const selected = paymentForm.querySelector(
      'input[name="paymentMethod"]:checked'
    );

    if (!selected) {
      paymentStatus.textContent = "Please choose a payment method.";
      return;
    }

    const quantity = Math.max(1, Number(quantityInput.value) || 1);
    const total = currentOrder.price * quantity;

    document.getElementById("finishOrder").textContent = "Done";
    document.getElementById("finishOrder").onclick = closeModals;
  });

  function closeModals() {
    orderModal.hidden = true;
    paymentModal.hidden = true;

    document.body.classList.remove("modal-open");
    paymentStatus.textContent = "";

    document.getElementById("finishOrder").textContent = "Place order";
    document.getElementById("finishOrder").onclick = null;
  }

  [orderModal, paymentModal].forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModals();
    });
  });
})();

const loginModal = document.getElementById("loginModal");
const signupModal = document.getElementById("signupModal");

function showLogin(event) {
  if (event) event.preventDefault();
  signupModal.classList.remove("show");
  loginModal.classList.add("show");
}

function showSignup(event) {
  if (event) event.preventDefault();
  loginModal.classList.remove("show");
  signupModal.classList.add("show");
}

function closeAuth() {
  loginModal.classList.remove("show");
  signupModal.classList.remove("show");
}

function togglePassword(id) {
  const field = document.getElementById(id);
  field.type = field.type === "password" ? "text" : "password";
}

function getUsers() {
  return JSON.parse(localStorage.getItem("whiskerUsers") || "[]");
}

document.getElementById("signupForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const message = document.getElementById("signupMessage");

  const users = getUsers();

  if (users.some(user => user.email === email)) {
    message.textContent = "Email is already registered!";
    return;
  }

  users.push({ name, email, password });

  localStorage.setItem("whiskerUsers", JSON.stringify(users));

  message.style.color = "green";
  message.textContent = "Account created successfully! Please log in.";

  this.reset();

  setTimeout(() => showLogin(), 1000);
});

document.getElementById("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginMessage");

  const users = getUsers();

  const user = users.find(
    account => account.email === email && account.password === password
  );

  if (!user) {
    message.textContent = "Incorrect email or password!";
    return;
  }

  localStorage.setItem("whiskerLoggedIn", JSON.stringify({
    name: user.name,
    email: user.email
  }));

  this.reset();
  closeAuth();
  updateUserDisplay();
});

function updateUserDisplay() {
  const savedUser = JSON.parse(
    localStorage.getItem("whiskerLoggedIn") || "null"
  );

  const welcome = document.getElementById("userWelcome");
  const welcomeName = document.getElementById("welcomeName");

  if (savedUser) {
    welcome.hidden = false;
    welcomeName.textContent = "Welcome, " + savedUser.name + "!";
  } else {
    welcome.hidden = true;
  }
}

function logoutUser() {
  localStorage.removeItem("whiskerLoggedIn");
  updateUserDisplay();
}

updateUserDisplay();

/* ---------- Contact form: opens the visitor's email app with their message ready to send ---------- */
(function () {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const TO = "hello@whiskerhaven.example"; // EDIT ME: your real email address
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const msg = document.getElementById("contactMessage").value.trim();
    const body = msg + "\n\n— " + name + " (" + email + ")";
    window.location.href = "mailto:" + TO + "?subject=" + encodeURIComponent("Message from " + name) + "&body=" + encodeURIComponent(body);
    document.getElementById("contactNote").textContent = "Opening your email app… just press send. Thank you!";
    form.reset();
  });
})();

/* Whisker Haven – menu video player. It sits inside the page where you place <div id="menuVideo"></div>.
   It reads every dish (name, description, price, photo) from your menu, so it updates when you edit the menu. */
(() => {
  const root = document.getElementById("menuVideo");
  if (!root) return;

  // Taglines (key = dish name in your menu). Edit freely; a dish without one just shows no tagline.
  const TAG = {
    "Espresso":"Bold, rich, unforgettable.","Americano":"Clean, smooth, refreshing.","Cafe latte":"Smooth as a purr.",
    "Spanish latte":"Sweet meets strong.","Mocha":"Chocolate’s best friend.","Caramel macchiato":"A drizzle of delight.",
    "Matcha latte":"Calm in a cup.","Hot chocolate":"Warm hugs, poured fresh.","Strawberry milk":"Pink, fresh and fun.",
    "Fruit tea":"Sip the sunshine.","Mango shake":"Davao’s sweetest gold.","Cat-paw cookies":"Paw-sitively cute.",
    "Butter croissant":"Flaky, golden, fresh.","Cheesecake slice":"Creamy bliss on a plate.","Cinnamon roll":"Warm, gooey, irresistible.",
    "Ube cheese pandesal":"Soft, purple, perfect.","Fudgy brownie":"Dark, rich, dreamy.","Chicken pesto pasta":"Fresh basil, big flavor.",
    "Creamy carbonara":"Creamy goodness in every forkful.","Tuna melt sandwich":"Toasted, melty, magnificent.",
    "Silog plate":"A Filipino favorite.","Crispy fries":"Golden and impossible to resist."
  };
  const CATS = {"cat-coffee":"Coffee","cat-noncoffee":"Non-coffee","cat-pastries":"Pastries","cat-meals":"Meals"};
  const CHAPTER_VOICE = {"Coffee":"Let’s start with our coffee.","Non-coffee":"Prefer something refreshing?","Pastries":"Something sweet to go with it.","Meals":"And when you’re hungry, our meals."};
  const EMOJI = {"Coffee":"","Non-coffee":"","Pastries":"","Meals":""};

  const o = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  const words = n => n < 20 ? o[n] : n < 100 ? T[n / 10 | 0] + (n % 10 ? " " + o[n % 10] : "") : o[n / 100 | 0] + " hundred" + (n % 100 ? " " + words(n % 100) : "");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const pad = n => String(n).padStart(2, "0");
  const fmt = s => Math.floor(s / 60) + ":" + pad(Math.floor(s % 60));

  function readMenu() {
    return [...document.querySelectorAll(".menu-grid .item")].map(it => {
      const h = it.querySelector(".menu-item-info h3"), p = it.querySelector(".menu-item-info p");
      const pr = it.querySelector(".menu-item-info .p"), im = it.querySelector(".menu-photo");
      const grid = it.closest(".menu-grid"), key = Object.keys(CATS).find(k => grid && grid.classList.contains(k));
      return { name: h ? h.textContent.trim() : "", desc: p ? p.textContent.trim() : "",
        price: pr ? Number(pr.textContent.replace(/[^\d.]/g, "")) || 0 : 0,
        img: im ? im.getAttribute("src") : "", cat: CATS[key] || "Menu" };
    }).filter(d => d.name && d.price);
  }

  // ---------- markup ----------
  root.classList.add("mv-player");
  root.innerHTML = '<div class="mv-stage"><div class="mv-wipe"></div><div class="mv-bar"><i></i></div>' +
    '<button class="mv-poster" type="button" aria-label="Play the menu video"><span>▶</span>Watch our menu</button></div>' +
    '<div class="mv-ctl"><button class="mv-b" data-a="pp" type="button">Play</button><button class="mv-b alt" data-a="rp" type="button">Replay</button>' +
    '<button class="mv-b alt" data-a="mu" type="button">Voice: on</button><button class="mv-b alt" data-a="mt" type="button">Music: on</button>' +
    '<button class="mv-b alt" data-a="fs" type="button">Fullscreen</button><span class="mv-tm">0:00</span></div>';
  const stage = root.querySelector(".mv-stage"), wipe = root.querySelector(".mv-wipe"), prog = root.querySelector(".mv-bar i");
  const poster = root.querySelector(".mv-poster"), tm = root.querySelector(".mv-tm");
  const btn = a => root.querySelector('[data-a="' + a + '"]');
  const pp = btn("pp"), rp = btn("rp"), mu = btn("mu"), mt = btn("mt"), fs = btn("fs");

  // ---------- state ----------
  const syn = window.speechSynthesis;
  let S = [], starts = [], total = 0, scenes = [], ch = [], segs = [], wt = 0;
  let time = 0, playing = false, last = performance.now(), cur = -1, talking = false, muted = false, tok = 0;

  function build() {
    const D = readMenu();
    S = [{ t: 6.5, cls: "mv-dark", v: "Welcome to Whisker Haven Cafe, a cozy cat lounge in Davao City. Here is a taste of our menu.",
      h: '<div class="mv-mid"><div class="mv-paw">🐾</div><h2 class="mv-logo">Whisker Haven</h2><div class="mv-sub">Cafe · Davao City</div><div class="mv-rule"></div><p class="mv-line">Coffee, cake and a lap full of cats.</p></div>' }];
    ch = [{ n: "Intro", s: 0 }];
    let lastCat = "", chap = 0;
    D.forEach((x, i) => {
      if (x.cat !== lastCat) {
        lastCat = x.cat; chap++;
        const grp = D.filter(d => d.cat === x.cat), min = Math.min(...grp.map(d => d.price));
        S.push({ t: 3.6, cls: "mv-brand", v: CHAPTER_VOICE[x.cat] || x.cat + ".",
          h: '<div class="mv-mid"><div class="mv-ey">Chapter ' + pad(chap) + '</div><h2 class="mv-cn">' + esc(x.cat) + '</h2><div class="mv-cs">' + grp.length + " dishes · from ₱" + min + "</div></div>" });
        ch.push({ n: x.cat, s: S.length - 1 });
      }
      const tag = TAG[x.name] || "";
      const pic = x.img ? '<img src="' + esc(x.img) + '" alt="' + esc(x.name) + '" onerror="this.replaceWith(document.createTextNode(\'' + (EMOJI[x.cat] || "") + '\'))">' : (EMOJI[x.cat] || "");
      S.push({ t: 4.8, v: x.name + ". " + words(x.price) + " pesos. " + (tag || x.desc),
        h: '<div class="mv-it' + (i % 2 ? " r" : "") + '"><div class="mv-ph">' + pic + '</div><div class="mv-tx"><div class="mv-gh">' + pad(i + 1) + '</div>' +
           '<div class="mv-top">' + esc(x.cat) + "<i></i><b>" + pad(i + 1) + " / " + pad(D.length) + "</b></div><h2>" + esc(x.name) + "</h2>" +
           '<p class="mv-ds">' + esc(x.desc) + '</p><div class="mv-pr">₱' + x.price + "</div>" +
           (tag ? '<p class="mv-tg">“' + esc(tag) + "”</p>" : "") + '<div class="mv-br">Whisker Haven Cafe</div></div></div>' });
    });
    S.push({ t: 8, cls: "mv-dark", v: "Whisker Haven Cafe. Open daily, ten a.m. to nine p.m. Come hungry, leave purring!",
      h: '<div class="mv-mid"><div class="mv-paw"></div><h2 class="mv-logo" style="font-size:6.4cqw!important">Come hungry… leave purring.</h2><div class="mv-rule"></div><p class="mv-line">Open daily, 10am to 9pm · Davao City</p><div class="mv-cta">Book a cuddle session</div></div>' });
    ch.push({ n: "Visit us", s: S.length - 1 });

    S.forEach(s => { const d = document.createElement("div"); d.className = "mv-scene " + (s.cls || ""); d.innerHTML = s.h; stage.insertBefore(d, wipe); });
    scenes = [...stage.querySelectorAll(".mv-scene")];
    starts = []; total = 0; S.forEach(s => { starts.push(total); total += s.t; });
  }
  const idx = t => { let i = 0; while (i < S.length - 1 && t >= starts[i + 1]) i++; return i; };

  // ---------- voice ----------
  function say(text) {
    const my = ++tok; talking = false; if (!syn) return; syn.cancel(); if (muted || !text) return;
    const u = new SpeechSynthesisUtterance(text), v = syn.getVoices().filter(x => /^en/i.test(x.lang));
    const f = v.find(x => /female|samantha|zira|aria|jenny|google us/i.test(x.name)) || v[0];
    if (f) { u.voice = f; u.lang = f.lang; } else u.lang = "en-US";
    u.rate = .95; const done = () => { if (tok === my) talking = false; };
    u.onend = done; u.onerror = done; talking = true; setTimeout(done, 12000); syn.speak(u);
  }

  // ---------- music (generated live, no audio file needed) ----------
  let AC = null, mg, mOn = true, mNext = 0, mStep = 0, nb;
  const CH = [[261.63,329.63,392,493.88],[220,261.63,329.63,392],[293.66,349.23,440,523.25],[196,246.94,293.66,349.23]];
  const BS = [130.81,110,146.83,98], AR = [0,1,2,3,2,1,2,3], BT = .36;
  function nt(f, t, d, v, ty) { const x = AC.createOscillator(), g = AC.createGain(); x.type = ty; x.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    x.connect(g); g.connect(mg); x.start(t); x.stop(t + d + .05); }
  function sh(t) { const s = AC.createBufferSource(), g = AC.createGain(), h = AC.createBiquadFilter(); s.buffer = nb;
    h.type = "highpass"; h.frequency.value = 6000; g.gain.setValueAtTime(.025, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06);
    s.connect(h); h.connect(g); g.connect(mg); s.start(t); s.stop(t + .08); }
  function mTick() { while (mNext < AC.currentTime + .35) { const b = Math.floor(mStep / 8) % 4, k = mStep % 8, t = mNext;
    nt(CH[b][AR[k]], t, .9, .07, "triangle"); if (k === 0 || k === 4) nt(BS[b], t, 1.4, .16, "sine");
    if (k === 0) nt(CH[b][2] * 2, t, 1.6, .025, "sine"); if (k % 2) sh(t); mNext += BT; mStep++; } }
  function musicStart() { try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); mg = AC.createGain(); mg.gain.value = mOn ? .55 : 0; mg.connect(AC.destination);
      nb = AC.createBuffer(1, AC.sampleRate * .1, AC.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      setInterval(() => { if (AC.state === "running") mTick(); }, 100); }
    AC.resume(); mStep = 0; mNext = AC.currentTime + .15; } catch (e) {} }

  // ---------- playback ----------
  function activate(i) { scenes.forEach((e, k) => { e.classList.remove("on"); if (k === i) { void e.offsetWidth; e.classList.add("on"); } }); }
  function show(i) {
    const first = cur < 0; cur = i; clearTimeout(wt);
    if (first) { activate(i); return; }
    wipe.classList.remove("go"); void wipe.offsetWidth; wipe.classList.add("go");
    wt = setTimeout(() => activate(i), 430);
  }
  function setPlaying(v) { playing = v; pp.textContent = v ? "Pause" : "Play"; if (syn) v ? syn.resume() : syn.pause(); if (AC) v ? AC.resume() : AC.suspend(); }
  function restart() { time = 0; cur = -1; poster.hidden = true; musicStart(); setPlaying(true); }
  function jump(k) { time = starts[ch[k].s]; cur = -1; poster.hidden = true; if (!AC) musicStart(); setPlaying(true); }
  function tick(n) {
    const dt = Math.min((n - last) / 1000, .1); last = n;
    if (playing) { time += dt; const j = idx(time);
      if (talking && cur >= 0 && (j > cur || time >= total)) time = starts[cur] + S[cur].t - .01;
      if (time >= total) { time = total; playing = false; pp.textContent = "Play"; if (AC) AC.suspend();
        poster.firstChild.textContent = "↻"; poster.lastChild.textContent = "Watch again"; poster.hidden = false; } }
    if (cur >= 0 || playing) { const i = idx(time); if (i !== cur) { show(i); say(S[i].v); } }
    prog.style.width = (time / total * 100) + "%";
    tm.textContent = fmt(time) + " / " + fmt(total); requestAnimationFrame(tick);
  }

  poster.onclick = restart;
  pp.onclick = () => { if (cur < 0 || time >= total) { restart(); return; } setPlaying(!playing); };
  rp.onclick = () => { if (syn) syn.cancel(); restart(); };
  mu.onclick = () => { muted = !muted; mu.textContent = "Voice: " + (muted ? "off" : "on"); if (muted) { tok++; talking = false; if (syn) syn.cancel(); } };
  mt.onclick = () => { mOn = !mOn; mt.textContent = "Music: " + (mOn ? "on" : "off"); if (mg) mg.gain.value = mOn ? .55 : 0; };
  fs.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen(); };
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { if (!es[0].isIntersecting && playing) setPlaying(false); }, { threshold: .1 }).observe(root);
  if (syn) syn.getVoices();

  build(); cur = 0; activate(0); last = performance.now(); requestAnimationFrame(tick);
})();
