const express = require('express');
const { authenticate } = require('../middleware/auth');
const { getSalesReport } = require('../controllers/sales');

const router = express.Router();

router.use(authenticate);
router.get('/', getSalesReport);

module.exports = router;
