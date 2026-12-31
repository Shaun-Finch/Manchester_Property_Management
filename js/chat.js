// FreshLease: the "Ask Gizmo" chat, opened from the Gizmo icon in the bottom corner.
// With chatUrl set (js/config.js), questions go to the AI chat server in chat/, which also emails the owner a copy.
// Without it, Gizmo gives set answers from the facts on this page, and nothing is sent anywhere.
(function () {
  var S = window.SITE_SETTINGS || {};
  var isSet = function (v) { return typeof v === "string" && v.trim() !== ""; };
  var url = isSet(S.chatUrl) ? S.chatUrl.trim() : "";
  var box = document.querySelector("[data-chat]");
  if (!box) return;
  box.hidden = false;

  var openers = document.querySelectorAll("[data-open-chat]");
  var lastOpener = null;
  var panel = box.querySelector(".chat-panel");
  var log = box.querySelector("[data-chat-log]");
  var chips = box.querySelector("[data-chat-chips]");
  var form = box.querySelector("[data-chat-form]");
  var input = form.querySelector("input");
  var send = form.querySelector("button");
  var MAX_QUESTIONS = 10;

  if (url) {
    box.querySelector("[data-chat-sub]").textContent = "AI assistant. Answers can be wrong.";
    var note = box.querySelector("[data-chat-note]");
    note.textContent = "Gizmo\u2019s replies are written by AI. FreshLease gets a copy of this chat. Please don\u2019t share payment details. ";
    var a = document.createElement("a"); a.href = "privacy.html#chat"; a.textContent = "Privacy notice"; note.appendChild(a);
  }

  // The conversation lasts for this browser tab, so it survives a page reload.
  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem("gizmoChat") || "{}"); } catch (e) {}
  var id = saved.id || Math.random().toString(36).slice(2, 12).padEnd(8, "0");
  var history = Array.isArray(saved.history) ? saved.history : [];
  function save() { try { sessionStorage.setItem("gizmoChat", JSON.stringify({ id: id, history: history })); } catch (e) {} }

  // Messages are plain text. "[booking form]" becomes a link to the form.
  function add(text, who, extra) {
    var li = document.createElement("li");
    li.className = "chat-msg from-" + who + (extra ? " " + extra : "");
    text.split("[booking form]").forEach(function (part, i) {
      if (i) {
        var link = document.createElement("a");
        link.href = "#book"; link.textContent = "booking form";
        link.addEventListener("click", close);
        li.appendChild(link);
      }
      li.appendChild(document.createTextNode(part));
    });
    log.appendChild(li);
    log.scrollTop = log.scrollHeight;
    return li;
  }
  history.forEach(function (m) { add(m.content, m.role === "user" ? "you" : "gizmo"); });
  if (history.length) chips.hidden = true;

  // ---------- Set answers, used until the AI chat server is connected ----------
  var PRICES = { studio: 150, 1: 175, 2: 215, 3: 265 };
  var NAMES = { studio: "A studio", 1: "A 1 bedroom clean", 2: "A 2 bedroom clean", 3: "A 3 bedroom clean" };
  function contactLine() {
    var bits = [];
    if (isSet(S.phoneDisplay)) bits.push("call us on " + S.phoneDisplay);
    if (isSet(S.enquiryEmail)) bits.push("email " + S.enquiryEmail);
    return bits.length ? "You can " + bits.join(" or ") + ". To book, use the [booking form]." : "Our phone line and email are being set up. To book, use the [booking form].";
  }
  function askLine() {
    return isSet(S.enquiryEmail) ? "Email us at " + S.enquiryEmail + " and we'll come back to you." : "Our email is being set up, so please check back soon.";
  }
  function size(q) {
    if (/studio/.test(q)) return "studio";
    if (/\b(4|four|5|five|6|six)\b|bigger|large house/.test(q)) return "big";
    var m = q.match(/\b(1|one|2|two|3|three)\s*-?\s*(bed|br\b)/);
    return m ? { 1: 1, one: 1, 2: 2, two: 2, 3: 3, three: 3 }[m[1]] : null;
  }
  function answer(raw) {
    var q = raw.toLowerCase();
    var sz = size(q);
    var ext = [];
    if (/oven/.test(q)) ext.push(["an oven deep clean", 45]);
    if (/fridge|freezer/.test(q)) ext.push(["a fridge or freezer", 25]);
    var carpet = /carpet/.test(q);
    var pricey = /price|cost|how much|quote|£|charge|rate/.test(q);

    if (/insur/.test(q))
      return "Yes, we hold public liability insurance.";
    if (/re-?clean|missed|guarantee|inventory|clerk|not happy/.test(q))
      return "If the inventory clerk flags something we missed, we come back and clean it again, free.";
    if (/photo|picture|evidence|proof/.test(q))
      return "We take before and after photos of each room, to help settle any deposit questions.";
    if (/no.?show|cancel|\bill\b|sick|drop(s|ped)? out|let (me |us )?down|reliab|can'?t make it|doesn'?t turn up/.test(q))
      return "If your cleaner can't make it, we send another, so your check-out stays on track.";
    if (/dbs|vetted|check(ed)? cleaner|deposit back|accredit|review/.test(q))
      return "I can't answer that one here, sorry. " + askLine();
    if (/rubbish|junk|waste|furniture|clear(ance)?|left behind|tip\b|skip/.test(q))
      return "Taking away rubbish, furniture or items left in the property isn't included, sorry. We clean the property once it's empty.";
    if (sz === "big")
      return "Homes with 4 bedrooms or more need a bespoke price. " + askLine();
    if (sz) {
      var total = PRICES[sz], line = NAMES[sz] + " is £" + PRICES[sz];
      ext.forEach(function (e) { line += ", plus £" + e[1] + " for " + e[0]; total += e[1]; });
      if (ext.length) line += ", so £" + total + " in total";
      if (carpet) line += ". Carpet cleaning is £30 per room on top";
      return line + ". That's for an empty property in normal condition. You can book and pay on the [booking form].";
    }
    if (ext.length || carpet)
      return "Our extras are an oven deep clean for £45, carpet cleaning for £30 per room, and a fridge or freezer for £25. Add them on the [booking form].";
    if (pricey)
      return "Our fixed prices:\nStudio £150\n1 bedroom £175\n2 bedrooms £215\n3 bedrooms £265\nExtras: oven £45, carpets £30 per room, fridge or freezer £25.\nThat's for an empty property in normal condition. Book and pay on the [booking form].";
    if (/kitchen/.test(q))
      return "In the kitchen we clean worktops, splashbacks and tiles, cupboards and drawers inside and out, the hob, extractor hood and the outside of appliances. We descale the sink and taps and mop the floor. The oven is an extra, £45.";
    if (/bath|shower|toilet|limescale/.test(q))
      return "Every bathroom in the property is always included, whatever the size. In each one we clean the toilet, bath, shower and basin, remove limescale from taps, screens and tiles, and clean mirrors, cabinets and the extractor fan cover. Then we mop the floor.";
    if (/window/.test(q))
      return "We clean windows on the inside, plus the sills and frames.";
    if (/include|what do you (do|clean)|checklist|deep clean|bedroom|living/.test(q))
      return "It's a deep clean, room by room: the kitchen (cupboards inside and out, hob, sink, tiles), the bathroom (limescale off, toilet, shower, bath), and bedrooms and living areas (skirting boards, doors, switches, wardrobes inside, windows inside, floors). Oven, carpets and fridge are extras. The full list is in \"What's included\" on this page.";
    if (/\bkeys?\b|access|concierge|\bget in\b/.test(q))
      return "Tell us about keys and access on the [booking form]. We agree how our cleaner gets in when we confirm the date: keys from the letting agent, the concierge or you.";
    if (/agent|agency|account|invoice|portfolio|several|multiple/.test(q))
      return "Letting agents can book and pay on the [booking form], and we agree key collection with you. Agents can also open an account and get one invoice a month for all their properties. " + askLine();
    if (/where|area|cover|manchester|salford|stockport|trafford|postcode|near/.test(q))
      return "We clean across Manchester. Not sure about your postcode? " + askLine();
    if (/available|availability|when|date|today|tomorrow|weekend|soon|how long|book/.test(q))
      return "It takes three steps: choose your property size and extras on the [booking form] and pay securely, we confirm the date and how our cleaner gets in, then we clean and let you know when it's done. I can't check the diary myself.";
    if (/phone|call|email|contact|speak|human|person|number/.test(q))
      return contactLine();
    if (/pay|card|cash|transfer/.test(q))
      return "You pay by card through Stripe when you book on the [booking form].";
    if (/^(hi|hello|hey|hiya|yo)\b/.test(q))
      return "Hello! What would you like to know? I can tell you about prices, what's included, extras and how booking works.";
    if (/thank|cheers|ta\b/.test(q))
      return "You're welcome! Anything else, just ask.";
    return "I'm not sure about that one. I can tell you about prices, what's included, extras and how booking works. For anything else, " + askLine().charAt(0).toLowerCase() + askLine().slice(1);
  }

  function questionsAsked() { return history.filter(function (m) { return m.role === "user"; }).length; }
  function atLimit() {
    if (!url || questionsAsked() < MAX_QUESTIONS) return false;
    input.disabled = send.disabled = true;
    input.placeholder = "Please email us for more";
    return true;
  }

  function setExpanded(v) { openers.forEach(function (b) { b.setAttribute("aria-expanded", v); }); }
  function open(e) {
    lastOpener = e && e.currentTarget && e.currentTarget.focus ? e.currentTarget : null;
    panel.hidden = false;
    setExpanded("true");
    log.scrollTop = log.scrollHeight;
    if (!input.disabled) input.focus();
    window.dispatchEvent(new Event("gizmo:wave"));
  }
  function close() {
    panel.hidden = true;
    setExpanded("false");
    (lastOpener || openers[0] || document.body).focus();
  }
  box.querySelector("[data-chat-close]").addEventListener("click", close);
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  window.addEventListener("gizmo:ask", open);   // clicking Gizmo opens the chat
  openers.forEach(function (b) { b.addEventListener("click", open); });
  atLimit();

  function ask(q) {
    chips.hidden = true;
    add(q, "you");
    history.push({ role: "user", content: q });
    send.disabled = true;
    var typing = add("Gizmo is typing…", "gizmo", "is-typing");

    if (!url) {
      setTimeout(function () {
        typing.remove();
        var a = answer(q);
        add(a, "gizmo");
        history.push({ role: "assistant", content: a });
        save();
        send.disabled = false;
      }, 500);
      return;
    }

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, messages: history }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.reply) throw new Error(d.error || r.status); return d.reply; }); })
      .then(function (reply) {
        typing.remove();
        add(reply, "gizmo");
        history.push({ role: "assistant", content: reply });
        save();
      })
      .catch(function () {
        typing.remove();
        history.pop();   // the question wasn't answered, so it isn't sent again
        add("Sorry, I can't answer right now. Please try again in a moment, or use the [booking form].", "gizmo", "is-error");
      })
      .finally(function () {
        clearTimeout(timer);
        send.disabled = false;
        if (!atLimit()) input.focus();
      });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q || send.disabled) return;
    input.value = "";
    ask(q);
  });
  chips.querySelectorAll("button").forEach(function (b) {
    b.addEventListener("click", function () { if (!send.disabled) ask(b.textContent); });
  });
})();
