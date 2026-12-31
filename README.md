# مرجع الخدمة المدنية · Civil Service Reference

A bilingual (Arabic and English) site for civil service decisions, laws and circulars. **All data is made up.**

Copy `.env.example` to `.env.local` and fill in the Supabase address and publishable key. Then:

```
npm install
npm run dev
```

Open http://localhost:3000.

## Database setup

For a new Supabase project:

1. In the SQL Editor, run the files in `supabase/migrations` one by one, in the order of their names. They make the tables, access rules, functions and storage buckets.
2. Run `supabase/seed.sql` once. It adds the made-up documents, topics and job titles.
3. Turn off "Confirm email" under Authentication > Sign In / Providers.
4. Create an account on the sign-up page of the site. Then make it the first admin in the SQL Editor, with its own email:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

After that, admins give the role to others on the Users screen. When the database changes, add a new file to `supabase/migrations` and leave the old ones as they are.

## Checks and structure

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

- `app/[lang]` screens, one address per language
- `components` small reusable parts
- Every page needs a signed-in user. `proxy.ts` sends signed-out visitors to the sign-in page, and each page checks again with `requireProfile`
- Accounts use Supabase Auth with email and password. "Confirm email" must be off in Supabase, under Authentication > Sign In / Providers
- `profiles` holds each user's name, department and phone number. `departments` holds the list to choose from
- Two roles: `user` and `admin`, in `profiles.role`. Admins manage documents, users, topics, job titles and departments under `/manage`, which also shows a dashboard. Its numbers come from `lib/dashboard.ts`. The database enforces this, and always keeps at least one active admin
- `profiles.status`: `active`, `frozen` (reads only) or `suspended` (cannot sign in)
- Make accounts on the sign-up page. Supabase refuses accounts without a name, department and phone number
- Files are kept in two private Supabase buckets of 10 MB per file. `document-files` holds files that admins add to a document, and every signed-in user can open them. `user-files` holds each user's own files. Their names are in `document_files` and `user_files`. Profile pictures are in a third private bucket, `profile-pictures`, open to their owner and to admins. The accepted types are in `lib/files.ts` and in the bucket settings
- Documents, topics and job titles are read from Supabase by `lib/db.ts` as the signed-in user
- `data/documents.ts` and `data/lists.ts` hold the made-up data the database was filled with. Only the tests use them
- `lib` search, PDF reading, rephrasing, translations
- Scanned PDFs are read in the browser with Tesseract. `npm install` copies its files to `public/ocr`
- Arabic digits (٠-٩) in scans are read by `lib/digits.ts`, using shapes in `data/digit-samples.json`
- Hijri and Gregorian dates are converted by the Aladhan service (`lib/hijri.ts`). Only the date is sent
- A document that was read can start a new one at `/drafts`: another document, a letter or a summary. `lib/draft.ts` holds the fixed rules, and drafts stay in the user's browser
- "Write with AI" is optional and needs `ANTHROPIC_API_KEY`. The `write` route then sends the document's text and the request to Claude, with civil IDs hidden. Each user gets 10 requests an hour
- Documents added from a PDF are kept in the user's own browser (local storage), apart for each account
