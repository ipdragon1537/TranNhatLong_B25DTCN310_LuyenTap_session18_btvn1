const STORAGE_KEY = "products_data";

let products = [];
let productIdCounter = 1;
let editingProductId = null;

const productForm = document.getElementById("productForm");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

const productName = document.getElementById("productName");
const productCategory = document.getElementById("productCategory");
const productPrice = document.getElementById("productPrice");
const productQuantity = document.getElementById("productQuantity");
const productDescription = document.getElementById("productDescription");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");

const productTableBody = document.getElementById("productTableBody");
const emptyState = document.getElementById("emptyState");

const totalProducts = document.getElementById("totalProducts");
const totalValue = document.getElementById("totalValue");
const totalQuantity = document.getElementById("totalQuantity");

function saveToLocalStorage() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      products,
      idCounter: productIdCounter,
    }),
  );
}

function loadFromLocalStorage() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (data) {
      products = data.products || [];
      productIdCounter = data.idCounter || 1;
    }
  } catch {
    products = [];
    productIdCounter = 1;
  }
}

function addProduct(product) {
  product.id = productIdCounter++;
  product.createdAt = new Date().toISOString();
  products.push(product);
  saveToLocalStorage();
}

function updateProduct(product) {
  const index = products.findIndex((p) => p.id === product.id);
  if (index !== -1) {
    products[index] = {
      ...products[index],
      ...product,
      updatedAt: new Date().toISOString(),
    };
    saveToLocalStorage();
  }
}

function deleteProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  const isConfirm = window.confirm(`Xóa "${product.name}"?`);
  if (!isConfirm) return;

  products = products.filter((p) => p.id !== id);
  saveToLocalStorage();

  if (editingProductId === id) resetForm();
  renderProducts();
  updateStats();
}

function clearAllData() {
  const isConfirm = window.confirm("Xóa toàn bộ sản phẩm?");
  if (!isConfirm) return;

  products = [];
  productIdCounter = 1;
  saveToLocalStorage();

  renderProducts();
  updateStats();
}

function handleFormSubmit(e) {
  e.preventDefault();

  const product = {
    id: editingProductId,
    name: productName.value.trim(),
    category: productCategory.value,
    price: +productPrice.value,
    quantity: +productQuantity.value,
    description: productDescription.value.trim(),
  };

  if (
    !product.name ||
    !product.category ||
    isNaN(product.price) ||
    isNaN(product.quantity)
  ) {
    return alert("Nhập đầy đủ thông tin!");
  }

  if (product.price < 0 || product.quantity < 0) {
    return alert("Giá & số lượng phải >= 0");
  }

  if (editingProductId) {
    updateProduct(product);
  } else {
    addProduct(product);
  }

  resetForm();
  renderProducts();
  updateStats();
}

function editProduct(id) {
  const p = products.find((p) => p.id === id);
  if (!p) return;

  productName.value = p.name;
  productCategory.value = p.category;
  productPrice.value = p.price;
  productQuantity.value = p.quantity;
  productDescription.value = p.description || "";

  editingProductId = id;

  formTitle.textContent = "Chỉnh sửa";
  submitBtn.textContent = "Cập nhật";
  cancelBtn.style.display = "block";
}

function resetForm() {
  productForm.reset();
  editingProductId = null;

  formTitle.textContent = "Thêm sản phẩm";
  submitBtn.textContent = "Thêm";
  cancelBtn.style.display = "none";
}

function renderProducts(list = products) {
  productTableBody.innerHTML = "";

  if (!list.length) {
    emptyState.classList.add("show");
    return;
  }

  emptyState.classList.remove("show");

  const fragment = document.createDocumentFragment();

  list.forEach((p) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
            <td>${p.id}</td>
            <td><strong>${p.name}</strong></td>
            <td>${p.category}</td>
            <td>${formatPrice(p.price)}</td>
            <td class="${p.quantity < 10 ? "low-stock" : ""}">${p.quantity}</td>
            <td>${p.description || "Không có"}</td>
            <td>
                <button class="edit-btn">✏️</button>
                <button class="delete-btn">🗑️</button>
            </td>
        `;

    tr.querySelector(".edit-btn").addEventListener("click", () =>
      editProduct(p.id),
    );
    tr.querySelector(".delete-btn").addEventListener("click", () =>
      deleteProduct(p.id),
    );

    fragment.appendChild(tr);
  });

  productTableBody.appendChild(fragment);
}

function handleSearch() {
  const keyword = searchInput.value.toLowerCase().trim();
  const category = filterCategory.value;

  let filtered = products.filter((p) => {
    const name = p.name.toLowerCase();
    const desc = (p.description || "").toLowerCase();
    return name.includes(keyword) || desc.includes(keyword);
  });

  if (category) {
    filtered = filtered.filter((p) => p.category === category);
  }

  renderProducts(filtered);
}

function updateStats() {
  totalProducts.textContent = products.length;

  const total = products.reduce((s, p) => s + p.price * p.quantity, 0);
  totalValue.textContent = formatPrice(total);

  const quantity = products.reduce((s, p) => s + p.quantity, 0);
  totalQuantity.textContent = quantity;
}

function formatPrice(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}

function init() {
  loadFromLocalStorage();

  renderProducts();
  updateStats();

  productForm.addEventListener("submit", handleFormSubmit);
  cancelBtn.addEventListener("click", resetForm);
  clearAllBtn.addEventListener("click", clearAllData);
  searchInput.addEventListener("input", handleSearch);
  filterCategory.addEventListener("change", handleSearch);
}

init();
