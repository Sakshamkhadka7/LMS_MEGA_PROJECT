# LMS_MEGA_PROJECT technical handover

## 1. Project overview

SoftTraining LMS is a five-application learning and institute-management system. It serves visitors, students, instructors, and administrators. Visitors can browse courses, blogs, jobs, reviews, and institute information; registered students can order courses, learn from lectures, submit assignments, track progress, and view certificates; instructors manage their own teaching content; administrators manage users, content, finance, jobs, blogs, contacts, reviews, and certificates.

The project solves the need for one API and database to support a public training website and separate role-focused portals.

## 2. Technology stack

| Area | Actual technology | Purpose |
|---|---|---|
| All clients | React 19, React Router 7, Vite 8, JavaScript | Component UI, client routing, and fast local builds |
| Styling | Tailwind CSS 4 and local CSS | Responsive utility styling and small global rules |
| Public site | React Icons/Lucide, Toastify, Swiper, Framer Motion | Icons, messages, review carousel, and remaining page effects |
| Portals | React Icons; Recharts in student/instructor; MUI/Ant Design in instructor | Dashboard controls and charts |
| API | Node.js, Express 5 | HTTP routes and business logic |
| Database | MongoDB with Mongoose 9 | Document storage, schemas, relationships, and indexes |
| Auth | JSON Web Tokens in HTTP-only cookies, bcryptjs | Login sessions and password hashing |
| Files | Multer and Cloudinary | Images, videos, resumes, assignments, and resources |
| Payments | eSewa signing/verification utility | Course order payment flow |

No Redux, Graphify, Watchdog, Redis, or microservices are used.

## 3. System architecture

All four Vite clients call the same Express API through `VITE_API_URL`. The API validates cookie JWTs, applies role checks in controllers, accesses MongoDB through Mongoose, and sends files to Cloudinary. Browser requests include cookies for protected endpoints.

```mermaid
flowchart LR
  Public[Public website] -->|REST| API[Express API]
  Admin[Admin dashboard] -->|REST + auth cookie| API
  Instructor[Instructor portal] -->|REST + auth cookie| API
  Student[Student portal] -->|REST + auth cookie| API
  API --> Mongo[(MongoDB)]
  API --> Cloudinary[Cloudinary media]
  API --> Esewa[eSewa payment service]
```

## 4. Folder and file structure

```text
LMS_MEGA_PROJECT/
├── LMS.md
├── frontend/             public React site
│   ├── src/components/   header, footer, routes, loading UI
│   ├── src/context/      current-user and cart state
│   ├── src/pages/        public pages and payment result pages
│   └── src/utils/        image URLs and cached public fetching
├── backend/
│   ├── index.js          Express composition and server startup
│   ├── src/config/       environment, MongoDB, Cloudinary, origins
│   ├── src/controllers/  business logic grouped by module
│   ├── src/middleware/   auth, upload, rate limit, origin and errors
│   ├── src/models/       Mongoose schemas
│   ├── src/routes/       endpoint definitions
│   └── src/utils/        response/error, async, Cloudinary and eSewa helpers
├── admin/src/            admin routes, provider, layout and management pages
├── instructorPortal/src/ instructor routes, provider and teaching pages
└── studentPortal/src/    student routes, provider and learning pages
```

Generated `dist`, dependencies, lock files, bundle reports, media, and Git internals are not part of this structure.

## 5. User roles and permissions

- **Visitor:** public courses, blogs, jobs, reviews, instructors, contact submission, registration, and login.
- **Student:** own orders/enrollment, lectures for enrolled courses, assignment submission, own progress/resources/certificates, job applications, reviews, and demos.
- **Instructor:** own course/lecture/assignment/resource management, students enrolled in owned courses, submission feedback, and owned-course progress.
- **Admin:** user activation/instructor creation, all course/content management, orders, blogs, jobs/applications, contacts, certificates, and other admin-only actions.

`authMiddleware.js` verifies the access-token cookie and active account. Controllers perform the decisive role and ownership checks; client protected routes improve UX but are not the security boundary.

## 6. Functional modules

