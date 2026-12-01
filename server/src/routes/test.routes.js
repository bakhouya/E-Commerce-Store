


const router = require('express').Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Test route works!',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;