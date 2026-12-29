# Playwright Quest
    npm run install-all
    npm run dev                 # site http://localhost:3100, API :5055
    npm run build && npm start  # production, http://localhost:5055

Text lives in server/content/*.json; images in client/public/img. vercel.json is included.

Role practice pages: /practice/ui-testing/get-by-role/<role>. Examples and text are in server/content/roles.json.

Action methods (server/content/*-actions.json and others) reuse these pages.
Other locator methods: hubs at /practice-ui/<method>, pages at /practice/ui-testing/<method>/<page>, one JSON file each in server/content.
CSS Selector, XPath and Filtering & Frames use the same card hubs; their pages share client/src/selectorPage.js.
The shared CSS / XPath target is in server/content/css-target.json.

The element HTML on these pages is used by LearnQuest specs, so keep ids, classes and texts as they are.
Code samples and selector lists sit in closed shadow roots (client/src/shadow.js) so locators cannot match them.


## Contact and reviews (MongoDB)

1. Copy `.env.example` to `.env` and replace `<db_password>`. Never commit `.env`.
2. In MongoDB Atlas, allow your IP address under Network Access.
3. Run `npm run install-all` (adds the `mongodb` driver), then `npm run dev`.

Contact messages go to the `contacts` collection, reviews to `reviews`, in the `playwright_quest` database.
On Vercel, set `MONGODB_URI` in the project's environment variables.
