const orderStore = require("../data/orderStore");

const validTables = new Set([1, 2, 3, 4, 5]);

function parseOrderId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateItems(items) {
  if (!Array.isArray(items) || items.length === 0) return { error: "At least one order item is required." };
  if (items.length > 20) return { error: "An order can contain at most 20 items." };

  const normalizedItems = items.map((item) => typeof item === "string" ? item.trim() : "");
  if (normalizedItems.some((item) => item.length === 0 || item.length > 100)) {
    return { error: "Each item must be between 1 and 100 characters." };
  }

  return { value: normalizedItems };
}

function validateNote(note) {
  if (note === undefined) return { value: "" };
  if (typeof note !== "string" || note.trim().length > 250) return { error: "Kitchen note must be 250 characters or fewer." };
  return { value: note.trim() };
}

function sendValidationError(response, details) {
  return response.status(400).json({ error: "Validation failed.", details });
}

function listOrders(request, response) {
  response.json(orderStore.getOrders());
}

function listCompletedOrders(request, response) {
  response.json(orderStore.getCompletedOrders());
}

function createOrder(request, response) {
  const table = Number(request.body.table);
  const itemCheck = validateItems(request.body.items);
  const noteCheck = validateNote(request.body.note);
  const details = [];

  if (!validTables.has(table)) details.push("Table must be a number from 1 to 5.");
  if (itemCheck.error) details.push(itemCheck.error);
  if (noteCheck.error) details.push(noteCheck.error);
  if (details.length) return sendValidationError(response, details);

  const order = orderStore.createOrder({ table, items: itemCheck.value, note: noteCheck.value });
  return response.status(201).json(order);
}

function editOrder(request, response) {
  const id = parseOrderId(request.params.id);
  if (!id) return response.status(400).json({ error: "Invalid order ID." });
  if (Object.hasOwn(request.body, "table")) return sendValidationError(response, ["A table cannot be changed after an order is created."]);

  const itemCheck = validateItems(request.body.items);
  const noteCheck = validateNote(request.body.note);
  const details = [itemCheck.error, noteCheck.error].filter(Boolean);
  if (details.length) return sendValidationError(response, details);

  const order = orderStore.updateOrder(id, { items: itemCheck.value, note: noteCheck.value });
  if (!order) return response.status(404).json({ error: "Order not found." });
  return response.json(order);
}

function changeOrderStatus(request, response) {
  const id = parseOrderId(request.params.id);
  if (!id) return response.status(400).json({ error: "Invalid order ID." });
  if (!orderStore.ACTIVE_STATUSES.includes(request.body.status) && request.body.status !== "completed") {
    return sendValidationError(response, ["Status must be confirmed, preparing, ready, or completed."]);
  }

  const result = orderStore.updateOrderStatus(id, request.body.status);
  if (result.error === "Order not found.") return response.status(404).json({ error: result.error });
  if (result.error) return response.status(400).json({ error: result.error });
  return response.json(result.order);
}

function removeOrder(request, response) {
  const id = parseOrderId(request.params.id);
  if (!id) return response.status(400).json({ error: "Invalid order ID." });

  const deletedOrder = orderStore.deleteOrder(id);
  if (!deletedOrder) return response.status(404).json({ error: "Order not found." });
  return response.status(204).end();
}

module.exports = { listOrders, listCompletedOrders, createOrder, editOrder, changeOrderStatus, removeOrder };
