# jjsconnect (Home Decore) – WooCommerce store ki nayi website

Aap ke products, prices, stock aur orders WordPress/WooCommerce mein hi rahenge. Main yahan ek nayi, khoobsurat website banaunga jo seedha aap ki store se products dikhaye gi.

## Pehla qadam: store jodna
- Aap ko chat mein WooCommerce jodne ka card milega.
- Us mein aap ki store ka link aur WooCommerce ki API key/secret darkar hogi (WooCommerce > Settings > Advanced > REST API se banti hai). Main tareeqa samjha doonga.

## Website ke pages
- **Home**: bara banner, khaas products, categories, customer ka bharosa dilane wala hissa.
- **Shop**: tamam products, category filter, search, sorting (qeemat/naye).
- **Product page**: tasaveer, qeemat, tafseel, stock, "Cart mein daalein".
- **Cart**: products, tadaad, kul raqam.
- **Checkout**: customer ko aap ki WooCommerce checkout par bhej diya jayega, taake payment aur order wahin aap ke maujooda tareeqay (COD, card waghera) se hon.
- **About / Contact** pages.

## Design
- Design main khud banaunga; aap ke kaam ki qisam ke mutabiq rang aur andaaz.
- Mobile par khaas tor par acha dikhe ga.

## Technical details
- WooCommerce REST API (`/products`, `/products/categories`) connector gateway ke zariye server functions se; keys browser mein nahi jayengi.
- Cart browser storage mein; checkout par WooCommerce ke cart/checkout URL (add-to-cart parameters) par redirect.
- TanStack routes: `/`, `/shop`, `/product/$slug`, `/cart`, `/about`, `/contact`, har page ka apna head().
- Agar store abhi khali ho to demo layout ke liye aap ke products aane tak mukhtasar khali-halat ka paigham.

## Products ki tarteeb aur badlaav
- Products, categories, qeematen aur tasaveer WordPress mein badlein, website par khud update ho jayengi. Code dobara nahi likhna padega.
- Products ki tarteeb WooCommerce ki drag-and-drop "Sorting" se tay hogi (`orderby=menu_order`).
- Home page par woh products dikhenge jin par WooCommerce mein "Featured" laga ho (`featured=true`).

## Design ka andaaz (East Crafts jaisa)
- Logo wale rang (kaala, sunehra, cream), shandaar bara heading font, premium aur saaf look.
- Upar menu: Home, Products (categories ki list), Services, Contact, About, search aur cart ka nishan.
- Logo/naam: "jjsconnect", neeche chhota likha "Home Decore".
- Home: bari tasveer wala banner, us ke foran neeche categories (tasveer ke saath, WooCommerce se), phir "Products dekhein" aur "Free Quote" ke button, bharose ki patti (Pakistan bhar delivery, quality, order par tayyar, behtareen qeemat), "Bestsellers" products, categories, customer reviews, WhatsApp button.
- Qeematen "Rs." mein.
- Design sirf andaaz mein milta julta hoga, unki tasaveer ya likhai copy nahi hogi.

## Logo aur tasaveer
- Aap ka bheja hua "JJS Decor – Home Decor & Lamps" logo hi istemal hoga.
- Menu ke liye is ka saaf, chhota version (sirf JJS + DECOR) banaya jayega taake mobile par bhi saaf parha jaye; poora gol logo footer aur About page par.
- Isi logo se browser tab ka chhota nishan (favicon).
- Website ke rang logo se liye jayenge: kaala, sunehra (gold) aur cream; lamp ki garam roshni jaisa andaaz.
- Banner aur categories ke liye home decor aur lamps ki tasaveer banai jayengi, jab tak aap apni tasaveer na dein.
