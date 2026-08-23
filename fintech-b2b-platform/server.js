const express = require('express');
const cors = require('cors');
const axios = require('axios');
const dotenv = require('dotenv');

// Load environment variables if needed
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Mock Third-Party API details
const MOCK_PROVIDER_URL = 'https://jsonplaceholder.typicode.com/posts'; // Using a public mock API
const PROVIDER_API_KEY = process.env.PROVIDER_API_KEY || 'mock_api_key_12345';

// API Endpoint: /api/recharge/process
app.post('/api/recharge/process', async (req, res) => {
    try {
        const { mobileNumber, operator, circle, amount } = req.body;

        // Basic validation
        if (!mobileNumber || !operator || !circle || !amount) {
            return res.status(400).json({
                status: 'Failed',
                message: 'Missing required fields: mobileNumber, operator, circle, amount'
            });
        }

        // Logic to forward the request to the provider's API
        // Here we simulate a request to a third-party recharge API like Eko or PaySprint

        // Mock payload for the provider
        const providerPayload = {
            mobile: mobileNumber,
            operator: operator,
            circle: circle,
            amount: amount,
            client_ref_id: `txn_${Date.now()}`
        };

        // Make the request using axios
        const response = await axios.post(MOCK_PROVIDER_URL, providerPayload, {
            headers: {
                'Authorization': `Bearer ${PROVIDER_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        // Simulate provider response handling
        // Since we are using JSONPlaceholder, it will return a 201 Created with the payload and an 'id'
        if (response.status === 201 || response.status === 200) {

            // Further simulate specific response codes from provider (Success, Pending, Failed)
            // For mock purposes, let's say amount > 500 is pending, amount > 1000 is failed, else success
            const numericAmount = parseFloat(amount);
            let transactionStatus = 'Success';
            let message = 'Recharge successful';

            if (numericAmount > 1000) {
                 transactionStatus = 'Failed';
                 message = 'Provider rejected transaction limit exceeded';
            } else if (numericAmount > 500) {
                 transactionStatus = 'Pending';
                 message = 'Transaction is pending confirmation from operator';
            }

            return res.status(200).json({
                status: transactionStatus,
                message: message,
                data: {
                    transaction_id: response.data.id || `txn_${Date.now()}`,
                    provider_ref: response.data.client_ref_id
                }
            });
        } else {
             return res.status(500).json({
                status: 'Failed',
                message: 'Unknown error from provider'
             });
        }

    } catch (error) {
        console.error('Error processing recharge:', error.message);

        // Handle specific Axios errors (e.g. timeout, 4xx/5xx from provider)
        if (error.response) {
            return res.status(error.response.status).json({
                status: 'Failed',
                message: `Provider Error: ${error.response.data.message || error.message}`
            });
        }

        return res.status(500).json({
            status: 'Failed',
            message: 'Internal Server Error'
        });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
