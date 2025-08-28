const productService = require('../services/productService');
const orderService = require('../services/orderService');

const addProduct = async (req, res) => {
  const product = await productService.addProduct(req.body, req.user.id);
  res.status(201).json(product);
};

const updateStock = async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;
  const product = await productService.getProduct(id);
  if (product.supplierId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  await productService.updateStock(id, stock);
  res.status(204).send();
};

const viewIncomingOrders = async (req, res) => {
  const orders = await orderService.getOrdersForSupplier(req.user.id);
  res.json(orders);
};

module.exports = { addProduct, updateStock, viewIncomingOrders };