const API = "https://api.escuelajs.co/api/v1/products";
let products = [];
let page = 0;
let limit = 10;
let sortField = "";
let sortAsc = true;

async function loadData() {
  const res = await fetch(`${API}?offset=${page * limit}&limit=${limit}`);
  products = await res.json();
  renderTable(products);
}

function renderTable(data) {
  const body = document.getElementById("tableBody");
  body.innerHTML = "";
  data.forEach(p => {
    body.innerHTML += `
      <tr title="${p.description}" onclick="openDetail(${p.id})">
        <td>${p.id}</td>
        <td>${p.title}</td>
        <td>$${p.price}</td>
        <td>${p.category.name}</td>
        <td><img src="${p.images[0]}" width="50"></td>
      </tr>`;
  });
  document.getElementById("pageInfo").innerText = `Page ${page + 1}`;
}

document.getElementById("searchInput").addEventListener("input", e => {
  const val = e.target.value.toLowerCase();
  renderTable(products.filter(p => p.title.toLowerCase().includes(val)));
});

document.getElementById("pageSize").addEventListener("change", e => {
  limit = +e.target.value;
  page = 0;
  loadData();
});

function sortBy(field) {
  sortAsc = !sortAsc;
  products.sort((a, b) =>
    sortAsc ? a[field] > b[field] : a[field] < b[field]
  );
  renderTable(products);
}

function nextPage() { page++; loadData(); }
function prevPage() { if (page > 0) page--; loadData(); }

function exportCSV() {
  let csv = "id,title,price,category\n";
  products.forEach(p => {
    csv += `${p.id},${p.title},${p.price},${p.category.name}\n`;
  });
  const blob = new Blob([csv]);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "products.csv";
  a.click();
}

async function openDetail(id) {
  const res = await fetch(`${API}/${id}`);
  const p = await res.json();
  detailId.value = p.id;
  detailTitle.value = p.title;
  detailPrice.value = p.price;
  detailDescription.value = p.description;
  new bootstrap.Modal(detailModal).show();
}

async function updateProduct() {
  await fetch(`${API}/${detailId.value}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: detailTitle.value,
      price: detailPrice.value,
      description: detailDescription.value
    })
  });
  loadData();
}

function openCreateModal() {
  new bootstrap.Modal(createModal).show();
}

async function createProduct() {
  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: newTitle.value,
      price: +newPrice.value,
      description: newDesc.value,
      categoryId: 1,
      images: [newImages.value]
    })
  });
  loadData();
}

loadData();
