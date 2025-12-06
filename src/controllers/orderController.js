const admin = require('firebase-admin');

exports.createOrder = async (req, res) => {
  try {
    const { customer, products, total, mpesaPhone } = req.body;
    if (!customer || !products || !total || !mpesaPhone) {
      return res.status(400).json({ success: false, message: 'Missing required fields: customer, products, total, mpesaPhone' });
    }
    if (!customer.phone || !customer.email) {
      return res.status(400).json({ success: false, message: 'Customer phone and email are required' });
    }
    if (products.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one product' });
    }

    const orderId = 'OSS' + Date.now();
    const orderData = {
      id: orderId,
      customer,
      products,
      total: Number(total),
      mpesaPhone,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await admin.firestore().collection('orders').doc(orderId).set(orderData);

    for (const item of products) {
      const productRef = admin.firestore().collection('products').doc(item.id);
      const productDoc = await productRef.get();
      if (productDoc.exists) {
        const currentStock = productDoc.data().stock || 0;
        const newStock = Math.max(0, currentStock - item.quantity);
        await productRef.update({ stock: newStock });
      }
    }

    res.json({ success: true, orderId, message: 'Order created successfully' });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Error creating order' });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'Order ID is required' });
    const doc = await admin.firestore().collection('orders').doc(id).get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Order not found' });

    res.json({ success: true, data: { id: doc.id, ...doc.data() } });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, message: 'Error fetching order' });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ success: false, message: 'User ID is required' });

    const snapshot = await admin.firestore().collection('orders')
      .where('customer.phone', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    const orders = [];
    snapshot.forEach(doc => orders.push({ id: doc.id, ...doc.data() }));

    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ success: false, message: 'Error fetching user orders' });
  }
};
