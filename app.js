
let user = JSON.parse(localStorage.getItem("meatUser")) || null;

let products = JSON.parse(localStorage.getItem("meatProducts")) || [
  {id:1, shop:"Бозори марказӣ", type:"Мурғ", status:"Гӯшт", price:45, quantity:100, phone:"+992900000001"},
  {id:2, shop:"Гӯштфурӯшии Сомон", type:"Гов", status:"Гӯшт", price:85, quantity:80, phone:"+992900000002"},
  {id:3, shop:"Мағозаи Наврӯз", type:"Гӯсфанд", status:"Гӯшт", price:110, quantity:50, phone:"+992900000003"},
  {id:4, shop:"Фермаи Душанбе", type:"Буз", status:"Ҳайвони зинда", price:65, quantity:200, phone:"+992900000004"}
];

let cart = JSON.parse(localStorage.getItem("meatCart")) || [];
let currentFilter = "Ҳама";

const emojis = {
  "Мурғ":"🐔",
  "Гов":"🐄",
  "Шутур":"🐪",
  "Тимсоҳ":"🐊",
  "Гӯсфанд":"🐑",
  "Буз":"🐐",
  "Ҳайвони зинда":"🐂"
};

function saveData() {
  localStorage.setItem("meatProducts", JSON.stringify(products));
  localStorage.setItem("meatCart", JSON.stringify(cart));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;",
    '"':"&quot;", "'":"&#39;"
  }[char]));
}

function register() {
  const phone = document.getElementById("phone").value.trim();
  const name = document.getElementById("username").value.trim();

  if (!name || !/^\+?[0-9]{9,15}$/.test(phone.replace(/\s/g,""))) {
    alert("Номи худро ва рақами дурусти телефонро ворид кунед!");
    return;
  }

  user = {name, phone};
  localStorage.setItem("meatUser", JSON.stringify(user));
  openApp();
}

function openApp() {
  if (!user) return;

  document.getElementById("loginPage").style.display = "none";
  document.getElementById("mainPage").style.display = "block";
  document.getElementById("userInfo").innerText =
    "👤 " + user.name;

  renderProducts();
  renderShops();
  updateCartCount();
}

function showSection(section) {
  ["market","add","shops","cart"].forEach(id => {
    document.getElementById(id).style.display =
      id === section ? "block" : "none";
  });

  if(section === "shops") renderShops();
  if(section === "cart") renderCart();
}

function filterProducts(type) {
  currentFilter = type;
  renderProducts();
}

function renderProducts() {
  const box = document.getElementById("products");
  const search = document.getElementById("search").value.toLowerCase();

  const filtered = products.filter(p => {
    const matchesFilter =
      currentFilter === "Ҳама" ||
      p.type === currentFilter ||
      (currentFilter === "Ҳайвони зинда" && p.status === "Ҳайвони зинда");

    const matchesSearch =
      (p.type + " " + p.shop + " " + p.status)
      .toLowerCase().includes(search);

    return matchesFilter && matchesSearch;
  });

  if(filtered.length === 0) {
    box.innerHTML = "<p>Маҳсулот ёфт нашуд.</p>";
    return;
  }

  box.innerHTML = filtered.map(p => `
    <div class="product">
      <div class="emoji">${emojis[p.type] || "🥩"}</div>
      <h3>${escapeHTML(p.shop)}</h3>
      <h3>${escapeHTML(p.type)}</h3>
      <p>${escapeHTML(p.status)}</p>
      <div class="price">${p.price} сомонӣ / кг</div>
      <p>Миқдор: ${p.quantity} кг</p>
      <p>📞 ${escapeHTML(p.phone)}</p>
      <button onclick="buyProduct(${p.id})">
        🛒 Ба сабад
      </button>
    </div>
  `).join("");
}

