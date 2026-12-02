const tables = [1, 2, 3, 4, 5];
const workflow = ["new", "confirmed", "preparing", "ready"];
const statusLabel = { new: "New", confirmed: "Confirmed", preparing: "Preparing", ready: "Ready", completed: "Completed" };

let activeView = "active";
let selectedTable = "all";
let editingOrderId = null;
let orders = [];

const $ = (selector) => document.querySelector(selector);
const formatTime = (value) => new Intl.DateTimeFormat("en-AU", { hour: "numeric", minute: "2-digit" }).format(new Date(value));
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    const details = data?.details?.join(" ");
    throw new Error(details || data?.error || "Something went wrong. Please try again.");
  }

  return data;
}

async function reloadOrders() {
  orders = await apiRequest("/api/orders");
  render();
}

function showError(error) {
  window.alert(error.message || "Something went wrong. Please try again.");
}

function populateTableOptions() {
  const options = tables.map((table) => `<option value="${table}">Table ${table}</option>`).join("");
  $("#orderTable").innerHTML = `<option value="" selected disabled>Select a table</option>${options}`;
  $("#tableFilter").innerHTML = `<option value="all">All tables</option>${options}`;
}

function renderTables() {
  $("#tableList").innerHTML = tables.map((table) => {
    const hasActiveOrder = orders.some((order) => order.table === table && order.status !== "completed");
    return `<button class="table-button ${selectedTable === String(table) ? "active" : ""}" data-table="${table}"><strong>Table ${table}</strong><span class="availability ${hasActiveOrder ? "busy" : ""}"></span></button>`;
  }).join("");
}

function visibleOrders() {
  const search = $("#searchInput").value.trim().toLowerCase();
  const selectedStatus = $("#statusFilter").value;
  const table = $("#tableFilter").value;
  const sort = $("#sortBy").value;
  const result = orders.filter((order) => {
    const correctView = activeView === "completed" ? order.status === "completed" : order.status !== "completed";
    const content = `${order.id} table ${order.table} ${order.items.join(" ")}`.toLowerCase();
    return correctView && (selectedStatus === "all" || order.status === selectedStatus) && (table === "all" || order.table === Number(table)) && (!search || content.includes(search));
  });
  return result.sort((a, b) => sort === "oldest" ? new Date(a.createdAt) - new Date(b.createdAt) : sort === "table" ? a.table - b.table : sort === "status" ? a.status.localeCompare(b.status) : new Date(b.createdAt) - new Date(a.createdAt));
}

function card(order) {
  const nextStatus = workflow[workflow.indexOf(order.status) + 1];
  const statusAction = order.status === "ready"
    ? `<button class="complete-action" data-action="complete" data-id="${order.id}">Complete</button>`
    : `<button data-action="advance" data-id="${order.id}">Mark ${statusLabel[nextStatus]}</button>`;
  const editAction = ["ready", "completed"].includes(order.status) ? "" : `<button data-action="edit" data-id="${order.id}">Edit</button>`;
  return `<article class="order-card"><div class="order-card-header"><span class="order-number">#${order.id}</span><span class="table-tag">TABLE ${order.table}</span></div><ul class="order-items">${order.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>${order.note ? `<div class="order-note">Note: ${escapeHtml(order.note)}</div>` : ""}<p class="order-time">${order.status === "completed" ? `Completed ${formatTime(order.completedAt)}` : `Created ${formatTime(order.createdAt)}`}</p><div class="card-actions">${editAction}<button data-action="delete" data-id="${order.id}">Delete</button>${activeView === "active" ? statusAction : ""}</div></article>`;
}

function renderOrders() {
  const filtered = visibleOrders();
  const board = $("#orderBoard");
  board.classList.toggle("completed-board", activeView === "completed");
  $("#emptyState").classList.toggle("hidden", filtered.length > 0);
  board.classList.toggle("hidden", filtered.length === 0);
  $("#resultCount").textContent = `${filtered.length} order${filtered.length === 1 ? "" : "s"}`;

  if (activeView === "completed") {
    board.innerHTML = `<div class="order-column completed-column"><div class="column-title"><span><i class="status-dot dot-ready"></i>Completed orders</span><span>${filtered.length}</span></div><div class="card-stack">${filtered.map(card).join("")}</div></div>`;
    return;
  }

  board.innerHTML = workflow.map((status) => {
    const columnOrders = filtered.filter((order) => order.status === status);
    return `<section class="order-column"><div class="column-title"><span><i class="status-dot dot-${status}"></i>${statusLabel[status]}</span><span>${columnOrders.length}</span></div><div class="card-stack">${columnOrders.map(card).join("")}</div></section>`;
  }).join("");
}

