/* ==========================================================================
   HOSPITAL CONFIG — the ONLY file you edit for a new hospital or clinic.
   Change the values below and you're done. (Also update the marked lines
   at the top of index.html — see README.)

   ONE doctor in "doctors"  -> the site becomes a single-doctor clinic site
                               (no department / doctor picking).
   TWO or more doctors      -> full hospital site with departments.
   ========================================================================== */

window.HOSPITAL = {
  /* ---------- Basics ---------- */
  name: "Sudha Care Hospital",
  tagline: "Trusted family healthcare, close to home",
  city: "Nellore",
  timezone: "Asia/Kolkata",          // used for slots, "today" and hiding past times
  description:
    "Multispeciality hospital in Nellore with experienced doctors in General Medicine, Paediatrics, Orthopaedics and Gynaecology. Book your OPD appointment online in a minute.",

  /* ---------- Contact ----------
     phone / emergency: shown on the site and used for "Call" buttons (include +91)
     whatsapp: digits only, with country code, no + or spaces                */
  phone: "+91 86882 60078",
  emergency: "+91 86882 60078",
  whatsapp: "918688260078",
  whatsappMessage: "Hello Sudha Care Hospital, I would like to book an OPD appointment.",
  email: "info@example.com",

  /* ---------- Address & Map ---------- */
  address: "12-4-56, Grand Trunk Road, Near Bus Stand, Nellore, Andhra Pradesh 524001",
  mapsLink: "https://www.google.com/maps/search/?api=1&query=Grand+Trunk+Road+Nellore+524001",
  mapsQuery: "Grand Trunk Road, Nellore 524001",

  /* ---------- Front desk hours (shown in Contact) ---------- */
  deskHours: "OPD: Mon–Sat, 9:00 AM – 8:00 PM · Emergency: 24 × 7",

  /* ---------- About ---------- */
  about:
    "Sudha Care Hospital has served families in Nellore for over 15 years. We combine experienced specialists, a clean and modern facility, an in-house lab and pharmacy, and honest, transparent billing — so you get the right care without the running around.",

  /* ---------- Highlights (short facts shown under the hero) ----------
     icon: one of  emergency, lab, pharmacy, shield, bed, clock          */
  highlights: [
    { icon: "emergency", title: "24 × 7 Emergency", text: "Casualty and ambulance support round the clock." },
    { icon: "lab",       title: "Lab & X-Ray",      text: "Most reports on the same day." },
    { icon: "pharmacy",  title: "In-house Pharmacy", text: "All prescribed medicines under one roof." },
    { icon: "shield",    title: "Insurance & Aarogyasri", text: "Cashless with major insurers (sample)." }
  ],

  /* ---------- Departments ----------
     id:   short code, used by doctors below
     icon: one of  stethoscope, child, bone, women, heart, eye, tooth, plus   */
  departments: [
    { id: "gm",    name: "General Medicine", icon: "stethoscope", text: "Fever, diabetes, BP, thyroid and everyday health problems." },
    { id: "paed",  name: "Paediatrics",      icon: "child",       text: "Newborn care, vaccinations and children's illnesses." },
    { id: "ortho", name: "Orthopaedics",     icon: "bone",        text: "Joint pain, fractures, back and sports injuries." },
    { id: "gyn",   name: "Gynaecology",      icon: "women",       text: "Pregnancy care, women's health and fertility advice." }
  ],

  /* ---------- Doctors ----------
     photo:  file in /images (e.g. "images/dr-arjun.jpg"); leave "" to show initials
     fee:    consultation fee in ₹
     slotMinutes: length of one appointment slot
     opd:    weekly OPD timings, 24h format. Days: Mon Tue Wed Thu Fri Sat Sun.
             A day can have more than one session. Leave a day out = no OPD.
     about:  optional one-line introduction                                     */
  currency: "₹",
  doctors: [
    {
      id: "arjun", name: "Dr. Arjun Varma", department: "gm",
      qualification: "MBBS, MD (General Medicine)", experience: 14, languages: "Telugu, English, Hindi",
      photo: "", fee: 400, slotMinutes: 15,
      opd: { Mon: [["09:00", "13:00"], ["17:00", "20:00"]], Tue: [["09:00", "13:00"], ["17:00", "20:00"]],
             Wed: [["09:00", "13:00"], ["17:00", "20:00"]], Thu: [["09:00", "13:00"], ["17:00", "20:00"]],
             Fri: [["09:00", "13:00"], ["17:00", "20:00"]], Sat: [["09:00", "13:00"]] }
    },
    {
      id: "meena", name: "Dr. Meena Reddy", department: "gm",
      qualification: "MBBS, MD (Internal Medicine)", experience: 9, languages: "Telugu, English",
      photo: "", fee: 350, slotMinutes: 15,
      opd: { Mon: [["14:00", "18:00"]], Wed: [["14:00", "18:00"]], Fri: [["14:00", "18:00"]], Sun: [["10:00", "13:00"]] }
    },
    {
      id: "kavya", name: "Dr. Kavya Nair", department: "paed",
      qualification: "MBBS, MD (Paediatrics)", experience: 11, languages: "Telugu, English, Malayalam",
      photo: "", fee: 450, slotMinutes: 20,
      opd: { Mon: [["10:00", "14:00"]], Tue: [["10:00", "14:00"]], Wed: [["10:00", "14:00"]],
             Thu: [["10:00", "14:00"]], Fri: [["10:00", "14:00"]], Sat: [["10:00", "14:00"], ["17:00", "19:00"]] }
    },
    {
      id: "suresh", name: "Dr. Suresh Babu", department: "ortho",
      qualification: "MBBS, MS (Orthopaedics)", experience: 18, languages: "Telugu, English, Tamil",
      photo: "", fee: 500, slotMinutes: 20,
      opd: { Mon: [["11:00", "15:00"]], Tue: [["16:00", "20:00"]], Thu: [["11:00", "15:00"]], Sat: [["16:00", "20:00"]] }
    },
    {
      id: "lakshmi", name: "Dr. Lakshmi Prasanna", department: "gyn",
      qualification: "MBBS, MS (Obstetrics & Gynaecology)", experience: 16, languages: "Telugu, English",
      photo: "", fee: 500, slotMinutes: 20,
      opd: { Mon: [["09:30", "13:30"]], Tue: [["09:30", "13:30"]], Wed: [["09:30", "13:30"]],
             Thu: [["09:30", "13:30"]], Fri: [["09:30", "13:30"]], Sat: [["09:30", "12:30"]] }
    },
    {
      id: "farah", name: "Dr. Farah Siddiqui", department: "gyn",
      qualification: "MBBS, DGO", experience: 7, languages: "Urdu, Telugu, English, Hindi",
      photo: "", fee: 400, slotMinutes: 20,
      opd: { Tue: [["16:00", "19:00"]], Thu: [["16:00", "19:00"]], Sat: [["16:00", "19:00"]] }
    }
  ],

  /* ---------- Booking ---------- */
  bookingDays: 7,          // how many days ahead patients can book
  minNoticeMinutes: 30,    // today's slots starting sooner than this are hidden

  /* ---------- Demo settings ----------
     demoNotice: shown in the footer. Set to "" for a real client.
     sampleAppointments: fills the dashboard with made-up patients (demo only).
     demoClinic: a single-doctor version shown at  ?clinic  (set to null to turn off). */
  demoNotice: "Sample website for demonstration. Hospital, doctors, patients and timings are fictional. Nothing you enter leaves this browser except a WhatsApp message you choose to send.",
  sampleAppointments: true,
  storageKey: "hospital-demo",
  demoClinic: {
    name: "Dr. Kavya's Child Clinic",
    tagline: "Gentle, expert care for your little ones",
    description: "Children's clinic in Nellore. Vaccinations, newborn care and treatment of common childhood illnesses by Dr. Kavya Nair, MD (Paediatrics).",
    whatsappMessage: "Hello Doctor, I would like to book an appointment for my child.",
    about: "Dr. Kavya Nair has cared for children in Nellore for over 11 years. The clinic follows the IAP vaccination schedule, keeps a separate waiting area for sick and well children, and takes time to answer every parent's questions.",
    deskHours: "Mon–Fri 10:00 AM – 2:00 PM · Sat also 5:00 – 7:00 PM",
    highlights: [
      { icon: "shield", title: "Vaccinations", text: "Full IAP schedule with reminders." },
      { icon: "clock",  title: "On-time OPD",  text: "Slot-based visits, short waiting." },
      { icon: "bed",    title: "Newborn care", text: "Growth checks and feeding advice." }
    ],
    departments: [{ id: "paed", name: "Paediatrics", icon: "child", text: "" }],
    doctors: [{
      id: "kavya", name: "Dr. Kavya Nair", department: "paed",
      qualification: "MBBS, MD (Paediatrics)", experience: 11, languages: "Telugu, English, Malayalam",
      photo: "", fee: 450, slotMinutes: 15,
      about: "Special interest in newborn care, childhood asthma and nutrition.",
      opd: { Mon: [["10:00", "14:00"]], Tue: [["10:00", "14:00"]], Wed: [["10:00", "14:00"]],
             Thu: [["10:00", "14:00"]], Fri: [["10:00", "14:00"]], Sat: [["10:00", "14:00"], ["17:00", "19:00"]] }
    }]
  },

  /* ---------- Footer credit ---------- */
  credit: { name: "Abhinav Chaitanya", url: "" }
};
