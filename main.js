/* OTOCASA — shared script */
(function () {
  "use strict";

  /* ===== CONFIG: form delivery ===== */
  var CFG = {
    WEB3FORMS_KEY: "2fcb35c0-4499-4194-aaff-0a2e77c23839",
    NOTION_WORKER: "https://notion-agrautomation-website.agrayush98.workers.dev",
    WHATSAPP_NUM: "916206439840",   /* AiSensy WhatsApp Business number (chatbot + inbox) */
    /* CRM (AltasOpp) public intake - leave empty until the backend route is deployed */
    /* Set to "https://api.altasopp.com/api/public/leads" ONLY after the CRM route is deployed and this site's origin is allowed there */
    HUB_ENDPOINT: "https://api.altasopp.com/api/public/leads"
  };

  /* ===== WhatsApp links: prefill a first message that says which page the visitor was on ===== */
  (function () {
    var title = document.title.split("|")[0].trim();
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
      if (a.getAttribute("href").indexOf("?") !== -1) return;
      a.setAttribute("href", a.getAttribute("href") + "?text=" + encodeURIComponent("Hi OTOCASA, I was looking at " + title + " on your website and would like to know more."));
    });
  })();

  /* ===== Navigation ===== */
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("mainnav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll("nav.main .dd > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var dd = b.parentNode, open = dd.classList.toggle("open");
      b.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("nav.main .dd")) {
      document.querySelectorAll("nav.main .dd.open").forEach(function (d) { d.classList.remove("open"); });
    }
  });

  /* ===== Pre-select service from ?s= ===== */
  var params = new URLSearchParams(location.search);
  var pre = params.get("s");
  if (pre) {
    document.querySelectorAll('.checks input[type=checkbox]').forEach(function (c) {
      if (c.value.toLowerCase() === pre.toLowerCase()) c.checked = true;
    });
  }
  var sel = params.get("t");
  if (sel) {
    var pt = document.getElementById("f_type");
    if (pt) Array.prototype.forEach.call(pt.options, function (o) { if (o.value.toLowerCase() === sel.toLowerCase()) pt.value = o.value; });
  }

  /* ===== Lead form ===== */
  function stamp() { return new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }); }

  function emailBody(d, src) {
    var m = "New enquiry from otocasa.com (" + src + ")\n\n";
    Object.keys(d).forEach(function (k) { m += k + ": " + d[k] + "\n"; });
    return m + "\nReceived: " + stamp();
  }
  function waBody(d, src) {
    var m = "*New enquiry - OTOCASA website*\n*Source: " + src + "*\n\n";
    Object.keys(d).forEach(function (k) { m += "*" + k + ":* " + d[k] + "\n"; });
    return encodeURIComponent(m + "\n_Received: " + stamp() + "_");
  }

  function send(url, payload) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.ok; })
      .catch(function () { return false; });
  }

  var form = document.getElementById("leadForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = document.getElementById("formErr");
      err.style.display = "none";
      if (form.website && form.website.value) return; /* honeypot */

      var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
      var name = g("f_name"), phone = g("f_phone"), city = g("f_city");
      if (!name || !phone || !city) { err.textContent = "Please fill in your name, phone number and city."; err.style.display = "block"; return; }
      if (phone.replace(/\D/g, "").length < 10) { err.textContent = "Please enter a valid phone number."; err.style.display = "block"; return; }
      if (document.getElementById("f_req") && (!g("f_req") || !g("f_msg"))) { err.textContent = "Please choose the ticket type and describe what you need."; err.style.display = "block"; return; }

      var services = Array.prototype.map.call(form.querySelectorAll('.checks input:checked'), function (c) { return c.value; }).join(", ");
      var data = {
        "Name": name, "Phone": phone, "Email": g("f_email") || "-", "City": city,
        "State": g("f_state") || "-", "Property Type": g("f_type") || "-",
        "Services": services || "-", "Message": g("f_msg") || "-"
      };
      var src = "Website - " + document.title.split("|")[0].trim();
      /* support ticket form: add a ticket number the customer can quote */
      var req = g("f_req"), ref = "";
      if (req) {
        var dt = new Date();
        ref = "TKT-" + String(dt.getFullYear()).slice(2) + ("0" + (dt.getMonth() + 1)).slice(-2) + ("0" + dt.getDate()).slice(-2) + "-" + Math.floor(1000 + Math.random() * 9000);
        var parts = ["Ticket type: " + req];
        if (g("f_urg")) parts.push("Urgency: " + g("f_urg"));
        if (g("f_pref")) parts.push("Project/invoice: " + g("f_pref"));
        if (g("f_msg")) parts.push(g("f_msg"));
        data["Message"] = "[" + ref + "] " + parts.join(" | ");
        src = "Website - Support ticket";
      }

      var btn = form.querySelector("button[type=submit]");
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = "Sending...";

      var jobs = [
        send("https://api.web3forms.com/submit", Object.assign({
          access_key: CFG.WEB3FORMS_KEY,
          subject: (ref ? "Support ticket " + ref : "New enquiry") + " from " + name + " - OTOCASA",
          from_name: "OTOCASA Website",
          message: emailBody(data, src)
        }, data)),
        send(CFG.NOTION_WORKER, Object.assign({ source: src, timestamp: new Date().toISOString() }, data))
      ];
      if (CFG.HUB_ENDPOINT) {
        // CRM stores the lead and (with consent) sends the WhatsApp template - keys stay server-side
        var waEl = document.getElementById("f_wa");
        jobs.push(send(CFG.HUB_ENDPOINT, {
          name: name, phone: phone, email: g("f_email") || "", city: city, state: g("f_state") || "",
          type: g("f_type") || "", services: services || "", website: g("website") || "",
          wa_consent: !!(waEl && waEl.checked), page: location.pathname, source: src,
          notes: "[" + src + "] Services: " + (services || "-") + " | " + (data["Message"] || "-") + (ref ? " | Ticket " + ref : "")
        }));
      }
      Promise.all(jobs).then(function (res) {
        var anyOk = res.some(Boolean);
        if (!anyOk) {
          btn.disabled = false; btn.textContent = label;
          err.innerHTML = 'We could not send this right now. Please message us on <a href="https://wa.me/' + CFG.WHATSAPP_NUM + '">WhatsApp</a> or call +91 70707 03679 / +91 62064 39840.';
          err.style.display = "block";
          return;
        }
        form.style.display = "none";
        var ok = document.getElementById("formOk");
        ok.style.display = "block";
        var rf = document.getElementById("srRef"); if (rf) rf.textContent = ref;
        var wa = document.getElementById("waFollow");
        if (wa) wa.href = "https://wa.me/" + CFG.WHATSAPP_NUM + "?text=" + waBody(data, src);
        ok.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  }
})();