| Module | Status | Notes |
|---|---|---|
| Authentication | Implemented | Registration, role-aware login, profile lookup, logout, JWT cookies |
| Courses/enrollment | Implemented | CRUD/soft deletion, paid-order requirement, student enrollment |
| Lectures | Implemented | Cloudinary video upload, ordered course lectures, owner restrictions |
| Student management | Implemented | Admin directory/activation; instructor sees students in owned courses |
| Instructor functions | Implemented | Course, lecture, assignment, resource and progress pages |
| Assignments/submissions | Implemented | Upload, list, delete, submit, review, feedback and score |
| Video progress | Implemented | Per-student/course/lecture watched and completed state |
| Resources | Implemented | Course file/link creation, listing, and deletion |
| Certificates | Implemented | Admin issue; requires enrollment and assignment score at least 90 |
| Blogs | Implemented | Admin CRUD and public list/detail; publish flag exists but is not yet enforced publicly |
| Jobs/applications | Implemented | Job CRUD, resume upload, own/all applications, accept/reject |
| Reviews | Implemented | Create and public course/all review reads |
| Orders/payments | Implemented | Cart order, pending orders, eSewa update/regeneration, enrollment |
| Contact/demo | Implemented | Public rate-limited contact; authenticated demo booking and admin reads |

## 7. Database documentation

- `Student`: identity, hashed password, role, avatar, active state, enrollments, legacy progress/certificate arrays, refresh token. Email is unique.
- `Course`: course details, instructor (`Student`), price, thumbnail, lecture totals, publish/deleted flags.
- `Lecture`: course, video metadata, order, creator, preview/deleted flags.
- `Assignment`: course, creator (`Student`), deadline and optional file.
- `AssignmentSubmission`: assignment, course, student, uploaded answer, review status, feedback, score.
- `VideoProgress`: student + course + lecture watched/completed record; the triple is unique.
- `Resources`: course, title, uploaded file/link, uploader.
- `Order`: user, course items, payment state and eSewa transaction/reference amounts.
- `Certificate`: student, course, title, description, signature and issue date.
- `Blog`, `Job`, `Application`, `Review`, `Contact`, `Demo`: their corresponding public/admin records.

ObjectId `ref` fields provide relationships. Public list reads use projections and lean objects. Indexes cover active course lists, instructor courses, ordered lectures, order/payment lookup, course reviews, and video progress.

## 8. API documentation

All paths start with `/api/v1`. “Auth” means a valid access cookie. Role details below reflect controller enforcement.

| Method | Endpoint | Purpose | Auth / roles |
|---|---|---|---|
| POST | `/student/register` | Create student | Public, rate limited |
| POST | `/student/login` | Sign in | Public, rate limited |
| GET | `/student/logout`, `/student/getMe` | End/read session | Auth, any |
| GET | `/student/getAllUsers` | Relevant users | Instructor/Admin |
| GET | `/student/getStudents` | Student directory | Admin |
| GET | `/student/getInstructor` | Public instructors | Public |
| PATCH | `/student/deleteUser/:id`, `/student/activate/:id` | Deactivate/activate | Admin |
| POST | `/student/addInstructor` | Add instructor | Admin |
| GET | `/course/getAllCourses`, `/course/getCourse?id=` | List/read courses | Public |
| POST | `/course/createCourse` | Create course | Instructor/Admin |
| PUT/DELETE | `/course/updateCourse/:id`, `/course/deleteCourse/:id` | Update/soft-delete | Owner instructor/Admin |
| GET | `/course/getInstructorCourse`, `/course/getInstructorLectures` | Instructor content | Instructor |
| GET | `/course/getMyCourses` | Enrolled courses | Student |
| POST | `/course/enrolledCourse/:courseId` | Enroll after payment | Student |
| POST | `/course/add-lecture/:courseId` | Add lecture | Owner instructor/Admin |
| GET | `/course/course/:courseId/lectures` | Course and lectures | Enrolled student/owner/Admin |
| PUT/DELETE | `/course/updateLecture/:lectureId`, `/course/lecture/:lectureId` | Edit/delete lecture | Owner instructor/Admin |
| POST | `/assignment/createAssignment/:id` | Create assignment | Instructor owner |
| GET | `/assignment/getCourse/:id` | Course assignments | Auth/enrollment rules |
| GET | `/assignment/getInstructorAssignment` | Instructor assignments | Instructor |
| POST | `/assignment/assignmentSubmission/:id` | Submit work | Student |
| GET | `/assignment/getSubmittedAssigment` | Own submissions | Student |
| DELETE | `/assignment/deleteAssignment/:id` | Delete assignment | Owner instructor |
| GET/POST | `/assignment/submittedInstructor`, `/assignment/instructorFeedBack/:id` | Review/feedback | Instructor |
| GET | `/progress/my/:courseId` | Own assignment progress | Student |
| GET | `/progress/getStudentProgress/:courseId/:studentId` | Assignment progress | Self/owner/Admin |
| POST | `/progress/video/progress` | Save video progress | Student |
| GET | `/progress/student-video-progress/:courseId/:studentId` | Video progress | Self/owner/Admin |
| POST/GET/DELETE | `/resources/createResource`, `/resources/getResources/:courseId`, `/resources/deleteResources/:resourcesId` | Resource lifecycle | Auth; controller role/ownership rules |
| POST | `/certificate/createCertificate/:studentId/:courseId` | Issue certificate | Admin |
| GET | `/certificate/getCertificate` | Own certificates | Student |
| GET | `/certificate/getAllCertificate` | All certificates | Admin |
| POST/PUT/DELETE | `/blog/createBlog`, `/blog/updateBlog/:blogId`, `/blog/deleteBlog/:blogId` | Blog CRUD | Admin |
| GET | `/blog/getBlog` | List blogs | Public |
| POST/GET | `/review/createReview`, `/review/getReviewByCourse/:courseId` | Create/read review | Auth / public read |
| GET | `/review/getAllReview` | Latest reviews | Public |
| POST/GET/PUT | `/order/createOrder`, `/order/getMyOrder`, `/order/updateOrder/:transactionUuid` | Own payment workflow | Student/auth |
| GET | `/order/myPendingOrder` | Pending order | Student/auth |
| GET | `/order/getAllOrders` | All orders | Admin |
| PUT | `/order/regenerateTransaction/:orderId` | Regenerate payment transaction | Owner/auth |
| POST/GET/PUT/DELETE | `/job/createJob`, `/job/getJob`, `/job/updateJobs/:jobId`, `/job/deleteJob/:jobId` | Job lifecycle | Public read; Admin writes |
| POST | `/job/jobApply/:jobId` | Apply with resume | Auth |
| GET | `/job/getMyApplication`, `/job/getAllApplication` | Own/all applications | Auth / Admin all |
| PATCH | `/job/acceptApplication/:applicantId`, `/job/rejectApplication/:applicantId` | Decide application | Admin |
| POST/GET | `/demo/bookDemo`, `/demo/getAvailableSLot/:id` | Book/check demo | Auth; booking rate limited |
| GET | `/demo/getAllDemo` | All demos | Admin |
| POST/GET | `/contact/createContact`, `/contact/getContact` | Submit/list messages | Public rate-limited / Admin |

