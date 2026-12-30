import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Dashboard } from "@/components/Dashboard";
import { MANAGED } from "@/components/ManageHeading";
import { PageHeading } from "@/components/PageHeading";
import { summarize } from "@/lib/dashboard";
import { loadDepartments, loadDocRows, loadDocsWithFiles, loadLists, loadUsers } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireAdmin } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/manage">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).manage } : {};
}

/** The admin page: one card for each thing that admins manage, then the dashboard. */
export default async function ManagePage({ params }: PageProps<"/[lang]/manage">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  await requireAdmin(lang);
  const d = t(lang);
  const [rows, users, lists, departments, withFiles] = await Promise.all([loadDocRows(), loadUsers(), loadLists(), loadDepartments(), loadDocsWithFiles()]);
  const summary = summarize({ rows, lists, users, departments, withFiles });
  const counts = { documents: rows.length, users: users.length, topics: lists.topics.length, "job-titles": lists.jobs.length, departments: departments.length };
  const states: Partial<Record<keyof typeof counts, string>> = {
    documents: d.dashboard.docStates(summary.inForce, summary.cancelled), users: d.dashboard.userStates(summary.frozen, summary.suspended),
  };
  return (
    <>
      <PageHeading title={d.manage} text={d.manageText} />
      <ul className="manage-cards">
        {MANAGED.map((key) => (
          <li key={key}>
            <Link href={`/${lang}/manage/${key}`}>
              <strong>{d.managed[key]}</strong>
              <span className="manage-number">{counts[key]}</span>
              {states[key] && <span className="manage-state">{states[key]}</span>}
              <span className="manage-about">{d.managedText[key]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Dashboard lang={lang} summary={summary} rows={rows} lists={lists} departments={departments} />
    </>
  );
}
