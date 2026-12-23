/* ===================================================
   해피하우스 기능

   1. 데이터 (상품 · 회원 등급 · 분류)   <- 나중에 데이터베이스로 옮길 부분
   2. 저장소 (회원 · 장바구니 · 주문)    <- 나중에 서버 요청으로 바꿀 부분
   3. 도우미
   4. 회원
   5. 장바구니
   6. 주문 · 포인트
   7. 화면 그리기
   8. 첫 화면 슬라이드
   9. 주소에 따라 화면 바꾸기
   =================================================== */
"use strict";

/* ---------- 1. 데이터 ---------- */

// 상품
const PRODUCTS = [
  { id: 1, name: "워싱 코튼 이불 세트 (퀸)", category: "패브릭", price: 89000, stock: 20, image: "img/product-1.svg", size: "이불 200 x 230cm, 베개 커버 50 x 70cm 2장", material: "면 100%", description: "한 번 세탁해 처음부터 부드러운 면 이불입니다. 베개 커버 두 장이 함께 들어 있어 침실이 한 번에 정리됩니다." },
  { id: 2, name: "리넨 커튼 2장", category: "패브릭", price: 54000, stock: 25, image: "img/product-2.svg", size: "한 장 140 x 230cm", material: "리넨 55%, 면 45%", description: "햇빛은 들이고 시선은 가려 주는 두께입니다. 창 하나에 두 장을 양쪽으로 걸어 쓰세요." },
  { id: 3, name: "버섯 단스탠드", category: "조명", price: 42000, stock: 15, image: "img/product-3.svg", size: "지름 28 x 높이 36cm", material: "철제 갓, 세라믹 받침", description: "빛이 아래로 떨어져 자기 전에 켜 두어도 눈이 편합니다. 침대 옆이나 소파 옆 작은 탁자에 잘 맞습니다." },
  { id: 4, name: "종이 갓 펜던트 조명", category: "조명", price: 68000, stock: 12, image: "img/product-4.svg", size: "지름 45 x 높이 40cm", material: "한지, 철제 틀", description: "둥근 종이 갓이 빛을 고르게 퍼뜨립니다. 2인 식탁 위에 하나만 달아도 충분히 밝습니다." },
  { id: 5, name: "커플 머그 2개 세트", category: "주방", price: 24000, stock: 40, image: "img/product-5.svg", size: "지름 8.5 x 높이 10cm, 350ml", material: "도자기", description: "가지색과 노란색 한 개씩, 서로 헷갈리지 않는 머그입니다. 전자레인지와 식기세척기에 쓸 수 있습니다." },
  { id: 6, name: "2인 식기 세트", category: "주방", price: 59000, stock: 18, image: "img/product-6.svg", size: "큰 접시 27cm 2개, 작은 접시 18cm 4개, 포크 2개", material: "도자기, 스테인리스", description: "둘이 매일 쓰는 만큼만 담았습니다. 겹쳐 쌓을 수 있어 좁은 찬장에도 들어갑니다." },
  { id: 7, name: "원목 벽선반 2단", category: "수납", price: 36000, stock: 22, image: "img/product-7.svg", size: "폭 80 x 깊이 18cm 2개", material: "고무나무, 철제 받침", description: "바닥을 차지하지 않고 책과 화분을 올릴 수 있습니다. 선반 두 개와 받침 네 개가 들어 있습니다." },
  { id: 8, name: "라탄 수납 바구니", category: "수납", price: 28000, stock: 5, image: "img/product-8.svg", size: "폭 48 x 깊이 34 x 높이 28cm", material: "라탄", description: "담요나 빨랫감을 넣어 두기 좋은 크기입니다. 양쪽 손잡이가 있어 들고 옮기기 쉽습니다." }
];

// 회원 등급: minSpent(누적 결제 금액) 이상이면 그 등급이 되고, rate(%)만큼 적립
const GRADES = [
  { id: 1, name: "웰컴", minSpent: 0, rate: 1 },
  { id: 2, name: "해피", minSpent: 100000, rate: 3 },
  { id: 3, name: "러브", minSpent: 300000, rate: 5 },
  { id: 4, name: "패밀리", minSpent: 600000, rate: 7 }
];

// 상품 분류
const CATEGORIES = ["패브릭", "조명", "주방", "수납"];

// 첫 화면에 보여 줄 상품 번호
const HOME_PRODUCT_IDS = [1, 3, 6, 7];

