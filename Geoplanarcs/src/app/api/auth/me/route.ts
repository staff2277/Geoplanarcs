import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { listShowcases } from "@/lib/storage";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null, showcases: [] });
  }

  const all = await listShowcases();
  const visible =
    user.role === "admin"
      ? all
      : all.filter(
          (s) =>
            s.clientId === user.id ||
            s.clientEmail.toLowerCase() === user.email.toLowerCase()
        );

  return NextResponse.json({
    user,
    showcases: visible.map(({ accessPasscodeHash: _removed, ...rest }) => {
      void _removed;
      return rest;
    }),
  });
}

