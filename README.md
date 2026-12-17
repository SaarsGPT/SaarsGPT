# SaarsGPT 2.0

A simple, modern character-chat and roleplay web app with a server-side AI connection.

## Features
- Seven built-in characters: Saar Sparky, Mr. Martian, Verity, Blake, Vanessa, Arthur Morgan and Sherlock Holmes.
- Character creator: name, description, personality instructions and greeting.
- Custom characters saved in the current browser using localStorage.
- One-on-one AI character chat.
- Groupchat with selected characters.
- Roleplay scenario setup.
- Be the Nation: a normal chat-style country roleplay. You speak as your country; the AI plays the outside world.
- Akinator-style AI question/guessing mode.
- Chat list stored locally in the browser.
- Server-side API key handling; the key is not included in browser JavaScript.

## Requirements
- Node.js 18 or newer.
- An API key from an AI provider account that supports the OpenAI Responses API. API access and billing are separate from a ChatGPT subscription. If you are under 18, ask a parent or guardian to handle any account setup, permissions and billing.

## Run locally
1. Extract the ZIP.
2. Open a terminal in the `SaarsGPT_Full` folder.
3. Run `npm install`.
4. Copy `.env.example` to a new file named `.env`.
5. Put your private API key after `OPENAI_API_KEY=`.
6. Run `npm run dev`.
7. Open the local address printed by Vite (usually `http://localhost:5173`).

The AI server runs on port 3001 and Vite forwards `/api` requests to it.

## Production build
```bash
npm run build
npm start
```
Open `http://localhost:3001`.

## GitHub setup
1. Create a new GitHub repository named `saarsgpt`.
2. Extract this ZIP on your computer.
3. Open the repository page and choose **Add file → Upload files**.
4. Upload the contents of this folder (not the ZIP itself). Include `index.html`, `src.js`, `server.js`, `package.json`, `public/`, `.env.example`, `.gitignore`, and `README.md`.
5. Commit the files.

**Important:** GitHub Pages only hosts static frontend files. It cannot run `server.js`, so it cannot host this full AI version by itself. Deploy the whole Node app to a Node hosting provider (for example Render, Railway or another service that supports Node), add `OPENAI_API_KEY` as a private environment variable in that host's dashboard, and deploy. Do not put the real `.env` file or API key on GitHub.

## Before sharing publicly
This is a starter prototype, not a finished production service. The server has a basic per-IP rate limit, but a public unauthenticated API can still be abused and create API costs. Before sharing it publicly, add user accounts, authentication, usage quotas and stronger abuse protection. Do not publish a live API endpoint without adult supervision and billing limits.

## Data and limitations
- Custom character profiles and chat history are stored in the browser that created them. They are not synced across devices.
- The app currently has no accounts, cloud database, image uploads or cross-device sync.
- Akinator uses the AI to ask questions and guess; it is not the official Akinator service.
- The built-in characters are fictional roleplay profiles. Saar Sparky and Verity can be personalized by editing their profiles or by creating your own characters.
