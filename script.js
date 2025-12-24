// --- Configuration ---
const API_PROVIDERS = {
    deepseek: {
        apiKey: 'YOUR_DEEPSEEK_API_KEY',
        apiUrl: 'https://api.deepseek.com/chat/completions',
        model: 'deepseek-chat'
    },
    chatgpt: {
        apiKey: 'YOUR_CHATGPT_API_KEY',
        apiUrl: 'https://api.openai.com/v1/chat/completions',
        model: 'gpt-3.5-turbo'
    }
};

const SYSTEM_PROMPT = `You are a search engine assistant. Based on the user's query, generate a list of 3 relevant webpages. Your response must be a valid JSON array of objects, where each object has the following properties: 'title' (string), 'url' (string), and 'summary' (string). Do not include any text outside of the JSON array.

Example response:
[
  {
    "title": "Example Website 1",
    "url": "https://example.com/1",
    "summary": "This is a summary for the first example website."
  },
  {
    "title": "Example Website 2",
    "url": "https://example.com/2",
    "summary": "This is a summary for the second example website."
  }
]`;

// --- UI Functions ---
function displayResults(results) {
    const resultsContainer = document.getElementById('results-container');
    resultsContainer.innerHTML = '';

    if (!results || results.length === 0) {
        resultsContainer.innerHTML = '<p>No results found.</p>';
        return;
    }

    results.forEach(result => {
        const resultItem = document.createElement('div');
        resultItem.classList.add('result-item');

        const title = document.createElement('h3');
        const link = document.createElement('a');
        link.href = result.url;
        link.textContent = result.title;
        link.target = '_blank';
        title.appendChild(link);

        const summary = document.createElement('p');
        summary.textContent = result.summary;

        const url = document.createElement('p');
        const urlLink = document.createElement('a');
        urlLink.href = result.url;
        urlLink.textContent = result.url;
        urlLink.target = '_blank';
        url.appendChild(urlLink);

        resultItem.appendChild(title);
        resultItem.appendChild(summary);
        resultItem.appendChild(url);

        resultsContainer.appendChild(resultItem);
    });
}

function displayError(message) {
    const resultsContainer = document.getElementById('results-container');
    resultsContainer.innerHTML = `<div class="warning">${message}</div>`;
}

// --- API Functions ---
async function fetchAndParseAPI(url, apiKey, model, query) {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { "role": "system", "content": SYSTEM_PROMPT },
                    { "role": "user", "content": query }
                ],
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            console.error(`API Error: ${response.status} ${response.statusText}`);
            const errorData = await response.json();
            displayError(`API request failed: ${errorData.error?.message || response.statusText}`);
            return null;
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content;

        if (content) {
            const parsedContent = JSON.parse(content);
            const key = Object.keys(parsedContent).find(k => Array.isArray(parsedContent[k]));
            if (key) return parsedContent[key];
            if (Array.isArray(parsedContent)) return parsedContent;
        }
        return [];
    } catch (error) {
        console.error('Error fetching or parsing API response:', error);
        displayError('Failed to fetch or parse API response. See console for details.');
        return null;
    }
}

// --- Event Listeners and Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    const warningDiv = document.getElementById('security-warning');
    warningDiv.textContent = 'Warning: This is a demo. Do not enter real API keys here in a production environment. API keys should be handled on a backend server.';
});

document.getElementById('search-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const providerId = document.getElementById('api-provider').value;
    const query = document.getElementById('search-input').value;
    const resultsContainer = document.getElementById('results-container');

    const provider = API_PROVIDERS[providerId];

    if (provider.apiKey.startsWith('YOUR_')) {
        displayError(`Please replace the placeholder API key for ${providerId} in script.js before searching.`);
        return;
    }

    resultsContainer.innerHTML = '<p>Searching...</p>';

    const results = await fetchAndParseAPI(provider.apiUrl, provider.apiKey, provider.model, query);

    if (results) {
        displayResults(results);
    }
});
