# Website ko WooCommerce se jodna aur live karna

## Kaam kaise baanta hai
- **Yeh website (design):** yahin bani hai aur yahin se live hogi. WordPress mein kuch daalna nahi.
- **WordPress / WooCommerce (aap ka dashboard):** wahan sirf products, categories, qeematen, tasaveer, tarteeb aur orders sambhalenge. WordPress ka theme design karne ki zaroorat nahi.
- Customer is nayi website par khareedega; order seedha aap ke WooCommerce ke Orders mein aayega.

## Aap ko kya karna hai (sirf aik baar)
1. WordPress mein WooCommerce plugin install ho (agar pehle se nahi).
2. WooCommerce > Settings > Advanced > REST API > "Add key" — Permission "Read/Write" chun kar key aur secret banayein.
3. Yahan chat mein store jodne ka card aayega; us mein store ka link, key aur secret daal dein.

## Main kya karunga
- Store judte hi namoone ke products hata kar aap ke asal products aur categories dikhaunga, aur check karunga ke order WooCommerce mein pohanchta hai.
- WhatsApp number lagaunga (aap batayenge).
- Phir website ko Publish kar ke apna domain (jaise jjsconnect.com) jod sakte hain.

## Technical details
- WooCommerce connector link karna (`woocommerce`), `WOOCOMMERCE_API_KEY` ke saath gateway calls; test order banake verify, phir delete.
