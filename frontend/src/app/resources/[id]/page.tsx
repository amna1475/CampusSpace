import { ChevronRight, MapPin, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { Amenities } from "@/components/Amenities";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { BookingForm } from "@/components/BookingForm";
import { apiFetch } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { roomPhoto } from "@/lib/roomPhotos";
import type { Resource } from "@/types/api";

export const metadata: Metadata = { title: "Room details" };

// SSR: rendered for every request, with fresh data and the visitor's session.
export const dynamic = "force-dynamic";

async function getResource(id: string): Promise<Resource> {
  const res = await apiFetch(`/resources/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API responded with ${res.status}`);
  return (await res.json()).data;
}

export default async function ResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [resource, session] = await Promise.all([getResource(id), getServerSession(authOptions)]);

  const { src, alt } = roomPhoto(resource.name);

  return (
    <div className="container-page pt-8 pb-section lg:pt-10">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <li>
            <Link href="/" className="underline-offset-4 hover:underline">
              Home
            </Link>
          </li>
          <ChevronRight aria-hidden="true" className="size-4" />
          <li>
            <Link href="/resources" className="underline-offset-4 hover:underline">
              Explore Rooms
            </Link>
          </li>
          <ChevronRight aria-hidden="true" className="size-4" />
          <li aria-current="page" className="font-medium text-charcoal">
            {resource.name}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_23rem] lg:gap-14">
        <article>
          <figure>
            <Image
              src={src}
              alt={alt}
              placeholder="blur"
              preload
              sizes="(min-width: 1024px) 46rem, 100vw"
              className="aspect-[16/10] w-full rounded-card object-cover"
            />
            <figcaption className="mt-2 text-sm text-muted">
              Photo shows a similar room and is for illustration only.
            </figcaption>
          </figure>

          <h1 className="mt-6 text-title">{resource.name}</h1>
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            <div className="flex items-center gap-2">
              <dt>
                <MapPin aria-hidden="true" className="size-5 text-terracotta" />
                <span className="sr-only">Location</span>
              </dt>
              <dd>{resource.location}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt>
                <Users aria-hidden="true" className="size-5 text-terracotta" />
                <span className="sr-only">Capacity</span>
              </dt>
              <dd>Seats {resource.capacity}</dd>
            </div>
            {resource.available !== undefined && (
              <div>
                <dt className="sr-only">Availability</dt>
                <dd>
                  <AvailabilityBadge available={resource.available} />
                </dd>
              </div>
            )}
          </dl>

          <h2 className="mt-8 text-heading">About this room</h2>
          <p className="mt-2 max-w-prose text-lg">{resource.description}</p>

          <h2 className="mt-8 text-heading">Amenities</h2>
          <Amenities
            items={resource.amenities}
            className="mt-3 grid gap-x-8 border-t border-sand sm:grid-cols-2 [&>li]:border-b [&>li]:border-sand [&>li]:py-3"
          />
        </article>

        <aside className="card p-6 lg:sticky lg:top-6">
          <h2 className="text-heading">Book Study Room</h2>
          <p className="mt-1 mb-5 border-b border-sand pb-5 text-sm text-muted">
            {resource.name} · {resource.location}
          </p>
          {session?.user.role === "student" ? (
            <BookingForm resource={resource} />
          ) : session ? (
            <p>Only student accounts can book rooms.</p>
          ) : (
            <>
              <p>Log in with a student account to book this room.</p>
              <Link
                href={`/login?callbackUrl=/resources/${resource.id}`}
                className="btn btn-primary mt-5 w-full"
              >
                Log in to book
              </Link>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
