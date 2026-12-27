NiVOV V6

Extract the ZIP. Open index.html to preview the layout offline.
For live enquiries, deploy the contents of NiVOV to Vercel over HTTPS.
Enquiries submit via POST /api/contact (api/contact.js) to the deployed
Google Apps Script web app, which saves rows to Google Sheets and sends
notifications to nivov.agency@gmail.com.
Set API_SECRET and GOOGLE_SCRIPT_URL in Vercel Environment Variables.
Never commit local .env files or expose secret values in client-side files.

Edit content.js for clients and services. GSAP, ScrollTrigger and Lenis load locally from vendor.
The two service entry points use the same names and explanations in content.js.
art.js contains vector previews. app.js controls scrolling, dialogs and validation.
style.css controls layout and colour. Font licences are included in fonts/.
