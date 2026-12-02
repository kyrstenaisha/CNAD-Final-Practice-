const express = require('express'); 
const router = express.Router(); 


let nextUserId = 102;

// USER ROUTES
let users = [
    { id: `u-${nextUserId++}`, name: 'Alex Tan', email: 'alex@example.com' },
    { id: `u-${nextUserId++}`, name: 'Jamie Lim', email: 'jamie@example.com' }
];

// USER ROUTES
router.get('/', (req, res) => res.json(users));

router.post('/', (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email required' });

    const newUser = { id: `u-${nextUserId++}`, name, email };
    users.push(newUser);
    res.status(201).json(newUser);
});

module.exports = router;