import { createFileRoute } from "@tanstack/react-router";
import logo from "@/assets/jjs-decor-logo.jpg.asset.json";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — jjsconnect" },
      { name: "description", content: "jjsconnect Home Decore ki kahani — lamps aur home decor ka shauq." },
      { property: "og:title", content: "About Us — jjsconnect" },
      { property: "og:description", content: "jjsconnect Home Decore ki kahani — lamps aur home decor ka shauq." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2">
      <img src={logo.url} alt="JJS Decor logo" className="mx-auto w-full max-w-sm rounded-full" />
      <div>
        <p className="text-xs tracking-[0.3em] text-gold uppercase">Hamari kahani</p>
        <h1 className="mt-2 text-5xl font-semibold">Har ghar mein garam roshni</h1>
        <p className="mt-5 text-foreground/80">jjsconnect Home Decore mein hum chuninda lamps, vases, wall decor aur cushions laate hain jo aap ke ghar ko sukoon aur shaan dein.</p>
        <p className="mt-4 text-foreground/80">Har product ko quality ke liye parkha jata hai, mehfooz packing ke saath Pakistan bhar mein bheja jata hai, aur Cash on Delivery ki sahoolat maujood hai.</p>
      </div>
    </div>
  );
}
