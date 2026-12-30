// FreshLease: fills in contact settings, runs the quote form.
(function () {
  var S = window.SITE_SETTINGS || {};
  var isSet = function (v) { return typeof v === "string" && v.trim() !== ""; };

  // ---------- Contact settings ----------
  document.querySelectorAll("[data-setting]").forEach(function (el) {
    var v = S[el.getAttribute("data-setting")];
    if (isSet(v)) el.textContent = v;
  });
  if (isSet(S.phoneDial)) {
    document.querySelectorAll('[data-link="tel"]').forEach(function (a) { a.href = "tel:" + S.phoneDial.replace(/\s+/g, ""); });
  }
  if (isSet(S.enquiryEmail)) {
    document.querySelectorAll('[data-link="enquiryEmail"]').forEach(function (a) {
      a.href = a.getAttribute("href").replace("ENQUIRY_EMAIL", S.enquiryEmail);
    });
  }
  // Details that aren't set yet stay hidden, so no placeholders show on the live site.
  document.querySelectorAll("[data-needs]").forEach(function (el) {
    if (isSet(S[el.getAttribute("data-needs")])) el.hidden = false;
  });
  var anyContact = isSet(S.phoneDial) || isSet(S.enquiryEmail);
  document.querySelectorAll("[data-contact-soon]").forEach(function (el) { el.hidden = anyContact; });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // ---------- Promo video ----------
  // Plays muted on a loop. Visitors can pause it or turn the music on. Paused for people who prefer reduced motion.
  var video = document.querySelector("[data-hero-video]");
  if (video) {
    var playBtn = document.querySelector("[data-video-play]");
    var soundBtn = document.querySelector("[data-video-sound]");
    var syncPlay = function () {
      var on = !video.paused;
      playBtn.textContent = on ? "Pause video" : "Play video";
      playBtn.setAttribute("aria-pressed", on ? "false" : "true");
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { video.removeAttribute("autoplay"); video.pause(); }
    video.addEventListener("play", syncPlay);
    video.addEventListener("pause", syncPlay);
    playBtn.addEventListener("click", function () { if (video.paused) video.play(); else video.pause(); });
    soundBtn.addEventListener("click", function () {
      video.muted = !video.muted;
      soundBtn.textContent = video.muted ? "Sound on" : "Sound off";
      soundBtn.setAttribute("aria-pressed", video.muted ? "false" : "true");
      if (!video.muted && video.paused) video.play();
    });
    syncPlay();
  }

  // ---------- Photo carousel ----------
  document.querySelectorAll("[data-carousel]").forEach(function (box) {
    var track = box.querySelector(".carousel-track");
    var btns = box.querySelectorAll(".carousel-btn");
    function step() { var s = track.querySelector(".slide"); return s ? s.getBoundingClientRect().width + 12 : track.clientWidth; }
    function sync() {
      btns[0].disabled = track.scrollLeft <= 2;
      btns[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { track.scrollBy({ left: step() * Number(b.getAttribute("data-dir")), behavior: "smooth" }); });
    });
    track.addEventListener("scroll", function () { window.requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  });

  // ---------- Booking form ----------
  // Size and add-ons give a live total. On submit the details go to the payment server (pay/worker.js), which
  // works out the price itself and sends the visitor to Stripe Checkout. Without payUrl, it opens an email instead.
  var form = document.getElementById("book-form");
  if (!form) return;
  var status = document.getElementById("form-status");
  var submit = document.getElementById("f-submit");
  var totalEl = document.getElementById("book-total");
  var sizeSel = document.getElementById("f-size");
  var carpets = document.getElementById("f-carpets");
  var dateIn = document.getElementById("f-date");
  var SAVED = "freshleaseBooking";

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function link(href, text) { var a = el("a", "", text); a.href = href; return a; }
  function para(parts) { var p = el("p"); parts.forEach(function (x) { p.appendChild(typeof x === "string" ? document.createTextNode(x) : x); }); return p; }
  function checked(name) { var r = form.querySelector('[name="' + name + '"]:checked'); return r ? r.value : ""; }
  function showStatus(kind, nodes) {
    status.innerHTML = "";
    var box = el("div", "status-box " + kind);
    nodes.forEach(function (n) { box.appendChild(n); });
    status.appendChild(box);
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function emailLine(lead) {
    return isSet(S.enquiryEmail) ? para([lead + " email ", link("mailto:" + S.enquiryEmail + "?subject=Booking", S.enquiryEmail), "."]) : para(["Our email is being set up. Please check back soon."]);
  }

  // Earliest date is tomorrow
  var t = new Date(); t.setDate(t.getDate() + 1);
  dateIn.min = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");

  function total() {
    var opt = sizeSel.options[sizeSel.selectedIndex];
    var sum = opt && opt.getAttribute("data-price") ? Number(opt.getAttribute("data-price")) : 0;
    form.querySelectorAll('[name="extras"]:checked').forEach(function (c) { sum += Number(c.getAttribute("data-price")); });
    sum += 30 * Number(carpets.value || 0);
    return sum;
  }
  function syncTotal() {
    var sum = total();
    totalEl.textContent = "£" + sum;
    submit.textContent = sum && sizeSel.value ? "Continue to payment, £" + sum : "Continue to payment";
  }
  form.addEventListener("change", syncTotal);

  // Book now buttons pick the size
  document.querySelectorAll("[data-book]").forEach(function (a) {
    a.addEventListener("click", function () {
      sizeSel.value = a.getAttribute("data-book");
      clearError(sizeSel);
      syncTotal();
    });
  });

  // Letting agents also give the agency name
  var typeFields = form.querySelectorAll("[data-type]");
  function syncType() {
    var who = checked("customer_type");
    typeFields.forEach(function (f) {
      var on = f.getAttribute("data-type") === who;
      f.hidden = !on;
      f.querySelectorAll("input").forEach(function (i) { i.disabled = !on; if (!on) clearError(i); });
    });
  }
  form.querySelectorAll('[name="customer_type"]').forEach(function (r) {
    r.addEventListener("change", function () { clearError(document.getElementById("f-who")); syncType(); });
  });

  // Validation with visible messages
  function clearError(target) {
    if (!target) return;
    target.removeAttribute("aria-invalid");
    var id = target.id + "-err", msg = document.getElementById(id);
    if (msg) msg.remove();
    var d = (target.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && x !== id; });
    if (d.length) target.setAttribute("aria-describedby", d.join(" ")); else target.removeAttribute("aria-describedby");
  }
  function setError(target, text) {
    clearError(target);
    var id = target.id + "-err", msg = el("p", "error-msg", text);
    msg.id = id;
    if (target.tagName === "FIELDSET") target.appendChild(msg); else target.parentNode.appendChild(msg);
    target.setAttribute("aria-invalid", "true");
    target.setAttribute("aria-describedby", ((target.getAttribute("aria-describedby") || "") + " " + id).trim());
  }
  function validate() {
    var first = null, who = document.getElementById("f-who");
    form.querySelectorAll("input[required]:not([type=radio]), select[required]").forEach(function (f) {
      if (f.disabled || f.closest("[hidden]")) return;
      if (!f.value.trim() || !f.checkValidity()) { setError(f, f.getAttribute("data-error") || "Fill in this field"); first = first || f; }
      else clearError(f);
    });
    if (!checked("customer_type")) { setError(who, "Choose letting agent, landlord or tenant"); first = first || who.querySelector("input"); }
    else clearError(who);
    if (first) first.focus();
    return !first;
  }
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") === "true" && e.target.value.trim() && e.target.checkValidity()) clearError(e.target);
  });

  function details() {
    var fd = new FormData(form);
    return {
      size: fd.get("size"), extras: fd.getAll("extras"), carpet_rooms: Number(fd.get("carpet_rooms") || 0),
      customer_type: fd.get("customer_type") || "", agency: fd.get("agency") || "", name: fd.get("name"),
      email: fd.get("email"), phone: fd.get("phone"), address: fd.get("address"), postcode: fd.get("postcode"),
      date: fd.get("date"), access: fd.get("access") || ""
    };
  }
  function summary(d) {
    var size = sizeSel.options[sizeSel.selectedIndex].textContent;
    var adds = [];
    form.querySelectorAll('[name="extras"]:checked').forEach(function (c) { adds.push(c.parentNode.textContent.trim()); });
    if (d.carpet_rooms) adds.push(carpets.options[carpets.selectedIndex].textContent + " of carpets");
    return ["Property: " + size, "Add-ons: " + (adds.join("; ") || "None"), "Total: £" + total(),
      "Booking as: " + d.customer_type + (d.agency ? " (" + d.agency + ")" : ""), "Name: " + d.name, "Email: " + d.email,
      "Phone: " + d.phone, "Address: " + d.address + ", " + d.postcode, "Preferred date: " + d.date,
      "Keys and access: " + (d.access || "Not given")].join("\n");
  }

  // Back from Stripe
  var params = new URLSearchParams(location.search);
  if (params.get("booked") === "1") {
    try { sessionStorage.removeItem(SAVED); } catch (e) {}
    form.hidden = true;
    var done = document.getElementById("book-done");
    done.hidden = false;
    setTimeout(function () { done.scrollIntoView({ block: "center" }); done.focus({ preventScroll: true }); }, 50);
  } else if (params.get("cancelled") === "1") {
    try {
      var saved = JSON.parse(sessionStorage.getItem(SAVED) || "null");
      if (saved) Object.keys(saved).forEach(function (k) {
        if (k === "extras") form.querySelectorAll('[name="extras"]').forEach(function (c) { c.checked = saved.extras.indexOf(c.value) >= 0; });
        else if (k === "customer_type") form.querySelectorAll('[name="customer_type"]').forEach(function (r) { r.checked = r.value === saved[k]; });
        else if (form.elements[k]) form.elements[k].value = saved[k];
      });
    } catch (e) {}
    showStatus("info", [para([el("strong", "", "Payment cancelled. Nothing was charged.")]), para(["Your details are still in the form, so you can try again."])]);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.innerHTML = "";
    if (!validate()) return;
    if (form.querySelector('[name="_gotcha"]').value) return; // spam trap
    var d = details();

    if (isSet(S.payUrl)) {
      submit.disabled = true;
      submit.textContent = "Opening secure payment…";
      try { sessionStorage.setItem(SAVED, JSON.stringify(d)); } catch (err) {}
      fetch(S.payUrl.trim().replace(/\/$/, "") + "/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d)
      }).then(function (res) { return res.json().then(function (j) { if (!res.ok || !j.url) throw new Error(j.error || "failed"); return j; }); })
        .then(function (j) { window.location.href = j.url; })
        .catch(function () {
          submit.disabled = false; syncTotal();
          showStatus("err", [para([el("strong", "", "Sorry, we couldn’t open the payment page.")]), para(["Nothing was charged and your details are still in the form, so you can try again."]), emailLine("Or")]);
        });
      return;
    }

    // Online payment not switched on yet: send the booking by email instead.
    if (isSet(S.enquiryEmail)) {
      var href = "mailto:" + S.enquiryEmail + "?subject=" + encodeURIComponent("Booking: " + sizeSel.options[sizeSel.selectedIndex].textContent) + "&body=" + encodeURIComponent(summary(d));
      showStatus("info", [para([el("strong", "", "Online payment isn’t switched on yet.")]),
        para(["Your email app should now open with your booking filled in. Press send, and we’ll reply to confirm the date and take payment."]),
        para(["Nothing opened? ", link(href, "Open the email again"), "."])]);
      window.location.href = href;
    } else {
      showStatus("err", [para([el("strong", "", "Online booking isn’t switched on yet.")]), para(["Please check back soon."])]);
    }
  });

  syncType();
  syncTotal();
})();
