# UniWallet

A finance tracker for university students. Sign up with email or Google,
add income and expenses, see your balance and spending charts, and import
or export your transactions as CSV. Data is stored in Firebase.

## Run it

Needs Node.js 20 or newer.

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production files go to build/
npm run preview   # serve the build locally
```

`npm start` also works and does the same as `npm run dev`.

## Built with

- React 18 and Vite 8
- Ant Design 4 and Ant Design Plots for the charts
- Firebase 12 (Authentication, Firestore, Analytics)
- React Router 7, React Toastify 11, Papa Parse for CSV