function renderStats() {
  const active = orders.filter((order) => order.status !== "completed");
  $("#activeCount").textContent = active.length;
  $("#readyCount").textContent = active.filter((order) => order.status === "ready").length;
  $("#completedCount").textContent = orders.filter((order) => order.status === "completed").length;
  $("#headerSummary").textContent = active.length ? `${active.length} active order${active.length === 1 ? "" : "s"} across the kitchen.` : "All tables are currently clear.";
}

function render() {
  renderTables();
  renderOrders();
  renderStats();
}

function openOrderModal(order = null) {
  editingOrderId = order?.id ?? null;
  $("#orderForm").reset();
  $("#orderTable").disabled = Boolean(order);
  $("#tableLockMessage").classList.toggle("hidden", !order);
  $("#modalEyebrow").textContent = order ? `EDITING ORDER #${order.id}` : "NEW KITCHEN TICKET";
  $("#modalTitle").textContent = order ? "Edit order" : "Create an order";
  $("#orderSubmit").textContent = order ? "Save changes" : "Create order";

  if (order) {
    $("#orderTable").value = String(order.table);
    $("#orderItems").value = order.items.join(", ");
    $("#orderNote").value = order.note;
  } else if (selectedTable !== "all") {
    $("#orderTable").value = selectedTable;
  }

  $("#orderModal").showModal();
}

function setView(view) {
  activeView = view;
  $("#statusFilter").parentElement.classList.toggle("hidden", view === "completed");
  $("#viewTitle").textContent = view === "completed" ? "Completed orders" : "Active kitchen board";
  $("#viewDescription").textContent = view === "completed" ? "Completed tickets remain available for review." : "Orders in progress, grouped by kitchen status.";
  document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  render();
}

function updateCurrentDateTime() {
  $("#today").textContent = new Intl.DateTimeFormat("en-AU", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", second: "2-digit" }).format(new Date());
}

updateCurrentDateTime();
setInterval(updateCurrentDateTime, 1000);
populateTableOptions();
render();
reloadOrders().catch(showError);

document.querySelectorAll(".nav-link").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
["#searchInput", "#statusFilter", "#tableFilter", "#sortBy"].forEach((selector) => $(selector).addEventListener("input", render));
$("#clearFilters").addEventListener("click", () => { $("#searchInput").value = ""; $("#statusFilter").value = "all"; $("#tableFilter").value = "all"; $("#sortBy").value = "newest"; selectedTable = "all"; render(); });
$("#tableList").addEventListener("click", (event) => { const button = event.target.closest("[data-table]"); if (!button) return; const table = button.dataset.table; selectedTable = table; $("#tableFilter").value = table; $("#orderTable").value = table; render(); });
$("#openCreateModal").addEventListener("click", () => openOrderModal());
$("#closeModal").addEventListener("click", () => $("#orderModal").close());
$("#cancelModal").addEventListener("click", () => $("#orderModal").close());

$("#orderForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const items = $("#orderItems").value.split(",").map((item) => item.trim()).filter(Boolean);
  const note = $("#orderNote").value.trim();

  try {
    if (editingOrderId) {
      await apiRequest(`/api/orders/${editingOrderId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, note }) });
    } else {
      await apiRequest("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ table: Number($("#orderTable").value), items, note }) });
    }
    event.target.reset();
    $("#orderModal").close();
    editingOrderId = null;
    setView("active");
    await reloadOrders();
  } catch (error) {
    showError(error);
  }
});

$("#orderBoard").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const order = orders.find((item) => item.id === id);
  const action = button.dataset.action;

  if (action === "edit") {
    openOrderModal(order);
    return;
  }
  if (action === "delete" && !window.confirm(`Delete order #${id}?`)) return;

  try {
    if (action === "advance") {
      const nextStatus = workflow[workflow.indexOf(order.status) + 1];
      await apiRequest(`/api/orders/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus }) });
    }
    if (action === "complete") {
      await apiRequest(`/api/orders/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "completed" }) });
    }
    if (action === "delete") await apiRequest(`/api/orders/${id}`, { method: "DELETE" });
    await reloadOrders();
  } catch (error) {
    showError(error);
  }
});
