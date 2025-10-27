const axios = require('axios');

// This is a simplified implementation of M-Pesa integration
// In a production environment, you would need proper error handling,
// credentials management, and security measures

class MpesaAPI {
  constructor() {
    this.baseUrl = process.env.MPESA_API_URL;
    this.consumerKey = process.env.MPESA_CONSUMER_KEY;
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    this.shortCode = process.env.MPESA_SHORTCODE;
    this.passkey = process.env.MPESA_PASSKEY;
  }

  async getAccessToken() {
    try {
      const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');
      const response = await axios.get(`${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
        headers: {
          Authorization: `Basic ${auth}`
        }
      });
      
      return response.data.access_token;
    } catch (error) {
      console.error('Error getting M-Pesa access token:', error);
      throw new Error('Failed to get M-Pesa access token');
    }
  }

  async initiatePayment(phoneNumber, amount, referenceId) {
    try {
      const token = await this.getAccessToken();
      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
      const password = Buffer.from(`${this.shortCode}${this.passkey}${timestamp}`).toString('base64');
      
      const response = await axios.post(`${this.baseUrl}/mpesa/stkpush/v1/processrequest`, {
        BusinessShortCode: this.shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: phoneNumber,
        PartyB: this.shortCode,
        PhoneNumber: phoneNumber,
        CallBackURL: `${process.env.API_BASE_URL}/api/mpesa/callback`,
        AccountReference: referenceId,
        TransactionDesc: 'MyNotes Scholar Payment'
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error initiating M-Pesa payment:', error);
      throw new Error('Failed to initiate M-Pesa payment');
    }
  }
}

module.exports = new MpesaAPI(); 