# Medixo — customer

The shop-owner portal reuses the Medixo catalogue, product pages, promotions, bag, favourites, checkout, reviews and order history. Registration is at `/register/customer`. An administrator approves new accounts.

## Run locally

Start the backend following its README. From this directory run:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://127.0.0.1:3000/login. The frontend sends API requests through a same-origin HTTP proxy. The role and HttpOnly cookie name are fixed per project. For a remote backend, copy `.env.example` to `.env.local` and set `BACKEND_URL`.

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd start
```
