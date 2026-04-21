const express = require('express');
const router = express.Router();
const {
  createReturnRequest,
  getMyReturns,
  getAllReturns,
  processReturn
} = require('../controllers/returnController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, createReturnRequest)
  .get(protect, admin, getAllReturns);

router.route('/myreturns')
  .get(protect, getMyReturns);

router.route('/:id')
  .put(protect, admin, processReturn);

module.exports = router;
