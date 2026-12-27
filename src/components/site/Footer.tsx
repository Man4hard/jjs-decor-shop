import { Link } from "@tanstack/react-router";
import { useWhatsAppNumber } from "@/lib/whatsapp";

export function Footer() {
  const WHATSAPP_NUMBER = useWhatsAppNumber();
  return (
    <footer className="mt-24 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <img src={"/images/jjs-decor-logo.jpg"} alt="JJS Decor logo" className="size-28 rounded-full object-cover" />
          <p className="mt-4 max-w-sm text-sm text-ink-foreground/70">Lamps, vases aur home decor jo aap ke ghar ko garam aur shandaar banaye. Pakistan bhar mein delivery.</p>
        </div>
        <div>
          <h4 className="mb-3 text-lg text-gold">Pages</h4>
          <ul className="space-y-2 text-sm text-ink-foreground/80">
            <li><Link to="/shop" search={{ category: undefined, q: undefined, sort: undefined }}>Shop</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-lg text-gold">Rabta</h4>
          <ul className="space-y-2 text-sm text-ink-foreground/80">
            <li><a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp par baat karein</a></li>
            <li>Pakistan</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10 py-5 text-center text-xs text-ink-foreground/50">© {new Date().getFullYear()} jjsconnect · Home Decore</div>
    </footer>
  );
}

export function WhatsAppButton() {
  const WHATSAPP_NUMBER = useWhatsAppNumber();
  return (
    <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-gold text-gold-foreground shadow-lg transition-transform hover:scale-105">
      <svg viewBox="0 0 24 24" className="size-7 fill-current"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.2Z"/></svg>
    </a>
  );
}
