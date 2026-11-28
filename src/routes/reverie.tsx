import { createFileRoute, Link } from "@tanstack/react-router";
import { AppHeader } from "@/components/AppHeader";
import { ReverieLook } from "@/components/BrandArt";
import { APP_MODULES } from "@/lib/app-modules";
import { REVERIE_LOOKS, REVERIE_LOOK_IDS } from "@/lib/reverie-looks";
import { Button } from "@/components/ui/button";
import { REVERIE } from "@/lib/reverie";

export const Route = createFileRoute("/reverie")({
  head: () => ({
    meta: [
      { title: "About Reverie — your guide to Focus" },
      {
        name: "description",
        content:
          "Meet Reverie, Focus's curious little guide, and discover the daydream behind her name.",
      },
    ],
  }),
  component: AboutReverie,
});

export function AboutReverie() {
  return (
    <div className="paper min-h-screen">
      <AppHeader />
      <main id="main-content" className="mx-auto max-w-5xl px-5 py-12 md:px-10 md:py-20">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(220px,320px)] md:gap-14">
          <header>
            <p className="eyebrow">About me</p>
            <h1 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">
              Hello, I'm {REVERIE.name}.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              A curious little cat with a sketchbook full of possibilities. I'm your guide to Focus,
              and I'm glad you're here.
            </p>
          </header>
          <div className="reverie-portrait mx-auto" aria-hidden="true">
            <ReverieLook look="reader" size={300} eager />
          </div>
        </div>

        <section
          aria-labelledby="reverie-name"
          className="mt-10 max-w-2xl border-t border-border pt-8"
        >
          <p className="text-sm text-muted-foreground">
            Reverie · pronounced {REVERIE.pronunciation}
          </p>
          <h2 id="reverie-name" className="mt-3 font-display text-3xl sm:text-4xl">
            My name means {REVERIE.meaning}.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            That quiet moment when your thoughts wander and an idea begins to take shape? That's a
            reverie. I like to think it's where good things start: a color you love, a clearer way
            to tell your story, or something you haven't quite found the words for yet.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            I love peaceful corners, good books, and making something useful feel a little more
            beautiful. I change outfits as we go: mapping the route while you Plan, painting at my
            easel while you Design, riding my rocket while you Refine, suiting up to Check, and
            lining up the shot when you Download.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            My part is to guide you through the choices. Yours is to decide what feels right for
            your project. Together, we'll make room for the daydream and take care with the details.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild className="min-h-11">
              <Link to="/welcome">Let me show you around</Link>
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link to="/" search={{ view: "studio" }}>
                Start designing
              </Link>
            </Button>
          </div>
        </section>

        <section aria-labelledby="reverie-wardrobe" className="mt-14 border-t border-border pt-8">
          <h2 id="reverie-wardrobe" className="font-display text-3xl sm:text-4xl">
            My wardrobe
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Each part of Focus has its own outfit, so you can tell where you are at a glance. I stay
            in the app with you; I never appear on the pages you make.
          </p>
          <ul className="reverie-wardrobe">
            {REVERIE_LOOK_IDS.map((id) => {
              const look = REVERIE_LOOKS[id];
              const places = [
                ...APP_MODULES.filter((m) => m.look === id).map((m) => m.label),
                ...(look.alsoIn ?? []),
              ];
              return (
                <li key={id}>
                  <ReverieLook look={id} size={140} />
                  <div>
                    <h3 className="font-medium">{look.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {look.doing.charAt(0).toUpperCase() + look.doing.slice(1)}.
                    </p>
                    {places.length > 0 && (
                      <p className="mt-2 text-sm">
                        <span className="text-muted-foreground">Spot me in: </span>
                        {places.join(", ")}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
