const express = require('express');
const app = express();
const port = 8080;

app.use(express.json());

let users = [
    { id: 'u-100', name: 'Alex Tan', email: 'alex@example.com' },
    { id: 'u-101', name: 'Jamie Lim', email: 'jamie@example.com' }
];

let products = [
    { id: 'p-100', name: 'Laptop', price: 999.99, category: 'Electronics' },
    { id: 'p-101', name: 'Coffee Maker', price: 49.99, category: 'Home' }
];

// USER ROUTES
app.get('/api/users', (req, res) => res.json(users));
app.post('/api/users', (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email required' });

    const newUser = { id: `u-${users.length + 100}`, name, email };
    users.push(newUser);
    res.status(201).json(newUser);
});

// PRODUCT ROUTES
app.get('/api/products', (req, res) => res.json(products));
app.post('/api/products', (req, res) => {
    const { name, price, category } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price required' });

    const newProduct = { id: `p-${products.length + 100}`, name, price, category: category || 'Uncategorized' };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

app.listen(port, () => console.log(`Legacy Monolith running on http://localhost:${port}`));
