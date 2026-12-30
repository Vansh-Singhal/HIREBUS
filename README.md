# NextStop

A job site for students and recruiters. Students search jobs, look inside companies, and follow each application from sent to decided. Recruiters show their workplace, post jobs, and review resumes and portfolios in one place.

**Live: [nextstop-production.up.railway.app](https://nextstop-production.up.railway.app)**

Built with MongoDB, Express, React and Node.js. It was called HireBus before.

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
git clone https://github.com/Vansh-Singhal/nextstop.git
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
| `npm run sample` | Adds the sample people, companies and jobs to a new, empty live database, using `.env.production`. It never deletes anything. |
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
  scripts/      sample data and the migration
  tests/        API tests
frontend/src/
  components/ui/      buttons, fields, dialogs and other building blocks
  components/media/   galleries, uploads, resume preview
  components/shared/  header, job rows, bus stop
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

## Put it online for free

[DEPLOY.md](DEPLOY.md) has every step: the keys, Railway, the first jobs, and moving over from HireBus.

## Credits

- The typefaces are [Funnel Display and Funnel Sans](https://fonts.google.com/specimen/Funnel+Display), under the SIL Open Font License. The rupee sign is from [Overpass](https://overpassfont.org), under the same license. All are served from this site.
- The bus stop is drawn with [three.js](https://threejs.org), under the MIT License.
- Icons are from [Lucide](https://lucide.dev), under the ISC License.
- The companies, jobs and people on the live site are sample data. All of them are invented, and the portraits are generated. The photographs are credited in [CREDITS.md](backend/scripts/media/live/CREDITS.md).
- The pictures, the video and the resumes used in development were made for this project.

Questions: vansh.singhal@hotmail.com or [LinkedIn](https://www.linkedin.com/in/vansh-singhal-182939289/)
