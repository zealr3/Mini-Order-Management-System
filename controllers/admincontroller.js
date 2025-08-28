const orderService = require('../services/orderService');
const adminService = require('../services/adminService');

const changeStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const order = await orderService.updateStatus(id, status, req.user.id, req.app.get('io'));  // Pass io
  res.json(order);
};

const getAnalytics = async (req, res) => {
  const statusCounts = await adminService.getStatusCounts();
  const revenuePerSupplier = await adminService.getRevenuePerSupplier();
  res.json({ statusCounts, revenuePerSupplier });
};

module.exports = { changeStatus, getAnalytics };