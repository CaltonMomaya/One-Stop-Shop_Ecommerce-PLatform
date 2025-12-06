const admin = require('firebase-admin');

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL
      })
    });
    console.log('Firebase Admin initialized successfully');
  } catch (error) {
    console.error('Firebase Admin initialization error:', error);
  }
}

const db = admin.firestore();

exports.getAllProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, sort = 'createdAt', limit = 50 } = req.query;
    
    let query = db.collection('products');

    if (category && category !== 'all') {
      query = query.where('category', '==', category);
    }
    if (minPrice) {
      query = query.where('price', '>=', Number(minPrice));
    }
    if (maxPrice) {
      query = query.where('price', '<=', Number(maxPrice));
    }

    query = query.orderBy(sort, 'desc').limit(Number(limit));

    const snapshot = await query.get();
    const products = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      products.push({
        id: doc.id,
        name: data.name || '',
        description: data.description || '',
        price: Number(data.price) || 0,
        retailPrice: Number(data.retailPrice) || 0,
        wholesalePrice: Number(data.wholesalePrice) || 0,
        image: data.image || '',
        category: data.category || 'uncategorized',
        stock: Number(data.stock) || 0,
        type: data.type || 'collection',
        isNew: Boolean(data.isNew),
        featured: Boolean(data.featured),
        createdAt: data.createdAt || new Date().toISOString()
      });
    });

    res.json({ success: true, count: products.length, data: products });

  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, message: 'Error fetching products from database' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) return res.status(400).json({ success: false, message: 'Product ID is required' });

    const doc = await db.collection('products').doc(id).get();

    if (!doc.exists) return res.status(404).json({ success: false, message: 'Product not found' });

    const data = doc.data();

    res.json({
      success: true,
      data: {
        id: doc.id,
        ...data
      }
    });

  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ success: false, message: 'Error fetching product' });
  }
};

exports.getNewArrivals = async (req, res) => {
  try {
    const snapshot = await db.collection('products')
      .where('isNew', '==', true)
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    const products = [];
    snapshot.forEach(doc => {
      products.push({ id: doc.id, ...doc.data() });
    });

    res.json({ success: true, count: products.length, data: products });

  } catch (error) {
    console.error('Error fetching new arrivals:', error);
    res.status(500).json({ success: false, message: 'Error fetching new arrivals' });
  }
};

exports.getByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    if (!category) return res.status(400).json({ success: false, message: 'Category is required' });

    const snapshot = await db.collection('products')
      .where('category', '==', category)
      .orderBy('createdAt', 'desc')
      .get();

    const products = [];
    snapshot.forEach(doc => products.push({ id: doc.id, ...doc.data() }));

    res.json({ success: true, count: products.length, data: products });

  } catch (error) {
    console.error('Error fetching category products:', error);
    res.status(500).json({ success: false, message: 'Error fetching category products' });
  }
};

exports.searchProducts = async (req, res) => {
  try {
    const { query } = req.params;

    if (!query) return res.status(400).json({ success: false, message: 'Search query is required' });

    const snapshot = await db.collection('products').orderBy('name').get();

    const searchTerm = query.toLowerCase();
    const products = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      const name = (data.name || '').toLowerCase();
      const description = (data.description || '').toLowerCase();
      const category = (data.category || '').toLowerCase();

      if (name.includes(searchTerm) || description.includes(searchTerm) || category.includes(searchTerm)) {
        products.push({ id: doc.id, ...data });
      }
    });

    res.json({ success: true, count: products.length, data: products });

  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ success: false, message: 'Error searching products' });
  }
};
