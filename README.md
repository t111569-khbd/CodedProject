# مرجع الخدمة المدنية · Civil Service Reference

A bilingual (Arabic and English) site for civil service decisions, laws and circulars. **All data is made up.**

```
npm install
npm run dev
```

Open http://localhost:3000.

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

- `app/[lang]` screens, one address per language
- `components` small reusable parts
- `data/documents.ts` sample documents, `data/lists.ts` job titles and topics
- `lib` search, PDF reading, rephrasing, translations
- Scanned PDFs are read in the browser with Tesseract. `npm install` copies its files to `public/ocr`
- Arabic digits (٠-٩) in scans are read by `lib/digits.ts`, using shapes in `data/digit-samples.json`
- Hijri and Gregorian dates are converted by the Aladhan service (`lib/hijri.ts`). Only the date is sent
- Documents added from a PDF are kept in the visitor's own browser (local storage)
