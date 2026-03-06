

# Fix Team Members Page

## Problem
The team members page shows "No team members" and throws `permission denied for table users` because an RLS policy on the `admin_team_members` table directly queries `auth.users` (a reserved schema table). Even though the admin's own policy passes, Postgres still evaluates the subquery in the second policy and fails.

Additionally, error messages throughout the page are vague and unhelpful.

## Solution

### 1. Fix the RLS policy (database migration)
Replace the "Team members can view their own record" policy. Instead of querying `auth.users` directly, use `auth.jwt() ->> 'email'` which extracts the email from the JWT token without touching the reserved auth schema.

**Before:**
```sql
lower(email) = lower((SELECT users.email FROM auth.users WHERE users.id = auth.uid()))
```

**After:**
```sql
lower(email) = lower(auth.jwt() ->> 'email')
```

### 2. Improve error messages in TeamMembers.tsx
- OTP verification failure: Show "Incorrect code. Please check and try again." instead of generic error
- No account found: Show "No account found with that email. They need to sign up first."
- Missing permissions: "Please select at least one permission before continuing"
- Network/server errors: Show the actual error message from the backend
- Remove member confirmation: clearer feedback
- Permission update: toast feedback on success/failure

### 3. No other code changes needed
The existing code already supports:
- Toggling permissions (handleTogglePermission)
- Removing members (handleRemoveMember)
- Requiring an existing account (checked in verify-admin-otp edge function)
- Team members accessing /admin with filtered navigation (handled in AdminLayout + useAdmin)

## Technical Details

### Files to modify:
- **Database migration**: Drop and recreate the team member self-view RLS policy
- **src/pages/admin/TeamMembers.tsx**: Improve all error/success toast messages to be human-readable

