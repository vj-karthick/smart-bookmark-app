# Smart Bookmark App

## Tech Stack
- Next.js (App Router)
- Supabase (Auth, Database, Realtime)
- Tailwind CSS
- Vercel Deployment

## Features
- Google OAuth Login
- Private bookmarks (Row Level Security)
- Real-time sync across tabs
- Add and delete bookmarks

## Challenges Faced

1. Google OAuth redirect_url_mismatch  
   Fixed by correctly registering Supabase callback URL in Google Cloud Console.

2. Realtime not reflecting instantly  
   Enabled replication and filtered realtime subscription by user_id.

3. Row Level Security blocking inserts  
   Added correct RLS policies using auth.uid().

## Live URL
https://smart-bookmark-app-mocha-rho.vercel.app/

## GitHub Repo
https://github.com/vj-karthick/smart-bookmark-app
