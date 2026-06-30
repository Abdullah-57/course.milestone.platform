# 🎓 Milestone-Based Course Platform

A modern, full-stack learning management system built with **Next.js**, **Tailwind CSS**, and **Supabase**. This platform focuses on **sequential, milestone-based learning**, ensuring students master concepts step-by-step before progressing.

---

## ✨ Key Features

### For Students
- **Public Course Marketplace**: Browse available published courses and enroll with a single click.
- **Student Dashboard**: Track active enrollments and overall course progress.
- **Strict Sequential Milestones**: A beautiful, interactive timeline interface. Milestones are strictly locked and only unlock once the immediately preceding milestone is marked as completed.
- **Rich Markdown Content**: View beautifully formatted course content natively styled for readability (headings, code blocks, lists).

### For Administrators
- **Role-Based Access Control**: Secure admin dashboard protected by Supabase session handling.
- **Course Management**: Create, edit, publish/unpublish, and delete courses. Manage course cover images.
- **Milestone Management**: Full CRUD capabilities for milestones. Order milestones via a numbering system to dictate the sequential learning path. Include rich Markdown content for each lesson.

### Design & Architecture
- **Modern Dark-Mode UI**: Built with Tailwind CSS v4, featuring glassmorphism, smooth micro-animations, and a responsive grid layout.
- **Server Actions**: Secure server-side mutations for enrollment, progress tracking, and admin CRUD operations.
- **Supabase Integration**: Native integration with Supabase Auth and PostgreSQL for real-time state and database management.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Server Components, Server Actions)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [@tailwindcss/typography](https://tailwindcss.com/docs/typography-plugin)
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL, Row Level Security)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Markdown**: [React Markdown](https://github.com/remarkjs/react-markdown)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have Node.js (v18+) and npm installed. You will also need a free [Supabase](https://supabase.com/) account.

### 1. Clone & Install
Clone the repository and install the dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root of the project and add your Supabase project credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup (Supabase)
You will need to set up the following tables in your Supabase SQL Editor:
- `profiles` (id references auth.users, full_name, role ['student', 'admin'])
- `courses` (id, title, description, image_url, is_published)
- `milestones` (id, course_id, title, description, position, content_markdown)
- `enrollments` (id, user_id, course_id)
- `milestone_progress` (id, user_id, milestones_id, is_completed)

*(Note: Ensure Row Level Security (RLS) policies are configured so admins can edit courses and students can only update their own progress).*

### 4. Run the Development Server
Start the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser. The app will automatically redirect to the `/login` page on the first load.

---

## 📂 Project Structure

- `src/app/(auth)/` - Login and registration pages.
- `src/app/admin/` - Secure administrator control panel and CRUD modals.
- `src/app/courses/` - Public-facing course marketplace.
- `src/app/dashboard/` - Authenticated student dashboard and sequential milestone viewer.
- `src/utils/supabase/` - Supabase SSR client configurations.
- `src/types/database.ts` - Strict TypeScript definitions for the database schema.

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

