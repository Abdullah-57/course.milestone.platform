/**
 * Database type definitions mapping to the Postgres schema from instructions.md.
 * Enforces strict typing across all Supabase queries and component props.
 */

/** Course — Maps to: courses(id, title, description, image_url, is_published, created_at) */
export interface Course {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  is_published: boolean;
  created_at: string;
}

/**
 * Milestone — Maps to: milestones(id, course_id, title, description, position, content_markdown, created_at)
 * Business rule: Ordered by `position` within a course. Students unlock sequentially.
 */
export interface Milestone {
  id: string;
  course_id: string;
  title: string;
  description: string;
  position: number;
  content_markdown: string;
  created_at: string;
}

/** Profile — Maps to: profiles(id [FK→auth.users], full_name, role ['student','admin']) */
export interface Profile {
  id: string;
  full_name: string;
  role: "student" | "admin";
}

/** Enrollment — Maps to: enrollments(id, user_id, course_id, enrolled_at) */
export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  enrolled_at: string;
}

/** MilestoneProgress — Maps to: milestone_progress(id, user_id, milestones_id, is_completed, completed_at) */
export interface MilestoneProgress {
  id: string;
  user_id: string;
  milestones_id: string;
  is_completed: boolean;
  completed_at: string | null;
}
