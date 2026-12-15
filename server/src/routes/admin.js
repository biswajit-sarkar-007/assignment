const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { listOwners } = require('../controllers/admin');

const router = express.Router();

router.use(authenticate, requireRole('admin'));
router.get('/owners', listOwners);

module.exports = router;
