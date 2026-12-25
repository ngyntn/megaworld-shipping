import { StaffAvatarProvider } from "@/components/layout/staff-avatar";
import { getSession } from "@/features/auth/services/session";
import { staffAvatarUrl } from "@/lib/pocketbase/files";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const url = session ? staffAvatarUrl(session.pb, { id: session.staff.id, avatar: session.staff.avatar }) : "";
  return <StaffAvatarProvider url={url}>{children}</StaffAvatarProvider>;
}
