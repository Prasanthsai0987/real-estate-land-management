# Soma Sai Gardens - Land Management (prototype)

React (Vite + Tailwind + Axios + React Router) frontend, Spring Boot 3 / Java 17 / JPA backend, TiDB Cloud Starter database.

```
somasai-land/
  backend/    Spring Boot (controller, service, repository, entity, dto, exception, config)
  frontend/   React app (public site at /, admin at /admin)
```

## SECURITY WARNING (read first)

This is a prototype with NO authentication. The `/admin` page and every write API
(POST / PUT / PATCH / DELETE, and the enquiries and history lists that hold customer
phone numbers) are open to anyone who knows the URL. Do not use it for real customers or
real business data until you add authentication and restrict the write APIs.

## KNOWN CONFLICT: Render and Java

Render's native runtimes are Node, Bun, Python, Ruby, Go, Rust and Elixir. There is no
native Java runtime, and Render's own docs say a JVM app needs Docker. Your rules forbid
Docker, so I did NOT create a Dockerfile and the backend cannot be deployed to Render
under those rules. Choose one:

1. Allow one Dockerfile just for Render (the code needs no other change). Put this in `backend/Dockerfile`:
   ```
   FROM maven:3.9-eclipse-temurin-17 AS build
   WORKDIR /app
   COPY . .
   RUN mvn clean package -DskipTests
   FROM eclipse-temurin:17-jre
   COPY --from=build /app/target/app.jar /app.jar
   CMD ["java","-jar","/app.jar"]
   ```
   Then on Render: New > Web Service > repo > Root Directory `backend` > Language `Docker` > Instance Type `Free`.
2. Host the backend on another service that runs Java without Docker. Build with `mvn clean package -DskipTests`,
   start with `java -jar target/app.jar`. Check that service's current free-tier terms yourself.

The backend reads `PORT` and binds to `0.0.0.0`, so either option works. The code was written to be
standard Spring Boot, but I could not compile or run the Java side in my environment, so expect to fix a typo
or two on first build. The React app was built successfully.

## Windows setup (one time)

Install: Node.js LTS, JDK 17 (Temurin), Maven 3.9 (add `bin` to PATH), Git, VS Code (optional).
Check in PowerShell: `node -v`, `java -version`, `mvn -v`, `git --version`.

## 1. Database: TiDB Cloud Starter

1. Sign up at tidbcloud.com, create a **Starter** cluster (free). Do not add a payment method; set the spend limit to 0 if asked.
2. Open the cluster > **Connect** > choose **General / Public**. Note: Host, Port (4000), User (looks like `abc123.root`), and create a Password.
3. Database name: use `test`, or run `CREATE DATABASE somasai;` in the SQL editor and use `somasai`.

Tables are created automatically on first start. The Soma Sai Gardens project and 15 sample plots (79 to 65) are inserted when the database is empty.

## 2. Run locally

Backend (PowerShell, in `backend`):
```
$env:DB_HOST="gateway01.xxxx.prod.aws.tidbcloud.com"
$env:DB_PORT="4000"
$env:DB_NAME="test"
$env:DB_USER="abc123.root"
$env:DB_PASSWORD="your-password"
mvn spring-boot:run
```
Check http://localhost:8080/api/projects returns JSON.

Frontend (new PowerShell, in `frontend`):
```
copy .env.example .env
npm install
npm run dev
```
Open http://localhost:5173 and http://localhost:5173/admin.

## 3. GitHub

```
cd somasai-land
git init
git add .
git commit -m "first version"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/somasai-land.git
git push -u origin main
```

## 4. Backend deployment (see the Render conflict above)

Environment variables to set on the host:

| Name | Value |
|---|---|
| DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD | from TiDB Connect dialog |
| CORS_ORIGINS | your Vercel URL, e.g. `https://somasai-land.vercel.app` (comma separate for several) |
| PORT | set automatically by Render |

Free instances sleep when idle; the first request can take about a minute. The app shows a notice about this.

## 5. Frontend on Vercel

1. vercel.com > Add New > Project > import the GitHub repo.
2. **Root Directory:** `frontend`. Framework preset: Vite (auto). Build `npm run build`, output `dist`.
3. Environment Variables: `VITE_API_URL` = your backend URL with no trailing slash.
4. Deploy. Then put the Vercel URL into `CORS_ORIGINS` on the backend and redeploy it.

`frontend/vercel.json` makes direct links like `/admin` work.

## Using the app

- **Public `/`**: published projects; open one to see the colored plan (green available, amber booked, red sold), plot table, Google Map, enquiry form.
- **Admin `/admin`**: Projects (add/edit/publish), Plots (add, edit size, inline price, inline status, delete), Map layout (drag boxes on the plan, resize with numbers, place unplaced plots), Enquiries, History (every status and price change is saved).

## Placing the remaining plots

The seed only places plots 65 to 79. To add the rest (1 to 101): Admin > Plots > add each plot with its size from the plan,
then Admin > Map layout > click its number under "Plots not on the map" and drag it onto the right lot.
Seeded sizes (36 x 36 ft), prices and statuses are SAMPLE values; replace them with real figures.

## Layout image and location

The plan is `frontend/public/layouts/soma-sai-gardens.png`. For another project, put an image in that folder
(or use any image URL) and enter its path in the project form. The map uses 14.3844 N, 79.7331 E (Podalakur).
Verify the pin against the actual site before publishing.

## API summary

Public: `GET /api/projects`, `GET /api/projects/{id}`, `GET /api/projects/{id}/plots`, `POST /api/enquiries`
Open admin (no auth): `GET /api/admin/projects`, `GET /api/admin/projects/{id}/plots`, `POST|PUT /api/projects`,
`POST /api/plots`, `PUT|DELETE /api/plots/{id}`, `PATCH /api/plots/{id}/status|price|position`, `GET /api/enquiries`, `GET /api/sales`

Errors are returned as `{ "message": "..." }` with 400 (validation), 404, 409 or 500.
Nothing is stored on the server's disk; all data lives in TiDB.
