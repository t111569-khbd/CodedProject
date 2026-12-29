# مرجع الخدمة المدنية · Civil Service Reference

A bilingual (Arabic and English) site for civil service decisions, laws and circulars. **All data is made up.**

Copy `.env.example` to `.env.local` and fill in the Supabase address and publishable key. Then:

```
npm install
npm run dev
```

Open http://localhost:3000.

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

- `app/[lang]` screens, one address per language
- `components` small reusable parts
- Documents, topics and job titles are read from Supabase by `lib/db.ts`. Changes there appear after about a minute
- `data/documents.ts` and `data/lists.ts` hold the made-up data the database was filled with. Only the tests use them
- `lib` search, PDF reading, rephrasing, translations
- Scanned PDFs are read in the browser with Tesseract. `npm install` copies its files to `public/ocr`
- Arabic digits (٠-٩) in scans are read by `lib/digits.ts`, using shapes in `data/digit-samples.json`
- Hijri and Gregorian dates are converted by the Aladhan service (`lib/hijri.ts`). Only the date is sent
- Documents added from a PDF are kept in the visitor's own browser (local storage)
