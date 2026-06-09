# Future Me AI

Talk to your future self.

Future Me AI is a small web app where you write to your present self and get a reply from the person you're becoming. An AI answers in the first person as *you*, ten (or one, or forty) years from now — offering the kind of grounded, hard-won perspective a wiser older version of you might. It's built for reflection, motivation, and a little distance from whatever feels huge today.

## What it does

- A calm chat interface with a **"years ahead" dial** — choose how far into the future you're writing.
- Your present-self messages appear cool and plain; your **future self replies in a warm, letter-like voice**.
- Your future self doesn't predict events or hand out platitudes — it speaks in patterns, feelings, and perspective, and it's on your side.

## Running it

No build step. It's plain HTML, CSS, and JavaScript.

**Try it locally:** download the files and open `index.html` in your browser. (Some browsers are happier if you serve it — from the project folder run `python3 -m http.server` and visit `http://localhost:8000`.)

**Put it online for free:** push these files to a GitHub repo and turn on **GitHub Pages** (Settings → Pages → deploy from your `main` branch). Your app will be live at `https://your-username.github.io/your-repo/`.

## Setup

1. Open the app and click **Settings**.
2. Paste an **OpenAI API key** (create one at [platform.openai.com/api-keys](https://platform.openai.com/api-keys)).
3. Optionally add your name and set how many years ahead you want to talk to.
4. Start writing.

Your API key is stored only in your own browser (`localStorage`) and is sent directly to OpenAI when you chat — nothing passes through any other server.

## Using a different AI provider

The app talks to OpenAI's Chat Completions endpoint in one place: the `callModel()` function in `app.js`. Swap that function to point at Anthropic, Groq, a local model, or your own backend, and the rest of the app works unchanged.

> **Note on API keys:** putting a key in front-end code means anyone using *your* hosted page could use *your* key. That's fine for a personal project you run yourself. If you ever share it publicly, move the API call to a small backend so the key stays secret.

## Project structure

```
future-me-ai/
├── index.html   # markup
├── style.css    # dusk / horizon theme
├── app.js       # state, prompt, and the OpenAI call
└── README.md
```

## License

MIT — see [LICENSE](LICENSE).
