# Security policy

## Reporting a vulnerability

Use the repository's GitHub Security tab to report a vulnerability privately if private reporting is available. Avoid posting credentials, exploit details or customer documents in public issues.

If private reporting is unavailable, contact the repository maintainer through a private channel listed on their GitHub profile before sharing details.

## Deployment guidance

- Keep Gemini and Supabase service-role keys on the server.
- Review Supabase row-level security policies and storage access before using real company data.
- Use synthetic documents for demonstrations and testing.
- Rotate any exposed credentials immediately.
