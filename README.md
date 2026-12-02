# ET0745 Cloud Native Applications Development — Final Lab Test Practice Guide

A complete, step-by-step execution guide for the **ET0745 Cloud Native Applications Development** practice assessment in an Ubuntu VM, including commented microservice code, Git branching rules, theory answers, and verification commands.

---

## Things You Should Know Before Starting

* **Always work inside `~` (`/home/ubuntu`)**: Running `git clone` inside `/` or `/home` causes `Permission denied` because those directories are owned by `root` and are not writable by a regular user without `sudo`. Always run `cd ~` first.
* **Load `.env` explicitly with `path.resolve(__dirname, '.env')`**: If you run `node user-service/app.js` from the repository root instead of inside `user-service/`, plain `require('dotenv').config()` looks in the current working directory and can miss the service's `.env` file. Always pass `{ path: path.resolve(__dirname, '.env') }`.
* **Watch out for Windows line endings (`\r\n`)**: If you create or edit `.env` files on Windows and move them to Ubuntu, trailing `\r` characters can attach to environment variable values and cause `403 Forbidden` mismatches. Run `sed -i 's/\r$//' */.env` to strip them.
* **Restart processes after code or `.env` edits**: Backgrounded `node` processes (`&`) keep old code and old `process.env` values in memory until killed and restarted.
* **Keep `node_modules` and `.env` out of Git**: Only commit `.env.example` templates and source code.
* **Branching order matters**:
  1. Refactor on the primary branch (`main` or `master`) and push.
  2. Branch `bugfix/identifiers` off the **refactored primary branch** and push (do not merge yet).
  3. Switch back to the **refactored primary branch** (not `bugfix/identifiers`) and branch `feature/order-api` off it, then push (do not merge yet).
  4. Merge both branches into the primary branch in Task 5.

---

## Repository Structure (Final State)

```text
CNAD-Final-Practice-/
├── .gitignore
├── package.json
├── user-service/
│   ├── app.js
│   ├── .env              # Local only (ignored by Git)
│   ├── .env.example      # Committed template
│   └── routes/
│       └── users.js
├── product-service/
│   ├── app.js
│   ├── .env              # Local only (ignored by Git)
│   ├── .env.example      # Committed template
│   └── routes/
│       └── products.js
└── order-service/
    ├── app.js
    ├── .env              # Local only (ignored by Git)
    ├── .env.example      # Committed template
    └── routes/
        └── orders.js
```

---

## Task 1: Environment Setup

1. Create a practice GitHub repository, upload the starter files (including `.gitignore`), and clone it into your Ubuntu home directory:
   ```bash
   cd ~
   git clone <your-repo-url>
   cd <your-repo-folder>
   ```

2. Install dependencies and run the original monolith without refactoring:
   ```bash
   npm install
   node app.js
   ```

3. Verify the original monolith responds on port `8080` for both `GET /api/users` and `GET /api/products`:
   ```bash
   curl -i http://localhost:8080/api/users
   curl -i http://localhost:8080/api/products
   ```
   Press `Ctrl + C` in the server terminal to stop the monolith once verified.

---

## Task 2: Refactor and Resolve Bugs

### Part A: Refactor on the Primary Branch

1. Install required packages (`express` and `dotenv`):
   ```bash
   npm install express dotenv
   ```

2. Create the folder structure for `user-service` and `product-service`:
   ```bash
   mkdir -p user-service/routes product-service/routes
   ```

3. Create **`user-service/.env`** (do not commit):
   ```env
   PORT=3000
   ```

4. Create **`user-service/.env.example`** (commit this template):
   ```env
   PORT=3000
   ```

