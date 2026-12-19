const router = require('express').Router();
const c = require('../controllers/expenseController');

router.get('/summary', c.wrap(c.summary)); // must come before '/:id'
router.get('/', c.wrap(c.list));
router.post('/', c.wrap(c.create));
router.put('/:id', c.wrap(c.update));
router.delete('/:id', c.wrap(c.remove));

module.exports = router;
