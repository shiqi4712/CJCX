-- Apply once on an existing production database.
-- PostgreSQL syntax; MySQL deployments use the equivalent index statement in lib/database.ts.
CREATE INDEX IF NOT EXISTS students_scope_query_idx
  ON students(normalized_name, published, course_line, program_type, created_at);