5. Create **`user-service/routes/users.js`**:
   ```javascript
   const express = require('express');
   const router = express.Router();

   // Initial in-memory users array (match exact records from starter file)
   let users = [
     { id: 'u-100', name: 'Alice' }
   ];

   // GET /api/users -> return all users
   router.get('/', (req, res) => {
     res.json(users);
   });

   // POST /api/users -> preserve starter ID generation for Part A
   router.post('/', (req, res) => {
     const newUser = {
       id: `u-${100 + users.length}`,
       ...req.body
     };
     users.push(newUser);
     res.status(201).json(newUser);
   });

   module.exports = router;
   ```

6. Create **`user-service/app.js`**:
   ```javascript
   const path = require('path');
   // Explicitly load user-service/.env regardless of current working directory
   require('dotenv').config({ path: path.resolve(__dirname, '.env') });

   const express = require('express');
   const usersRouter = require('./routes/users');

   const app = express();

   // Parse incoming JSON request bodies
   app.use(express.json());

   // Health check endpoint required by Task 2A
   app.get('/health', (req, res) => {
     res.status(200).json({ status: 'UP', service: 'user-service' });
   });

   // Mount modular user routes at /api/users
   app.use('/api/users', usersRouter);

   const PORT = process.env.PORT || 3000;
   app.listen(PORT, () => {
     console.log(`user-service listening on port ${PORT}`);
   });
   ```

7. Create **`product-service/.env`** (do not commit):
   ```env
   PORT=3001
   ```

8. Create **`product-service/.env.example`** (commit this template):
   ```env
   PORT=3001
   ```

9. Create **`product-service/routes/products.js`**:
   ```javascript
   const express = require('express');
   const router = express.Router();

   // Initial in-memory products array (match exact records from starter file)
   let products = [
     { id: 'p-100', name: 'Laptop', price: 1200 }
   ];

   // GET /api/products -> return all products
   router.get('/', (req, res) => {
     res.json(products);
   });

   // POST /api/products -> preserve starter ID generation for Part A
   router.post('/', (req, res) => {
     const newProduct = {
       id: `p-${100 + products.length}`,
       ...req.body
     };
     products.push(newProduct);
     res.status(201).json(newProduct);
   });

   module.exports = router;
   ```

10. Create **`product-service/app.js`**:
    ```javascript
    const path = require('path');
    // Explicitly load product-service/.env regardless of current working directory
    require('dotenv').config({ path: path.resolve(__dirname, '.env') });

    const express = require('express');
    const productsRouter = require('./routes/products');

    const app = express();

    // Parse incoming JSON request bodies
    app.use(express.json());

    // Health check endpoint required by Task 2A
    app.get('/health', (req, res) => {
      res.status(200).json({ status: 'UP', service: 'product-service' });
    });

    // Mount modular product routes at /api/products
    app.use('/api/products', productsRouter);

    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
      console.log(`product-service listening on port ${PORT}`);
    });
    ```

11. Test both services, then commit and push on the primary branch (`main` or `master`):
    ```bash
    node user-service/app.js &
    node product-service/app.js &
    curl -i http://localhost:3000/health
    curl -i http://localhost:3000/api/users
    curl -i http://localhost:3001/health
    curl -i http://localhost:3001/api/products
    kill %1 %2

    git status
    git add .
    git commit -m "Refactor monolith into user-service and product-service"
    git push origin main
    ```

---

### Part B: Resolve Identifier and Validation Issues (`bugfix/identifiers`)

> **Why the ID bug happens:** Calculating IDs from `array.length` (e.g., `100 + products.length`) shrinks when an item is deleted. Deleting `p-100` reduces the array length, causing the next `POST` to generate an ID already in use. Using a monotonic counter (`nextProductNum`, `nextUserNum`) guarantees new IDs never collide or reuse previously issued IDs during the running process.

1. Create and switch to `bugfix/identifiers` from the refactored primary branch:
   ```bash
   git checkout -b bugfix/identifiers
   ```

