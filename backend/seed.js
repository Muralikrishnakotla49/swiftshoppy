require('dotenv').config();
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Helper to load Firebase service account credentials
function getServiceAccount() {
  // Option 1: Individual env variables
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    console.log('Using individual Firebase environment variables.');
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Replace escaped newlines if any
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    };
  }
  
  // Option 2: Full JSON string env variable
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    console.log('Using FIREBASE_SERVICE_ACCOUNT JSON environment variable.');
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } catch (e) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', e.message);
    }
  }

  // Option 3: Local file firebase-key.json in backend directory
  const localKeyPath = path.join(__dirname, 'firebase-key.json');
  if (fs.existsSync(localKeyPath)) {
    console.log('Using local backend/firebase-key.json credential file.');
    return require(localKeyPath);
  }

  // Option 4: Local file firebase-key.json in root directory
  const rootKeyPath = path.join(__dirname, '..', 'firebase-key.json');
  if (fs.existsSync(rootKeyPath)) {
    console.log('Using local root firebase-key.json credential file.');
    return require(rootKeyPath);
  }

  return null;
}

const serviceAccount = getServiceAccount();

if (!serviceAccount) {
  console.error('\n======================================================');
  console.error('ERROR: Firebase Service Account credentials not found.');
  console.error('======================================================');
  console.error('Please do one of the following:');
  console.error('1. Place your Firebase private key JSON file as "firebase-key.json" in this backend directory or the root directory.');
  console.error('2. Set the FIREBASE_SERVICE_ACCOUNT environment variable with your JSON string.');
  console.error('3. Set the FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY environment variables.');
  console.error('======================================================\n');
  process.exit(1);
}

try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
  console.log('Firebase Admin initialized successfully.');
} catch (error) {
  console.error('Failed to initialize Firebase Admin:', error.message);
  process.exit(1);
}

const db = admin.firestore();

async function seedDatabase() {
  try {
    const productsPath = path.join(__dirname, 'products.json');
    if (!fs.existsSync(productsPath)) {
      console.error('Error: backend/products.json not found. Run the extraction first.');
      process.exit(1);
    }

    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    console.log(`Loaded ${products.length} products to seed.`);

    const batch = db.batch();
    const productsCollection = db.collection('products');

    for (const product of products) {
      // Use product.id as the document ID for clean lookups
      const docRef = productsCollection.doc(product.id);
      batch.set(docRef, {
        ...product,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }

    console.log('Committing batch write to Firestore...');
    await batch.commit();
    console.log('Database seeding completed successfully! All products uploaded.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
