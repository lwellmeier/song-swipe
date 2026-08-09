# Database Migration Instructions

## Adding limit and market columns to filter_preferences

If you already have the `filter_preferences` table in your Supabase project, you need to run a migration to add the new columns.

### Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor**
3. Copy and paste the contents of `supabase/migrations/add_limit_market_to_filters.sql`
4. Click **Run** to execute the migration

### Option 2: Using Supabase CLI

```bash
# Make sure you're logged in
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Run the migration
supabase db push
```

### What These Columns Do

- **`limit`**: Controls how many tracks to load per request (10-50)
  - Default: 30
  - Gives users control over batch size for better performance/variety tradeoff

- **`market`**: Spotify market/region code for availability and charts
  - Default: 'US'
  - Options: US, GB, CA, AU, DE, FR, ES, IT, NL, SE, NO, DK, FI, BR, MX, AR, CL, JP, KR, IN, PL, PT, IE, NZ
  - Affects: Track availability, regional chart relevance, local artist discovery

### New Features in UI

After migration, users will see two new controls in the **Filter modal**:

1. **Tracks to Load** slider (10-50, step 5)
2. **Market/Region** dropdown (24 countries)

These settings are:
- Applied immediately when filters are applied
- Saved to user preferences in Supabase
- Used by both discovery and "For Me" endpoints