2. Update **`product-service/routes/products.js`** to add `GET /:id`, `DELETE /:id`, monotonic `p-` IDs, and strict positive numeric price validation:
   ```javascript
   const express = require('express');
   const router = express.Router();

   let products = [
     { id: 'p-100', name: 'Laptop', price: 1200 },
     { id: 'p-101', name: 'Mouse', price: 25 }
   ];

   // Monotonic counter starts above the highest existing numeric ID suffix
   let nextProductNum = 102;

   // GET /api/products -> return all products
   router.get('/', (req, res) => {
     res.json(products);
   });

   // GET /api/products/:id -> 200 if found, 404 if not found
   router.get('/:id', (req, res) => {
     const product = products.find((p) => p.id === req.params.id);
     if (!product) {
       return res.status(404).json({ error: 'Product not found' });
     }
     return res.status(200).json(product);
   });

   // POST /api/products -> validate price is a strictly positive JSON number, assign unique p- ID
   router.post('/', (req, res) => {
     const { name, price } = req.body || {};

     // Reject missing, string, NaN, Infinity, zero, or negative prices with HTTP 400
     if (typeof price !== 'number' || Number.isNaN(price) || !Number.isFinite(price) || price <= 0) {
       return res.status(400).json({ error: 'Price must be a strictly positive number' });
     }

     const newProduct = {
       id: `p-${nextProductNum++}`,
       ...req.body,
       price
     };

     if (name !== undefined) {
       newProduct.name = name;
     }

     products.push(newProduct);
     return res.status(201).json(newProduct);
   });

   // DELETE /api/products/:id -> 204 on deletion, 404 if ID does not exist
   router.delete('/:id', (req, res) => {
     const index = products.findIndex((p) => p.id === req.params.id);
     if (index === -1) {
       return res.status(404).json({ error: 'Product not found' });
     }

     products.splice(index, 1);
     return res.status(204).send();
   });

   module.exports = router;
   ```

3. Update **`user-service/routes/users.js`** to use a monotonic `u-` counter so user IDs also never collide or reuse:
   ```javascript
   const express = require('express');
   const router = express.Router();

   let users = [
     { id: 'u-100', name: 'Alice' }
   ];

   // Monotonic counter starts above the highest existing numeric ID suffix
   let nextUserNum = 101;

   // GET /api/users -> return all users
   router.get('/', (req, res) => {
     res.json(users);
   });

   // POST /api/users -> assign non-colliding u- ID
   router.post('/', (req, res) => {
     const newUser = {
       id: `u-${nextUserNum++}`,
       ...req.body
     };
     users.push(newUser);
     res.status(201).json(newUser);
   });

   module.exports = router;
   ```

4. Test identifier regression and price validation, then commit and push `bugfix/identifiers` (do **not** merge yet):
   ```bash
   node product-service/app.js &
   curl -i -X DELETE http://localhost:3001/api/products/p-100
   curl -i -X POST http://localhost:3001/api/products \
     -H "Content-Type: application/json" \
     -d '{"name":"Keyboard","price":80}'
   curl -i -X POST http://localhost:3001/api/products \
     -H "Content-Type: application/json" \
     -d '{"name":"InvalidPrice","price":"80"}'
   kill %1

   git add .
   git commit -m "Fix non-reusable IDs and enforce positive numeric product prices"
   git push -u origin bugfix/identifiers
   ```

---

## Task 3: Order API and Query Filtering (`feature/order-api`)

1. Switch back to the refactored primary branch (`main`) and create `feature/order-api` from it (not from `bugfix/identifiers`):
   ```bash
   git checkout main
   git checkout -b feature/order-api
   ```

2. Create the `order-service` directory structure:
   ```bash
   mkdir -p order-service/routes
   ```

3. Create **`order-service/.env`** (do not commit):
   ```env
   PORT=3002
   API_SECRET=my-secret-key-123
   ```

4. Create **`order-service/.env.example`** (commit this template):
   ```env
   PORT=3002
   API_SECRET=your_api_key_here
   ```

