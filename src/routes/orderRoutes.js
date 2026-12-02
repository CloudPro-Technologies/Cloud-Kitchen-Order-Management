const express = require("express");
const controller = require("../controllers/orderController");

const router = express.Router();

router.get("/", controller.listOrders);
router.get("/completed", controller.listCompletedOrders);
router.post("/", controller.createOrder);
router.put("/:id", controller.editOrder);
router.patch("/:id/status", controller.changeOrderStatus);
router.delete("/:id", controller.removeOrder);

module.exports = router;
