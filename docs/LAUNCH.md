# Clinic preview and launch checklist

Run with Node 24. From this folder run npm ci, npm run build, npm test and npm start. Default address is http://127.0.0.1:3000. Set PORT to change it. Edit src/clinic.ts and rebuild before restarting. Generated HTML lives in public. Templates are in scripts/build.ts. Serve through scripts/server.ts so clean URLs and POST requests work.

## Replace or approve

- Replace the illustrative AI doctor image in public, update portrait and set sample to false. The supplied purple and green logo is in assets/brand.png. The build generates the wordmark and browser icon. Approve or replace the AI-adjusted clinic photograph, particularly its lettering.
- Confirm spelling of Dr. Divya Dhatri, MBBS, MD and general physician designation. The Instagram handle spells Dhathri differently. Supply final bio, college, graduation, experience, registration, certifications and achievements where applicable. Empty fields stay hidden.
- Supply phone including country code, WhatsApp digits including country code without +, email, and approved enquiry destination. No phone or inbox has been invented. Floating contact controls appear once both numbers exist.
- Confirm hours. The supplied design brief says Monday through Saturday 9 am to 8 pm and Sunday 10 am to 3 pm. Maps previously listed 10 am to 8 pm daily. Preview uses the brief for status and form validation.
- Confirm in-person ₹600 for 15–20 minutes, online ₹500, and ₹1,500 for vitals, BP, blood sugar and ECG. These are brief values.
- Verify the Maps address and entrance with the client. The profile URL comes from the brief. 
- Obtain approval for the draft privacy notice, retention and deletion process, terms and disclaimer. Set the final domain and provide a clinic-managed HTTPS enquiry receiver.

## Delivery

Preview mode validates and discards requests. WhatsApp drafts use only service, date and time. Never include medical details. Before public release, configure a Node host behind HTTPS with request limits. Use SITE_URL for the public HTTPS origin and PUBLISHED=true during both build and start. Set HOST according to the host's binding requirements. Keep ENQUIRY_URL and ENQUIRY_TOKEN in server environment variables only. The receiver must accept authenticated JSON POST with a Bearer token and name, mobile, email, service, mode, date, time and message fields. Return 2xx only after receipt. No database is included. Verify delivery with a synthetic request before opening to patients. Do not serve the project root as static files.


