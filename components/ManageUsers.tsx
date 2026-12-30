"use client";
import { useRouter } from "next/navigation";
import { deleteUser, setRole, setStatus, type UserProblem } from "@/lib/admin-actions";
import { t } from "@/lib/dictionary";
import type { Member, Status } from "@/lib/session";
import type { Lang } from "@/lib/types";
import { Avatar } from "./Avatar";
import { ConfirmButton } from "./ConfirmButton";

/** The actions that each status offers. */
const NEXT: Record<Status, Status[]> = { active: ["frozen", "suspended"], frozen: ["active", "suspended"], suspended: ["active", "frozen"] };

/** Every user with their role and status. `me` is the admin who is looking. */
export function ManageUsers({ lang, users, me }: { lang: Lang; users: Member[]; me: string }) {
  const d = t(lang);
  const router = useRouter();
  const say = ({ problem }: { problem?: UserProblem }) => problem && (problem === "lastAdmin" ? d.lastAdminRole : d.accountProblems.failed);

  function role(user: Member) {
    const admin = user.role === "admin";
    const words = admin ? d.makeUser : d.makeAdmin;
    async function run() {
      const result = await setRole(user.id, admin ? "user" : "admin");
      // This screen is closed to someone who is no longer an admin.
      if (!result.problem && user.id === me) router.replace(`/${lang}`);
      return say(result);
    }
    return <ConfirmButton key={user.role} lang={lang} label={words.label} title={words.title(user.name)} text={user.id === me ? d.loseAdmin : words.text} confirm={words.label} run={run} />;
  }
  function status(user: Member, next: Status) {
    const words = d.setStatus[next];
    return <ConfirmButton key={next} lang={lang} label={words.label} title={words.title(user.name)} text={words.text} hint={words.text} confirm={words.label} run={async () => say(await setStatus(user.id, next))} />;
  }
  return (
    <>
      {/* Touch screens have no hover, so they get the same explanations as text. */}
      <dl className="touch-help">
        {(["frozen", "suspended"] as const).map((key) => <div key={key}><dt>{d.setStatus[key].label}</dt><dd>{d.setStatus[key].text}</dd></div>)}
      </dl>
      <ul className="rows rows-tips">
        {users.map((user) => (
          <li key={user.id} className="row user-row">
            <Avatar lang={lang} picture={user.picture} />
            <div className="user-main">
              <strong><bdi>{user.name}</bdi>{user.id === me && ` (${d.you})`}</strong>
              <span className="row-meta">
                <span>{user.department[lang]}</span>
                <span className={user.role === "admin" ? "tag-admin" : undefined}>{d.roles[user.role]}</span>
                {user.status !== "active" && <strong className={user.status === "suspended" ? "tag-cancelled" : "tag-frozen"}>{d.statuses[user.status]}</strong>}
              </span>
            </div>
            <div className="tools">
              {user.status === "active" && role(user)}
              {user.id !== me && (
                <>
                  {NEXT[user.status].map((next) => status(user, next))}
                  <ConfirmButton lang={lang} look="danger" label={d.deleteEntry} title={d.deleteUserTitle(user.name)} text={d.deleteUserText} confirm={d.deleteUserConfirm}
                    run={async () => say(await deleteUser(user.id))} />
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
