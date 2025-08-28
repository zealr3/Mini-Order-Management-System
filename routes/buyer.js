const express = require('express');
const { verifyToken, checkRole } = require('../middleware/auth');
const { browseProducts, placeOrder, viewOrders } = require('../controllers/buyerController');

const router = express.Router();

router.use(verifyToken);
router.use(checkRole('buyer'));

router.get('/products', browseProducts);
router.post('/orders', placeOrder);
router.get('/orders', viewOrders);

module.exports = router;