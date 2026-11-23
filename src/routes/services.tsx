import { createFileRoute } from "@tanstack/react-router";
import { Gift, Lamp, Package } from "lucide-react";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — jjsconnect" },
      { name: "description", content: "Interior styling mashwara, gift packing aur bulk orders." },
      { property: "og:title", content: "Services — jjsconnect" },
      { property: "og:description", content: "Interior styling mashwara, gift packing aur bulk orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const items = [
  { icon: Lamp, t: "Styling mashwara", d: "Apne kamre ki tasveer bhejein, hum batayenge kaunse lamps aur decor jachenge." },
  { icon: Gift, t: "Gift packing", d: "Shaadi, housewarming ya Eid ke liye khoobsurat gift packing." },
  { icon: Package, t: "Bulk aur office orders", d: "Offices, cafes aur restaurants ke liye khaas qeemat par bulk orders." },
];
function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-center text-5xl font-semibold">Hamari services</h1>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {items.map((i) => (
          <div key={i.t} className="rounded-md border bg-card p-8">
            <i.icon className="size-8 text-gold" />
            <h2 className="mt-4 text-2xl font-semibold">{i.t}</h2>
            <p className="mt-2 text-sm text-foreground/75">{i.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
