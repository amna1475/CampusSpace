import type { Metadata } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { ResourceBrowser } from "@/components/ResourceBrowser";
import { apiFetch } from "@/lib/api";
import { PAGE_SIZE } from "@/lib/constants";
import type { Paginated, Resource } from "@/types/api";

export const metadata: Metadata = { title: "Study rooms" };

// ISR: served as static HTML and regenerated in the background at most once a minute.
export const revalidate = 60;

async function getCatalogue(): Promise<{ data?: Paginated<Resource>; fetchedAt?: number }> {
  try {
    const res = await apiFetch(`/resources?page=1&limit=${PAGE_SIZE}`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`API responded with ${res.status}`);
    return { data: await res.json(), fetchedAt: Date.parse(res.headers.get("date") ?? "") || 0 };
  } catch (error) {
    // A sleeping API must not fail the deployment: the browser loads the catalogue instead.
    // After the build, throwing makes Next.js keep serving the last good page.
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
      console.warn("Building /resources without catalogue data:", error);
      return {};
    }
    throw error;
  }
}

export default async function ResourcesPage() {
  const { data, fetchedAt } = await getCatalogue();

  return (
    <div className="container-page py-12 lg:py-16">
      <h1 className="text-title">Explore study rooms</h1>
      <p className="mt-3 mb-8 max-w-prose text-lg text-muted">
        Quiet pods, project rooms and seminar spaces across campus. Open a room to see its details
        and book a time.
      </p>
      <ResourceBrowser initialData={data} initialDataUpdatedAt={fetchedAt} />
    </div>
  );
}
