import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isCurrentUserAdmin } from "../../services/supabase/auth";

export function AdminGuard() {
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function checkAdmin() {
      try {
        const admin = await isCurrentUserAdmin();
        if (!isMounted) return;
        setIsAdmin(admin);
      } finally {
        if (isMounted) setIsChecking(false);
      }
    }

    void checkAdmin();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isChecking) {
    return (
      <div className="mx-auto flex min-h-[50vh] w-full max-w-6xl items-center justify-center px-4 text-sand-700">
        جاري التحقق من صلاحية الأدمن...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
