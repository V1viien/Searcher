# Searcher

This project is a search engine-style web application that uses AI APIs (DeepSeek and ChatGPT) to generate and display a list of webpages based on a user's prompt. It features a modern, glassy interface with an animated background.

## Architecture

The application is composed of a static frontend (HTML, CSS, JavaScript) and a Node.js backend server. The backend acts as a secure proxy for API requests, ensuring that API keys are never exposed on the client side.

## Setup and Installation

To run this project locally, follow these steps:

### 1. Clone the Repository

```bash
git clone <repository_url>
cd <repository_directory>
```

### 2. Set Up Environment Variables

Create a `.env` file in the root of the project directory by copying the example file:

```bash
cp .env.example .env
```

Open the `.env` file and replace the placeholder values with your actual API keys:

```
DEEPSEEK_API_KEY=your_deepseek_api_key_here
CHATGPT_API_KEY=your_chatgpt_api_key_here
```

### 3. Install Dependencies

Install the necessary Node.js dependencies:

```bash
npm install
```

### 4. Run the Server

Start the backend server:

```bash
npm start
```

The server will be running at `http://localhost:3000`.

### 5. Open the Application

Open your web browser and navigate to `http://localhost:3000` to use the application.
