const ACTIVE_STATUSES = ["new", "confirmed", "preparing", "ready"];
const STATUS_TRANSITIONS = {
  new: "confirmed",
  confirmed: "preparing",
  preparing: "ready",
  ready: "completed"
};

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();

let orders = [
  { id: 1042, table: 1, items: ["2 × Veg burger", "1 × Masala fries"], note: "No onions in one burger", status: "new", createdAt: minutesAgo(8), completedAt: null },
  { id: 1041, table: 3, items: ["1 × Paneer wrap", "2 × Iced tea"], note: "", status: "confirmed", createdAt: minutesAgo(14), completedAt: null },
  { id: 1040, table: 5, items: ["1 × Chicken rice bowl", "1 × Lemon soda"], note: "Extra spicy", status: "preparing", createdAt: minutesAgo(21), completedAt: null },
  { id: 1039, table: 2, items: ["2 × Classic pasta"], note: "", status: "ready", createdAt: minutesAgo(27), completedAt: null },
  { id: 1038, table: 4, items: ["1 × Veg burger", "1 × Cold coffee"], note: "", status: "completed", createdAt: minutesAgo(54), completedAt: minutesAgo(31) }
];

let nextOrderId = Math.max(...orders.map((order) => order.id)) + 1;

function copyOrder(order) {
  return { ...order, items: [...order.items] };
}

function findOrder(id) {
  return orders.find((order) => order.id === id);
}

function getOrders() {
  return orders.map(copyOrder);
}

function getCompletedOrders() {
  return orders.filter((order) => order.status === "completed").map(copyOrder);
}

function createOrder({ table, items, note }) {
  const order = { id: nextOrderId++, table, items: [...items], note, status: "new", createdAt: new Date().toISOString(), completedAt: null };
  orders.unshift(order);
  return copyOrder(order);
}

function updateOrder(id, { items, note }) {
  const order = findOrder(id);
  if (!order) return null;

  order.items = [...items];
  order.note = note;
  return copyOrder(order);
}

function updateOrderStatus(id, status) {
  const order = findOrder(id);
  if (!order) return { order: null, error: "Order not found." };

  const expectedStatus = STATUS_TRANSITIONS[order.status];
  if (status !== expectedStatus) {
    return { order: null, error: `Order #${id} can only move from ${order.status} to ${expectedStatus || "no further status"}.` };
  }

  order.status = status;
  if (status === "completed") order.completedAt = new Date().toISOString();
  return { order: copyOrder(order), error: null };
}

function deleteOrder(id) {
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) return null;
  return copyOrder(orders.splice(index, 1)[0]);
}

module.exports = { ACTIVE_STATUSES, getOrders, getCompletedOrders, createOrder, updateOrder, updateOrderStatus, deleteOrder };