5. Create **`order-service/routes/orders.js`**:
   ```javascript
   const express = require('express');
   const router = express.Router();

   // In-memory store for orders and monotonic order ID counter
   const orders = [];
   let nextOrderNum = 100;

   // Middleware to protect POST /api/orders with an API key header
   const checkApiKey = (req, res, next) => {
     const providedKey = req.header('x-api-key');
     const expectedKey = process.env.API_SECRET;

     if (!expectedKey || !providedKey || providedKey !== expectedKey) {
       return res.status(403).json({ error: 'Forbidden: Invalid or missing API key' });
     }

     return next();
   };

   // GET /api/orders -> public endpoint supporting optional ?userId= filtering
   router.get('/', (req, res) => {
     const { userId } = req.query;

     if (typeof userId === 'string' && userId.length > 0) {
       const matches = orders.filter((order) => order.userId === userId);
       return res.status(200).json(matches);
     }

     return res.status(200).json(orders);
   });

   // POST /api/orders -> requires valid API key (403) and valid payload/quantity (400)
   router.post('/', checkApiKey, (req, res) => {
     const { userId, productId, quantity } = req.body || {};

     // Check that all required fields are present
     if (!userId || !productId || quantity === undefined || quantity === null) {
       return res.status(400).json({ error: 'userId, productId, and quantity are required' });
     }

     // Quantity must be a strictly positive integer (rejects strings, floats, 0, and negatives)
     if (!Number.isInteger(quantity) || quantity <= 0) {
       return res.status(400).json({ error: 'quantity must be a strictly positive integer' });
     }

     const newOrder = {
       id: `o-${nextOrderNum++}`,
       userId,
       productId,
       quantity
     };

     orders.push(newOrder);
     return res.status(201).json(newOrder);
   });

   module.exports = router;
   ```

6. Create **`order-service/app.js`**:
   ```javascript
   const path = require('path');
   const crypto = require('crypto');

   // Load order-service/.env before mounting routes that read process.env
   require('dotenv').config({ path: path.resolve(__dirname, '.env') });

   const express = require('express');
   const ordersRouter = require('./routes/orders');

   const app = express();

   // Parse incoming JSON request bodies
   app.use(express.json());

   // Correlation ID middleware: attach X-Request-Id to response and log it with the request
   app.use((req, res, next) => {
     const incomingId = req.header('X-Request-Id');
     const requestId = incomingId && incomingId.trim() !== '' ? incomingId.trim() : crypto.randomUUID();

     req.requestId = requestId;
     res.setHeader('X-Request-Id', requestId);

     console.log(`[${requestId}] ${req.method} ${req.originalUrl}`);
     next();
   });

   // Health check endpoint required by Task 3
   app.get('/health', (req, res) => {
     res.status(200).json({ status: 'UP', service: 'order-service' });
   });

   // Mount order routes at /api/orders
   app.use('/api/orders', ordersRouter);

   const PORT = process.env.PORT || 3002;
   app.listen(PORT, () => {
     console.log(`order-service listening on port ${PORT}`);
   });
   ```

7. Test `order-service`, then commit and push `feature/order-api` (do **not** merge until Task 5):
   ```bash
   node order-service/app.js &
   curl -i -X POST http://localhost:3002/api/orders \
     -H "Content-Type: application/json" \
     -H "x-api-key: my-secret-key-123" \
     -d '{"userId":"u-100","productId":"p-100","quantity":2}'
   curl -i "http://localhost:3002/api/orders?userId=u-100"
   kill %1

   git status
   git add .
   git commit -m "Add order-service with API key auth, correlation IDs, and userId filtering"
   git push -u origin feature/order-api
   ```

---

## Task 4: Theory Answers

