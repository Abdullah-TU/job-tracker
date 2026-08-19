# Job tracker — setup guide

This is two things working together:

- **Frontend** (this folder): plain HTML/CSS/JS. You publish it on GitHub Pages exactly like `Portfolio_Mamun` — no build step, no server to run.
- **Backend**: a free Firebase project. It gives you a real cloud database (Firestore) and a login system (Firebase Auth), so you don't need to write or host any server code yourself.

Total cost: **€0**. Total time: **~15 minutes**, once.

---

## Part 1 — Create the Firebase backend

1. Go to **console.firebase.google.com** and sign in with any Google account.
2. Click **Add project** → name it anything (e.g. `mamun-it-tracker`) → skip Google Analytics (not needed) → **Create project**.
3. In the left sidebar, click **Build → Firestore Database** → **Create database** → choose **Start in production mode** → pick a region close to Finland (e.g. `europe-west1` or `europe-west3`) → **Enable**.
4. Once created, go to the **Rules** tab of Firestore, delete the placeholder text, and paste in the contents of `firestore.rules` from this folder → **Publish**.
5. In the left sidebar, click **Build → Authentication** → **Get started** → enable the **Email/Password** sign-in method → **Save**.
6. Still in Authentication, go to the **Users** tab → **Add user** → enter the email and password *you* (the admin) will use to log in to the admin panel. This is your own login — customers never see it.
7. In the left sidebar, click the **gear icon → Project settings** → scroll to **Your apps** → click the **`</>`** (web) icon → give the app any nickname → **Register app**. Firebase shows you a `firebaseConfig` object.
8. Copy that object and paste it into `firebase-config.js` in this folder, replacing the placeholder values.

That's the entire backend. There is no server to deploy or keep running — Firebase hosts the database for you.

---

## Part 2 — Publish the frontend on GitHub Pages

Same process you already used for your portfolio:

1. Create a new GitHub repository, e.g. `job-tracker`.
2. Upload every file from this folder into the **root** of that repository:
   - `index.html`
   - `admin.html`
   - `styles.css`
   - `strings.js`
   - `customer.js`
   - `admin.js`
   - `firebase-config.js` (with your real keys filled in — see note below)
   - `firestore.rules` (reference copy only — it doesn't need to be deployed, you already pasted it into the Firebase console in step 4 above; keeping it in the repo is just for your own records)
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Under **Branch**, choose `main` and folder `/ (root)` → **Save**.
6. Wait about a minute, then your site is live at:
   `https://<your-github-username>.github.io/job-tracker/`

Customer tracking page: that URL directly (`index.html`).
Admin panel: same URL + `admin.html`, e.g. `https://<your-github-username>.github.io/job-tracker/admin.html`.

You don't need to bookmark the admin link publicly anywhere — just keep it for yourself.

---

## Using it day to day

1. Open the `admin.html` link, sign in with the email/password you created in Firebase step 6.
2. Click **+ New job**, give it a short code (e.g. `SLO-1023`), the customer's name, and the device/issue.
3. Give the customer that code (by text, email, or on a printed receipt).
4. Whenever the job progresses, open the job in admin, move the slider (or type the percent) in steps of 5%, write a short status line in **both** English and Finnish, and click **Add update**. You can back-date an update using the "Custom" time option if needed.
5. The customer opens your tracking link, types in their code, and sees the live percent, a colored progress bar, and the full timeline in whichever language they've selected — no login required for them.

---

## A few honest notes

- **Security of the API key:** the `firebaseConfig` values (including the "API key") are meant to be public — they identify your project, they don't authenticate anyone. Real protection comes from the Firestore rules, which only let *signed-in* users write data. Anyone can *read* a job if they know its exact code — that's intentional, since customers aren't asked to log in.
- **Firebase free tier** easily covers a small side business — tens of thousands of reads/writes per day for free. You'd only need to worry about cost if this grew into something with heavy nationwide traffic.
- **Job codes**: pick codes that aren't easy to guess in sequence (e.g. not just `1`, `2`, `3`) if you'd rather customers not stumble onto each other's jobs by chance.
- If you ever want more admins (e.g. an employee), just add another user in Firebase Authentication → Users — no code changes needed.
