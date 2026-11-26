"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/store/StoreProvider";
import type { Role } from "@/lib/types";
import Loading from "./Loading";

/** Renders children only for a signed-in user with the given role; otherwise redirects. */
export default function RequireRole({ role, children }: { role: Role; children: React.ReactNode }) {
  const { ready, user, toast } = useStore();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = ready && user?.role === role;

  useEffect(() => {
    if (!ready || allowed) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}&role=${role}`);
    } else {
      toast(role === "fan" ? "Sign in with a fan account to book tickets" : "This area is for organizers only");
      router.replace(user.role === "organizer" ? "/organizer" : "/");
    }
  }, [ready, allowed, user, role, router, pathname, toast]);

  return allowed ? <>{children}</> : <Loading />;
}
