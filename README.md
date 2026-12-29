# NextStop

A job site for students and recruiters. Students search jobs, look inside companies, and follow each application from sent to decided. Recruiters show their workplace, post jobs, and review resumes and portfolios in one place.

Built with MongoDB, Express, React and Node.js. It was called HireBus before, so the repository and the live address still use that name.

**Live site:** https://hirebus-4mvb.onrender.com/ (on a free server, so the first visit can take a minute)

![The landing page: a bus at a stop whose board shows the newest jobs](docs/landing.jpg)

| Job page | Reviewing an applicant |
| --- | --- |
| ![A job page with the company gallery](docs/job.jpg) | ![An applicant with their progress, resume and portfolio](docs/review.jpg) |

## What it does

**Students** search and filter jobs, save them, apply, and see when a recruiter first opened their application and what was decided. A profile holds a photo, a PDF resume, and a portfolio of images and one video.

**Recruiters** create company pages with a gallery, post and edit jobs, and review each applicant's resume, portfolio and contact details on one screen.

**Everyone** can browse jobs and companies without an account, in one of three colour themes: Midnight, Harbour (light) or Pulse.

The bus stop is drawn in 3D and its buses are the newest jobs. Computers without a graphics card get a still picture of it, and nothing moves for people who ask their system for less motion.

## Run it on your computer

