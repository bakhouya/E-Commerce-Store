

const router = require('express').Router();
const { protect, restrictTo } = require('../auth/auth.middleware');
const auditController = require('./audit.controller');


// ================================================================================
// Admin only
// ================================================================================
router.get('/', protect, restrictTo('admin'), auditController.listLogs);
// ================================================================================

module.exports = router ;