## 9. Authentication workflow

Registration hashes the password in a Mongoose pre-save hook. Login optionally checks the requested role, compares bcrypt hashes, signs access/refresh JWTs, stores the refresh token, and returns HTTP-only, secure, `SameSite=None` cookies. Protected requests use `credentials: "include"`. Middleware verifies the HS256 access token, loads the active user without password/token fields, and attaches it as `req.user`. Logout clears stored and browser tokens. There is currently no refresh-token endpoint, so an expired access token requires login again.

## 10. Important workflows

1. **Enrollment:** student adds course → creates order → completes eSewa flow → API marks order `COMPLETE` → enrollment endpoint confirms that paid order → course ID is added to the student.
2. **Learning:** enrolled student requests course lectures → authorization checks enrollment → video is served by Cloudinary → progress endpoint upserts watched/completed state.
3. **Assignments:** instructor creates for owned course → student reads and uploads submission → instructor reviews, scores, and adds feedback → progress combines assignments with submissions.
4. **Certificate:** admin selects student/course → API verifies enrollment and a score of at least 90 → certificate is created → student views it in the portal.

## 11. Local development setup

Prerequisites: current Node.js/npm, MongoDB connection, Cloudinary account, and eSewa configuration supported by the existing utility.

1. In each of `backend`, `frontend`, `admin`, `instructorPortal`, and `studentPortal`, run `npm install`.
2. Add the environment files described below.
3. Start the API with `npm run dev` (or `npm start`) in `backend`.
4. Start each client with `npm run dev` in its folder. Default configured local origins are ports 5173–5176.
5. Production checks are `npm run build` and `npm run lint` for each client; backend tests use `npm test`.

## 12. Environment variables

Never commit real values.

```dotenv
# frontend/.env, admin/.env, instructorPortal/.env, studentPortal/.env
VITE_API_URL=https://your-api.example.com

# backend/.env
PORT=3001
MONGO_URI=mongodb+srv://USER:PASSWORD@HOST/DATABASE
ACCESS_TOKEN=replace-with-long-random-secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN=replace-with-another-long-random-secret
REFRESH_TOKEN_EXPIRY=7d
CLOUD_NAME=your-cloud-name
CLOUD_API=your-cloudinary-api-key
CLOUD_SECRET_KEY=your-cloudinary-secret
```

