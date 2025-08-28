const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./user');

const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  uomName: { type: DataTypes.STRING(10), allowNull: false },
  stock: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
}, { tableName: 'products' });

Product.belongsTo(User, { as: 'supplier', foreignKey: 'supplierId' });

module.exports = Product;