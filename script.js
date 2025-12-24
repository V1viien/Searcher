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

// --- Event Listeners and Initialization ---
document.getElementById('search-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const provider = document.getElementById('api-provider').value;
    const query = document.getElementById('search-input').value;
    const resultsContainer = document.getElementById('results-container');

    resultsContainer.innerHTML = '<p>Searching...</p>';

    try {
        const response = await fetch('/api/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ provider, query })
        });

        if (!response.ok) {
            const errorData = await response.json();
            displayError(`Error: ${errorData.error || response.statusText}`);
            return;
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content;

        if (content) {
            const parsedContent = JSON.parse(content);
            const key = Object.keys(parsedContent).find(k => Array.isArray(parsedContent[k]));
            if (key) {
                displayResults(parsedContent[key]);
            } else if (Array.isArray(parsedContent)) {
                displayResults(parsedContent);
            } else {
                displayResults([]);
            }
        } else {
            displayResults([]);
        }
    } catch (error) {
        console.error('Error fetching search results:', error);
        displayError('An error occurred while fetching results. Please see the console for details.');
    }
});
