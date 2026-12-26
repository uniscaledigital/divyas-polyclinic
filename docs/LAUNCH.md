# Clinic preview and launch checklist

Run with Node 24. From this folder run npm ci, npm run build, npm test and npm start. Default address is http://127.0.0.1:3000. Set PORT to change it. Edit src/clinic.ts and rebuild before restarting. Generated HTML lives in public. Templates are in scripts/build.ts. Serve through scripts/server.ts so clean URLs and POST requests work.

## Replace or approve

- The supplied doctor photo is in src/static/dr-divya.png. The supplied purple and green logo is in assets/brand.png. The build generates the wordmark and browser icon. Approve or replace the AI-adjusted clinic photograph, particularly its lettering.
- Confirm spelling of Dr. Divya Dhathri, MBBS, MD and general physician designation. Supply final bio, college, graduation, experience, registration, certifications and achievements where applicable. Empty fields stay hidden.
- Supply phone including country code, WhatsApp digits including country code without +, email, and approved enquiry destination. No phone or inbox has been invented. Floating contact controls appear once both numbers exist.
- Monday through Saturday hours are 10 am to 7 pm. Confirm Sunday hours before publishing them. Booking currently uses 10 am to 3 pm on Sunday.
- General and online consultations cost ₹300 each. Confirm the 15–20 minute visit duration and the ₹1,500 check-up fee for vitals, BP, blood sugar and ECG.
- Verify the Maps address and entrance with the client. The profile URL comes from the brief. 
- Obtain approval for the draft privacy notice, retention and deletion process, terms and disclaimer. Set the final domain and provide a clinic-managed HTTPS enquiry receiver.

## Delivery

Preview mode validates and discards requests. WhatsApp drafts use only service, date and time. Never include medical details. Before public release, configure a Node host behind HTTPS with request limits. Use SITE_URL for the public HTTPS origin and PUBLISHED=true during both build and start. Set HOST according to the host's binding requirements. Keep ENQUIRY_URL and ENQUIRY_TOKEN in server environment variables only. The receiver must accept authenticated JSON POST with a Bearer token and name, mobile, email, service, mode, date, time and message fields. Return 2xx only after receipt. No database is included. Verify delivery with a synthetic request before opening to patients. Do not serve the project root as static files.


