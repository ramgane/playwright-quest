# Playwright Quest
    npm run install-all
    npm run dev                 # site http://localhost:3100, API :5055
    npm run build && npm start  # production, http://localhost:5055

Text lives in server/content/*.json; images in client/public/img. vercel.json is included.

Role practice pages: /practice/ui-testing/get-by-role/<role>. Examples and text are in server/content/roles.json.


## Contact and reviews (MongoDB)

1. Copy `.env.example` to `.env` and replace `<db_password>`. Never commit `.env`.
2. In MongoDB Atlas, allow your IP address under Network Access.
3. Run `npm run install-all` (adds the `mongodb` driver), then `npm run dev`.

Contact messages go to the `contacts` collection, reviews to `reviews`, in the `playwright_quest` database.
On Vercel, set `MONGODB_URI` in the project's environment variables.
