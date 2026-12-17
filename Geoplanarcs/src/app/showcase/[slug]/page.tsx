import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { findShowcaseBySlug } from "@/lib/storage";
import ClientShowcaseView from "@/components/showcase/ClientShowcaseView";

export const dynamic = "force-dynamic";

export default async function ClientShowcasePage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const showcase = await findShowcaseBySlug(slug);
  if (!showcase) {
    notFound();
  }

  const user = await getSessionUser();
  const isAuthorized =
    showcase.isPublicLink ||
    user?.role === "admin" ||
    (user &&
      (user.id === showcase.clientId ||
        user.email.toLowerCase() === showcase.clientEmail.toLowerCase()));

  if (!isAuthorized) {
    return (
      <ClientShowcaseView
        locked={true}
        lockedInfo={{
          slug: showcase.slug,
          referenceCode: showcase.referenceCode,
          title: showcase.title,
          clientName: showcase.clientName,
        }}
      />
    );
  }

  const { accessPasscodeHash: _removed, ...safeShowcase } = showcase;
  void _removed;

  return <ClientShowcaseView locked={false} showcase={safeShowcase} />;
}

