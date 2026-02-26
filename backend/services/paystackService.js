const axios = require('axios');

const PAYSTACK_BASE = 'https://api.paystack.co';

const getHeaders = () => ({
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json'
});

const paystackService = {
    async initializeTransaction(email, amount, reference, callbackUrl) {
        const response = await axios.post(`${PAYSTACK_BASE}/transaction/initialize`, {
            email,
            amount: Math.round(amount * 100), // Convert to kobo
            reference,
            callback_url: callbackUrl
        }, { headers: getHeaders() });
        return response.data;
    },

    async verifyTransaction(reference) {
        const response = await axios.get(
            `${PAYSTACK_BASE}/transaction/verify/${reference}`,
            { headers: getHeaders() }
        );
        return response.data;
    }
};

module.exports = paystackService;
