# How to Host "Sonic Coliseum" for Free

The easiest way to host this Vite + React project completely free is using **Vercel** or **GitHub Pages**.

## Option 1: Vercel (Recommended - Easiest)

Vercel is built by the creators of Next.js and has zero-config support for Vite.

### Prerequisites
- A GitHub account.
- The project pushed to a GitHub repository.

### Steps
1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   # Create a new repo on GitHub.com and follow instructions to push:
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Deploy on Vercel:**
   - Go to [vercel.com](https://vercel.com) and sign up/login with GitHub.
   - Click **"Add New..."** -> **"Project"**.
   - Import your `sonic-coliseum` (or whatever you named it) repository.
   - Vercel will auto-detect "Vite".
   - Click **"Deploy"**.

3. **Done!** You will get a live URL like `https://sonic-coliseum.vercel.app`.

---

## Option 2: GitHub Pages (Completely Free, No Extra Accounts)

If you want to stay strictly within GitHub.

### 1. Update `vite.config.js`
Open `vite.config.js` and add your repository name as the `base`:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/YOUR_REPO_NAME/', // <--- REPLACE THIS with your actual repo name
})
```

### 2. Install `gh-pages` package
```bash
npm install gh-pages --save-dev
```

### 3. Update `package.json`
Add these two fields to your `package.json`:

```json
{
  "homepage": "https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPO_NAME",
  "scripts": {
    // ... other scripts
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

### 4. Deploy
Run this command in your terminal:
```bash
npm run deploy
```

Your site will be live at `https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPO_NAME` (it may take a few minutes).

---

## Note on "Missing Fonts" or Assets
Since we removed the local font dependency to fix the loading bug, your project relies on standard web fonts or Google Fonts loaded via CDN. If you add assets in the future, make sure they are in the `public/` folder so they are accessible in the build.