### Q1: Modular Routing vs. Single `app.js`
1. **Improved Maintainability & Separation of Concerns:** Splitting routes into dedicated files (`routes/users.js`, `routes/products.js`, `routes/orders.js`) keeps each resource's handlers and validation rules localized and readable, making bugs easier to isolate and fix without scrolling through hundreds of lines in `app.js`.
2. **Easier Team Collaboration & Fewer Merge Conflicts:** When multiple developers work on different services or endpoints simultaneously, isolating changes inside separate route modules reduces overlapping edits on a single central file and keeps Git diffs focused.

### Q2: Correlation IDs in Distributed Systems
1. **End-to-End Request Tracing:** A single client request can fan out across multiple services. A Correlation ID ties every hop of that request together so engineers can reconstruct the full execution path of a transaction.
2. **Faster Debugging Across Logs and Client Responses:** Including `X-Request-Id` in the HTTP response gives the caller or tester an exact reference token when an error occurs, while logging the exact same ID on the server allows engineers to immediately filter server logs to find the matching execution details.

---

## Task 5: Merge and Verification

1. Merge `bugfix/identifiers` and `feature/order-api` into the primary branch (`main`), resolve any conflicts if they occur, and push to GitHub:
   ```bash
   git checkout main
   git merge bugfix/identifiers
   git merge feature/order-api
   git push origin main
   ```

2. Start all three services simultaneously on ports `3000`, `3001`, and `3002`:
   ```bash
   node user-service/app.js &
   node product-service/app.js &
   node order-service/app.js &
   ```

3. Run the complete verification checklist:
   ```bash
   # 1. All three health endpoints return 200
   curl -i http://localhost:3000/health
   curl -i http://localhost:3001/health
   curl -i http://localhost:3002/health

   # 2. User GET (200) and valid POST (201)
   curl -i http://localhost:3000/api/users
   curl -i -X POST http://localhost:3000/api/users \
     -H "Content-Type: application/json" \
     -d '{"name":"Bob"}'

   # 3. Product GET by known ID (200) and unknown ID (404)
   curl -i http://localhost:3001/api/products/p-100
   curl -i http://localhost:3001/api/products/p-999

   # 4. Product DELETE (204) -> POST (201, non-duplicate ID) -> invalid price (400)
   curl -i -X DELETE http://localhost:3001/api/products/p-100
   curl -i -X POST http://localhost:3001/api/products \
     -H "Content-Type: application/json" \
     -d '{"name":"Monitor","price":300}'
   curl -i -X POST http://localhost:3001/api/products \
     -H "Content-Type: application/json" \
     -d '{"name":"BadPrice","price":0}'

   # 5. Order POST for two users (201), GET all (200), and filtered GET (200)
   curl -i -X POST http://localhost:3002/api/orders \
     -H "Content-Type: application/json" \
     -H "x-api-key: my-secret-key-123" \
     -d '{"userId":"u-100","productId":"p-101","quantity":2}'
   curl -i -X POST http://localhost:3002/api/orders \
     -H "Content-Type: application/json" \
     -H "x-api-key: my-secret-key-123" \
     -d '{"userId":"u-101","productId":"p-102","quantity":1}'
   curl -i http://localhost:3002/api/orders
   curl -i "http://localhost:3002/api/orders?userId=u-100"

   # 6. Order POST validation errors (400) and invalid/missing API key (403)
   curl -i -X POST http://localhost:3002/api/orders \
     -H "Content-Type: application/json" \
     -H "x-api-key: my-secret-key-123" \
     -d '{"userId":"u-100","productId":"p-101","quantity":1.5}'
   curl -i -X POST http://localhost:3002/api/orders \
     -H "Content-Type: application/json" \
     -H "x-api-key: wrong-key" \
     -d '{"userId":"u-100","productId":"p-101","quantity":1}'

   # 7. Confirm X-Request-Id matches the server log output, then inspect Git state
   git status
   git branch -a
   git log --oneline --graph --all
   ```

4. Stop background Node processes when finished testing:
   ```bash
   pkill -f "node .*/app.js"
   ```