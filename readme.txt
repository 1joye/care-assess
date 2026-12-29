FOR HEALTH PROFESSIONALS AND STUDENTS - setup

UPLOAD TO GITHUB (same folder): every file except README.txt and worker.js.
Then open the site online and reload twice.

TO FIX / DO YOURSELF
1. Online chat: create a Cloudflare Worker (free plan), paste worker.js, deploy.
   Add a Workers AI binding named AI and a secret named ACCESS_CODE.
2. Put the Worker address in ONLINE_URL at the top of chat.js, then upload chat.js.
3. STG is included as stg.js (from your PDF). Confirm it may be shared publicly, and check doses in the PDF.
4. If your site address is not https://1joye.github.io, change SITE in worker.js.
5. Get approval before entering real patient data. Records are encrypted per account on each device; a recovery key allows a password reset.
6. Make sure you may use the photo publicly.
7. Back up records regularly.
