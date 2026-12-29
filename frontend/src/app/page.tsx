import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Arcade } from "@/components/Arcade";
import { FeaturedRooms, HeroRoomCard } from "@/components/FeaturedRooms";
import { heroPhoto } from "@/lib/roomPhotos";

// SSG: built once and served as static HTML. Featured rooms load in the browser.
export const dynamic = "force-static";

const steps = [
  {
    title: "Find a room",
    text: "Search by name, building or amenity, and check how many people each room seats.",
  },
  {
    title: "Choose a time",
    text: "Pick a start and an end. If the room is already taken, you find out straight away.",
  },
  {
    title: "Get confirmed",
    text: "Staff confirm your request, and you can follow its status in My Bookings.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="container-page grid gap-12 pt-10 pb-section lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:pt-14">
        <div className="flex flex-col justify-between gap-12">
          <div className="lg:pt-8">
            <h1 className="text-display">Find Your Space to Focus.</h1>
            <p className="mt-6 max-w-md text-lg text-muted">
              Discover and reserve study rooms across campus in just a few clicks.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/resources" className="btn btn-primary">
                Explore Study Rooms
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link href="/dashboard" className="btn btn-secondary">
                My Bookings
              </Link>
            </div>
          </div>
          <Arcade className="hidden w-full max-w-md text-sage lg:block" />
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -top-4 -right-4 hidden h-full w-full rounded-card border border-terracotta/60 lg:block"
          />
          <Image
            src={heroPhoto.src}
            alt={heroPhoto.alt}
            placeholder="blur"
            preload
            sizes="(min-width: 1200px) 36rem, (min-width: 1024px) 50vw, 100vw"
            className="relative h-[26rem] w-full rounded-card object-cover sm:h-[30rem] lg:h-[34rem]"
          />
          <HeroRoomCard />
        </div>
      </section>

      <section className="border-t border-sand py-section">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-title">Featured study rooms</h2>
            <Link href="/resources" className="link">
              See all rooms
            </Link>
          </div>
          <FeaturedRooms />
        </div>
      </section>

      <section className="bg-sage-tint py-section">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <h2 className="text-title">How booking works</h2>
            <p className="mt-4 max-w-sm text-pretty text-muted">
              Three steps from an empty table to a confirmed room.
            </p>
          </div>
          <ol className="border-t border-sage">
            {steps.map(({ title, text }, index) => (
              <li
                key={title}
                className="grid grid-cols-[3rem_1fr] border-b border-sage py-6 sm:grid-cols-[5rem_1fr]"
              >
                <span aria-hidden="true" className="font-serif text-4xl leading-none text-terracotta">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-heading">{title}</h3>
                  <p className="mt-1.5 max-w-prose text-pretty text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
