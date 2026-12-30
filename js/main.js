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

  // ---------- Book now buttons ----------
  // Each goes to its Stripe Payment Link once set. Until then it opens the quote form with that size picked.
  var isLink = function (v) { return isSet(v) && /^https:\/\//.test(v.trim()); };
  var anyBook = ["bookStudio", "book1Bed", "book2Bed", "book3Bed"].some(function (k) { return isLink(S[k]); });
  document.querySelectorAll("[data-book]").forEach(function (a) {
    var url = S[a.getAttribute("data-book")];
    if (isLink(url)) { a.href = url.trim(); return; }
    a.addEventListener("click", function () {
      var size = document.getElementById("f-size");
      if (size) size.value = a.getAttribute("data-size");
    });
  });
  document.querySelectorAll("[data-book-live]").forEach(function (el) { el.hidden = !anyBook; });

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

  // ---------- Quote form ----------
  var form = document.getElementById("quote-form");
  if (!form) return;
  form.setAttribute("novalidate", "");

  var status = document.getElementById("form-status");
  var submit = document.getElementById("f-submit");
  var subject = form.querySelector('[name="_subject"]');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function link(href, text) { var a = el("a", "", text); a.href = href; return a; }
  function para(parts) {
    var p = el("p");
    parts.forEach(function (x) { p.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
    return p;
  }
  function phoneLink() { return "tel:" + S.phoneDial.replace(/\s+/g, ""); }
  function phoneText() { return isSet(S.phoneDisplay) ? S.phoneDisplay : S.phoneDial; }
  function checked(name) { var r = form.querySelector('[name="' + name + '"]:checked'); return r ? r.value : ""; }

  function showStatus(kind, nodes) {
    status.innerHTML = "";
    var box = el("div", "status-box " + kind);
    nodes.forEach(function (n) { box.appendChild(n); });
    status.appendChild(box);
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  // Only offers the contact routes that are actually set up.
  function contactAlternative() {
    var phone = isSet(S.phoneDial), email = isSet(S.enquiryEmail);
    var emailLink = email ? link("mailto:" + S.enquiryEmail + "?subject=Quote%20request", S.enquiryEmail) : null;
    if (phone && email) return para(["Please call ", link(phoneLink(), phoneText()), " or email ", emailLink, "."]);
    if (phone) return para(["Please call ", link(phoneLink(), phoneText()), "."]);
    if (email) return para(["Please email ", emailLink, "."]);
    return para(["Our phone line and email are being set up. Please check back soon."]);
  }

  // Who's booking: letting agents also give the agency name.
  var typeFields = form.querySelectorAll("[data-type]");
  function syncType() {
    var who = checked("customer_type");
    typeFields.forEach(function (f) {
      var on = f.getAttribute("data-type") === who;
      f.hidden = !on;
      f.querySelectorAll("input, select, textarea").forEach(function (i) { i.disabled = !on; if (!on) clearError(i); });
    });
    subject.value = who ? "FreshLease: quote request (" + who.toLowerCase() + ")" : "FreshLease: new quote request";
  }
  form.querySelectorAll('[name="customer_type"]').forEach(function (r) {
    r.addEventListener("change", function () { clearError(document.getElementById("f-who")); syncType(); });
  });

  // Reply method: show the matching phone or email field.
  var replyFields = form.querySelectorAll("[data-reply]");
  function syncReply() {
    var chosen = checked("reply_by");
    replyFields.forEach(function (f) {
      var on = f.getAttribute("data-reply") === chosen;
      f.hidden = !on;
      var input = f.querySelector("input");
      input.required = on;
      input.disabled = !on;
      if (!on) clearError(input);
    });
  }
  form.querySelectorAll('[name="reply_by"]').forEach(function (r) {
    r.addEventListener("change", function () { clearError(document.getElementById("f-reply")); syncReply(); });
  });

  // Validation with visible messages
  function clearError(target) {
    if (!target) return;
    target.removeAttribute("aria-invalid");
    var id = target.id + "-err";
    var msg = document.getElementById(id);
    if (msg) msg.remove();
    var d = (target.getAttribute("aria-describedby") || "").split(" ").filter(function (x) { return x && x !== id; });
    if (d.length) target.setAttribute("aria-describedby", d.join(" ")); else target.removeAttribute("aria-describedby");
  }
  function setError(target, text) {
    clearError(target);
    var id = target.id + "-err";
    var msg = el("p", "error-msg", text);
    msg.id = id;
    if (target.tagName === "FIELDSET") target.appendChild(msg); else target.parentNode.appendChild(msg);
    target.setAttribute("aria-invalid", "true");
    target.setAttribute("aria-describedby", ((target.getAttribute("aria-describedby") || "") + " " + id).trim());
  }
  function validate() {
    var first = null;
    [["customer_type", "f-who", "Choose letting agent, landlord or tenant"], ["reply_by", "f-reply", "Choose how we should reply"]].forEach(function (g) {
      var fs = document.getElementById(g[1]);
      if (!checked(g[0])) { setError(fs, g[2]); first = first || fs.querySelector("input"); }
      else clearError(fs);
    });
    form.querySelectorAll("input[required]:not([type=radio]), select[required], textarea[required]").forEach(function (f) {
      if (f.disabled || f.closest("[hidden]")) return;
      if (!f.value.trim() || !f.checkValidity()) { setError(f, f.getAttribute("data-error") || "Fill in this field"); first = first || f; }
      else clearError(f);
    });
    if (first) first.focus();
    return !first;
  }
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") === "true" && e.target.value.trim() && e.target.checkValidity()) clearError(e.target);
  });

  function summary() {
    var fd = new FormData(form);
    var lines = ["Booking as: " + (fd.get("customer_type") || "")];
    if (fd.get("customer_type") === "Letting agent") lines.push("Agency: " + (fd.get("agency_name") || ""));
    lines.push(
      "Name: " + (fd.get("contact_name") || ""),
      "Reply by: " + (fd.get("reply_by") || "") + " " + (fd.get("reply_by") === "Email" ? fd.get("email") : fd.get("phone")),
      "Postcode: " + (fd.get("postcode") || ""),
      "Property size: " + (fd.get("property_size") || ""),
      "Extras: " + (fd.getAll("extras").join(", ") || "None"),
      "When it's empty: " + (fd.get("preferred_date") || "Not given"),
      "Keys and access: " + (fd.get("access") || "Not given"));
    return lines.join("\n");
  }

  function success() {
    var by = checked("reply_by") === "Email" ? "email" : "phone";
    form.querySelectorAll(".field, fieldset, .two-col, #f-submit, .form-small").forEach(function (n) { n.hidden = true; });
    var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24"); icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    showStatus("ok success", [icon, el("h3", "", "Thanks, your quote request has been sent"),
      para(["We’ll reply by " + by + (isSet(S.hours) ? " during our contact hours (" + S.hours + ")." : ".")]),
      para(["Nothing is booked yet. We’ll confirm once you’ve agreed the price and date."])]);
    form.reset();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.innerHTML = "";
    if (!validate()) return;
    if (form.querySelector('[name="_gotcha"]').value) { success(); return; } // spam trap

    if (isSet(S.formspreeId)) {
      submit.disabled = true;
      submit.textContent = "Sending…";
      fetch("https://formspree.io/f/" + encodeURIComponent(S.formspreeId.trim()), {
        method: "POST", body: new FormData(form), headers: { Accept: "application/json" }
      }).then(function (res) {
        if (!res.ok) throw new Error("Not accepted");
        success();
      }).catch(function () {
        showStatus("err", [para([el("strong", "", "Sorry, your request didn’t send.")]), para(["Your details are still in the form, so you can try again."]), contactAlternative()]);
      }).then(function () {
        submit.disabled = false;
        submit.textContent = "Get my quote";
      });
      return;
    }

    // No form service set up yet: open the customer's email app with the request filled in.
    if (isSet(S.enquiryEmail)) {
      var href = "mailto:" + S.enquiryEmail + "?subject=" + encodeURIComponent(subject.value) + "&body=" + encodeURIComponent(summary());
      showStatus("info", [para([el("strong", "", "Your email app should now open with your request filled in.")]),
        para(["Press send in your email app to deliver it to " + S.enquiryEmail + ". Nothing is sent until you do."]),
        para(isSet(S.phoneDial) ? ["Nothing opened? ", link(href, "Open the email again"), " or call ", link(phoneLink(), phoneText()), "."] : ["Nothing opened? ", link(href, "Open the email again"), "."])]);
      window.location.href = href;
    } else {
      showStatus("err", [para([el("strong", "", "Online requests aren’t switched on yet.")]), contactAlternative()]);
    }
  });

  syncType();
  syncReply();
})();
