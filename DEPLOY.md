# Deployment Guide (Vercel)

## 1. Push to GitHub
Initialize your repo and push:
```bash
git init
git add .
git commit -m "Initial commit"
# Add your origin
# git remote add origin https://github.com/YOUR_USER/repo.git
# git push -u origin main
```

## 2. Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new).
2. Import your GitHub repository.
3. **Environment Variables**: You MUST add these in the Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`: (Your URL)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: (Your Key)
4. Click **Deploy**.

## 3. Post-Deploy Configuration (Supabase)
For Magic Link to work on production:
1. Go to Supabase > Authentication > URL Configuration.
2. Add your **Vercel Production URL** (e.g., `https://hours-app.vercel.app/auth/callback`) to **Redirect URLs**.
