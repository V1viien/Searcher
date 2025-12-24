const express = require('express');
const dotenv = require('dotenv');
const fetch = require('node-fetch');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

const API_PROVIDERS = {
    deepseek: {
        apiUrl: 'https://api.deepseek.com/chat/completions',
        apiKey: process.env.DEEPSEEK_API_KEY,
        model: 'deepseek-chat'
    },
    chatgpt: {
        apiUrl: 'https://api.openai.com/v1/chat/completions',
        apiKey: process.env.CHATGPT_API_KEY,
        model: 'gpt-3.5-turbo'
    }
};

const SYSTEM_PROMPT = `You are a search engine assistant. Based on the user's query, generate a list of 3 relevant webpages. Your response must be a valid JSON array of objects, where each object has the following properties: 'title' (string), 'url' (string), and 'summary' (string). Do not include any text outside of the JSON array.`;

app.post('/api/search', async (req, res) => {
    const { provider, query } = req.body;

    if (!provider || !query) {
        return res.status(400).json({ error: 'Provider and query are required.' });
    }

    const apiConfig = API_PROVIDERS[provider];

    if (!apiConfig || !apiConfig.apiKey) {
        return res.status(400).json({ error: `Invalid provider or API key not configured for ${provider}.` });
    }

    try {
        const response = await fetch(apiConfig.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiConfig.apiKey}`
            },
            body: JSON.stringify({
                model: apiConfig.model,
                messages: [
                    { "role": "system", "content": SYSTEM_PROMPT },
                    { "role": "user", "content": query }
                ],
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error(`API Error (${response.status}): ${errorBody}`);
            return res.status(response.status).json({ error: `API request failed: ${response.statusText}` });
        }

        const data = await response.json();
        res.json(data);

    } catch (error) {
        console.error('Error proxying API request:', error);
        res.status(500).json({ error: 'An internal server error occurred.' });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
