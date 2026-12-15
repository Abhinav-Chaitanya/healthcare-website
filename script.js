/* ==========================================================================
   Hospital demo — all behaviour. Reads everything from config.js.
   DEMO ONLY: appointments, logins and status changes are kept in this
   browser's localStorage. Nothing is sent to any server.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Setup ---------- */
  var BASE = window.HOSPITAL || {};
  // ?c=slug  -> a prospect mock-up taken from clinics.js (merged over the demo clinic defaults)
  var slugMatch = /[?&]c=([\w-]+)/.exec(location.search);
  var PROSPECT = slugMatch && window.CLINICS ? window.CLINICS[slugMatch[1].toLowerCase()] : null;
  // ?n=Clinic&d=Doctor&a=Area&t=Town&p=Phone[&q=Qualification&s=Speciality] -> built on the fly (see make.html)
  var qs = new URLSearchParams(location.search);
  if (!PROSPECT && qs.get("n") && qs.get("d") && window.mkClinic) {
    var cut = function (k, n) { return (qs.get(k) || "").slice(0, n || 80).trim(); };
    PROSPECT = window.mkClinic({ name: cut("n"), doctor: cut("d"), area: cut("a") || cut("t"), city: cut("t"),
      phone: cut("p", 20), qualification: cut("q"), speciality: cut("s") || undefined });
    slugMatch = [null, (cut("n") + "-" + cut("a")).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)];
  }
  var clinicDemo = !!(BASE.demoClinic && (PROSPECT || /[?&]clinic\b/.test(location.search)));
  var H = clinicDemo ? Object.assign({}, BASE, BASE.demoClinic, PROSPECT || {}) : BASE;
  if (PROSPECT) H.storageKey = "mock-" + slugMatch[1].toLowerCase();
  var DOCS = H.doctors || [];
  var DEPTS = (H.departments || []).filter(function (d) {
    return DOCS.some(function (doc) { return doc.department === d.id; });
  });
  var CLINIC = DOCS.length === 1;
  var TZ = H.timezone || "Asia/Kolkata";
  var KEY = (H.storageKey || "hospital-demo") + (clinicDemo ? "-clinic" : "");
  var WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var WEEK_MON = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  // No mobile number (e.g. landline only) -> hide every WhatsApp link instead of showing dead ones
  if (!String(H.whatsapp || "").replace(/\D/g, "")) {
    var st = document.createElement("style");
    st.textContent = 'a[href^="https://wa.me/"],.fab{display:none!important}';
    document.head.appendChild(st);
  }
  var money = function (n) { return (H.currency || "₹") + Number(n).toLocaleString("en-IN"); };
  var waLink = function (msg) { return "https://wa.me/" + String(H.whatsapp || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(msg); };
  var telLink = function (p) { return "tel:" + String(p || "").replace(/[^\d+]/g, ""); };
  var docById = function (id) { return DOCS.find(function (d) { return d.id === id; }); };
  var deptById = function (id) { return (H.departments || []).find(function (d) { return d.id === id; }) || { name: "", icon: "plus" }; };

  /* ---------- Icons (simple line icons) ---------- */
  var ICONS = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    next: '<path d="M9 18l6-6-6-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    rupee: '<path d="M6 4h12M6 9h12M14 20 7 13h2a4 4 0 0 0 0-9"/>',
    lang: '<path d="M4 5h9M8.5 3v2M6 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8M14 21l4-9 4 9M15.5 18h5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    emergency: '<path d="M12 7v6M9 10h6"/><path d="M5 20v-6a7 7 0 0 1 14 0v6z"/><path d="M3 20h18M12 2v1M4.2 5.2l.7.7M19.8 5.2l-.7.7"/>',
    lab: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
    pharmacy: '<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
    bed: '<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-8v5"/><circle cx="7" cy="11" r="2"/>',
    stethoscope: '<path d="M5 3H4v5a4 4 0 0 0 8 0V3h-1"/><path d="M8 12v2a6 6 0 0 0 12 0v-2"/><circle cx="20" cy="10" r="2"/>',
    child: '<circle cx="12" cy="6" r="3"/><path d="M12 9v6M8 12h8M9 21l3-6 3 6"/>',
    bone: '<path d="M17 10c.7.7 1.7.9 2.6.6A2.5 2.5 0 1 0 18 7.5 2.5 2.5 0 1 0 15.4 6c-.3.9-.1 1.9.6 2.6L8.6 16c-.7-.7-1.7-.9-2.6-.6A2.5 2.5 0 1 0 7.5 18a2.5 2.5 0 1 0 1.1 1.5c.3-.9.1-1.9-.6-2.6z"/>',
    women: '<circle cx="12" cy="9" r="5"/><path d="M12 14v8M9 19h6"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    tooth: '<path d="M12 5.5C10 3.5 5 3 5 8c0 3 1 5 1.5 8s1 5 2 5 1.5-4 3.5-4 2.5 4 3.5 4 1.5-2 2-5S19 11 19 8c0-5-5-4.5-7-2.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  var icon = function (name) {
    return '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || ICONS.plus) + "</svg></span>";
  };
  function paintIcons(root) {
    $$("[data-icon]", root).forEach(function (el) { el.outerHTML = icon(el.getAttribute("data-icon")); });
  }

  /* ---------- Time helpers (always in the hospital's time zone) ---------- */
  function nowTZ() {
    var g = {};
    try {
      new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date()).forEach(function (p) { g[p.type] = p.value; });
    } catch (e) {
      var d = new Date();
      g = { year: d.getFullYear(), month: String(d.getMonth() + 1).padStart(2, "0"), day: String(d.getDate()).padStart(2, "0"), hour: d.getHours(), minute: d.getMinutes() };
    }
    return { date: g.year + "-" + g.month + "-" + g.day, mins: (+g.hour % 24) * 60 + (+g.minute) };
  }
  var utc = function (key) { return new Date(key + "T00:00:00Z"); };
  function addDays(key, n) { var d = utc(key); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  var dow = function (key) { return WEEK[utc(key).getUTCDay()]; };
  var dateLabel = function (key, opts) {
    return utc(key).toLocaleDateString("en-IN", Object.assign({ timeZone: "UTC" }, opts || { weekday: "short", day: "numeric", month: "short", year: "numeric" }));
  };
  var toMins = function (t) { var p = String(t).split(":"); return (+p[0]) * 60 + (+p[1] || 0); };
  function fmtTime(m) {
    var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM";
    return ((h % 12) || 12) + ":" + String(mm).padStart(2, "0") + " " + ap;
  }
  function dayWord(key) {
    var today = nowTZ().date;
    if (key === today) return "Today";
    if (key === addDays(today, 1)) return "Tomorrow";
    return dateLabel(key, { weekday: "short", day: "numeric", month: "short" });
  }

  /* ---------- Local storage (demo "database") ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(KEY + ":" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(KEY + ":" + k, JSON.stringify(v)); } catch (e) { /* private mode: ignore */ } },
    del: function (k) { try { localStorage.removeItem(KEY + ":" + k); } catch (e) { /* ignore */ } }
  };

  /* ---------- Sample appointments (made-up patients, demo only) ---------- */
  var NAMES = [["Ramesh K.", "M", 54], ["Sravani P.", "F", 29], ["Venkat Rao M.", "M", 61], ["Ayesha B.", "F", 34], ["Kiran T.", "M", 8],
    ["Padma L.", "F", 47], ["Harsha V.", "M", 23], ["Divya S.", "F", 31], ["Mohan G.", "M", 39], ["Baby of Swathi", "F", 1],
    ["Naresh Ch.", "M", 45], ["Lalitha R.", "F", 66], ["Imran S.", "M", 28], ["Keerthi N.", "F", 26], ["Arun D.", "M", 12]];
  var REASONS = {
    gm: ["Fever & body pains", "Diabetes review", "BP check", "Thyroid follow-up", "Cough for a week"],
    paed: ["Vaccination", "Cough & cold", "Growth check", "Fever", "Stomach ache"],
    ortho: ["Knee pain", "Back pain", "Fracture review", "Shoulder pain", "Ankle sprain"],
    gyn: ["Antenatal check-up", "Routine check-up", "Scan review", "Irregular periods"],
    _: ["Consultation", "Follow-up visit", "Review reports"]
  };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function daySlots(doc, key) { // every slot start (minutes) on that date, by OPD timings
    var out = [], step = +doc.slotMinutes || 15;
    ((doc.opd || {})[dow(key)] || []).forEach(function (r) {
      for (var m = toMins(r[0]); m + step <= toMins(r[1]); m += step) out.push(m);
    });
    return out;
  }
  function sampleAppts() {
    if (!H.sampleAppointments) return [];
    var now = nowTZ(), out = [];
    for (var d = 0; d < 3; d++) {
      var key = addDays(now.date, d);
      DOCS.forEach(function (doc) {
        daySlots(doc, key).forEach(function (m) {
          var h = hash(key + doc.id + m);
          if (h % 100 >= (d === 0 ? 45 : 28)) return;
          var n = NAMES[h % NAMES.length], rs = REASONS[doc.department] || REASONS._;
          var past = d === 0 && m + (+doc.slotMinutes || 15) <= now.mins;
          var status = past ? (h % 9 === 0 ? "cancelled" : "completed") : (h % 3 === 0 ? "booked" : "confirmed");
          out.push({ id: "S-" + key + "-" + doc.id + "-" + m, doctorId: doc.id, date: key, time: m,
            patient: { name: n[0], gender: n[1], age: n[2], phone: "98xxxxxx" + (h % 90 + 10) },
            reason: rs[(h >> 3) % rs.length], status: status, source: "sample" });
        });
      });
    }
    return out;
  }
  function allAppts() {
    var st = store.get("status", {});
    return sampleAppts().concat(store.get("appts", [])).map(function (a) {
      if (st[a.id]) a.status = st[a.id];
      return a;
    });
  }
  function setStatus(id, status) { var st = store.get("status", {}); st[id] = status; store.set("status", st); }
  function takenMap(docId, key, list) {
    var t = {};
    (list || allAppts()).forEach(function (a) { if (a.doctorId === docId && a.date === key && a.status !== "cancelled") t[a.time] = true; });
    return t;
  }
  function slotsFor(doc, key, list) { // future slots on a date, each with taken flag
    var now = nowTZ(), taken = takenMap(doc.id, key, list), lead = +H.minNoticeMinutes || 0;
    return daySlots(doc, key).filter(function (m) { return !(key === now.date && m < now.mins + lead); })
      .map(function (m) { return { m: m, taken: !!taken[m] }; });
  }
  function tokenFor(doc, key, m) { return daySlots(doc, key).indexOf(m) + 1; }
  function nextAvailable(doc, list) {
    var today = nowTZ().date;
    for (var i = 0; i < (+H.bookingDays || 7); i++) {
      var key = addDays(today, i);
      var free = slotsFor(doc, key, list).find(function (s) { return !s.taken; });
      if (free) return dayWord(key) + ", " + fmtTime(free.m);
    }
    return "";
  }

  /* ---------- Display helpers ---------- */
  function initials(name) {
    return String(name).replace(/^Dr\.?\s*/i, "").split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase();
  }
  function avatar(doc, cls) {
    return '<span class="avatar ' + (cls || "") + '" aria-hidden="true">' + (doc.photo
      ? '<img src="' + esc(doc.photo) + '" alt="" loading="lazy" width="96" height="96" onerror="this.replaceWith(document.createTextNode(\'' + esc(initials(doc.name)) + '\'))">'
      : esc(initials(doc.name))) + "</span>";
  }
  var fmtRange = function (r) { return fmtTime(toMins(r[0])) + " – " + fmtTime(toMins(r[1])); };
  function opdSummary(doc) { // e.g. ["Mon – Fri: 9:00 AM – 1:00 PM, 5:00 PM – 8:00 PM", "Sat: ..."]
    var groups = [];
    WEEK_MON.forEach(function (d) {
      var r = (doc.opd || {})[d];
      if (!r || !r.length) { groups.push(null); return; }
      var txt = r.map(fmtRange).join(", "), last = groups[groups.length - 1];
      if (last && last.txt === txt) last.to = d; else groups.push({ from: d, to: d, txt: txt });
    });
    return groups.filter(Boolean).map(function (g) { return (g.from === g.to ? g.from : g.from + " – " + g.to) + ": " + g.txt; });
  }
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function waBookingMsg(a) {
    var doc = docById(a.doctorId) || {};
    var p = a.patient || {};
    return [
      "*Appointment request — " + H.name + "*",
      "*Doctor:* " + doc.name + (CLINIC ? "" : " (" + deptById(doc.department).name + ")"),
      "*Date:* " + dateLabel(a.date),
      "*Time:* " + fmtTime(a.time),
      a.token ? "*Token:* " + a.token : "",
      p.name ? "*Patient:* " + p.name + ", " + p.age + " yrs, " + (p.gender || "") : "",
      p.phone ? "*Mobile:* +91 " + p.phone : "",
      a.reason ? "*Reason:* " + a.reason : ""
    ].filter(Boolean).join("\n");
  }

  /* ======================================================================
     HOME
     ====================================================================== */
  document.title = H.name + (H.city ? ", " + H.city : "") + " · Book OPD Appointment";
  var metaDesc = $('meta[name="description"]');
  if (metaDesc && H.description) metaDesc.setAttribute("content", H.description);

  $$("[data-name]").forEach(function (el) { el.textContent = H.name; });
  $$("[data-tagline]").forEach(function (el) { el.textContent = H.tagline || ""; });
  $$("[data-address]").forEach(function (el) { el.textContent = H.address || ""; });
  $$("[data-desk]").forEach(function (el) { el.textContent = H.deskHours || ""; });
  $$("[data-about]").forEach(function (el) { el.textContent = H.about || ""; });
  $$("[data-tel]").forEach(function (el) { el.href = telLink(H.phone); });
  $$("[data-phone-text]").forEach(function (el) { el.textContent = H.phone; });
  $$("[data-wa]").forEach(function (el) { el.href = waLink(H.whatsappMessage || "Hello, I would like to book an appointment."); });
  $$("[data-maps]").forEach(function (el) { el.href = H.mapsLink || "#"; });
  $$("[data-mail]").forEach(function (el) { el.href = "mailto:" + H.email; el.textContent = H.email; if (!H.email) el.closest("li").remove(); });
  var emg = $("[data-emergency]");
  if (H.emergency) { emg.href = telLink(H.emergency); $("[data-emergency-num]").textContent = H.emergency; }
  else emg.remove();

  $("[data-hero-label]").textContent = H.heroLabel ||
    (CLINIC ? deptById(DOCS[0] && DOCS[0].department).name + " clinic · " + (H.city || "") : "Multispeciality Hospital · " + (H.city || ""));

  $("#highlights").innerHTML = (H.highlights || []).map(function (h) {
    return '<li class="hl reveal"><span class="hl__ico">' + icon(h.icon) + "</span><b>" + esc(h.title) + "</b><span>" + esc(h.text) + "</span></li>";
  }).join("");

  /* ---------- Hero ---------- */
  $("[data-hero-title]").textContent = H.heroTitle || H.name;
  $("[data-hero-highlight]").textContent = H.heroHighlight || "";
  var heroImg = $("#heroImg");
  heroImg.src = H.heroImage || (DOCS[0] && DOCS[0].photo) || "";
  if (!heroImg.getAttribute("src")) heroImg.remove();
  function renderHeroFloats(list) {
    // the doctor with the soonest free slot, shown in a floating card
    var best = null, heroDoc = H.heroDoctor || "arjun";
    DOCS.forEach(function (doc) {
      if (DOCS.length > 1 && doc.id === heroDoc) return; // don't repeat the doctor in the big photo
      var today = nowTZ().date;
      for (var i = 0; i < (+H.bookingDays || 7); i++) {
        var key = addDays(today, i), s = slotsFor(doc, key, list).find(function (x) { return !x.taken; });
        if (s) { var t = i * 1440 + s.m; if (!best || t < best.t) best = { doc: doc, t: t, key: key, m: s.m }; return; }
      }
    });
    $("#floatDoc").innerHTML = best ? (best.doc.photo ? '<img src="' + esc(best.doc.photo) + '" alt="" width="42" height="42">' : "") +
      '<div><b>' + esc(best.doc.name) + '</b><span class="live">● Next free: ' + esc(dayWord(best.key)) + ", " + fmtTime(best.m) + "</span></div>" : "";
    $("#floatDoc").hidden = !best;
    $("#floatInfo").innerHTML = CLINIC
      ? '<span class="float__ico" style="background:#e8f8f6;color:#0d9488">' + icon("rupee") + "</span><div><b>" + money(DOCS[0].fee) + "</b><span>Consultation</span></div>"
      : '<span class="float__ico">' + icon("emergency") + "</span><div><b>24 × 7</b><span>Emergency care</span></div>";
  }

  /* ---------- Numbers band (counts up when it scrolls into view) ---------- */
  var stats = H.stats || [];
  if (!stats.length) $(".stats-wrap").remove();
  else {
    $("#statsBand").style.setProperty("--n", stats.length);
    $("#statsBand").innerHTML = stats.map(function (s) {
      return '<div class="stat-item"><b data-count="' + (+s.value || 0) + '" data-suffix="' + esc(s.suffix || "") + '">0' + esc(s.suffix || "") + "</b><span>" + esc(s.label) + "</span></div>";
    }).join("");
  }
  function countUp(el) {
    var end = +el.getAttribute("data-count"), suf = el.getAttribute("data-suffix") || "", t0 = null;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function step(t) {
      if (!t0) t0 = t;
      var p = reduce ? 1 : Math.min((t - t0) / 1400, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString("en-IN") + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- About ---------- */
  var aboutImg = $("#aboutImg");
  if (H.aboutImage) aboutImg.src = H.aboutImage; else $(".about__media").remove();
  var yrs = stats.find(function (s) { return /year/i.test(s.label); });
  if (yrs) $("[data-years]").textContent = yrs.value + "+"; else if ($(".about__badge")) $(".about__badge").remove();
  $("#aboutPoints").innerHTML = (H.aboutPoints || []).map(function (p) { return "<li>" + icon("check") + "<span>" + esc(p) + "</span></li>"; }).join("");

  function docPhoto(doc) {
    return doc.photo
      ? '<img src="' + esc(doc.photo) + '" alt="Photo of ' + esc(doc.name) + '" loading="lazy" width="480" height="430" onerror="this.remove()">'
      : "";
  }
  function docCard(doc, list) {
    var next = nextAvailable(doc, list);
    return '<article class="doc">' +
      '<div class="doc__photo"><span class="doc__initials" aria-hidden="true">' + esc(initials(doc.name)) + "</span>" + docPhoto(doc) +
      (doc.experience ? '<span class="doc__exp">' + esc(doc.experience) + " yrs exp</span>" : "") +
      '<span class="doc__avail' + (next ? "" : " doc__avail--none") + '">' + (next ? esc(next) : "No free slots this week") + "</span></div>" +
      '<div class="doc__body">' + (CLINIC ? "" : '<span class="doc__dept">' + esc(deptById(doc.department).name) + "</span>") +
      "<h3>" + esc(doc.name) + '</h3><p class="doc__qual">' + esc(doc.qualification) + "</p>" +
      '<ul class="doc__meta">' +
      "<li>" + icon("clock") + "<span>" + opdSummary(doc).map(esc).join("<br>") + "</span></li>" +
      "<li>" + icon("rupee") + '<span>Consultation <span class="fee">' + money(doc.fee) + "</span></span></li>" +
      (doc.languages ? "<li>" + icon("lang") + "<span>" + esc(doc.languages) + "</span></li>" : "") +
      "</ul>" +
      '<button type="button" class="btn btn--primary btn--block" data-book-doc="' + esc(doc.id) + '">' + icon("calendar") + " Book appointment</button>" +
      "</div></article>";
  }

  var homeFilter = "all";
  function renderHome() {
    var list = allAppts();
    renderHeroFloats(list);
    if (CLINIC) {
      var doc = DOCS[0];
      $("#departments").hidden = true;
      $("#doctors").hidden = true;
      $("#doctor-profile").hidden = false;
      $("[data-nav-doctors]").setAttribute("href", "#doctor-profile");
      $("[data-nav-doctors]").textContent = "Doctor & timings";
      $("[data-about-title]").textContent = "About the clinic";
      var today = dow(nowTZ().date), next = nextAvailable(doc, list);
      $("#profileCard").innerHTML = '<div class="profile reveal">' +
        '<div class="card profile__card"><div class="profile__head">' + avatar(doc, "avatar--lg") + "<div><h2>" + esc(doc.name) + '</h2><p class="doc__qual">' + esc(doc.qualification) + "</p></div></div>" +
        (doc.about ? '<p style="margin-top:14px">' + esc(doc.about) + "</p>" : "") +
        '<ul class="doc__meta" style="margin:14px 0">' +
        (doc.experience ? "<li>" + icon("user") + "<span>" + esc(doc.experience) + " years experience</span></li>" : "") +
        "<li>" + icon("rupee") + "<span>Consultation fee " + money(doc.fee) + "</span></li>" +
        (doc.languages ? "<li>" + icon("lang") + "<span>Speaks " + esc(doc.languages) + "</span></li>" : "") + "</ul>" +
        (next ? '<p class="next">Next available: ' + esc(next) + "</p>" : '<p class="next next--none">No free slots this week</p>') +
        '<div class="btns" style="justify-content:flex-start"><button type="button" class="btn btn--primary" data-book-doc="' + esc(doc.id) + '">' + icon("calendar") + ' Book appointment</button>' +
        '<a class="btn btn--wa" target="_blank" rel="noopener" href="' + esc(waLink(H.whatsappMessage || "")) + '">' + icon("chat") + " WhatsApp</a></div></div>" +
        '<div class="card"><h3>Weekly OPD timings</h3><table class="timings"><tbody>' +
        WEEK_MON.map(function (d) {
          var r = (doc.opd || {})[d];
          return '<tr class="' + (d === today ? "is-today" : "") + '"><th scope="row">' + d + (d === today ? " <small>(today)</small>" : "") + "</th>" +
            (r && r.length ? "<td>" + r.map(fmtRange).join("<br>") + "</td>" : '<td class="off">Closed</td>') + "</tr>";
        }).join("") + "</tbody></table></div></div>";
      observeReveals();
      return;
    }
    $("#deptGrid").innerHTML = DEPTS.map(function (d) {
      var n = DOCS.filter(function (doc) { return doc.department === d.id; }).length;
      return '<button type="button" class="card dept reveal" data-book-dept="' + esc(d.id) + '"><span class="dept__ico">' + icon(d.icon) + "</span><h3>" + esc(d.name) +
        "</h3><p>" + esc(d.text || "") + "</p><small>" + n + (n === 1 ? " doctor" : " doctors") + " · Book now " + icon("next") + "</small></button>";
    }).join("");
    $("#docFilter").innerHTML = [{ id: "all", name: "All" }].concat(DEPTS).map(function (d) {
      return '<button type="button" class="chip" data-filter="' + esc(d.id) + '" aria-pressed="' + (homeFilter === d.id) + '">' + esc(d.name) + "</button>";
    }).join("");
    $("#docGrid").innerHTML = DOCS.filter(function (doc) { return homeFilter === "all" || doc.department === homeFilter; })
      .map(function (doc) { return docCard(doc, list); }).join("");
    observeReveals();
  }

  /* ---------- Scroll reveal + header shadow ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      $$("[data-count]", en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  function observeReveals() {
    $$(".reveal:not(.is-in)").forEach(function (el, i) {
      if (!io) { el.classList.add("is-in"); $$("[data-count]", el).forEach(countUp); return; }
      if (el.parentElement && /grid|highlights|how/.test(el.parentElement.className)) el.style.transitionDelay = (Array.prototype.indexOf.call(el.parentElement.children, el) % 4) * 0.08 + "s";
      io.observe(el);
    });
  }
  var nav = $("#nav");
  window.addEventListener("scroll", function () { nav.classList.toggle("is-scrolled", window.scrollY > 10); }, { passive: true });
  $("#docFilter").addEventListener("click", function (e) {
    var b = e.target.closest("[data-filter]");
    if (b) { homeFilter = b.getAttribute("data-filter"); renderHome(); }
  });

  // Map loads only when asked (saves mobile data and keeps Google off the page until needed)
  $("#mapLoad").addEventListener("click", function () {
    $("#map").innerHTML = '<iframe title="Map to ' + esc(H.name) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' +
      encodeURIComponent(H.mapsQuery || H.address || "") + '&output=embed"></iframe>';
  });

  // Footer
  $("#demoNotice").textContent = H.demoNotice || "";
  if (!H.demoNotice) $("#demoNotice").remove();
  if (PROSPECT) {
    $("#demoSwitch").remove();
  } else if (BASE.demoClinic) {
    $("#demoSwitch").innerHTML = clinicDemo
      ? '<a href="./">See the multi-department hospital version →</a>'
      : '<a href="?clinic">See the single-doctor clinic version →</a>';
  }
  $("#year").textContent = nowTZ().date.slice(0, 4);
  if (H.credit && H.credit.name) {
    $("#credit").innerHTML = " · Website by " + (H.credit.url ? '<a href="' + esc(H.credit.url) + '" target="_blank" rel="noopener">' + esc(H.credit.name) + "</a>" : esc(H.credit.name));
  }

  /* ======================================================================
     Email verification code (demo: any 6 digits work; no email is sent)
     ====================================================================== */
  var otpDlg = $("#otpDialog"), otp = { phone: "", cb: null, timer: null };
  function openOtp(phone, cb) {
    otp.phone = phone; otp.cb = cb;
    $("#otpPhone").textContent = phone;
    $("#otpInput").value = ""; $("#otpError").textContent = "";
    if (otpDlg.showModal) otpDlg.showModal(); else otpDlg.setAttribute("open", "");
    startResend();
    setTimeout(function () { $("#otpInput").focus(); }, 50);
  }
  function closeOtp() { clearInterval(otp.timer); if (otpDlg.close) otpDlg.close(); else otpDlg.removeAttribute("open"); }
  function startResend() {
    var left = 30, b = $("#otpResend");
    b.disabled = true; b.textContent = "Resend code in " + left + "s";
    clearInterval(otp.timer);
    otp.timer = setInterval(function () {
      left--;
      if (left <= 0) { clearInterval(otp.timer); b.disabled = false; b.textContent = "Resend code"; }
      else b.textContent = "Resend code in " + left + "s";
    }, 1000);
  }
  $("#otpResend").addEventListener("click", function () { toast("Demo: code “sent” again"); startResend(); });
  $("#otpCancel").addEventListener("click", closeOtp);
  $("#otpInput").addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 6); $("#otpError").textContent = ""; });
  $("#otpForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!/^\d{6}$/.test($("#otpInput").value)) { $("#otpError").textContent = "Please enter the 6-digit code."; return; }
    store.set("email", otp.phone);
    closeOtp();
    toast("Email verified");
    if (otp.cb) otp.cb();
  });
  var validPhone = function (p) { return /^[6-9]\d{9}$/.test(p); };
  var cleanPhone = function (p) { return String(p || "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); };
  var validEmail = function (e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); };
  var emailField = function (id, val) {
    return '<label class="field"><span>Email</span><input id="' + id + '" type="email" inputmode="email" autocomplete="email" maxlength="80" required value="' + esc(val || "") + '"></label>';
  };
  var phoneField = function (id, val) {
    return '<label class="field"><span>Mobile number</span><span class="phone-in"><em>+91</em><input id="' + id + '" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" required value="' + esc(val || "") + '"></span></label>';
  };

  /* ======================================================================
     BOOKING FLOW
     ====================================================================== */
  var STEPS = CLINIC ? ["slot", "details", "review"] : ["dept", "doc", "slot", "details", "review"];
  var TITLES = { dept: "Choose a department", doc: "Choose a doctor", slot: "Pick a date & time", details: "Patient details", review: "Review & confirm", done: "Appointment booked" };
  var B, pendingBook = null;
  function resetBooking(pre) {
    B = { step: 0, dept: null, doc: CLINIC ? DOCS[0].id : null, date: null, time: null, patient: null, done: null };
    pre = pre || {};
    if (pre.doc) { B.doc = pre.doc; B.dept = (docById(pre.doc) || {}).department; B.step = STEPS.indexOf("slot"); }
    else if (pre.dept) { B.dept = pre.dept; B.step = STEPS.indexOf("doc"); }
  }
  function animBody(el) { el.classList.remove("is-anim"); void el.offsetWidth; el.classList.add("is-anim"); }
  function goStep(i) { B.step = i; renderBook(); animBody($("#bookBody")); focusTitle(); window.scrollTo(0, 0); }

  function renderBook() {
    var key = B.done ? "done" : STEPS[B.step];
    $("#stepTitle").textContent = TITLES[key];
    $("#stepCount").textContent = B.done ? "All done" : "Step " + (B.step + 1) + " of " + STEPS.length;
    $("#stepBar").style.width = (B.done ? 100 : (B.step + 1) / (STEPS.length + 1) * 100) + "%";
    $("#bookBack").hidden = !!B.done;
    var body = $("#bookBody"), list = allAppts(), doc = docById(B.doc);

    if (key === "dept") {
      body.innerHTML = '<div class="list">' + DEPTS.map(function (d) {
        var n = DOCS.filter(function (x) { return x.department === d.id; }).length;
        return '<button type="button" class="card pick" data-dept="' + esc(d.id) + '"><span class="dept__ico">' + icon(d.icon) + '</span><span class="pick__main"><h3>' + esc(d.name) +
          "</h3><p>" + n + (n === 1 ? " doctor" : " doctors") + (d.text ? " · " + esc(d.text) : "") + '</p></span><span class="pick__go">' + icon("next") + "</span></button>";
      }).join("") + "</div>";
    }

    else if (key === "doc") {
      body.innerHTML = '<p class="hint" style="margin-bottom:12px">' + esc(deptById(B.dept).name) + '</p><div class="list">' +
        DOCS.filter(function (x) { return x.department === B.dept; }).map(function (x) {
          var next = nextAvailable(x, list);
          return '<button type="button" class="card pick" data-doc="' + esc(x.id) + '">' + avatar(x) + '<span class="pick__main"><h3>' + esc(x.name) + "</h3><p>" + esc(x.qualification) +
            " · " + money(x.fee) + "</p>" + (next ? '<p class="next">Next: ' + esc(next) + "</p>" : '<p class="next next--none">No free slots this week</p>') +
            '</span><span class="pick__go">' + icon("next") + "</span></button>";
        }).join("") + "</div>";
    }

    else if (key === "slot") {
      var today = nowTZ().date, days = [];
      for (var i = 0; i < (+H.bookingDays || 7); i++) {
        var k = addDays(today, i), s = slotsFor(doc, k, list);
        days.push({ key: k, slots: s, free: s.filter(function (x) { return !x.taken; }).length });
      }
      if (!B.date || !days.some(function (d) { return d.key === B.date && d.free; })) {
        var first = days.find(function (d) { return d.free; });
        B.date = first ? first.key : days[0].key; B.time = null;
      }
      var cur = days.find(function (d) { return d.key === B.date; });
      var groups = [["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]];
      var slotHtml = cur.slots.length ? groups.map(function (g) {
        var s = cur.slots.filter(function (x) { return x.m >= g[1] && x.m < g[2]; });
        if (!s.length) return "";
        return '<div class="slot-group"><h3>' + g[0] + '</h3><div class="slots">' + s.map(function (x) {
          return '<button type="button" class="slot" data-time="' + x.m + '" aria-pressed="' + (B.time === x.m) + '"' + (x.taken ? ' disabled aria-label="' + fmtTime(x.m) + ', already booked"' : "") + ">" + fmtTime(x.m) + "</button>";
        }).join("") + "</div></div>";
      }).join("") : '<p class="empty">No OPD on this day. Please pick another date.</p>';
      body.innerHTML = '<div class="mini">' + avatar(doc) + "<div><b>" + esc(doc.name) + "</b><span>" + esc(doc.qualification) + " · " + money(doc.fee) + "</span></div></div>" +
        '<div class="days" role="group" aria-label="Choose a date">' + days.map(function (d) {
          var dt = utc(d.key);
          return '<button type="button" class="day" data-date="' + d.key + '" aria-pressed="' + (d.key === B.date) + '"' + (d.free ? "" : " disabled") +
            ' aria-label="' + esc(dateLabel(d.key, { weekday: "long", day: "numeric", month: "long" })) + ", " + (d.free ? d.free + " free slots" : "no free slots") + '">' +
            "<small>" + (d.key === today ? "Today" : WEEK[dt.getUTCDay()]) + "</small><b>" + dt.getUTCDate() + "</b><small>" +
            (d.free ? d.free + " free" : "Full/closed") + "</small></button>";
        }).join("") + "</div>" +
        '<p class="hint">Times shown in IST. Greyed-out times are already booked.</p>' + slotHtml +
        '<div class="sticky-cta"><button type="button" class="btn btn--primary btn--block btn--lg" id="slotNext"' + (B.time == null ? " disabled" : "") + ">Continue" +
        (B.time != null ? " · " + esc(dayWord(B.date)) + ", " + fmtTime(B.time) : "") + "</button>" +
        '<p class="hint" style="text-align:center;margin-top:8px">Prefer to talk? <a target="_blank" rel="noopener" href="' +
        esc(waLink("Hello, I would like an appointment with " + doc.name + (B.time != null ? " on " + dateLabel(B.date) + " at " + fmtTime(B.time) : "") + ".")) +
        '">Request on WhatsApp</a></p></div>';
    }

    else if (key === "details") {
      var p = B.patient || store.get("last", null) || {};
      var ph = p.phone || "", em = p.email || store.get("email", "");
      body.innerHTML = '<form class="form" id="detailsForm" novalidate>' +
        '<p class="demo-tip">' + icon("info") + "<span>Demo website: please use a made-up name. Don't enter real medical details.</span></p>" +
        '<label class="field"><span>Patient name</span><input id="pName" autocomplete="name" required maxlength="60" value="' + esc(p.name || "") + '"></label>' +
        '<div class="row2"><label class="field"><span>Age (years)</span><input id="pAge" type="number" inputmode="numeric" min="0" max="120" required value="' + esc(p.age == null ? "" : p.age) + '"></label>' +
        '<label class="field"><span>Gender</span><select id="pGender" required><option value="">Select</option>' +
        ["Female", "Male", "Other"].map(function (g) { return "<option" + (p.gender === g ? " selected" : "") + ">" + g + "</option>"; }).join("") + "</select></label></div>" +
        phoneField("pPhone", ph) +
        emailField("pEmail", em) +
        '<p class="hint">We will email a 6-digit code to verify your email, and send your confirmation there.</p>' +
        '<label class="field"><span>Reason for visit <small>(optional)</small></span><textarea id="pReason" maxlength="200" placeholder="e.g. Fever for 3 days">' + esc(B.patient ? B.patient.reason || "" : "") + "</textarea></label>" +
        '<p class="error" id="pError" role="alert"></p>' +
        '<button type="submit" class="btn btn--primary btn--block btn--lg">Continue</button></form>';
    }

    else if (key === "review") {
      var pt = B.patient;
      body.innerHTML = '<div class="card"><div class="mini" style="margin:-4px -4px 16px">' + avatar(doc) + "<div><b>" + esc(doc.name) + "</b><span>" +
        esc(CLINIC ? doc.qualification : deptById(doc.department).name) + "</span></div></div>" +
        '<dl class="summary">' +
        "<dt>Date</dt><dd>" + esc(dateLabel(B.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })) + "</dd>" +
        "<dt>Time</dt><dd>" + fmtTime(B.time) + " (IST)</dd>" +
        "<dt>Token</dt><dd>" + tokenFor(doc, B.date, B.time) + "</dd>" +
        "<dt>Patient</dt><dd>" + esc(pt.name) + ", " + esc(pt.age) + " yrs, " + esc(pt.gender) + "</dd>" +
        "<dt>Mobile</dt><dd>+91 " + esc(pt.phone) + "</dd>" +
        "<dt>Email</dt><dd>" + esc(pt.email) + "</dd>" +
        (pt.reason ? "<dt>Reason</dt><dd>" + esc(pt.reason) + "</dd>" : "") +
        "<dt>Fee</dt><dd>" + money(doc.fee) + " · pay at the reception</dd></dl>" +
        '<p class="hint">Please arrive 10 minutes early and bring old prescriptions and reports.</p></div>' +
        '<div class="sticky-cta"><button type="button" class="btn btn--primary btn--block btn--lg" id="confirmBook">' + icon("check") + " Confirm appointment</button></div>";
    }

    else if (key === "done") {
      var a = B.done, d2 = docById(a.doctorId);
      body.innerHTML = '<div class="success"><div class="success__ico">' + icon("check") + "</div>" +
        '<div class="token-card"><span>Token number</span><div class="token">' + a.token + "</div></div>" +
        "<p><b>" + esc(d2.name) + "</b><br>" + esc(dateLabel(a.date, { weekday: "long", day: "numeric", month: "long" })) + " at " + fmtTime(a.time) + "</p>" +
        '<p class="hint">Saved in <a href="#/my">My appointments</a>. A confirmation email goes to you and to the doctor. (Demo: no email is actually sent.)</p>' +
        '<div class="btns" style="margin-top:18px"><a class="btn btn--wa" target="_blank" rel="noopener" href="' + esc(waLink(waBookingMsg(a))) + '">' + icon("chat") + " Also send on WhatsApp</a>" +
        '<a class="btn btn--ghost" href="#/my">My appointments</a>' +
        '<button type="button" class="btn btn--ghost" id="bookAnother">Book another</button></div></div>';
    }
  }

  $("#bookBack").addEventListener("click", function () {
    if (B.step > 0 && !B.done) goStep(B.step - 1);
    else location.hash = "#top";
  });
  $("#bookBody").addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-dept]"))) { B.dept = t.getAttribute("data-dept"); B.doc = null; goStep(B.step + 1); }
    else if ((t = e.target.closest("[data-doc]"))) { var id = t.getAttribute("data-doc"); if (B.doc !== id) { B.date = null; B.time = null; } B.doc = id; goStep(B.step + 1); }
    else if ((t = e.target.closest(".day"))) { B.date = t.getAttribute("data-date"); B.time = null; renderBook(); }
    else if ((t = e.target.closest(".slot"))) { B.time = +t.getAttribute("data-time"); renderBook(); var n = $("#slotNext"); if (n) n.focus({ preventScroll: true }); }
    else if (e.target.closest("#slotNext")) goStep(B.step + 1);
    else if (e.target.closest("#confirmBook")) confirmBooking();
    else if (e.target.closest("#bookAnother")) { resetBooking(); goStep(B.step); }
  });
  $("#bookBody").addEventListener("input", function (e) {
    var pe = $("#pError"); if (pe) pe.textContent = "";
    if (e.target.id === "pPhone") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
  });
  $("#bookBody").addEventListener("submit", function (e) {
    if (e.target.id !== "detailsForm") return;
    e.preventDefault();
    var p = {
      name: $("#pName").value.trim(), age: $("#pAge").value.trim(), gender: $("#pGender").value,
      phone: cleanPhone($("#pPhone").value), email: $("#pEmail").value.trim().toLowerCase(), reason: $("#pReason").value.trim()
    };
    var err = !p.name ? ["pName", "Please enter the patient's name."]
      : (p.age === "" || +p.age < 0 || +p.age > 120) ? ["pAge", "Please enter a valid age."]
      : !p.gender ? ["pGender", "Please select gender."]
      : !validPhone(p.phone) ? ["pPhone", "Please enter a valid 10-digit mobile number."]
      : !validEmail(p.email) ? ["pEmail", "Please enter a valid email address."] : null;
    if (err) { $("#pError").textContent = err[1]; $("#" + err[0]).focus(); return; }
    B.patient = p;
    var next = function () { goStep(B.step + 1); };
    if (store.get("email", "") === p.email) next(); else openOtp(p.email, next);
  });

  function confirmBooking() {
    var doc = docById(B.doc);
    if (takenMap(doc.id, B.date)[B.time] || !slotsFor(doc, B.date).some(function (s) { return s.m === B.time; })) {
      toast("Sorry, that slot was just taken. Please pick another.");
      B.time = null; goStep(STEPS.indexOf("slot")); return;
    }
    var a = {
      id: "A" + Date.now().toString(36), doctorId: doc.id, date: B.date, time: B.time,
      token: tokenFor(doc, B.date, B.time), patient: B.patient, reason: B.patient.reason,
      status: "booked", source: "online", createdAt: new Date().toISOString()
    };
    var mine = store.get("appts", []); mine.push(a); store.set("appts", mine);
    store.set("last", { name: B.patient.name, age: B.patient.age, gender: B.patient.gender, phone: B.patient.phone, email: B.patient.email });
    B.done = a;
    renderBook(); focusTitle(); window.scrollTo(0, 0);
  }

  /* ======================================================================
     MY APPOINTMENTS (patient, demo login)
     ====================================================================== */
  function isPast(a) {
    var now = nowTZ();
    return a.date < now.date || (a.date === now.date && a.time < now.mins);
  }
  function apptCard(a, actions) {
    var doc = docById(a.doctorId) || { name: "Doctor", department: "" };
    return '<article class="card appt"><div class="appt__top"><div><div class="appt__when">' + esc(dayWord(a.date)) + ", " + fmtTime(a.time) +
      '</div><div class="appt__who">' + esc(doc.name) + (CLINIC ? "" : " · " + esc(deptById(doc.department).name)) + "</div></div>" +
      '<span class="badge badge--' + a.status + '">' + a.status + "</span></div>" +
      '<div class="appt__who">Token ' + (a.token || tokenFor(doc, a.date, a.time)) + " · " + esc(a.patient.name) + ", " + esc(a.patient.age) + " yrs</div>" +
      (actions ? '<div class="appt__btns">' + actions + "</div>" : "") + "</article>";
  }
  function renderMy() {
    var body = $("#myBody"), phone = store.get("email", "");
    if (!phone) {
      body.innerHTML = '<form class="card form login-card" id="myLogin" novalidate><p>Log in with your email to see and manage your bookings.</p>' +
        emailField("myEmail", (store.get("last", {}) || {}).email) + '<p class="error" id="myError" role="alert"></p>' +
        '<button class="btn btn--primary btn--block" type="submit">Email me a code</button>' +
        '<p class="demo-tip">' + icon("info") + "<span>Demo: no email is sent, any 6-digit code works.</span></p></form>";
      return;
    }
    var mine = allAppts().filter(function (a) { return a.source === "online" && a.patient && a.patient.email === phone; })
      .sort(function (x, y) { return (x.date + String(x.time).padStart(4, "0")).localeCompare(y.date + String(y.time).padStart(4, "0")); });
    var up = mine.filter(function (a) { return !isPast(a); }), past = mine.filter(isPast).reverse();
    body.innerHTML = '<div class="bar"><span class="hint">Logged in as <b>' + esc(phone) + "</b></span>" +
      '<button type="button" class="btn btn--ghost btn--sm" id="myLogout">Log out</button></div>' +
      (mine.length ? "" : '<div class="empty"><p>No appointments yet.</p><a class="btn btn--primary" href="#/book">Book an appointment</a></div>') +
      (up.length ? '<h2 class="subhead">Upcoming</h2><div class="list">' + up.map(function (a) {
        var can = a.status === "booked" || a.status === "confirmed";
        return apptCard(a, (can ? '<button type="button" class="btn btn--danger btn--sm" data-cancel="' + esc(a.id) + '">Cancel</button>' : "") +
          '<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="' + esc(waLink(waBookingMsg(a))) + '">' + icon("chat") + " WhatsApp</a>");
      }).join("") + "</div>" : "") +
      (past.length ? '<h2 class="subhead">Past</h2><div class="list">' + past.map(function (a) { return apptCard(a); }).join("") + "</div>" : "") +
      (mine.length ? '<p style="margin-top:18px"><a class="btn btn--primary btn--block" href="#/book">Book another appointment</a></p>' : "") +
      '<p class="hint" style="margin-top:14px">Demo: these bookings are stored only in this browser.</p>';
  }
  $("#myBody").addEventListener("input", function (e) { });
  $("#myBody").addEventListener("submit", function (e) {
    if (e.target.id !== "myLogin") return;
    e.preventDefault();
    var p = $("#myEmail").value.trim().toLowerCase();
    if (!validEmail(p)) { $("#myError").textContent = "Please enter a valid email address."; $("#myEmail").focus(); return; }
    openOtp(p, renderMy);
  });
  $("#myBody").addEventListener("click", function (e) {
    var t;
    if (e.target.closest("#myLogout")) { store.del("email"); renderMy(); toast("Logged out"); }
    else if ((t = e.target.closest("[data-cancel]"))) {
      if (confirm("Cancel this appointment?")) { setStatus(t.getAttribute("data-cancel"), "cancelled"); renderMy(); toast("Appointment cancelled"); }
    }
  });

  /* ======================================================================
     STAFF DASHBOARD (reception / doctor, demo login)
     ====================================================================== */
  var S = { date: null, doc: "all" };
  function renderStaff() {
    var body = $("#staffBody"), who = store.get("staff", null);
    if (who && who.role === "doctor" && !docById(who.id)) who = null;
    if (!who) {
      $("#staffKicker").textContent = "Staff";
      body.innerHTML = '<form class="card form login-card" id="staffLogin">' +
        "<p>Reception and doctors see today's appointments, confirm visits and mark patients as seen.</p>" +
        '<label class="field"><span>Log in as</span><select id="staffRole"><option value="reception">Reception (all doctors)</option>' +
        DOCS.map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.name) + "</option>"; }).join("") + "</select></label>" +
        '<button type="submit" class="btn btn--primary btn--block">Open dashboard</button>' +
        '<p class="demo-tip">' + icon("info") + "<span>Demo login, no password needed. In the real system each staff member logs in with their own email and password or code.</span></p></form>";
      return;
    }
    var today = nowTZ().date;
    if (!S.date) S.date = today;
    var docFilter = who.role === "doctor" ? who.id : S.doc;
    $("#staffKicker").textContent = (who.role === "doctor" ? docById(who.id).name : "Reception") + " · demo";
    var list = allAppts().filter(function (a) { return a.date === S.date && (docFilter === "all" || a.doctorId === docFilter); })
      .sort(function (x, y) { return x.time - y.time || x.doctorId.localeCompare(y.doctorId); });
    var count = function (st) { return list.filter(function (a) { return a.status === st; }).length; };
    var dates = [];
    for (var i = 0; i < (+H.bookingDays || 7); i++) dates.push(addDays(today, i));

    body.innerHTML = '<div class="bar"><span class="hint">Changes are saved only in this browser (demo).</span>' +
      '<span><button type="button" class="btn btn--ghost btn--sm" id="staffReset">Reset demo data</button> ' +
      '<button type="button" class="btn btn--ghost btn--sm" id="staffLogout">Log out</button></span></div>' +
      '<div class="filters"><div class="chips" role="group" aria-label="Date">' + dates.map(function (d) {
        return '<button type="button" class="chip" data-sdate="' + d + '" aria-pressed="' + (d === S.date) + '">' + esc(dayWord(d)) + "</button>";
      }).join("") + "</div>" +
      (who.role === "reception" && !CLINIC ? '<label class="field"><span class="sr">Doctor</span><select id="staffDoc"><option value="all">All doctors</option>' +
        DOCS.map(function (d) { return '<option value="' + esc(d.id) + '"' + (S.doc === d.id ? " selected" : "") + ">" + esc(d.name) + "</option>"; }).join("") + "</select></label>" : "") +
      "</div>" +
      '<div class="stats"><div class="stat"><b>' + (list.length - count("cancelled")) + "</b><span>Appointments</span></div>" +
      '<div class="stat"><b>' + count("booked") + "</b><span>To confirm</span></div>" +
      '<div class="stat"><b>' + count("confirmed") + "</b><span>Confirmed</span></div>" +
      '<div class="stat"><b>' + count("completed") + "</b><span>Seen</span></div></div>" +
      (list.length ? '<div class="list staff-list">' + list.map(function (a) {
        var doc = docById(a.doctorId), btn = "";
        if (a.status === "booked") btn = '<button type="button" class="btn btn--ok btn--sm" data-st="confirmed" data-id="' + esc(a.id) + '">Confirm</button>';
        if (a.status === "confirmed") btn = '<button type="button" class="btn btn--primary btn--sm" data-st="completed" data-id="' + esc(a.id) + '">Mark seen</button>';
        if (a.status === "booked" || a.status === "confirmed") btn += '<button type="button" class="btn btn--danger btn--sm" data-st="cancelled" data-id="' + esc(a.id) + '">Cancel</button>';
        else btn += '<button type="button" class="btn btn--ghost btn--sm" data-st="' + (a.status === "cancelled" ? "booked" : "confirmed") + '" data-id="' + esc(a.id) + '">Undo</button>';
        return '<article class="card staff-row staff-row--' + a.status + '"><div class="appt__time">' + fmtTime(a.time) + "</div>" +
          '<div class="staff-row__body"><div class="appt__top"><b>' + esc(a.patient.name) + " <small>(" + esc(a.patient.age) + ", " + esc(String(a.patient.gender).charAt(0)) + ")</small></b>" +
          '<span class="badge badge--' + a.status + '">' + a.status + "</span></div>" +
          '<div class="appt__who">Token ' + tokenFor(doc, a.date, a.time) + (docFilter === "all" && !CLINIC ? " · " + esc(doc.name) : "") +
          (a.reason ? " · " + esc(a.reason) : "") + "</div>" +
          '<div class="appt__who">+91 ' + esc(a.patient.phone) + (a.source === "online" ? ' <span class="badge badge--src">New · online</span>' : "") + "</div>" +
          '<div class="appt__btns">' + btn + "</div></div></article>";
      }).join("") + "</div>" : '<p class="empty">No appointments for this day.</p>');
  }
  $("#staffBody").addEventListener("submit", function (e) {
    if (e.target.id !== "staffLogin") return;
    e.preventDefault();
    var v = $("#staffRole").value;
    store.set("staff", v === "reception" ? { role: "reception" } : { role: "doctor", id: v });
    S.date = null; renderStaff(); toast("Logged in (demo)");
  });
  $("#staffBody").addEventListener("change", function (e) { if (e.target.id === "staffDoc") { S.doc = e.target.value; renderStaff(); } });
  $("#staffBody").addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-sdate]"))) { S.date = t.getAttribute("data-sdate"); renderStaff(); }
    else if ((t = e.target.closest("[data-st]"))) {
      var st = t.getAttribute("data-st");
      setStatus(t.getAttribute("data-id"), st); renderStaff();
      toast({ confirmed: "Appointment confirmed", completed: "Marked as seen", cancelled: "Appointment cancelled", booked: "Restored" }[st]);
    }
    else if (e.target.closest("#staffLogout")) { store.del("staff"); renderStaff(); }
    else if (e.target.closest("#staffReset")) {
      if (confirm("Remove all demo bookings and status changes made in this browser?")) { store.del("appts"); store.del("status"); renderStaff(); toast("Demo data reset"); }
    }
  });

  /* ======================================================================
     ROUTER  (#/book, #/my, #/staff — anything else shows the home page)
     ====================================================================== */
  function focusTitle() { var v = $(".view:not([hidden]) .panel__title"); if (v) v.focus({ preventScroll: true }); }
  function route() {
    var h = location.hash || "";
    var view = h.indexOf("#/") === 0 ? h.slice(2) : "home";
    if (["book", "my", "staff"].indexOf(view) < 0) view = "home";
    $$(".view").forEach(function (v) { v.hidden = v.getAttribute("data-view") !== view; });
    setMenu(false);
    if (view === "book") { resetBooking(pendingBook); pendingBook = null; renderBook(); }
    if (view === "my") renderMy();
    if (view === "staff") renderStaff();
    if (view === "home") {
      renderHome();
      var target = h.length > 1 && document.getElementById(h.slice(1));
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    } else { window.scrollTo(0, 0); focusTitle(); }
  }
  function startBooking(pre) {
    pendingBook = pre;
    if (location.hash === "#/book") route(); else location.hash = "#/book";
  }
  document.addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-book-doc]"))) startBooking({ doc: t.getAttribute("data-book-doc") });
    else if ((t = e.target.closest("[data-book-dept]"))) startBooking({ dept: t.getAttribute("data-book-dept") });
    else if ((t = e.target.closest('a[href="#/book"]')) && location.hash === "#/book") { e.preventDefault(); route(); }
  });
  window.addEventListener("hashchange", route);

  /* ---------- Mobile menu ---------- */
  var toggle = $(".nav__toggle"), menu = $("#menu");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  paintIcons(document);
  route();
})();
