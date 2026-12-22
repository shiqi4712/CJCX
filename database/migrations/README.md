# Database migrations

Run migration files once during deployment, before restarting the application.

The application still keeps its compatibility checks for older installations, but new indexes should be applied during deployment instead of waiting for the first user request. Back up the production database before applying a migration.
