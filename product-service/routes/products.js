const express = require('express'); 
const router = express.Router(); 

let nextProductId = 102;

// USER ROUTES
let products = [
    { id: `p-${nextProductId++}`, name: 'Laptop', price: 999.99, category: 'Electronics' },
    { id: `p-${nextProductId++}`, name: 'Coffee Maker', price: 49.99, category: 'Home' }
];
// PRODUCT ROUTES
router.get('/', (req, res) => res.json(products));
router.post('/', (req, res) => {
    const { name, price, category } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price required' });

    const newProduct = { id: `p-${nextProductId++}`, name, price, category: category || 'Uncategorized' };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

// GET a single product by ID 
router.get('/:id', (req, res) => { 
    const productId = parseInt(req.params.id); 
    const product = products.find(p => p.id === productId); 
 
    if (!product) { 
        return res.status(404).json({ message: 'Product not found' }); 
    } 
    res.json(product); 
});

// DELETE a product
router.delete('/:id', (req, res) => {
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: 'Product not found' });
  products.splice(index, 1);
  res.status(204).send();
});
module.exports = router;