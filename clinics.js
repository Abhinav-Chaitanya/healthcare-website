/* ==========================================================================
   PROSPECT MOCK-UPS — one entry per clinic you pitch to.
   Open a mock-up at   /?c=slug   (e.g.  /?c=dr-nene-pune)

   Only fill in what you know from the clinic's Google Maps listing. Anything
   you leave out falls back to the generic clinic demo in config.js.
   Timings are SAMPLE timings until the doctor confirms them.
   ========================================================================== */

(function () {

  /* mk() builds a single-doctor clinic. Every value is plain text/number. */
  function mk(c) {
    var wa = String(c.phone).replace(/\D/g, "").replace(/^0+/, "");
    // WhatsApp works only on mobiles (10 digits starting 6-9); landlines get no WhatsApp buttons
    wa = /^[6-9]\d{9}$/.test(wa) ? "91" + wa : (/^91[6-9]\d{9}$/.test(wa) ? wa : "");
    var sessions = c.sessions || [["10:00", "13:00"], ["18:00", "20:00"]];
    var opd = {};
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach(function (d) { opd[d] = sessions; });
    var role = c.speciality || "General Physician";
    return {
      name: c.name,
      city: c.city,
      tagline: "Caring, unhurried consultations with " + c.doctor + (c.qualification ? ", " + c.qualification : "") + ".",
      description: c.name + " in " + c.area + ", " + c.city + ". Book your appointment with " + c.doctor + " online.",
      heroTitle: "Trusted care for your family in",
      heroHighlight: c.area,
      heroLabel: role + " clinic · " + c.area,
      phone: c.phone,
      emergency: "",
      whatsapp: wa,
      whatsappMessage: "Hello " + c.doctor + ", I would like to book an appointment.",
      email: "",
      address: c.address || (c.area + ", " + c.city),
      mapsLink: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.name + " " + c.area + " " + c.city),
      mapsQuery: c.name + " " + c.area + " " + c.city,
      deskHours: c.deskHours || "Mon–Sat, 10:00 AM – 1:00 PM · 6:00 – 8:00 PM (sample timings)",
      about: c.about || (c.doctor + " runs " + c.name + " in " + c.area + ", offering personal, unhurried consultations for patients of all ages."),
      aboutPoints: ["Personal attention from the doctor", "Slot-based visits, short waiting", "Book on WhatsApp or online"],
      stats: [],
      highlights: [
        { icon: "clock",  title: "On-time visits", text: "Pick a slot and walk in at your time." },
        { icon: "chat",   title: "WhatsApp booking", text: "Message the clinic directly." },
        { icon: "shield", title: "Your privacy", text: "Details used only for your appointment." }
      ],
      departments: [{ id: "gp", name: role, icon: "stethoscope", text: "" }],
      doctors: [{
        id: "doc", name: c.doctor, department: "gp",
        qualification: c.qualification || "", experience: 0,
        languages: c.languages || "English", photo: "", fee: c.fee || 300, slotMinutes: 15,
        about: c.doctorAbout || "", opd: opd
      }],
      demoNotice: "Sample website design prepared for " + c.name + ", not yet live. Timings, fee and photos are placeholders until the clinic confirms them.",
      sampleAppointments: false
    };
  }

  window.mkClinic = mk;

  window.CLINICS = {
    "dr-nene-pune":   mk({ name: "Dr Nene Clinic",   doctor: "Dr. Nene",   area: "Kothrud",    city: "Pune",      phone: "020 2538 3390", languages: "Marathi, Hindi, English" }),
    "sanjivani-mumbai": mk({ name: "Sanjivani Clinic", doctor: "Dr. (name)", area: "Borivali",   city: "Mumbai",    phone: "099679 86947",  languages: "Hindi, Marathi, English" }),
    "swastik-delhi":  mk({ name: "Swastik Clinic",   doctor: "Dr. (name)", area: "Rohini",     city: "Delhi",     phone: "098998 85939",  languages: "Hindi, English" }),
    "swagath-bengaluru": mk({ name: "Swagath Clinic", doctor: "Dr. (name)", area: "Jayanagar", city: "Bengaluru", phone: "098451 33191",  languages: "Kannada, English" })
  };
})();
