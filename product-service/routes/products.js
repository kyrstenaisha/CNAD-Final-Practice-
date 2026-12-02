const express = require('express'); 
const router = express.Router(); 

// USER ROUTES
let products = [
    { id: 'p-100', name: 'Laptop', price: 999.99, category: 'Electronics' },
    { id: 'p-101', name: 'Coffee Maker', price: 49.99, category: 'Home' }
];

// PRODUCT ROUTES
router.get('/', (req, res) => res.json(products));
router.post('/', (req, res) => {
    const { name, price, category } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price required' });

    const newProduct = { id: `p-${products.length + 100}`, name, price, category: category || 'Uncategorized' };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

module.exports = router;