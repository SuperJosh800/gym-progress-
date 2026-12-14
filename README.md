# Gym Progress

A simple gym tracker that runs on your phone as an installable web app (PWA), on iPhone and Android.

- **Workout builder**: make workouts like "Push day", add exercises, and set the sets, reps and rest for each.
- **What to do next**: during a workout a big card shows the current exercise and set, with last time's numbers
  filled in. Tap **Done set** and the rest timer starts.
- **Rest timer**: counts down, beeps and vibrates when rest is over, with −15s, +15s and Skip. While you rest it
  shows what's up next so you can set up the machine.
- **Machines and exercises**: about 60 common gym machines and free-weight exercises, filtered by muscle, plus
  your own.
- **Progress**: each exercise shows your best set, estimated one-rep max and a chart over time. History lists every
  finished workout.
- **Private and offline**: everything is stored on your phone. Nothing is sent anywhere.

## Put it online (Cloudflare Pages)

`.github/workflows/deploy.yml` builds the app on every push and deploys it to Cloudflare Pages. Pull requests get
their own preview link.

One-time setup:

1. In Cloudflare, go to **My Profile → API Tokens → Create Token**, use the **Edit Cloudflare Workers** template
   (or a custom token with **Account → Cloudflare Pages → Edit**), and copy the token.
2. Copy your **Account ID** from the right-hand side of any domain's Overview page, or from **Workers & Pages**.
3. On GitHub, open this repo's **Settings → Secrets and variables → Actions** and add `CLOUDFLARE_API_TOKEN` and
   `CLOUDFLARE_ACCOUNT_ID`.
4. Push to `main` or run the workflow from the **Actions** tab. The site goes live at
   **https://gym-progress.pages.dev** (or `gym-progress-xxx.pages.dev` if that name is taken; the run log shows the
   link). To use your own domain, add it under the project's **Custom domains** in Cloudflare.

## Put it on your phone

Open the site on your phone, then:

- **iPhone (Safari)**: tap **Share → Add to Home Screen**.
- **Android (Chrome)**: tap **⋮ → Install app**.

It works offline after that, and picks up updates the next time you open it.

## Develop

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```