const SIGNUP_POINT = 3000;   // 가입 포인트
const SLIDE_TIME = 6000;     // 슬라이드가 바뀌는 시간 (6000 = 6초)

/* ---------- 2. 저장소 ----------
   지금은 브라우저(localStorage)에 저장합니다.
   users  : [{ id, name, email, salt, passwordHash, point, joinedAt }]
   orders : [{ id, userId, createdAt, items, subtotal, usedPoint, total, earnedPoint, gradeName, receiver }]
   pointLogs : [{ userId, createdAt, reason, amount }]
   carts  : { "guest" 또는 회원 번호: [{ productId, qty }] }
   sold   : { 상품 번호: 팔린 수량 }
   session: 로그인한 회원 번호                                   */
const STORE_PREFIX = "happyhouse.";
const memoryStore = {};   // 브라우저 저장이 막혀 있을 때 대신 쓰는 임시 공간

function load(key, fallback) {
  if (key in memoryStore) return JSON.parse(memoryStore[key]);
  try {
    const saved = localStorage.getItem(STORE_PREFIX + key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch (error) {
    return fallback;
  }
}

function save(key, value) {
  const text = JSON.stringify(value);
  try {
    localStorage.setItem(STORE_PREFIX + key, text);
    delete memoryStore[key];
  } catch (error) {
    memoryStore[key] = text;
  }
}

/* ---------- 3. 도우미 ---------- */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const number = (value) => value.toLocaleString("ko-KR");
const won = (value) => number(value) + "원";
const point = (value) => number(value) + "P";

// 사용자가 입력한 글자를 화면에 안전하게 보여 주기
function safe(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

function dateText(iso) {
  const d = new Date(iso);
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
}

let toastTimer;
function toast(message, link) {
  const box = $("#toast");
  box.innerHTML = safe(message) + (link ? `<a href="${link.href}">${safe(link.text)}</a>` : "");
  box.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("is-on"), 3500);
}

// 양식 오류: 글을 보여 주고 틀린 칸으로 이동
function showFormError(errorSelector, inputSelector, message) {
  const box = $(errorSelector);
  box.closest("form").querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  box.textContent = message || "";
  if (!message) return;
  if (inputSelector) {
    $(inputSelector).setAttribute("aria-invalid", "true");
    $(inputSelector).focus();
  }
}

// 비밀번호를 그대로 저장하지 않기 위한 SHA-256 변환
function sha256(text) {
  const rotate = (x, n) => (x >>> n) | (x << (32 - n));
  const primes = [];
  for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
  const fraction = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  const K = primes.map((p) => fraction(Math.cbrt(p)));
  const H = primes.slice(0, 8).map((p) => fraction(Math.sqrt(p)));

  const bytes = Array.from(new TextEncoder().encode(text));
  const bitLength = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLength / 2 ** (8 * i)) & 255);

  for (let start = 0; start < bytes.length; start += 64) {
    const w = [];
    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        const j = start + i * 4;
        w[i] = (bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3];
      } else {
        const s0 = rotate(w[i - 15], 7) ^ rotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotate(w[i - 2], 17) ^ rotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((value, i) => { H[i] = (H[i] + value) | 0; });
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
}

function randomText() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join("");
}

/* ---------- 4. 회원 ---------- */
function currentUser() {
  const id = load("session", null);
  return load("users", []).find((user) => user.id === id) || null;
}

function userOrders(userId) {
  return load("orders", []).filter((order) => order.userId === userId);
}

function spentAmount(userId) {
  return userOrders(userId).reduce((sum, order) => sum + order.total, 0);
}

function gradeOf(spent) {
  return GRADES.filter((grade) => spent >= grade.minSpent).pop();
}

function addPoint(userId, amount, reason) {
  const users = load("users", []);
  users.find((user) => user.id === userId).point += amount;
  save("users", users);
  save("pointLogs", [...load("pointLogs", []), { userId, createdAt: new Date().toISOString(), reason, amount }]);
}

function startSession(userId) {
  // 로그인 전에 담은 상품을 회원 장바구니로 옮기기
  const guestItems = load("carts", {}).guest || [];
  save("session", userId);
  guestItems.forEach((item) => addToCart(item.productId, item.qty));
  const carts = load("carts", {});
  delete carts.guest;
  save("carts", carts);
}

