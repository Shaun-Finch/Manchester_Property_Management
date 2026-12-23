// FreshLease: the "Ask Gizmo" chat. Sends the conversation to the chat server set in chatUrl (js/config.js).
// With no chatUrl, the chat stays hidden.
(function () {
  var url = ((window.SITE_SETTINGS || {}).chatUrl || "").trim();
  var box = document.querySelector("[data-chat]");
  if (!url || !box) return;

  var toggle = box.querySelector("[data-chat-toggle]");
  var panel = box.querySelector(".chat-panel");
  var log = box.querySelector("[data-chat-log]");
  var form = box.querySelector("[data-chat-form]");
  var input = form.querySelector("input");
  var send = form.querySelector("button");
  var MAX_QUESTIONS = 10;

  // The conversation lasts for this browser tab, so it survives a page reload.
  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem("gizmoChat") || "{}"); } catch (e) {}
  var id = saved.id || Math.random().toString(36).slice(2, 12).padEnd(8, "0");
  var history = Array.isArray(saved.history) ? saved.history : [];
  function save() { try { sessionStorage.setItem("gizmoChat", JSON.stringify({ id: id, history: history })); } catch (e) {} }

  function add(text, who, extra) {
    var li = document.createElement("li");
    li.className = "chat-msg from-" + who + (extra ? " " + extra : "");
    li.textContent = text;
    log.appendChild(li);
    log.scrollTop = log.scrollHeight;
    return li;
  }
  history.forEach(function (m) { add(m.content, m.role === "user" ? "you" : "gizmo"); });

  function questionsAsked() { return history.filter(function (m) { return m.role === "user"; }).length; }
  function atLimit() {
    if (questionsAsked() < MAX_QUESTIONS) return false;
    input.disabled = send.disabled = true;
    input.placeholder = "Please use the quote form for more";
    return true;
  }

  function open() {
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    log.scrollTop = log.scrollHeight;
    if (!input.disabled) input.focus();
    window.dispatchEvent(new Event("gizmo:wave"));
  }
  function close() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }
  toggle.addEventListener("click", open);
  box.querySelector("[data-chat-close]").addEventListener("click", close);
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  window.addEventListener("gizmo:ask", open);   // clicking the hero Gizmo opens the chat
  atLimit();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q || send.disabled) return;
    input.value = "";
    add(q, "you");
    history.push({ role: "user", content: q });
    send.disabled = true;
    var typing = add("Gizmo is typing…", "gizmo", "is-typing");

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, messages: history }),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.reply) throw new Error(d.error || r.status); return d.reply; }); })
      .then(function (answer) {
        typing.remove();
        add(answer, "gizmo");
        history.push({ role: "assistant", content: answer });
        save();
      })
      .catch(function () {
        typing.remove();
        history.pop();   // the question wasn't answered, so it isn't sent again
        add("Sorry, I can't answer right now. Please try again in a moment, or use the quote form on this page.", "gizmo", "is-error");
      })
      .finally(function () {
        clearTimeout(timer);
        send.disabled = false;
        if (!atLimit()) input.focus();
      });
  });
})();
