// Quarterfix: fills in contact settings, runs the quote form.
(function () {
  var S = window.SITE_SETTINGS || {};
  var isSet = function (v) { return typeof v === "string" && v.trim() !== "" && !/^\[.*\]$/.test(v.trim()); };

  // ---------- Contact settings ----------
  document.querySelectorAll("[data-setting]").forEach(function (el) {
    var v = S[el.getAttribute("data-setting")];
    if (isSet(v)) { el.textContent = v; el.classList.remove("todo"); }
  });
  if (isSet(S.phoneDial)) {
    document.querySelectorAll('[data-link="tel"]').forEach(function (a) { a.href = "tel:" + S.phoneDial.replace(/\s+/g, ""); });
  }
  [["enquiryEmail", "ENQUIRY_EMAIL"], ["customerEmail", "CUSTOMER_EMAIL"]].forEach(function (pair) {
    if (!isSet(S[pair[0]])) return;
    document.querySelectorAll('[data-link="' + pair[0] + '"]').forEach(function (a) {
      a.href = a.getAttribute("href").replace(pair[1], S[pair[0]]);
    });
  });
  // Details that aren't set yet stay hidden, so no placeholders show on the live site.
  document.querySelectorAll("[data-needs]").forEach(function (el) {
    if (isSet(S[el.getAttribute("data-needs")])) el.hidden = false;
  });
  var anyContact = isSet(S.phoneDial) || isSet(S.enquiryEmail);
  document.querySelectorAll("[data-contact-soon]").forEach(function (el) { el.hidden = anyContact; });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // ---------- Quote form ----------
  var form = document.getElementById("quote-form");
  if (!form) return;
  form.setAttribute("novalidate", "");

  var rest = document.getElementById("form-rest");
  var stop = document.getElementById("scope-stop");
  var review = document.getElementById("scope-review");
  var status = document.getElementById("form-status");
  var submit = document.getElementById("f-submit");
  var subject = form.querySelector('[name="_subject"]');
  var reqType = form.querySelector('[name="request_type"]');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function link(href, text) { var a = el("a", "", text); a.href = href; return a; }
  function phoneLink() { return "tel:" + S.phoneDial.replace(/\s+/g, ""); }
  function phoneText() { return isSet(S.phoneDisplay) ? S.phoneDisplay : S.phoneDial; }

  function showStatus(kind, nodes) {
    status.innerHTML = "";
    var box = el("div", "status-box " + kind);
    nodes.forEach(function (n) { box.appendChild(n); });
    status.appendChild(box);
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function para(parts) {
    var p = el("p");
    parts.forEach(function (x) { p.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
    return p;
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

  // Subject line, request type and button text follow the scope answer and the enquiry type.
  function checked(name) { var r = form.querySelector('[name="' + name + '"]:checked'); return r ? r.value : ""; }
  function buttonText() {
    if (checked("premises_scope") === "Unsure") return "Send scope enquiry";
    if (checked("enquiry_type") === "Retainer") return "Get a retainer quote";
    if (checked("enquiry_type") === "One-off") return "Send quote request";
    return "Send enquiry";
  }
  function syncMode() {
    var unsure = checked("premises_scope") === "Unsure", retainer = checked("enquiry_type") === "Retainer";
    subject.value = unsure ? "Quarterfix: scope enquiry (please review)" : retainer ? "Quarterfix: retainer enquiry" : "Quarterfix: new quote request";
    reqType.value = unsure ? "Scope enquiry" : retainer ? "Retainer enquiry" : "Quote request";
    submit.textContent = buttonText();
  }

  // Scope question: closes the form for residential work, flags "Unsure" for review.
  form.querySelectorAll('[name="premises_scope"]').forEach(function (r) {
    r.addEventListener("change", function () {
      var v = r.value;
      var no = v.indexOf("No") === 0, unsure = v === "Unsure";
      stop.hidden = !no;
      review.hidden = !unsure;
      rest.hidden = no;
      status.innerHTML = "";
      clearError(document.getElementById("f-scope"));
      syncMode();
    });
  });

  // Enquiry type: retainer asks about the sites, one-off asks about the job.
  var typeGroups = form.querySelectorAll("[data-type]");
  function syncType() {
    var chosen = checked("enquiry_type");
    typeGroups.forEach(function (g) {
      var on = g.getAttribute("data-type") === chosen;
      g.hidden = !on;
      g.querySelectorAll("input, select, textarea").forEach(function (f) { f.disabled = !on; if (!on) clearError(f); });
    });
    syncMode();
  }
  form.querySelectorAll('[name="enquiry_type"]').forEach(function (r) {
    r.addEventListener("change", function () { clearError(document.getElementById("f-type")); syncType(); });
  });

  // "Get a retainer quote" and "Request a quote" links pick the matching enquiry type.
  document.querySelectorAll("[data-enquiry]").forEach(function (a) {
    a.addEventListener("click", function () {
      var r = form.querySelector('[name="enquiry_type"][value="' + a.getAttribute("data-enquiry") + '"]');
      if (r && !r.checked) { r.checked = true; clearError(document.getElementById("f-type")); syncType(); }
    });
  });

  // Reply method: show the matching phone or email field.
  var replyFields = form.querySelectorAll("[data-reply]");
  function syncReply() {
    var chosen = form.querySelector('[name="reply_by"]:checked');
    replyFields.forEach(function (f) {
      var on = chosen && f.getAttribute("data-reply") === chosen.value;
      f.hidden = !on;
      var input = f.querySelector("input");
      input.required = !!on;
      if (!on) clearError(input);
    });
  }
  form.querySelectorAll('[name="reply_by"]').forEach(function (r) {
    r.addEventListener("change", function () { clearError(document.getElementById("f-reply")); syncReply(); });
  });
  syncReply();
  syncType();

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
    if (target.tagName === "FIELDSET") {
      target.appendChild(msg);
    } else {
      target.parentNode.appendChild(msg);
    }
    target.setAttribute("aria-invalid", "true");
    target.setAttribute("aria-describedby", ((target.getAttribute("aria-describedby") || "") + " " + id).trim());
  }
  function validate() {
    var first = null;
    var groups = [["premises_scope", "f-scope", "Choose an answer"], ["enquiry_type", "f-type", "Choose a retainer or a one-off repair"], ["reply_by", "f-reply", "Choose how we should reply"]];
    groups.forEach(function (g) {
      var fs = document.getElementById(g[1]);
      if (fs.closest("[hidden]")) return;
      if (!form.querySelector('[name="' + g[0] + '"]:checked')) { setError(fs, g[2]); first = first || fs.querySelector("input"); }
      else clearError(fs);
    });
    form.querySelectorAll("input[required]:not([type=radio]), select[required], textarea[required]").forEach(function (f) {
      if (f.closest("[hidden]")) return;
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
    var lines = [
      "Request: " + fd.get("request_type"),
      "Serves only business premises: " + (fd.get("premises_scope") || ""),
      "Looking for: " + (fd.get("enquiry_type") === "Retainer" ? "A monthly retainer" : "A one-off repair"),
      "Company: " + (fd.get("business_name") || ""),
      "Contact: " + (fd.get("contact_name") || ""),
      "Reply by: " + (fd.get("reply_by") || "") + " " + (fd.get("reply_by") === "Email" ? fd.get("email") : fd.get("phone"))
    ];
    if (fd.get("enquiry_type") === "Retainer") {
      lines.push("Number of sites: " + (fd.get("number_of_sites") || ""),
        "Repairs per month, roughly: " + (fd.get("repairs_per_month") || ""),
        "Site locations: " + (fd.get("site_locations") || ""));
    } else {
      lines.push("Unit and street: " + (fd.get("unit_address") || ""),
        "Postcode: " + (fd.get("postcode") || ""),
        "Trade: " + (fd.get("trade") || ""),
        "What needs fixing: " + (fd.get("description") || ""),
        "Preferred timing: " + (fd.get("preferred_timing") || "Not given"));
    }
    return lines.join("\n");
  }

  function success() {
    var fd = new FormData(form);
    var by = fd.get("reply_by") === "Email" ? "email" : "phone";
    rest.hidden = true;
    document.getElementById("f-scope").hidden = true;
    review.hidden = true;
    var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24"); icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    var type = fd.get("request_type");
    var h = el("h3", "", type === "Scope enquiry" ? "Thanks, your scope enquiry has been sent" : type === "Retainer enquiry" ? "Thanks, your retainer enquiry has been sent" : "Thanks, your quote request has been sent");
    showStatus("ok success", [icon, h,
      para(["We’ll reply by " + by + (isSet(S.hours) ? " during our contact hours (" + S.hours + ")." : ".")]),
      para([type === "Retainer enquiry" ? "Nothing is signed up yet. We’ll talk through your sites and send you a retainer quote." : "Nothing is booked yet. We’ll confirm the booking once you’ve agreed the price and timing."])]);
    form.reset();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.innerHTML = "";
    var scope = form.querySelector('[name="premises_scope"]:checked');
    if (scope && scope.value.indexOf("No") === 0) return;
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
        submit.textContent = buttonText();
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
})();