The eSewa utility currently contains integration settings in source; move deploy-specific secrets/configuration to environment variables before a real production payment launch.

## 13. Deployment guide

Verified: all four clients include a Vercel rewrite to `index.html` for SPA routes. Configure each Vercel project root to its application directory, build command `npm run build`, output `dist`, and `VITE_API_URL` to the deployed API. The CORS allowlist in `portalOrigins.js` contains the current public/admin/instructor/student Vercel domains.

The repository has no backend platform manifest, so its host cannot be verified from source. Deploy `backend` to a persistent Node-compatible service, set the backend environment variables, run `npm start`, and allow the required origin. A sleeping/free-tier host can cold-start; client changes cannot remove that server wake-up delay.

## 14. Known issues and limitations

- No automated browser/end-to-end suite and only the eSewa utility has backend tests.
- Access tokens cannot currently be refreshed automatically.
- Course/blog `isPublished` flags exist but public list endpoints do not filter them because current admin/instructor screens share those endpoints; separate admin/public endpoints are recommended.
- Pagination is not yet present for admin lists. Public review results are capped at 12; course/blog volume is presently small.
- Remaining pages still use Framer Motion and the homepage review carousel loads Swiper. They are route/lazy chunks, but a later design pass can replace remaining simple effects and remove those packages.
- The unused 7.9 MB `frontend/public/lmsvideo.mp4` remains in the repository for recovery but is no longer requested by the landing page.
- Empty certificate responses use 404 and some older controller messages/status codes are inconsistent.
- Live authenticated CRUD/payment testing requires safe test accounts and payment credentials and was not performed in this source-only pass.

## 15. Maintenance guide

Keep route → middleware → controller → model flow. Add fields to the relevant schema, validate input in the controller, project only needed response fields, and add an index only for a measured/common query. Add routes in the matching router and mount a new module in `backend/index.js`. Enforce roles/ownership in the API, not only the UI. Use `credentials: "include"` for protected browser calls. Upload through the existing Multer/Cloudinary helpers. For failures, check client `VITE_API_URL`, CORS origins, cookie settings, MongoDB connectivity, API JSON response, and Cloudinary limits in that order.

## 16. Changes made in this task

- Unified the public frontend around the `#24658B` theme with shared CSS variables, consistent surfaces, forms, cards and buttons. Added reusable content skeletons for genuine fetch states, removed excessive public-page Framer Motion effects, added reduced-motion-safe floating cards to Home/About, and refreshed the footer and asynchronous Blog/Job/Profile/Cart experiences.

- Redesigned the public homepage hero with an asymmetric navy/blue education layout, highlighted headline, course CTA, verified institute statistics, a genuine learner quote, and a locally stored transparent student cutout. The hero uses short CSS opacity/transform entrances, responsive stacking, and no API-dependent rendering.

- Replaced the immediate 7.9 MB autoplay landing video with a small optimized existing hero image.
- Replaced the hero stagger sequence with a 350 ms CSS transform/opacity entrance and added reduced-motion support.
- Added an in-memory public request cache that de-duplicates concurrent fetches.
- Rebuilt the course listing with visible static structure, skeletons, error/empty states, accessible filters, lighter hover effects, optimized images, and safer sorting/null handling.
- Added public API projections, lean reads, sorting, review limits, browser/CDN cache headers, and empty-array behavior.
- Added indexes for actual course, lecture, order, review, and video-progress query patterns.
- Corrected invalid Mongoose refs (`Courses` → `Course`, `User` → `Student`).
- Corrected the hardcoded localhost URL in `FutureNeed.jsx`.
- Prevented the bundle visualizer from opening a browser during builds.
- Improved Admin/Instructor/Student shell consistency, responsive admin overlay, semantic logout buttons, role label, avatar alternatives, focus styles, and shared colors.

### Verification record

- Frontend, Admin, and Student production builds pass.
- Backend syntax checks pass and all 7 eSewa tests pass.
- Instructor build could not run in the current workspace because its local executable installation is incomplete and the shared esbuild process is denied access above the workspace.
- Existing lint debt remains across all clients (legacy unused React imports, context fast-refresh warnings, and the React 19 `set-state-in-effect` rule). The changed course/hero/API code builds successfully; lint was not falsely reported as passing.
- Public deployed baseline on 2026-12-22: HTML TTFB 0.355 s, course API 0.950 s/4,805 bytes, review API 0.593 s/2,839 bytes during a warm sample. Post-change network timings require deployment; source/build improvements were verified locally.