function addProduct() {
  const shop = document.getElementById("shopName").value.trim();
  const type = document.getElementById("productType").value;
  const status = document.getElementById("productStatus").value;
  const price = Number(document.getElementById("price").value);
  const quantity = Number(document.getElementById("quantity").value);
  const phone = document.getElementById("sellerPhone").value.trim();

  if(!shop || !phone || !Number.isFinite(price) ||
     !Number.isFinite(quantity) || price <= 0 || quantity <= 0) {
    alert("Ҳамаи маълумотҳоро дуруст пур кунед!");
    return;
  }

  if(!/^\+?[0-9]{9,15}$/.test(phone.replace(/\s/g,""))) {
    alert("Рақами телефон нодуруст аст!");
    return;
  }

  const newProduct = {
    id: Date.now(),
    shop,
    type,
    status,
    price,
    quantity,
    phone
  };

  products.push(newProduct);
  saveData();

  alert("Маҳсулот ба бозор илова шуд!");

  document.getElementById("shopName").value = "";
  document.getElementById("price").value = "";
  document.getElementById("quantity").value = "";
  document.getElementById("sellerPhone").value = "";

  renderProducts();
  showSection("market");
}

function buyProduct(id) {
  const product = products.find(p => p.id === id);
  if(!product) return;

  const amount = Number(prompt(
    "Чанд килограмм мехоҳед? (Миқдори дастрас: " +
    product.quantity + " кг)"
  ));

  if(!Number.isFinite(amount) || amount <= 0 ||
     amount > product.quantity) {
    alert("Миқдор нодуруст аст!");
    return;
  }

  const existing = cart.find(item => item.id === id);

  if(existing) {
    existing.amount += amount;
  } else {
    cart.push({id, amount});
  }

  saveData();
  updateCartCount();

  alert("Мол ба сабад илова шуд!");
}

function updateCartCount() {
  const count = cart.reduce((sum,item) => sum + item.amount, 0);
  document.getElementById("cartCount").innerText = count;
}

function showCart() {
  showSection("cart");
}

function renderCart() {
  const box = document.getElementById("cartItems");
  let total = 0;

  if(cart.length === 0) {
    box.innerHTML = "<p>Сабади шумо холӣ аст.</p>";
  } else {
    box.innerHTML = cart.map(item => {
      const p = products.find(x => x.id === item.id);
      if(!p) return "";

      const sum = p.price * item.amount;
      total += sum;

      return `
        <div class="product">
          <h3>${escapeHTML(p.shop)} - ${escapeHTML(p.type)}</h3>
          <p>${item.amount} кг × ${p.price} сомонӣ</p>
          <div class="price">${sum.toFixed(2)} сомонӣ</div>
          <button onclick="removeCart(${p.id})">
            ❌ Нест кардан
          </button>
        </div>
      `;
    }).join("");
  }

  document.getElementById("total").innerText =
    "Ҳамагӣ: " + total.toFixed(2) + " сомонӣ";
}

function removeCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveData();
  updateCartCount();
  renderCart();
}

function renderShops() {
  const box = document.getElementById("shopList");

  const shops = [...new Set(products.map(p => p.shop))];

  box.innerHTML = shops.map(shop => {
    const items = products.filter(p => p.shop === shop);

    return `
      <div class="product">
        <div class="emoji">🏬</div>
        <h3>${escapeHTML(shop)}</h3>
        <p>Маҳсулот: ${items.length}</p>
        <p>Рақами телефон: ${escapeHTML(items[0].phone)}</p>
      </div>
    `;
  }).join("");
}

function checkout() {
  if(cart.length === 0) {
    alert("Сабад холӣ аст!");
    return;
  }

  let message = "Фармоиши шумо:\n";
  let total = 0;

  cart.forEach(item => {
    const p = products.find(x => x.id === item.id);
    if(!p) return;

    const sum = p.price * item.amount;
    total += sum;

    message +=
      "\n" + p.type + " - " + item.amount +
      " кг - " + sum + " сомонӣ\n" +
      "Мағоза: " + p.shop + "\n" +
      "Телефон: " + p.phone + "\n";
  });

  message += "\nҲамагӣ: " + total + " сомонӣ";

  alert(message +
    "\n\nИн танҳо намоиши фармоиш аст. Барои хариди воқеӣ бо фурӯшанда тамос гиред.");

  cart = [];
  saveData();
  updateCartCount();
  renderCart();
}

if(user) {
  openApp();
}
