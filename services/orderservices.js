const { Sequelize } = require('sequelize');
const Order = require('../models/order');
const OrderItem = require('../models/orderItem');
const OrderStatusHistory = require('../models/orderStatusHistory');
const Product = require('../models/product');
const Uom = require('../models/uom');
const sequelize = require('../config/db');

const placeOrder = async (orderData, buyerId) => {  
  const t = await sequelize.transaction();
  try {
    const order = await Order.create({ buyerId, status: 'pending' }, { transaction: t });

    for (const itemData of orderData.items) {
      const product = await Product.findByPk(itemData.productId, { transaction: t });
      if (!product) throw new Error('Product not found');

      const orderUom = await Uom.findByPk(itemData.uom, { transaction: t });
      const productUom = await Uom.findByPk(product.uomName, { transaction: t });
      if (!orderUom || !productUom) throw new Error('Invalid UOM');
      if (orderUom.type !== productUom.type) throw new Error('UOM type mismatch');

      const baseQty = itemData.quantity * orderUom.factorToBase;
      const qtyInProductUom = baseQty / productUom.factorToBase;

      if (qtyInProductUom > product.stock) throw new Error(`Out of stock for product ${product.id}`);

      await OrderItem.create({
        orderId: order.id,
        productId: product.id,
        quantity: itemData.quantity,
        uomName: itemData.uom,
        priceAtOrder: product.price * qtyInProductUom,
      }, { transaction: t });
    }

    await logStatusChange(order.id, 'pending', null, t);
    await t.commit();
    return order;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

const updateStatus = async (orderId, newStatus, changedById, io) => {  
  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(orderId, { include: [OrderItem], transaction: t });
    if (!order) throw new Error('Order not found');

    if (newStatus === 'approved') {
      for (const item of order.OrderItems) {
        const product = await Product.findByPk(item.productId, { transaction: t });
        const orderUom = await Uom.findByPk(item.uomName, { transaction: t });
        const productUom = await Uom.findByPk(product.uomName, { transaction: t });

        const baseQty = item.quantity * orderUom.factorToBase;
        const qtyInProductUom = baseQty / productUom.factorToBase;

        if (qtyInProductUom > product.stock) throw new Error(`Out of stock for product ${product.id}`);
        product.stock -= qtyInProductUom;
        await product.save({ transaction: t });
      }
    }

    order.status = newStatus;
    await order.save({ transaction: t });
    await logStatusChange(orderId, newStatus, changedById, t);

    
    io.emit(`order:${orderId}:status`, newStatus);

    await t.commit();
    return order;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

const logStatusChange = async (orderId, status, changedById, transaction) => {
  await OrderStatusHistory.create({
    orderId,
    status,
    changedById,
  }, { transaction });
};

const getOrdersByBuyer = async (buyerId) => Order.findAll({ where: { buyerId }, include: [OrderItem, OrderStatusHistory] });

const getOrdersForSupplier = async (supplierId) => {
  return await Order.findAll({
    include: [{
      model: OrderItem,
      include: [{
        model: Product,
        where: { supplierId },
      }]
    }]
  });
};

module.exports = { placeOrder, updateStatus, getOrdersByBuyer, getOrdersForSupplier };