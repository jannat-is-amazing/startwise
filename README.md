# StartWise

Simple static site for UK startup cost minimisation. Added a lightweight backend to persist user selections in a file so state survives page reloads.

## Running the app locally

1. **Install dependencies**
   ```bash
   cd /workspaces/startwise
   npm install
   ```

2. **Start the server**
   ```bash
   npm start
   ```

   By default the service listens on http://localhost:3000 and serves both the frontend (`index.html`) and API endpoints.

   **Authentication**
   - A simple login/signup flow has been added.
   - User credentials are stored (hashed) in `users.json` (ignored by git).
   - Sessions are tracked via cookies using `express-session`.
   - Frontend shows a login form; content is hidden until you authenticate.

   **State storage**
   - State is now scoped per‑user and written to `userstates.json`.
   - The endpoints are protected and require login:
     - `GET /me` returns `{username: <name>}` or `{username:null}`.
     - `POST /signup`, `POST /login` handle creating/validating users.
     - `GET /logout` clears the session.

   Existing state endpoints now behave as:
   - `GET /state` (requires login) returns the current user's saved data.
   - `POST /state` (requires login) overwrites that user's data.

3. **Open the page**
   Visit [http://localhost:3000](http://localhost:3000) in your browser. Your tool selections, legal choices and checklist progress are now preserved across reloads.

## Data storage

User data is stored in `userdata.json` in the repository root (ignored by git).

This is intentionally simple and not suitable for multi-user or production use; it's just a file-based store for the demo.
