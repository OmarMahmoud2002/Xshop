import { supabase } from "./client";

export async function adminSignIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function adminSignOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function isCurrentUserAdmin() {
  const session = await getCurrentSession();
  if (!session?.user?.id) return false;

  const { data, error } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", session.user.id)
    .maybeSingle();

  if (error) return false;
  return Boolean(data?.id);
}

export async function assertAdminAfterSignIn() {
  const isAdmin = await isCurrentUserAdmin();
  if (!isAdmin) {
    await adminSignOut();
    throw new Error("هذا الحساب غير مصرح له بالدخول كأدمن.");
  }
  return true;
}
