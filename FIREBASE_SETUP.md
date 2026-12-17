# AURELIS Firebase Authentication Setup

AURELIS uses Firebase Authentication for Google sign-in and email/password accounts.

## 1. Create or open the Firebase project

1. Open https://console.firebase.google.com/
2. Create a project for AURELIS.
3. In Project settings > General > Your apps, add a Web app.
4. Copy the Firebase web-app configuration object.

## 2. Enable providers

In Firebase Console > Authentication > Sign-in method:
- Enable Google and choose a project support email.
- Enable Email/Password if you want email registration too.

## 3. Authorize the AURELIS website

In Authentication > Settings > Authorized domains, add this hostname:

`raushan00787-droid.github.io`

Add only the hostname, not the repository path.

## 4. Add the Firebase web config

Open `firebase-config.js` in the repository and replace the placeholder values using the config from Project settings > General > Your apps.

The required values are `apiKey`, `authDomain`, `projectId`, and `appId`. Keep the exact values Firebase gives you.

The Firebase web config is designed to be used by a browser app. It is not a service-account credential. Never commit a service-account JSON file, private key, or OAuth client secret.

## 5. Deploy and test

After committing the real web config:
1. Wait for the GitHub Pages deployment to finish.
2. Open `https://raushan00787-droid.github.io/Litrature-/account.html`.
3. Test Google sign-in and email registration.

The site currently uses Google popup sign-in because AURELIS is hosted outside Firebase Hosting. Firebase documents popup sign-in as an alternative for third-party hosting; redirect sign-in needs additional setup in browsers with third-party storage restrictions.

Reference: https://firebase.google.com/docs/auth/web/google-signin