You need [Node.js](https://nodejs.org) 26 and a MongoDB database. The free [Atlas](https://www.mongodb.com/atlas) plan is enough.

```sh
git clone --branch production https://github.com/Vansh-Singhal/HIREBUS.git nextstop
cd nextstop
npm install
npm install --prefix frontend
```

Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `JWT_KEY`. For uploads, either fill in the three Cloudinary values or add `STORAGE_DRIVER=local`, which keeps files in a folder on your computer.

```sh
npm run seed
npm run dev
```

Open http://localhost:5173 and sign in as `student@nextstop.example` or `recruiter@nextstop.example`. The password for both is `nextstop-demo`.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the API and the website, and restarts on changes |
| `npm run build`, then `npm run start` | Builds the website, then serves everything from one server |
| `npm run seed` | Replaces the database content with demo data. It refuses to run unless `DB_NAME` ends in `_dev` or `_test`. |
| `npm run lint` | Checks the code style |
| `npm test` | Tests the API on an in-memory database |
| `npm run test:e2e` | Builds the site and tests it in a real browser. Run `npx playwright install chromium` once first. |
| `npm run migrate` | Shows how data from the old version would change. Add `-- --apply` to change it. |

The tests never use your database or your Cloudinary account. The first `npm test` downloads MongoDB, which is several hundred megabytes.

### Settings

| Name | Needed | What it is |
| --- | --- | --- |
| `MONGODB_URI` | Yes | The database address |
| `JWT_KEY` | Yes | A long random text that signs sign-in cookies. Changing it signs everyone out. |
| `PORT` | No | Default `3000` |
| `CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | For uploads | From your Cloudinary dashboard |
| `DB_NAME` | No | Uses this database in place of the one in `MONGODB_URI` |
| `CLOUDINARY_FOLDER` | No | The folder for uploads. Default `nextstop`, or `nextstop-dev` when `DB_NAME` ends in `_dev` or `_test` |
| `STORAGE_DRIVER` | No | `local` stores uploads on this computer. Default `cloudinary` |
| `TRUST_PROXY` | No | How many proxies sit in front of the server. Default `1` on Render, otherwise `0` |

## How it is built

```
backend/
  config/       settings, limits, database connection
  routes/       which address does what, and who may use it
  controllers/  one function per request
  validators/   what a request may contain
  services/     job search, media lists, and storage (Cloudinary or local)
  models/       MongoDB documents
  scripts/      demo data and the migration
  tests/        API tests
frontend/src/
  components/ui/      buttons, fields, dialogs and other building blocks
  components/media/   galleries, uploads, resume preview
  components/shared/  header, footer, job rows, bus stop
  components/Pages/   one folder per page
  redux/              server data (RTK Query) and the signed-in user
  scene/              the 3D bus stop (three.js), loaded after the page
  styles/             colour themes, parts, pages and motion
  index.css           type and spacing as design tokens
e2e/                  browser tests
```

- **Access** is checked on the server for every request. Phone numbers, emails, resumes and portfolios go only to their owner and to recruiters whose jobs that person applied to.
- **Resumes** are private files. The server creates a link that works for a few minutes, after checking who is asking. Resumes uploaded to the old version keep their old public links until they are replaced.
- **Files** are checked by their content on the server. Replaced and deleted files are also removed from storage. The database keeps only addresses and details.

### Limits

These keep the site inside free plans. The server enforces them, and the forms explain them.

| What | Limit |
| --- | --- |
| Photos | 5 MB each, made smaller in the browser before upload |
| Resume | One PDF, up to 5 MB |
| Videos | 30 seconds and 20 MB |
| Company gallery | 8 photos and 1 video |
| Portfolio | 6 items, at most 1 video |
| Companies | 10 per recruiter |
| Uploads | 60 an hour per account |
| Wrong passwords | 10 in 15 minutes per account and address |
| Failed sign-ins | 100 in 15 minutes per address |
| Sign-ups | 100 in 15 minutes per address |

Each image is delivered in a small fixed set of sizes, so Cloudinary makes few extra copies.

## Deploy on Render for free

### Before the first deployment over HireBus data

New fields are optional, so old data loads as it is. The migration adds protection against duplicate accounts and duplicate applications. When someone applied twice to one job, it keeps the decided application, or else the first one, and **deletes the others**. The dry run lists every one it would delete. If someone was both accepted and rejected for the same job, it changes nothing and lists them for you.

1. Make a backup with [mongodump](https://www.mongodb.com/docs/database-tools/mongodump/): `mongodump --uri "<live MONGODB_URI>"`
2. Find the live database's name in Atlas under *Browse Collections*. If `MONGODB_URI` has no name after the last `/`, it is `test`.
3. In PowerShell, run the dry run. Setting `DB_NAME` here matters, because the one in your `.env` would be used otherwise.

   ```powershell
   $env:MONGODB_URI = "<live MONGODB_URI>"
   $env:DB_NAME = "<live database name>"
   npm run migrate
   ```

4. Check that the first line names the live database, and read what would change.
5. Run `npm run migrate -- --apply`, then close that window so nothing else uses the live database.

### Option A: one server

The server also serves the website. This is how the current live site works.

1. In Render, open the existing web service and go to *Settings*.
2. Set **Branch** to `production` (or merge it into `main` first and keep `main`).
3. Set **Build Command** to `npm run build` and **Start Command** to `npm run start`.
4. Under *Environment*, keep the six existing values. Remove `DB_NAME` if it is there. Nothing new is required. If there is a `NODE_VERSION`, remove it, because `.node-version` already asks for Node 26. If `JWT_KEY` is shorter than 32 characters, replace it with a long random one: everyone has to sign in again once.
5. Set **Health Check Path** to `/api/health`, and deploy.

The free server sleeps when nobody visits, so the first page can take up to a minute.

### Option B: a separate website, which opens at once

The website moves to a free static site that never sleeps. It shows a short message while the server wakes up. Visitors only ever see the static site's address, so sign-in cookies keep working.

1. Deploy the server as in option A, and note its address.
2. In Render, choose *New > Static Site*, pick this repository and the same branch.
3. Set **Build Command** to `npm install --prefix frontend --include=dev && npm run build --prefix frontend`
4. Set **Publish Directory** to `frontend/dist`
5. Under *Redirects/Rewrites*, add these two rules **in this order**:

   | Source | Destination | Action |
   | --- | --- | --- |
   | `/api/*` | `https://<your-server>.onrender.com/api/*` | Rewrite |
   | `/*` | `/index.html` | Rewrite |

6. Under *Headers*, add:

   | Path | Name | Value |
   | --- | --- | --- |
   | `/assets/*` | `Cache-Control` | `public, max-age=31536000, immutable` |
   | `/*` | `Content-Security-Policy` | `default-src 'self'; img-src 'self' data: blob: https://res.cloudinary.com https://api.cloudinary.com; media-src 'self' blob: https://res.cloudinary.com; frame-src 'self' https://res.cloudinary.com https://api.cloudinary.com; connect-src 'self' https://res.cloudinary.com https://api.cloudinary.com; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'` |
   | `/*` | `X-Frame-Options` | `SAMEORIGIN` |
   | `/*` | `X-Content-Type-Options` | `nosniff` |

7. Open the static site, sign in, and upload a photo and a video to check that uploads pass through.

### After deploying: check resumes

New Cloudinary accounts can block PDF files. Upload a resume, then open and download it. If that fails, sign in to Cloudinary, go to *Settings > Security*, and turn on *Allow delivery of PDF and ZIP files*.

### After deploying: check visitor addresses

Sign-in limits count visitors by address, and Render's proxies can hide it. Open `/api/health` on the address people will use and compare `address` with [your own address](https://ifconfig.me). If they differ, set `TRUST_PROXY` on the server to `2`, deploy, and check again. Raise it by one until they match, and no further: a number that is too high lets visitors fake their address. With option B, use the static site's address for this check, because requests that go straight to the server pass through fewer proxies.

## Credits

- The typefaces are [Funnel Display and Funnel Sans](https://fonts.google.com/specimen/Funnel+Display), under the SIL Open Font License. The rupee sign is from [Overpass](https://overpassfont.org), under the same license. All are served from this site.
- The bus stop is drawn with [three.js](https://threejs.org), under the MIT License.
- Icons are from [Lucide](https://lucide.dev), under the ISC License.
- All demo pictures, the video and the resumes were made for this project. The companies and people in them are invented.

Questions: vansh.singhal@hotmail.com or [LinkedIn](https://www.linkedin.com/in/vansh-singhal-182939289/)
