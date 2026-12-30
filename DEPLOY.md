# Put NextStop online, and retire HireBus

It takes about 30 minutes and costs nothing. Don't add a payment card anywhere, so nothing can ever be billed.

| Part | Where it runs | Free plan |
| --- | --- | --- |
| Website and API, together | [Railway](https://railway.com) | $5 of use a month. If it runs out, the site stops until the next month. |
| Data | [MongoDB Atlas](https://cloud.mongodb.com) | 512 MB |
| Photos, videos, resumes | [Cloudinary](https://console.cloudinary.com) | A monthly allowance |

HireBus stays online until step 7, so nothing is lost if you stop halfway.

## Which keys do I need?

You create **one** new thing: a database password. Everything else is already in the file `.env.production`, in the project folder on your computer. Git ignores that file, so it never reaches GitHub.

| Name | New? | What to do |
| --- | --- | --- |
| `MONGODB_URI` | **Yes, you make it** | Make a new database password and put it into the address (step 1) |
| `JWT_KEY` | Yes, already made | Nothing. It is a new random key, used only by the live site. |
| `CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | No | Nothing. NextStop already has its own key. |
| `DB_NAME`, `CLOUDINARY_FOLDER` | No | Nothing. Both are `nextstop`, which keeps live data apart from your test data. |
| `NODE_ENV`, `TRUST_PROXY` | No | Nothing. `TRUST_PROXY` is `2` on Railway. |
| `PORT` | No | Leave it out. Railway sets it. |

Never put a key in the code, a commit, a screenshot or a chat.

## 1. Make a new database password

1. Open [Atlas](https://cloud.mongodb.com) and choose the **NextStop** project.
2. Go to **Database Access**, find the NextStop user, and choose **Edit**, then **Edit Password**.
3. Choose **Autogenerate Secure Password**, copy it, and choose **Update User**.
4. Open `.env.production`. In `MONGODB_URI`, replace only the old password. It comes after the user name and its `:`, and ends right before the `@`. Keep the `:` and the `@`.
5. Do the same in `.env`, or the app stops working on your own computer.
6. Go to **Network Access**. If `0.0.0.0/0` isn't in the list, choose **Add IP Address**, then **Allow Access from Anywhere**. Railway's free plan has no fixed address, so this is needed. The password is what protects the data, so keep it long and private.

## 2. Rename the repository

1. On GitHub, open the repository and go to **Settings**.
2. Under **General**, change **Repository name** from `HIREBUS` to `nextstop`, and choose **Rename**.
3. Further down, under **Default branch**, switch from `main` to `production`. Visitors then see NextStop first. The old code stays in `main`.
4. On the repository's front page, choose the gear next to **About** and update the description. Something like: *A job site for students and recruiters, built with MongoDB, Express, React and Node.js.*
5. On your computer, in the project folder, run:

   ```powershell
   git remote set-url origin https://github.com/Vansh-Singhal/nextstop.git
   ```

GitHub sends old links to the new name, for as long as you don't create another repository called `HIREBUS`.

**Don't merge `production` into `main` before step 7.** Render may publish `main` by itself, and would then run NextStop on the old HireBus data.

## 3. Create the app on Railway

1. Sign in at [railway.com](https://railway.com) with GitHub.
2. Choose **New Project**, then **Deploy from GitHub repo**. Give Railway access to only the `nextstop` repository, and choose it.
3. The first deployment can fail, because the keys aren't there yet. That is fine.
4. Open the service, then **Settings**, and check:

   | Setting | Value |
   | --- | --- |
   | Branch | `production` |
   | Root directory | Empty |
   | Build command | `npm run build` |
   | Start command | `npm run start` |
   | Healthcheck path | `/api/health` |

## 4. Paste the keys

1. In the service, open **Variables**, then **Raw Editor**.
2. Open `.env.production` on your computer, copy all of it, and paste it in.
3. Save, then choose **Deploy**.

If Railway suggests variables it found in `.env.example`, ignore them. Those are only examples.

## 5. Get the address

1. In **Settings**, under **Networking**, choose **Generate Domain**. You can change the first part, for example to `nextstop`, if nobody has it.
2. Open the address. You should see the bus stop.

## 6. Check that it works

- [ ] The home page shows the sample jobs. If there are none, run `npm run sample` once in the project folder.
- [ ] You can sign up, sign in, and sign out.
- [ ] You can add a photo and a PDF resume, then open the resume. If the PDF is blocked, go to Cloudinary, **Settings**, **Security**, and turn on **Allow delivery of PDF and ZIP files**.
- [ ] Open `/api/health` on your new address, and compare `address` with [your own address](https://ifconfig.me). They should match when `TRUST_PROXY` is `2`. If they ever differ, change it in Railway by one at a time until they match, and no further. The sign-in limits count visitors by this address.

To see the site as a recruiter or a student, sign in as `rohan.deshpande@nextstop.example` or `rahul.verma@nextstop.example`. [liveData.js](backend/scripts/liveData.js) lists the others. The password of every sample account is `DEMO_PASSWORD` in your `.env`. Keep it private: a recruiter's account sees the details of everyone who applies to their jobs.

## 7. Retire HireBus

Do this once step 6 is all ticked.

1. In [Render](https://dashboard.render.com), open the HireBus service, go to **Settings**, and choose **Suspend Web Service**. The old address stops working, and you can still turn it back on.
2. On GitHub, next to **About**, change the website to your new address.
3. After a few weeks without missing it, delete the service in Render.

The accounts and jobs in HireBus **don't move** to NextStop. They stay in the old database, which these steps don't touch. Before you ever delete that database, make a backup, because deleting can't be undone.

Leave the old Cloudinary key alone if any other project of yours uses it.

## 8. After 30 days

Railway starts you on a trial. When it ends, or its $5 is used up, **the site stops**. Open Railway's **Plans** page, choose **Free**, and deploy again. You do this once.

After that, look at **Usage** in Railway now and then. It should stay well under $5 a month.

## Later changes

Every push to `production` goes live by itself. If a new version is broken, open **Deployments** in Railway and choose **Rollback** on an earlier one. The free plan keeps the previous version for 24 hours.

## If something goes wrong

Open the deployment in Railway and read its logs.

| What you see | What to do |
| --- | --- |
| `Missing environment variables` | Paste the keys again (step 4) |
| `bad auth` or `Authentication failed` | The password in `MONGODB_URI` is wrong (step 1) |
| `Could not connect to any servers` or a timeout | Allow access from anywhere in Atlas (step 1) |
| Pages open, but uploads fail | Check the three Cloudinary values |
| The site has stopped | The trial has ended (step 8), or the $5 is used up |

## If you want the old HireBus data instead

`npm run migrate` prepares the old database for this version. It **deletes** double applications, so make a backup first with [mongodump](https://www.mongodb.com/docs/database-tools/mongodump/). Then, in PowerShell:

```powershell
$env:MONGODB_URI = "<the old HireBus address>"
$env:DB_NAME = "<the old database name, often test>"
npm run migrate
```

This only shows what would change. Check that the first line names the right database, then run `npm run migrate -- --apply`. Close that window afterwards. On Railway, use the same `MONGODB_URI` and `DB_NAME`, and don't run `npm run demo`.