let afterLogin = "#/";   // 로그인한 뒤 돌아갈 화면
function finishLogin(message) {
  const next = afterLogin;
  afterLogin = "#/";
  toast(message);
  location.hash = next;
}

function handleSignup(event) {
  event.preventDefault();
  const name = $("#signupName").value.trim();
  const email = $("#signupEmail").value.trim().toLowerCase();
  const password = $("#signupPassword").value;
  const users = load("users", []);
  const error = (input, message) => showFormError("#signupError", input, message);

  if (!name) return error("#signupName", "이름을 입력하세요.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error("#signupEmail", "이메일을 name@example.com 형태로 입력하세요.");
  if (users.some((user) => user.email === email)) return error("#signupEmail", "이미 가입한 이메일입니다. 로그인하세요.");
  if (password.length < 8) return error("#signupPassword", "비밀번호를 8자 이상 입력하세요.");
  if (password !== $("#signupPassword2").value) return error("#signupPassword2", "두 비밀번호가 다릅니다. 다시 입력하세요.");
  error();

  const salt = randomText();
  const user = {
    id: Math.max(0, ...users.map((u) => u.id)) + 1,
    name, email, salt,
    passwordHash: sha256(salt + password),
    point: 0,
    joinedAt: new Date().toISOString()
  };
  save("users", [...users, user]);
  addPoint(user.id, SIGNUP_POINT, "회원가입");
  startSession(user.id);
  finishLogin(`가입했습니다. ${point(SIGNUP_POINT)}를 넣어 드렸어요.`);
}

function handleLogin(event) {
  event.preventDefault();
  const email = $("#loginEmail").value.trim().toLowerCase();
  const password = $("#loginPassword").value;
  if (!email) return showFormError("#loginError", "#loginEmail", "이메일을 입력하세요.");
  if (!password) return showFormError("#loginError", "#loginPassword", "비밀번호를 입력하세요.");

  const user = load("users", []).find((u) => u.email === email);
  if (!user || user.passwordHash !== sha256(user.salt + password)) {
    return showFormError("#loginError", "#loginPassword", "이메일이나 비밀번호가 맞지 않습니다.");
  }
  showFormError("#loginError");
  startSession(user.id);
  finishLogin(`${user.name}님, 로그인했습니다.`);
}

function logout() {
  save("session", null);
  toast("로그아웃했습니다.");
  if (location.hash === "#/") render(); else location.hash = "#/";
}

/* ---------- 5. 장바구니 ---------- */
function findProduct(id) {
  return PRODUCTS.find((product) => product.id === Number(id));
}

function stockOf(product) {
  return Math.max(0, product.stock - (load("sold", {})[product.id] || 0));
}

function cartOwner() {
  const user = currentUser();
  return user ? String(user.id) : "guest";
}

// 장바구니를 상품 정보와 합쳐서 돌려줍니다. 재고보다 많이 담긴 수량은 재고에 맞춥니다.
function getCart() {
  return (load("carts", {})[cartOwner()] || [])
    .map((item) => {
      const product = findProduct(item.productId);
      return product && { product, qty: Math.min(item.qty, stockOf(product)) };
    })
    .filter((item) => item && item.qty > 0);
}

function saveCart(items) {
  const carts = load("carts", {});
  carts[cartOwner()] = items.map((item) => ({ productId: item.product.id, qty: item.qty }));
  save("carts", carts);
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
}

// 담기. 재고 때문에 다 담지 못하면 false
function addToCart(productId, qty) {
  const product = findProduct(productId);
  if (!product) return false;
  const cart = getCart();
  const found = cart.find((item) => item.product.id === product.id);
  const wanted = (found ? found.qty : 0) + qty;
  const allowed = Math.min(wanted, stockOf(product));
  if (allowed < 1) return false;
  if (found) found.qty = allowed; else cart.push({ product, qty: allowed });
  saveCart(cart);
  return wanted === allowed;
}

function changeCartQty(productId, qty) {
  const cart = getCart();
  const item = cart.find((i) => i.product.id === productId);
  if (!item) return;
  const stock = stockOf(item.product);
  if (qty > stock) toast(`재고가 ${stock}개라서 ${stock}개까지 담을 수 있어요.`);
  item.qty = Math.min(Math.max(1, Math.floor(qty) || 1), stock);
  saveCart(cart);
}

function removeFromCart(productId) {
  saveCart(getCart().filter((item) => item.product.id !== productId));
}

/* ---------- 6. 주문 · 포인트 ---------- */
// 결제 금액 계산. 적립은 실제 결제 금액(상품 금액 - 사용 포인트)에 주문 시점 등급의 %를 곱합니다.
function calculateOrder(user, cart, wantedPoint) {
  const subtotal = cartTotal(cart);
  const usedPoint = Math.max(0, Math.min(Math.floor(wantedPoint) || 0, user.point, subtotal));
  const total = subtotal - usedPoint;
  const grade = gradeOf(spentAmount(user.id));
  return { subtotal, usedPoint, total, grade, earnedPoint: Math.floor((total * grade.rate) / 100) };
}

function handleCheckout(event) {
  event.preventDefault();
  const user = currentUser();
  const cart = getCart();
  if (!user || !cart.length) return render();   // 다른 탭에서 로그아웃하거나 비운 경우

  const receiver = {
    name: $("#receiverName").value.trim(),
    phone: $("#receiverPhone").value.trim(),
    address: $("#receiverAddress").value.trim()
  };
  const wantedPoint = Number($("#usePoint").value);
  const max = Math.min(user.point, cartTotal(cart));
  const error = (input, message) => showFormError("#checkoutError", input, message);

  if (!receiver.name) return error("#receiverName", "받는 분 이름을 입력하세요.");
  if (!/^\d{9,11}$/.test(receiver.phone.replace(/[-\s]/g, ""))) return error("#receiverPhone", "연락처를 숫자 9~11자리로 입력하세요.");
  if (!receiver.address) return error("#receiverAddress", "주소를 입력하세요.");
  if (!Number.isInteger(wantedPoint) || wantedPoint < 0 || wantedPoint > max) return error("#usePoint", `포인트는 0부터 ${point(max)}까지 쓸 수 있어요.`);
  error();

  const result = calculateOrder(user, cart, wantedPoint);
  const orders = load("orders", []);
  const order = {
    id: Math.max(1000, ...orders.map((o) => o.id)) + 1,
    userId: user.id,
    createdAt: new Date().toISOString(),
    items: cart.map(({ product, qty }) => ({ productId: product.id, name: product.name, price: product.price, qty })),
    subtotal: result.subtotal,
    usedPoint: result.usedPoint,
    total: result.total,
    earnedPoint: result.earnedPoint,
    gradeName: result.grade.name,
    receiver
  };
  save("orders", [...orders, order]);

  const sold = load("sold", {});
  cart.forEach(({ product, qty }) => { sold[product.id] = (sold[product.id] || 0) + qty; });
  save("sold", sold);

  if (order.usedPoint) addPoint(user.id, -order.usedPoint, `주문 ${order.id} 사용`);
  if (order.earnedPoint) addPoint(user.id, order.earnedPoint, `주문 ${order.id} 적립 (${order.gradeName} ${result.grade.rate}%)`);
  saveCart([]);
  location.replace("#/order/" + order.id);   // 뒤로 가기로 결제 화면에 돌아가지 않게
}

/* ---------- 7. 화면 그리기 ---------- */
const productLink = (id) => `#/product/${id}`;

function listLink(category, query) {
  const params = new URLSearchParams();
  if (category) params.set("cat", category);
  if (query) params.set("q", query);
  const text = params.toString();
  return "#/products" + (text ? "?" + text : "");
}

function productCard(product) {
  const stock = stockOf(product);
  const stockText = stock === 0 ? "품절" : stock <= 5 ? `${stock}개 남음` : "";
  return `
    <a class="product-card" href="${productLink(product.id)}">
      <img src="${product.image}" alt="" width="800" height="800">
      <p class="name">${safe(product.name)}</p>
      <p class="price">${won(product.price)}</p>
      <p class="category">${safe(product.category)}${stockText ? ` <span class="low">${stockText}</span>` : ""}</p>
    </a>`;
}

// 등급 번호만큼 창문에 불이 켜진 집
function houseIcon(gradeId) {
  return `<span class="house" aria-hidden="true">${GRADES.map((g) => `<i class="${g.id <= gradeId ? "on" : ""}"></i>`).join("")}</span>`;
}

function qtyControl(id, qty, stock, label) {
  return `
    <span class="qty" data-qty="${id}">
      <button type="button" data-step="-1" aria-label="${safe(label)} 수량 줄이기" ${qty <= 1 ? "disabled" : ""}>−</button>
      <input type="number" inputmode="numeric" min="1" max="${stock}" value="${qty}" aria-label="${safe(label)} 수량">
      <button type="button" data-step="1" aria-label="${safe(label)} 수량 늘리기" ${qty >= stock ? "disabled" : ""}>+</button>
    </span>`;
}

function drawHeader(route) {
  const user = currentUser();
  const inList = route.page === "products";
  const category = inList ? route.params.get("cat") : null;
  const links = [["", "전체"], ...CATEGORIES.map((c) => [c, c])];
  $("#categoryNav").innerHTML = links.map(([value, text]) =>
    `<a href="${listLink(value)}" ${inList && (category || "") === value ? 'aria-current="page"' : ""}>${safe(text)}</a>`).join("");
  $("#userLinks").innerHTML = user
    ? '<a href="#/mypage">마이페이지</a>'
    : '<a href="#/login">로그인</a><a href="#/signup">회원가입</a>';
  $("#cartCount").textContent = getCart().reduce((sum, item) => sum + item.qty, 0);
  $("#searchInput").value = inList ? route.params.get("q") || "" : "";
}

function drawHome() {
  $("#homeProducts").innerHTML = HOME_PRODUCT_IDS.map(findProduct).filter(Boolean).map(productCard).join("");
  $("#gradeLead").textContent = `가입하면 ${point(SIGNUP_POINT)}, 그다음부터는 누적 결제 금액에 따라 더 많이 적립됩니다. 1P는 1원으로 씁니다.`;
  $("#gradeList").innerHTML = GRADES.map((grade) => `
    <li>
      ${houseIcon(grade.id)}
      <p class="grade-name">${safe(grade.name)}</p>
      <p class="rate">${grade.rate}%</p>
      <p class="from">${grade.minSpent ? `누적 ${won(grade.minSpent)}부터` : "가입하면 바로"}</p>
    </li>`).join("");
}

function drawProducts(route) {
  const category = route.params.get("cat") || "";
  const query = (route.params.get("q") || "").trim();
  const plain = (text) => text.toLowerCase().replace(/\s/g, "");
  const words = query.split(/\s+/).filter(Boolean).map(plain);
  const list = PRODUCTS.filter((product) => {
    const text = plain([product.name, product.category, product.material, product.description].join(" "));
    return (!category || product.category === category) && words.every((word) => text.includes(word));
  });

  $("#productsTitle").textContent = query ? `'${query}' 검색 결과` : category || "전체 상품";
  $("#productsCount").textContent = `${list.length}개`;
  $("#filters").innerHTML = ["", ...CATEGORIES].map((c) =>
    `<a href="${listLink(c, query)}" ${c === category ? 'aria-current="true"' : ""}>${safe(c || "전체")}</a>`).join("");
  $("#productList").innerHTML = list.length ? list.map(productCard).join("") : `
    <div class="empty">
      <p>맞는 상품이 없습니다. 다른 단어로 찾거나 분류를 바꿔 보세요.</p>
      <a class="btn btn-dark" href="#/products">전체 상품 보기</a>
    </div>`;
}

function drawProduct(product) {
  const stock = stockOf(product);
  const user = currentUser();
  const grade = gradeOf(user ? spentAmount(user.id) : 0);
  const earn = point(Math.floor((product.price * grade.rate) / 100));
  $("#productDetail").innerHTML = `
    <a class="back-link" href="${listLink(product.category)}">${safe(product.category)} 상품 보기</a>
    <div class="detail">
      <img src="${product.image}" alt="${safe(product.name)}" width="800" height="800">
      <div>
        <h1>${safe(product.name)}</h1>
        <p class="price">${won(product.price)}</p>
        <p>${safe(product.description)}</p>
        <dl class="spec">
          <div><dt>크기</dt><dd>${safe(product.size)}</dd></div>
          <div><dt>소재</dt><dd>${safe(product.material)}</dd></div>
          <div><dt>적립</dt><dd>${user ? `${safe(grade.name)} 등급 ${grade.rate}%, 1개에 ${earn}` : `로그인하면 1개에 ${earn}부터`}</dd></div>
          <div><dt>재고</dt><dd>${stock ? `${stock}개` : "품절"}</dd></div>
        </dl>
        ${stock ? `<div class="buy-row">
          ${qtyControl("detail", 1, stock, product.name)}
          <button type="button" class="btn btn-yellow" data-add="${product.id}">장바구니 담기</button>
        </div>` : '<button type="button" class="btn btn-wide" disabled>품절</button>'}
      </div>
    </div>`;
}

function drawCart() {
  const cart = getCart();
  if (!cart.length) {
    $("#cartView").innerHTML = `
      <div class="empty">
        <p>아직 담은 상품이 없습니다.</p>
        <a class="btn btn-dark" href="#/products">전체 상품 보기</a>
      </div>`;
    return;
  }
  $("#cartView").innerHTML = `
    <div class="two-col">
      <ul>${cart.map(({ product, qty }) => `
        <li class="cart-item">
          <a href="${productLink(product.id)}" tabindex="-1" aria-hidden="true"><img src="${product.image}" alt="" width="112" height="112"></a>
          <div>
            <a class="name" href="${productLink(product.id)}">${safe(product.name)}</a>
            <p class="unit">${won(product.price)}</p>
            ${qtyControl(product.id, qty, stockOf(product), product.name)}
          </div>
          <div class="side">
            <span class="sum">${won(product.price * qty)}</span>
            <button type="button" class="text-btn" data-remove="${product.id}" aria-label="${safe(product.name)} 삭제">삭제</button>
          </div>
        </li>`).join("")}
      </ul>
      <aside class="summary">
        <h2>합계</h2>
        <dl class="rows">
          <div><dt>상품 수량</dt><dd>${cart.reduce((sum, item) => sum + item.qty, 0)}개</dd></div>
          <div class="total"><dt>합계 금액</dt><dd>${won(cartTotal(cart))}</dd></div>
        </dl>
        <a class="btn btn-yellow btn-wide" href="#/checkout">${currentUser() ? "주문하기" : "로그인하고 주문하기"}</a>
      </aside>
    </div>`;
}

function drawCheckoutSummary() {
  const user = currentUser();
  const cart = getCart();
  if (!user) return;
  const result = calculateOrder(user, cart, Number($("#usePoint").value));
  $("#checkoutSummary").innerHTML = `
    <dl class="rows">
      ${cart.map(({ product, qty }) => `<div><dt>${safe(product.name)} ${qty}개</dt><dd>${won(product.price * qty)}</dd></div>`).join("")}
      <div><dt>사용 포인트</dt><dd>${point(result.usedPoint)}</dd></div>
      <div class="total"><dt>결제 금액</dt><dd>${won(result.total)}</dd></div>
      <div><dt>적립 예정 (${safe(result.grade.name)} ${result.grade.rate}%)</dt><dd>${point(result.earnedPoint)}</dd></div>
    </dl>`;
}

function drawCheckout(user) {
  $("#checkoutForm").reset();
  showFormError("#checkoutError");
  $("#receiverName").value = user.name;
  $("#pointBalance").textContent = `(보유 ${point(user.point)})`;
  $("#usePoint").max = Math.min(user.point, cartTotal(getCart()));
  drawCheckoutSummary();
}

function orderRows(order) {
  return `
    <dl class="rows">
      ${order.items.map((item) => `<div><dt>${safe(item.name)} ${item.qty}개</dt><dd>${won(item.price * item.qty)}</dd></div>`).join("")}
      <div><dt>사용 포인트</dt><dd>${point(order.usedPoint)}</dd></div>
      <div class="total"><dt>결제 금액</dt><dd>${won(order.total)}</dd></div>
      <div><dt>적립 포인트 (${safe(order.gradeName)})</dt><dd>${point(order.earnedPoint)}</dd></div>
    </dl>`;
}

function drawOrder(order) {
  $("#orderView").innerHTML = `
    <div class="order-done">
      <h1>주문 내역을 남겼습니다</h1>
      <p class="lead">주문 번호 ${order.id}, ${dateText(order.createdAt)}<br>체험 결제라서 실제로 결제된 금액은 없습니다.</p>
      ${orderRows(order)}
      <p>${safe(order.receiver.name)}, ${safe(order.receiver.phone)}<br>${safe(order.receiver.address)}</p>
      <div class="actions">
        <a class="btn btn-dark" href="#/mypage">마이페이지에서 보기</a>
        <a class="btn btn-line" href="#/products">전체 상품 보기</a>
      </div>
    </div>`;
}

function drawMypage(user) {
  const spent = spentAmount(user.id);
  const grade = gradeOf(spent);
  const next = GRADES.find((g) => g.minSpent > spent);
  const orders = userOrders(user.id).reverse();
  const logs = load("pointLogs", []).filter((log) => log.userId === user.id).reverse();
  $("#mypageView").innerHTML = `
    <div class="my-head">
      <h1>${safe(user.name)}님의 집</h1>
      <button type="button" class="btn btn-line" id="logoutButton">로그아웃</button>
    </div>
    <div class="my-status">
      <div class="my-grade">
        ${houseIcon(grade.id)}
        <div>
          <p class="big">${safe(grade.name)} 등급</p>
          <p>결제할 때마다 ${grade.rate}% 적립<br>${next ? `${won(next.minSpent - spent)} 더 결제하면 ${safe(next.name)} 등급 (${next.rate}%)` : "가장 높은 등급입니다"}</p>
        </div>
      </div>
      <div>
        <p>보유 포인트</p>
        <p class="big">${point(user.point)}</p>
        <p>누적 결제 ${won(spent)}</p>
      </div>
    </div>
    <div class="two-col my-lists">
      <div>
        <h2>주문 내역</h2>
        ${orders.length ? orders.map((order) => `
          <article class="order">
            <p class="order-head"><span>주문 ${order.id}</span><span>${dateText(order.createdAt)}</span></p>
            ${orderRows(order)}
            <small>${safe(order.receiver.name)}, ${safe(order.receiver.address)}</small>
          </article>`).join("") : `
          <div class="empty"><p>아직 주문한 상품이 없습니다.</p><a class="btn btn-dark" href="#/products">전체 상품 보기</a></div>`}
      </div>
      <div>
        <h2>포인트 내역</h2>
        <ul class="log">${logs.map((log) => `
          <li><span>${safe(log.reason)}<small>${dateText(log.createdAt)}</small></span><b>${log.amount > 0 ? "+" : ""}${point(log.amount)}</b></li>`).join("")}
        </ul>
      </div>
    </div>`;
}

/* ---------- 8. 첫 화면 슬라이드 ---------- */
const slider = { index: 0, timer: null, paused: false };

function showSlide(index) {
  slider.index = index;
  [".hero-images img", ".hero-text", ".hero-tabs button"].forEach((selector) => {
    $$(selector).forEach((el, i) => el.classList.toggle("is-active", i === index));
  });
  $$(".hero-images img").forEach((img, i) => img.setAttribute("aria-hidden", String(i !== index)));
  $$(".hero-tabs button").forEach((button, i) => {
    if (i === index) button.setAttribute("aria-current", "true"); else button.removeAttribute("aria-current");
  });
}

function startSlider() {
  stopSlider();
  if (slider.paused) return;
  const count = $$(".hero-images img").length;
  slider.timer = setInterval(() => showSlide((slider.index + 1) % count), SLIDE_TIME);
}

function stopSlider() {
  clearInterval(slider.timer);
}

/* ---------- 9. 주소에 따라 화면 바꾸기 ---------- */
function readRoute() {
  const [path, query] = location.hash.replace(/^#\/?/, "").split("?");
  const [page, id] = path.split("/");
  return { page: page || "home", id, params: new URLSearchParams(query || "") };
}

// 로그인이 필요한 화면이면 로그인 화면으로 보내기
function needLogin() {
  afterLogin = location.hash;
  toast("로그인하면 이어서 볼 수 있어요.");
  location.replace("#/login");
}

function render() {
  const route = readRoute();
  const user = currentUser();
  let page = route.page;
  let title = "";

  if (page === "home") drawHome();
  else if (page === "products") { drawProducts(route); title = $("#productsTitle").textContent; }
  else if (page === "product") {
    const product = findProduct(route.id);
    if (product) { drawProduct(product); title = product.name; } else page = "notfound";
  }
  else if (page === "cart") { drawCart(); title = "장바구니"; }
  else if (page === "checkout") {
    if (!user) return needLogin();
    if (!getCart().length) return location.replace("#/cart");
    drawCheckout(user);
    title = "체험 결제";
  }
  else if (page === "order") {
    if (!user) return needLogin();
    const order = userOrders(user.id).find((o) => o.id === Number(route.id));
    if (order) { drawOrder(order); title = "주문 완료"; } else page = "notfound";
  }
  else if (page === "mypage") {
    if (!user) return needLogin();
    drawMypage(user);
    title = "마이페이지";
  }
  else if (page === "login" || page === "signup") {
    if (user) return location.replace("#/mypage");
    $(`#${page}Form`).reset();
    showFormError(`#${page}Error`);
    $("#signupLead").textContent = `가입하면 바로 쓸 수 있는 ${point(SIGNUP_POINT)}를 드립니다.`;
    title = page === "login" ? "로그인" : "회원가입";
  }
  else page = "notfound";

  $$(".page").forEach((section) => { section.hidden = section.id !== "page-" + page; });
  document.title = title ? `${title} | 해피하우스` : "해피하우스 | 신혼집 인테리어 용품";
  drawHeader(route);
  if (page === "home") { showSlide(slider.index); startSlider(); } else stopSlider();
}

function goToPage() {
  if ($("#toast a")) $("#toast").classList.remove("is-on");   // 장바구니 안내는 화면을 옮기면 닫기
  render();
  window.scrollTo(0, 0);
  const heading = $(".page:not([hidden]) h1");
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
}

/* ---- 버튼과 입력 연결 ---- */
$("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  location.hash = listLink("", $("#searchInput").value.trim());
});
$("#signupForm").addEventListener("submit", handleSignup);
$("#loginForm").addEventListener("submit", handleLogin);
$("#checkoutForm").addEventListener("submit", handleCheckout);
$("#usePoint").addEventListener("input", () => {
  showFormError("#checkoutError");
  drawCheckoutSummary();
});
$("#useAllPoint").addEventListener("click", () => {
  $("#usePoint").value = Math.min(currentUser().point, cartTotal(getCart()));
  showFormError("#checkoutError");
  drawCheckoutSummary();
});

// 수량 바꾸기: 상세 화면은 숫자만, 장바구니는 저장까지
function setQty(box, qty, focusStep) {
  const input = box.querySelector("input");
  if (box.dataset.qty === "detail") {
    const max = Number(input.max);
    const value = Math.min(Math.max(1, Math.floor(qty) || 1), max);
    input.value = value;
    box.querySelector('[data-step="-1"]').disabled = value <= 1;
    box.querySelector('[data-step="1"]').disabled = value >= max;
    return;
  }
  const id = box.dataset.qty;
  changeCartQty(Number(id), qty);
  drawCart();
  drawHeader(readRoute());
  // 다시 그린 뒤에도 누르던 버튼에 초점 유지
  const again = $(`[data-qty="${id}"]`);
  if (again && focusStep) {
    const button = again.querySelector(`[data-step="${focusStep}"]`);
    (button.disabled ? again.querySelector("input") : button).focus();
  }
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.step) {
    const box = button.closest(".qty");
    setQty(box, Number(box.querySelector("input").value) + Number(button.dataset.step), button.dataset.step);
  } else if (button.dataset.add) {
    const input = $("#productDetail .qty input");
    const allAdded = addToCart(button.dataset.add, Number(input.value));
    toast(allAdded ? "장바구니에 담았습니다." : "재고 수량까지만 담았습니다.", { href: "#/cart", text: "장바구니 보기" });
    setQty(input.closest(".qty"), 1);
    drawHeader(readRoute());
  } else if (button.dataset.remove) {
    removeFromCart(Number(button.dataset.remove));
    toast("장바구니에서 삭제했습니다.");
    drawCart();
    drawHeader(readRoute());
    $("#page-cart h1").focus();
  } else if (button.id === "logoutButton") {
    logout();
  }
});

document.addEventListener("change", (event) => {
  const box = event.target.closest(".qty");
  if (box) setQty(box, Number(event.target.value));
});

$$(".hero-tabs button").forEach((button, index) => {
  button.addEventListener("click", () => { showSlide(index); startSlider(); });
});
$("#heroPause").addEventListener("click", () => {
  slider.paused = !slider.paused;
  $("#hero").classList.toggle("is-paused", slider.paused);
  $("#heroPause").textContent = slider.paused ? "재생" : "멈춤";
  startSlider();
});

$("#hero").style.setProperty("--slide-time", SLIDE_TIME + "ms");
$(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  $("#main").focus();
});
window.addEventListener("hashchange", goToPage);
// 다른 탭에서 장바구니나 로그인이 바뀌면 머리글도 맞추기
window.addEventListener("storage", () => drawHeader(readRoute()));
render();
