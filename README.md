# LearnHub

**LearnHub** is a full-stack online learning and course recommendation platform built with Next.js 15. It combines a hybrid recommender, a searchable course catalog, lesson progress tracking, quizzes, certificates, wishlists, and role-based analytics in one self-contained application.

The project uses Next.js API route handlers and a file-persisted JSON store, so it can run locally without MongoDB, PostgreSQL, Redis, or other external services.

## Screenshots

### Personalized home and recommendations

![LearnHub personalized home page](./screenshots/Screenshot%202026-12-07%20201541.png)

The home page presents recommended courses, difficulty levels, ratings, duration, and pricing.

### Course details

![LearnHub course detail page](./screenshots/Screenshot%202026-12-07%20202202.png)

Students can view course content, enroll, save courses to their wishlist, and discover related recommendations.

### Learning experience

![LearnHub lesson player](./screenshots/Screenshot%202026-12-07%20202240.png)

The lesson player includes a course outline, lesson navigation, takeaways, and lesson-completion controls.

### Student dashboard

![LearnHub student profile](./screenshots/Screenshot%202026-12-07%20202316.png)

The profile dashboard summarizes active courses, completed courses, wishlist items, learning goals, and skill gaps.

## Features

- Hybrid course recommendations using TF-IDF content similarity and enrollment co-occurrence
- Search with typo tolerance and filters for difficulty and skill
- Student, instructor, and admin accounts
- Course enrollment and wishlist support
- Course ratings and reviews
- Sequential lesson player with progress tracking
- Per-course quizzes with pass/fail results
- Completion certificates
- Personalized skill-gap recommendations
- Course-level analytics for instructors and administrators

## Recommendation engine

The recommender is implemented in [`lib/recommender.ts`](./lib/recommender.ts):

1. **Content-based filtering** — creates TF-IDF vectors from course titles, descriptions, tags, and skills, then calculates cosine similarity.
2. **Collaborative filtering** — identifies courses frequently enrolled in by the same users.
3. **Hybrid ranking** — combines content similarity, co-occurrence, and popularity.
4. **Skill-gap matching** — compares the user's skills and goals with skills taught by available courses.

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 15 App Router |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| API | Next.js route handlers |
| Data storage | File-persisted JSON store |
| Icons | Lucide React |

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm run start
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | `student@demo.com` | `demo1234` |
| Instructor | `instructor@demo.com` | `demo1234` |
| Admin | `admin@demo.com` | `demo1234` |

The student account is the best starting point for testing recommendations, enrollment, lessons, quizzes, wishlists, and the profile dashboard.

## Available scripts

```bash
npm run dev      # Start the development server
npm run build    # Create an optimized production build
npm run start    # Run the production build
npm run seed     # Seed the local data store
npm run lint     # Run Next.js lint checks
```

## Project structure

```text
app/
  page.tsx                  # Personalized home page
  catalog/page.tsx          # Course search and filters
  course/[id]/page.tsx      # Course detail and enrollment
  course/[id]/learn/page.tsx # Lesson player and quiz
  profile/page.tsx          # Student learning dashboard
  admin/page.tsx            # Analytics dashboard
  login/page.tsx            # Login and registration
  api/                      # REST-style API route handlers

components/
  AuthProvider.tsx          # Authentication context
  Navbar.tsx                # Main navigation
  CourseCard.tsx            # Reusable course card

lib/
  seed.ts                   # Demo users and course data
  store.ts                  # JSON file persistence
  recommender.ts            # Recommendation engine
  auth.ts                   # Demo authentication helpers
  types.ts                  # Shared TypeScript types

screenshots/                # README screenshots
data/db.json                # Auto-created application data
```

## Data and authentication

- Application data is stored in `data/db.json` and is created automatically on the first write.
- Delete `data/db.json` to reset the application to the seed data.
- Sessions and demo passwords are persisted for local use.
- This authentication implementation is intended for demonstration and development. Replace it with a production-grade identity provider and password-hash implementation before deployment.

## Usage

1. Open the home page or sign in with a demo account.
2. Browse the catalog and filter courses by level or skill.
3. Open a course, enroll, or add it to the wishlist.
4. Complete lessons and mark them as finished.
5. Take course quizzes and earn a certificate after completing the requirements.
6. Visit the profile page to track progress and recommended learning goals.

## Reference

This implementation follows the architecture described in the project specification for a full-stack online learning and course recommendation platform: Next.js frontend, API route modules, and a recommender service consolidated into one runnable application.
