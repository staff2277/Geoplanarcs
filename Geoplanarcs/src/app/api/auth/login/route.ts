import { NextRequest, NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import {
  findShowcaseByReferenceCode,
  findUserByEmail,
  findUserById,
} from "@/lib/storage";

export async function POST(req: NextRequest) {
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";
  try {
    const body = (await req.json()) as {
      mode?: "credentials" | "reference";
      email?: string;
      password?: string;
      referenceCode?: string;
      passcode?: string;
    };

    if (body.mode === "reference") {
      if (!body.referenceCode || !body.passcode) {
        return NextResponse.json(
          { error: "Reference code and access passcode are required." },
          { status: 400 }
        );
      }

      const showcase = await findShowcaseByReferenceCode(body.referenceCode);
      if (
        !showcase ||
        !verifyPassword(body.passcode, showcase.accessPasscodeHash)
      ) {
        return NextResponse.json(
          { error: "Invalid reference code or access passcode." },
          { status: 401 }
        );
      }

      const clientUser = await findUserById(showcase.clientId);
      const sessionUser = {
        id: clientUser?.id ?? showcase.clientId,
        name: clientUser?.name ?? showcase.clientName,
        email: clientUser?.email ?? showcase.clientEmail,
        role: "client" as const,
      };

      const token = signSessionToken(sessionUser);
      const res = NextResponse.json({
        user: sessionUser,
        redirectTo: `/showcase/${showcase.slug}`,
      });
      const cookieOpts = buildSessionCookieOptions(isHttps);
      res.cookies.set(cookieOpts.name, token, cookieOpts);
      return res;
    }

    // Standard email + password login (Admin or Client)
    if (!body.email || !body.password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(body.email);
    if (!user || !verifyPassword(body.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const token = signSessionToken(sessionUser);
    const res = NextResponse.json({
      user: sessionUser,
      redirectTo: user.role === "admin" ? "/admin" : "/portal",
    });
    const cookieOpts = buildSessionCookieOptions(isHttps);
    res.cookies.set(cookieOpts.name, token, cookieOpts);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}

