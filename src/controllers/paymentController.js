const axios = require('axios');
const admin = require('firebase-admin');

exports.initiateStkPush = async (req, res) => {
  try {
    const { phone, amount, orderId } = req.body;
    if (!phone || !amount || !orderId) {
      return res.status(400).json({ success: false, message: 'Missing required fields: phone, amount, orderId' });
    }
    const formattedPhone = phone.replace(/^\+?254?/, '254');
    const response = await axios.post('https://api.lipana.dev/v1/stk/push', {
      phone: formattedPhone,
      amount: Math.round(amount),
      reference: orderId,
      callback_url: process.env.LIPANA_CALLBACK_URL
    }, {
      headers: { 'Authorization': `Bearer ${process.env.LIPANA_API_KEY}`, 'Content-Type': 'application/json' },
      timeout: 30000
    });

    res.json(response.data);
  } catch (error) {
    console.error('STK Push error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: error.response?.data?.message || 'Payment initiation failed' });
  }
};

exports.handleLipanaWebhook = async (req, res) => {
  try {
    const webhookData = req.body;
    console.log('Received lipana.dev webhook:', webhookData);

    if (webhookData.status === 'success') {
      const orderId = webhookData.reference;
      await admin.firestore().collection('orders').doc(orderId).update({
        status: 'paid',
        paymentId: webhookData.transaction_id,
        paidAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      console.log(`Order ${orderId} marked as paid`);
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).send('Error processing webhook');
  }
};

exports.checkPaymentStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;
    if (!transactionId) return res.status(400).json({ success: false, message: 'Transaction ID is required' });

    const response = await axios.get(`https://api.lipana.dev/v1/transactions/${transactionId}`, {
      headers: { 'Authorization': `Bearer ${process.env.LIPANA_API_KEY}` },
      timeout: 10000
    });

    res.json(response.data);
  } catch (error) {
    console.error('Payment status error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Error checking payment status' });
  }
};
