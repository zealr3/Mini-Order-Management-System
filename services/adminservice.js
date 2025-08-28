const { Sequelize } = require('sequelize');
const Order = require('../models/order');
const OrderItem = require('../models/orderItem');
const Product = require('../models/product');

const getStatusCounts = async () => {
  const counts = await Order.findAll({
    attributes: ['status', [Sequelize.fn('COUNT', Sequelize.col('status')), 'count']],
    group: ['status'],
  });
  return counts.reduce((acc, row) => ({ ...acc, [row.status]: row.dataValues.count }), {});
};

const getRevenuePerSupplier = async () => {
  const revenues = await OrderItem.findAll({
    attributes: [
      [Sequelize.col('Product.supplierId'), 'supplierId'],
      [Sequelize.fn('SUM', Sequelize.col('priceAtOrder')), 'revenue']
    ],
    include: [{
      model: Product,
      attributes: []
    }],
    where: { '$Order.status$': 'fulfilled' },
    include: [{ model: Order, attributes: [] }],
    group: ['Product.supplierId'],
  });
  return revenues.reduce((acc, row) => ({ ...acc, [row.dataValues.supplierId]: row.dataValues.revenue }), {});
};

module.exports = { getStatusCounts, getRevenuePerSupplier };