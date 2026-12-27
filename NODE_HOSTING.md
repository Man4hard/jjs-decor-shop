# jjsconnect — apni Node.js hosting

Is website ko WordPress, VPS ya kisi external database ki zaroorat nahi.

## Pehli dafa upload

1. cPanel mein **Setup Node.js App** kholein. Node.js 20 ya us se naya version chunain.
2. Application root `jjsconnect` aur startup file `app.cjs` rakhein. Domain ko isi app ke saath lagayein, HTTPS/SSL on karein.
3. Hosting ZIP extract karke `app.cjs` aur hidden `.output` folder upload karein. NPM install zaroori nahi; code pehle se tayyar hai.
4. Environment variables mein `ADMIN_PASSWORD` set karein: sirf aap ka password, kam az kam 12 characters.
5. `ADMIN_SESSION_SECRET` mein ek alag random value (kam az kam 32 characters) rakhein. Hosting Terminal ho to `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` se banayein; warna password manager ki random generator istemal karein. Isay password ya chat mein share na karein.
6. App restart karein. `https://aap-ka-domain/admin` kholein aur apna password dein. Preview mein diya password hosting par khud set karna hoga; koi secret ZIP mein shamil nahi.

## Admin mein

- Products add, edit, remove aur upar/neeche karein. Qeemat, sale qeemat, stock aur featured status badlein.
- JPG/PNG/WebP tasveer upload karein (2 MB tak). Yeh product ki public tasveer hogi; private tasveer upload na karein.
- Categories add/edit/remove karein. Product wali category ko hatane se pehle us ke products doosri category mein le jayein.
- WhatsApp number country code ke saath badlein; tamam buttons aur orders naya number istemal karenge.
- Kaam khatam ho to **Sign out** karein. Session 8 ghante tak rehta hai. Password badalne se purane sessions band ho jate hain.
- Yeh ek owner password hai, alag staff accounts nahi: jisay password mile woh tamam products badal sakta hai. Password leak ho to hosting environment mein badal kar app restart karein. Email reset nahi hai.

## Data aur updates

- `data/store.json`: products, categories aur WhatsApp number.
- `data/images/`: upload ki gayi product tasaveer.
- `data/orders.jsonl`: orders ki backup copy (customer ko WhatsApp par order khud bhejna hai).
- `data` ko public website folder ke bahar application root mein rakhein. Default app yahin banata hai; hosting ko is par write ki ijazat chahiye.
- Data ki regular backup lein. Nayi website upload karte waqt **sirf `.output` aur `app.cjs` replace karein; `data` kabhi delete/overwrite na karein**.
- Agar alag data folder chahiye to `JJS_DATA_DIR` ko us ke absolute private path par set karein.
- Catalog ki had 500 products / 100 categories / 4 MB hai. Photos alag rehti hain. Bara catalog ho to storage ko dobara plan karein.
- Do browser tabs aik saath edit karein to purani save reject ho sakti hai; refresh karke dobara karein.
- Agar server save ke darmiyan band hua aur `data/store.lock` reh gaya ho, pehle app stop karein, sirf lock file delete karein, phir restart karein. `store.json` na hatayein.

## Source se tayyar karna

`bun install`, phir `bun run build:node`. `.output` aur `app.cjs` upload karein.
Hosting ki Node.js support, SSL aur write permissions apni hosting par verify karein.