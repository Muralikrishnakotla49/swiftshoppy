require('dotenv').config();
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());
app.use(express.json());

// Helper to load Firebase service account credentials
function getServiceAccount() {
  // Option 1: Individual env variables
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    };
  }
  
  // Option 2: Full JSON string env variable
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } catch (e) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', e.message);
    }
  }

  // Option 3: Local file firebase-key.json in backend directory
  const localKeyPath = path.join(__dirname, 'firebase-key.json');
  if (fs.existsSync(localKeyPath)) {
    return require(localKeyPath);
  }

  // Option 4: Local file firebase-key.json in root directory
  const rootKeyPath = path.join(__dirname, '..', 'firebase-key.json');
  if (fs.existsSync(rootKeyPath)) {
    return require(rootKeyPath);
  }

  return null;
}

const serviceAccount = getServiceAccount();

if (serviceAccount) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin initialized successfully in Server.');
  } catch (error) {
    console.error('Failed to initialize Firebase Admin:', error.message);
  }
} else {
  console.warn('\n======================================================');
  console.warn('WARNING: Firebase Credentials NOT FOUND.');
  console.warn('Backend server running in local JSON fallback mode.');
  console.warn('======================================================\n');
}

// Check if Firebase is active
const isFirebaseActive = admin.apps.length > 0;
const db = isFirebaseActive ? admin.firestore() : null;

// Helper to get fallback/local products
function getLocalProducts() {
  const productsPath = path.join(__dirname, 'products.json');
  if (fs.existsSync(productsPath)) {
    return JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  }
  return [];
}

// In-memory data store fallbacks for when Firebase credentials are not supplied
// (Ideal for local boot checks before the user inputs secrets)
const memoryUsers = [];
const memoryOrders = [];

// --- API ENDPOINTS ---

// 1. GET Products Catalog
app.get('/api/products', async (req, res) => {
  try {
    if (isFirebaseActive) {
      const snapshot = await db.collection('products').get();
      const products = [];
      snapshot.forEach(doc => {
        products.push(doc.data());
      });
      
      // Seed fallback on first load if collection is empty
      if (products.length === 0) {
        const local = getLocalProducts();
        return res.json(local);
      }
      return res.json(products);
    } else {
      return res.json(getLocalProducts());
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    res.json(getLocalProducts()); // Resilient fallback
  }
});

// 2. POST User Registration
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Please fill in all fields.' });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    if (isFirebaseActive) {
      const userRef = db.collection('users').doc(normalizedEmail);
      const doc = await userRef.get();

      if (doc.exists) {
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }

      const newUser = { name, email: normalizedEmail, password, createdAt: new Date().toISOString() };
      await userRef.set(newUser);
      return res.status(201).json({ name, email: normalizedEmail });
    } else {
      // Memory fallback
      const exists = memoryUsers.some(u => u.email === normalizedEmail);
      if (exists) {
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }
      const newUser = { name, email: normalizedEmail, password };
      memoryUsers.push(newUser);
      return res.status(201).json({ name, email: normalizedEmail });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server registration error. Please try again.' });
  }
});

// 3. POST User Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter email and password.' });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    if (isFirebaseActive) {
      const userRef = db.collection('users').doc(normalizedEmail);
      const doc = await userRef.get();

      if (!doc.exists) {
        return res.status(400).json({ error: 'Invalid email or password. Please try again.' });
      }

      const user = doc.data();
      if (user.password !== password) {
        return res.status(400).json({ error: 'Invalid email or password. Please try again.' });
      }

      return res.json({ name: user.name, email: user.email });
    } else {
      // Memory fallback
      const user = memoryUsers.find(u => u.email === normalizedEmail && u.password === password);
      if (!user) {
        return res.status(400).json({ error: 'Invalid email or password. Please try again.' });
      }
      return res.json({ name: user.name, email: user.email });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server authentication error. Please try again.' });
  }
});

// 4. POST Create Order
app.post('/api/orders', async (req, res) => {
  const orderData = req.body;
  if (!orderData || !orderData.userEmail) {
    return res.status(400).json({ error: 'Invalid order structure.' });
  }

  try {
    const enrichedOrder = {
      ...orderData,
      id: orderData.id || `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: orderData.createdAt || new Date().toISOString()
    };

    if (isFirebaseActive) {
      const orderRef = db.collection('orders').doc(enrichedOrder.id);
      await orderRef.set(enrichedOrder);
      return res.status(201).json(enrichedOrder);
    } else {
      // Memory fallback
      memoryOrders.push(enrichedOrder);
      return res.status(201).json(enrichedOrder);
    }
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to record transaction. Please try again.' });
  }
});

// 5. GET User Orders
app.get('/api/orders/:email', async (req, res) => {
  const { email } = req.params;
  if (!email) {
    return res.status(400).json({ error: 'User email is required.' });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    if (isFirebaseActive) {
      const snapshot = await db.collection('orders')
        .where('userEmail', '==', normalizedEmail)
        .get();

      const orders = [];
      snapshot.forEach(doc => {
        orders.push(doc.data());
      });

      // Sort by creation date descending
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(orders);
    } else {
      // Memory fallback
      const orders = memoryOrders.filter(o => o.userEmail === normalizedEmail);
      orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json(orders);
    }
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to retrieve order history.' });
  }
});

// Server Root (Health check)
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    firebaseConnected: isFirebaseActive,
    message: 'Swift Shoppy API is fully operational'
  });
});

app.listen(PORT, () => {
  console.log(`Express server listening on port ${PORT}`);
});
