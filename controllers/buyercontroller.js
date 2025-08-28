const productService = require('../services/productService');
const orderService = require('../services/orderService');

const browseProducts = async (req, res) => {
  const products = await productService.getAllProducts();
  res.json(products);
};

const placeOrder = async (req, res) => {
  const order = await orderService.placeOrder(req.body, req.user.id);
  res.status(201).json(order);
};

const viewOrders = async (req, res) => {
  const orders = await orderService.getOrdersByBuyer(req.user.id);
  res.json(orders);
};

module.exports = { browseProducts, placeOrder, viewOrders };