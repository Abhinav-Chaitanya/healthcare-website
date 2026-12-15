# Hospital & Clinic Website — Demo

A clickable demo website for hospitals and clinics. Patients can pick a
department and doctor, choose a free OPD slot, "log in" with their mobile
number and an OTP, and see their appointments. Reception and doctors get a
dashboard to confirm, cancel and mark patients as seen.

It is plain HTML, CSS and JavaScript — no build step, no database — so it is
fast on budget Android phones and can be hosted for free.

> **This is a demo. It stores nothing on a server.**
> Every booking, login and status change is saved only in the visitor's own
> browser (localStorage). No SMS is sent — any 6-digit OTP works. The only
> thing that ever leaves the browser is a WhatsApp message the visitor chooses
> to send, and the Google map if they tap "Show map".
> Hospital, doctor and patient names are fictional.

## What's in the demo

| Page | Address | What it shows |
| --- | --- | --- |
| Home | `/` | Hero, facilities, departments, doctors with OPD timings, fees and next free slot, contact and map |
| Book appointment | `/#/book` | Department → doctor → date & time → patient details → OTP → review → token number |
| My appointments | `/#/my` | Mobile + OTP login, upcoming and past bookings, cancel |
| Staff dashboard | `/#/staff` | Log in as reception or a doctor; see the day's list; Confirm / Mark seen / Cancel / Undo |
| Single-doctor clinic | `/?clinic` | The same site when there is only one doctor (no department or doctor picking) |

Slots follow each doctor's weekly OPD timings and slot length, use Indian
time (Asia/Kolkata), hide times that have already passed, and grey out times
that are already booked. The dashboard is pre-filled with made-up sample
patients so it looks busy in a demo.

## Files

| File | What it is |
| --- | --- |
| `config.js` | **The only file you edit** — hospital details, departments, doctors, timings |
| `index.html` | Page layout (edit only the marked lines at the top) |
| `styles.css` | Colours and layout (colours are at the top, in `:root`) |
| `script.js` | All the behaviour — no need to touch it |
| `wrangler.jsonc`, `.assetsignore` | Cloudflare hosting settings |

## Set it up for a new hospital or clinic

1. **Copy this folder** and give it the hospital's name.
2. **Edit `config.js`:**
   - `name`, `tagline`, `city`, `description`
   - `phone`, `emergency`, `whatsapp` (digits only, with 91, e.g. `919876543210`), `email`
   - `address`, `mapsLink` (Google Maps → Share → copy link), `mapsQuery`, `deskHours`
   - `about` and `highlights`
   - `departments` — each has an `id`, `name`, `icon` and a short `text`
   - `doctors` — for each doctor: `name`, `qualification`, `department` (a department `id`),
     `experience`, `languages`, `photo`, `fee`, `slotMinutes` and weekly `opd` timings, for example
     ```js
     opd: { Mon: [["09:00", "13:00"], ["17:00", "20:00"]], Sat: [["09:00", "13:00"]] }
     ```
     Days not listed have no OPD. Times are 24-hour.
   - **Only one doctor?** Keep just one doctor in `doctors` and the site turns into a
     single-doctor clinic site automatically.
3. **Doctor photos (optional):** put square photos in an `images` folder (e.g.
   `images/dr-arjun.jpg`, about 300×300, under 60 KB) and set `photo: "images/dr-arjun.jpg"`.
   Leave `photo: ""` to show the doctor's initials instead.
4. **Edit the marked lines at the top of `index.html`** (title and description) so
   Google shows the right name before the script runs.
5. **For a real client, turn the demo bits off** in `config.js`:
   `demoNotice: ""`, `sampleAppointments: false`, `demoClinic: null`, and change
   `storageKey` to something unique like `"sudha-care"`.
6. Change the colours in `styles.css` (`--primary`, `--primary-dark`, `--primary-soft`) if the
   hospital has brand colours.

> **Important:** this demo version is for showing to doctors. For a real hospital
> that wants online booking, logins and a shared reception dashboard, a proper
> backend is needed (real OTP by SMS, a database, slot blocking across phones,
> and data protection under India's DPDP Act). Until then, use WhatsApp booking
> only and set `sampleAppointments: false`.

## Prospect mock-ups (for pitching)

Add a clinic to `clinics.js` with `mk({...})` (name, doctor, area, city, phone) and open it at
`/?c=your-slug`. Each mock-up has its own name, doctor, phone and map, no fake stats or photos,
and a footer saying it is a sample design.

**No code needed:** open `/make.html`, fill in the clinic's details and copy the link or the ready WhatsApp message.
The link looks like `/?n=Clinic&d=Doctor&a=Area&t=City&p=Phone`. Landline-only clinics automatically get no WhatsApp buttons.

## Photos

The demo photos in `images/` are free stock photos from [Unsplash](https://unsplash.com/license)
(free to use, no attribution required). They do **not** show real doctors of any hospital, and
the footer says so. For a real client, always replace them with the hospital's own photos of its
doctors (with their permission).

Photographers: vaibhav vivian, Vitaly Gariev, Siednji Leon, mohamad azaam, Fotos, Zoshua Colah.

## Run it on your computer

In this folder:

```powershell
python -m http.server 8766
```

Then open http://localhost:8766 (and http://localhost:8766/?clinic for the clinic version).
Use your browser's phone view (F12 → phone icon) to see the mobile layout.

To clear the demo bookings, open the Staff dashboard and press **Reset demo data**.

## Put it online (Cloudflare, free)

Same as the salon site:

1. Push this folder to a GitHub repository.
2. In Cloudflare → Workers & Pages → Create → Import a repository → pick the repo.
3. Leave the build command empty; the deploy command is `npx wrangler deploy`.
4. Cloudflare reads `wrangler.jsonc` and serves the folder as a static site.
   Files in `.assetsignore` (README, settings) are not published.

Every push to GitHub updates the live site automatically.
