/* Connect section: glass contact card that opens WhatsApp with the message prefilled.
   Self-mounting so the page only needs this one script tag. No backend, nothing stored. */
(function () {
  if (document.getElementById("connect")) return;

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "connect.css";
  document.head.appendChild(css);

  var ar = document.documentElement.lang !== "en";
  var t = function (a, e) { return ar ? a : e; };

  var section = document.createElement("section");
  section.className = "connect";
  section.id = "connect";
  section.innerHTML = ''
    + '<div class="wrap">'
    + '  <div class="section-head">'
    + '    <span class="label" data-ar="تواصل" data-en="Contact">' + t("تواصل", "Contact") + '</span>'
    + '    <h2><span data-ar="ابعتلي رسالة" data-en="Send me a message">' + t("ابعتلي رسالة", "Send me a message") + '</span></h2>'
    + '    <p data-ar="احكيلي عن شغلك في سطرين، وهرد عليك في خلال ٢٤ ساعة." data-en="Tell me about your work in a couple of lines, and I will reply within 24 hours.">'
    + t("احكيلي عن شغلك في سطرين، وهرد عليك في خلال ٢٤ ساعة.", "Tell me about your work in a couple of lines, and I will reply within 24 hours.") + '</p>'
    + '  </div>'
    + '  <form class="cx-card" id="cxForm" novalidate>'
    + '    <div class="cx-head"><span class="cx-eyebrow" data-ar="متاح للمشاريع" data-en="Open for projects">' + t("متاح للمشاريع", "Open for projects") + '</span><span class="cx-dot" aria-hidden="true"></span></div>'
    + '    <label class="cx-label" for="cxName" data-ar="الاسم" data-en="Name">' + t("الاسم", "Name") + '</label>'
    + '    <div class="cx-field">'
    + '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
    + '      <input class="cx-input" id="cxName" name="name" type="text" autocomplete="name" placeholder="' + t("اسمك بالكامل", "Your full name") + '" data-ph-ar="اسمك بالكامل" data-ph-en="Your full name">'
    + '    </div>'
    + '    <label class="cx-label" for="cxEmail"><span data-ar="البريد الإلكتروني" data-en="Email">' + t("البريد الإلكتروني", "Email") + '</span>'
    + '      <a class="cx-hint" href="https://wa.me/201021078327" target="_blank" rel="noopener" data-ar="تفضل واتساب؟" data-en="Prefer WhatsApp?">' + t("تفضل واتساب؟", "Prefer WhatsApp?") + '</a></label>'
    + '    <div class="cx-field">'
    + '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
    + '      <input class="cx-input" id="cxEmail" name="email" type="email" autocomplete="email" placeholder="you@email.com">'
    + '    </div>'
    + '    <label class="cx-label" for="cxMessage" data-ar="الرسالة" data-en="Message">' + t("الرسالة", "Message") + '</label>'
    + '    <div class="cx-field">'
    + '      <textarea class="cx-textarea" id="cxMessage" name="message" rows="3" placeholder="' + t("اكتبلي سطرين عن اللي محتاجه…", "A couple of lines about what you need…") + '" data-ph-ar="اكتبلي سطرين عن اللي محتاجه…" data-ph-en="A couple of lines about what you need…"></textarea>'
    + '    </div>'
    + '    <div class="cx-actions">'
    + '      <button class="cx-btn" type="submit"><span data-ar="ابعت على واتساب" data-en="Send on WhatsApp">' + t("ابعت على واتساب", "Send on WhatsApp") + '</span>'
    + '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13"/><path d="m12 5 7 7-7 7"/></svg>'
    + '      </button>'
    + '      <button class="cx-btn cx-btn-ghost" type="button" id="cxMail"><span data-ar="ابعت إيميل" data-en="Send an email">' + t("ابعت إيميل", "Send an email") + '</span>'
    + '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
    + '      </button>'
    + '    </div>'
    + '    <p class="cx-note" id="cxNote" role="status" aria-live="polite" hidden'
    + '       data-ar="فتحنا واتساب ورسالتك جاهزة. ابعت من هناك وهرد عليك في خلال ٢٤ ساعة."'
    + '       data-en="WhatsApp is open with your message. Send it there and I will reply within 24 hours.">'
    + t("فتحنا واتساب ورسالتك جاهزة. ابعت من هناك وهرد عليك في خلال ٢٤ ساعة.", "WhatsApp is open with your message. Send it there and I will reply within 24 hours.") + '</p>'
    + '  </form>'
    + '</div>';

  var main = document.querySelector("main");
  var footer = document.querySelector("footer");
  if (main) {
    if (footer && footer.parentElement === main) main.insertBefore(section, footer);
    else main.appendChild(section);
  } else {
    document.body.appendChild(section);
  }

  /* keep input placeholders in step with the site's language toggle */
  var syncPlaceholders = function () {
    var l = document.documentElement.lang === "en" ? "en" : "ar";
    document.querySelectorAll("[data-ph-" + l + "]").forEach(function (el) {
      el.placeholder = el.getAttribute("data-ph-" + l);
    });
  };
  syncPlaceholders();
  new MutationObserver(syncPlaceholders)
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  var form = document.getElementById("cxForm");
  var note = document.getElementById("cxNote");
  var readForm = function () {
    var isAr = document.documentElement.lang !== "en";
    var name = (document.getElementById("cxName").value || "").trim();
    var email = (document.getElementById("cxEmail").value || "").trim();
    var msg = (document.getElementById("cxMessage").value || "").trim();
    var lines = [];
    if (name) lines.push((isAr ? "الاسم: " : "Name: ") + name);
    if (email) lines.push((isAr ? "الإيميل: " : "Email: ") + email);
    if (msg) lines.push("", msg);
    var text = lines.length ? lines.join("\n")
      : (isAr ? "مرحباً، عايز أتكلم عن مشروع." : "Hi, I'd like to talk about a project.");
    var subject = isAr ? "رسالة من الموقع" : "Message from the site";
    if (name) subject += " - " + name;
    return { isAr: isAr, text: text, subject: subject };
  };

  var showNote = function (isAr, channel) {
    if (!note) return;
    note.textContent = channel === "email"
      ? (isAr ? "فتحنا تطبيق الإيميل ورسالتك جاهزة. ابعت من هناك وهرد عليك في خلال ٢٤ ساعة."
              : "Your email app is open with the message. Send it there and I will reply within 24 hours.")
      : (isAr ? "فتحنا واتساب ورسالتك جاهزة. ابعت من هناك وهرد عليك في خلال ٢٤ ساعة."
              : "WhatsApp is open with your message. Send it there and I will reply within 24 hours.");
    note.hidden = false;
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = readForm();
    window.open("https://wa.me/201021078327?text=" + encodeURIComponent(f.text), "_blank", "noopener");
    showNote(f.isAr, "whatsapp");
  });

  var mailBtn = document.getElementById("cxMail");
  if (mailBtn) mailBtn.addEventListener("click", function () {
    var f = readForm();
    window.location.href = "mailto:anadarsh572@gmail.com?subject=" + encodeURIComponent(f.subject) + "&body=" + encodeURIComponent(f.text);
    showNote(f.isAr, "email");
  });
})();
