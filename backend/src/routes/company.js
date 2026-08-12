const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getCompany, updateCompany } = require('../controllers/companyController');

router.use(protect);
router.route('/').get(getCompany).put(updateCompany);

module.exports = router;
