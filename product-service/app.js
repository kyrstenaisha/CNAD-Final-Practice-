require('dotenv').config(); // Load environment variables 
const express = require('express'); 
const app = express(); 

const productRoutes = require('./routes/products')
 
// Use the port from .env or default to 3000 if not found 
const port = process.env.PORT || 3001; 
const serviceName = process.env.SERVICE_NAME || 'product-service'; 
 
// Middleware to parse JSON bodies (Replaces body-parser) 
app.use(express.json()); 

// Logger Middleware 
app.use((req, res, next) => { 
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - IP: ${req.ip}`); 
    next(); 
}); 

// Health Check Endpoint 
app.get('/health', (req, res) => { 
    res.status(200).json({ 
        status: 'UP', 
        uptime: process.uptime(), 
        timestamp: new Date().toISOString() 
    }); 
}); 

// Mount required API prefix
app.use('/api/products', productRoutes);
 
// Starts service here
app.listen(port, () => { 
    console.log(`${serviceName} running on port ${port}`); 
}); 