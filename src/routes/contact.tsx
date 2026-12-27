import { createFileRoute } from "@tanstack/react-router";
import { useWhatsAppNumber } from "@/lib/whatsapp";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — jjsconnect" },
      { name: "description", content: "Contact jjsconnect through WhatsApp or our enquiry form." },
      { property: "og:title", content: "Contact Us — jjsconnect" },
      { property: "og:description", content: "Contact jjsconnect through WhatsApp or our enquiry form." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  const WHATSAPP_NUMBER = useWhatsAppNumber();
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = `Name: ${f.get("name")}\nPhone: ${f.get("phone")}\n${f.get("message")}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
  };
  const field = "h-11 w-full rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-5xl font-semibold">Get in touch</h1>
      <p className="mt-3 text-foreground/75">Questions, custom orders or styling advice — send us a message and we will reply on WhatsApp.</p>
      <form onSubmit={send} className="mt-8 space-y-3">
        <input name="name" required placeholder="Name" className={field} />
        <input name="phone" required placeholder="Phone" className={field} />
        <textarea name="message" required placeholder="Your message" className={`${field} h-32 py-2`} />
        <button className="w-full rounded-md bg-primary py-3 text-sm text-primary-foreground">Send on WhatsApp</button>
      </form>
    </div>
  );
}
