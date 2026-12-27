import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — jjsconnect" },
      { name: "description", content: "The story of jjsconnect Home Decore and our passion for lamps and home decor." },
      { property: "og:title", content: "About Us — jjsconnect" },
      { property: "og:description", content: "The story of jjsconnect Home Decore and our passion for lamps and home decor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2">
      <img src={"/images/jjs-decor-logo.jpg"} alt="JJS Decor logo" className="mx-auto w-full max-w-sm rounded-full" />
      <div>
        <p className="text-xs tracking-[0.3em] text-gold uppercase">Our story</p>
        <h1 className="mt-2 text-5xl font-semibold">Warm light for every home</h1>
        <p className="mt-5 text-foreground/80">At jjsconnect Home Decore, we offer a curated range of lamps, vases, wall decor and cushions that bring comfort and elegance to your home.</p>
        <p className="mt-4 text-foreground/80">Every product is checked for quality, securely packed and delivered across Pakistan, with Cash on Delivery available.</p>
      </div>
    </div>
  );
}
