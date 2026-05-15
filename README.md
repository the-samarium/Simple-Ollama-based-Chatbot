LLM Chat simple
=================

A minimal web chat UI that talks to a local LLM HTTP API (example: Ollama).

Features
- Simple chat interface with conversation history
- Clear history button to reset the chat
- Uses `script.js` to call a local generate endpoint

Files
- index.html — chat UI
- style.css — styles
- script.js — frontend logic and LLM calls

Quick setup
1. Run a local LLM server (example using Ollama):

   ollama run llama3.2:3b

2. Serve the folder over HTTP (browsers restrict fetch from file://):

   python -m http.server 8000

3. Open the chat in your browser:

   http://localhost:8000/LLM%20Chat%20simple/index.html

Configuration
- The frontend sends POST requests to `http://localhost:11434/api/generate`. Change the URL or `model` parameter in `script.js` if your API differs.

Usage
- Type a message and press Enter or click Send.
- Click the trash icon (Clear history) in the header to reset the conversation and history.

Troubleshooting
- If replies are `Sorry, I couldn't reach the model. Is Ollama running?`, verify the LLM server is running and reachable.
- If you see CORS errors, serve the files via an HTTP server (step 2) or adjust server CORS settings.

License
- No license specified. Use as you like.
