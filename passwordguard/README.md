# PasswordGuard — Password Security Analyzer & Strengthener

A responsive, client-side password analysis and generation tool built with HTML, CSS and JavaScript.

## Features

- Live password strength feedback and improvement tips.
- Checks length, character variety, common passwords and predictable patterns.
- Strengthen an entered password using a short recognizable fragment plus cryptographically random characters.
- Generate a completely new random password.
- Copy and regenerate passwords.
- Password processing stays in the browser; there is no backend or password collection.
- Responsive layout for desktop and mobile.

## Run locally

No installation or build step is needed. Open `index.html` in a modern browser, or start a local static server:

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy with GitHub Pages

1. Create a new **public** repository on GitHub, for example `passwordguard`.
2. Upload `index.html`, `styles.css`, `script.js`, and `README.md` to the repository root.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then save.
6. Wait for GitHub Pages to publish. The site URL will look like `https://YOUR-USERNAME.github.io/passwordguard/`.

## Security notes

- Uses the browser Web Crypto API (`crypto.getRandomValues`) for generated random characters.
- No password is transmitted or stored by this app.
- The analyzer is a lightweight heuristic, not a guarantee of resistance to guessing or cracking. A real password's strength also depends on uniqueness, length, reuse, and attacker knowledge.
- The personalized option retains up to four initial alphanumeric characters from the entered password. For important accounts, prefer the fully random option and store the result in a reputable password manager.
- Do not enter a real, currently-used password into a demo or a website you do not trust.
