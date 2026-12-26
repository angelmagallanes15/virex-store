# Virex store (school project)

Test it first: open index.html. It starts in demo mode.
Edit products in app.js, links in links.js, Firebase keys in firebase-config.js.

## 1. GitHub
1. Unzip. Create a new repository named virex-store.
2. Choose "uploading an existing file", drag in everything INSIDE the virex folder (keep images/), then Commit.

## 2. Vercel
1. Sign in at vercel.com with GitHub > Add New > Project > import virex-store.
2. Framework preset: Other. No build command. Deploy and copy the URL.

## 3. Firebase
1. console.firebase.google.com > Create project.
2. Add a Web app, copy its config into firebase-config.js.
3. Authentication > Sign-in method > enable Email/Password.
4. Authentication > Settings > Authorized domains > add your-store.vercel.app (no https://).
5. Firestore Database > Create database (production mode) > Rules > paste firestore.rules > Publish.
6. Upload the edited firebase-config.js to GitHub. Vercel redeploys by itself.
The web config is meant to be public; the rules protect the data.

## 4. Google Sites
1. sites.google.com > Blank site. Add a title and a short intro.
2. Insert > Button: "Shop Virex" with your Vercel URL. (Insert > Embed also works; a button is better on phones.)
3. Publish. Your address looks like sites.google.com/view/your-site-name. Set viewing to "Anyone".
4. Put that address and the Vercel URL in links.js.

## 5. Your 15 classmates
All 15 use the SAME Vercel store and Firebase project. Each taps Sign Up with their own email and a new password, then uses Sign In afterwards.
If each classmate makes their own Google Site, each just adds a button to the same Vercel URL. No extra Firebase setup is needed.
Accounts appear under Authentication > Users; orders under Firestore > orders.
Note: anyone who finds the link can also sign up. Delete unknown users in the console, and delete the project data after grading.
