const express = require('express');
const buyerRoutes = require('./buyer');
const supplierRoutes = require('./supplier');
const adminRoutes = require('./admin');
const { login } = require('../controllers/authController');

const router = express.Router();

router.post('/auth/login', login);
router.use('/api/v1', buyerRoutes);  
router.use('/api/v1', supplierRoutes);
router.use('/api/v1/admin', adminRoutes);

module.exports = router;