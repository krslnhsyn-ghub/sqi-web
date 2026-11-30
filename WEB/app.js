(function () {
  "use strict";

  // 1. Mobil Navigasyon
  const navToggle = document.getElementById("navToggle");
  const siteNav = document.getElementById("siteNav");

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const isOpen = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Genel Sekme Kontrolcüsü (Kapsam ve Portal için ortak yardımcı)
  function initTabGroup(buttonSelector, panelMap) {
    const buttons = document.querySelectorAll(buttonSelector);
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const targetId = panelMap(btn);

        buttons.forEach(function (item) {
          const active = item === btn;
          item.classList.toggle("is-active", active);
          if (item.hasAttribute("aria-selected")) {
            item.setAttribute("aria-selected", String(active));
          }
        });

        buttons.forEach(function (item) {
          const panel = document.getElementById(panelMap(item));
          if (!panel) return;
          const isMatch = panelMap(item) === targetId;
          panel.classList.toggle("is-active", isMatch);
          panel.hidden = !isMatch;
        });
      });
    });
  }

  initTabGroup(".tab-btn", function (btn) {
    return "tab-" + btn.getAttribute("data-tab");
  });

  initTabGroup(".portal-tab", function (btn) {
    return "portal-" + btn.getAttribute("data-portal");
  });

  // 0. Dil (html lang özniteliğinden): "en" (varsayılan), "de", "nl" veya "tr"
  const LANG = (function () {
    const l = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    return ["de", "nl", "tr"].indexOf(l) !== -1 ? l : "en";
  })();

  const I18N = {
    tr: {
      scopes: {
        sourcing: "Fabrika Bulma & Üretim Yönetimi",
        inspection: "Mevcut Siparişte Saha Denetimi",
        nda: "Önce NDA Talebi"
      },
      mailSubject: "Teknik Değerlendirme Talebi — ",
      mailBody: ["Ad Soyad & Görev: ", "Firma & Ülke: ", "E-posta: ", "İhtiyaç Kapsamı: ", "Teknik Özet:"],
      mailOpened: function (email) {
        return "E-posta uygulamanızda talebiniz hazırlandı; göndermeniz yeterli. Açılmadıysa doğrudan " + email + " adresine yazabilirsiniz.";
      },
      sent: "Talebiniz alındı. Bir mühendisimiz 1 iş günü içinde dönüş yapacak.",
      failed: function (email) {
        return "Gönderim başarısız oldu. Lütfen " + email + " adresine doğrudan yazın.";
      }
    },
    en: {
      scopes: {
        sourcing: "Factory Sourcing & Production Management",
        inspection: "Field Inspection on an Existing Order",
        nda: "NDA First"
      },
      mailSubject: "Technical Review Request — ",
      mailBody: ["Name & Position: ", "Company & Country: ", "E-mail: ", "Scope: ", "Technical Summary:"],
      mailOpened: function (email) {
        return "Your request has been prepared in your e-mail app; just press send. If nothing opened, please write directly to " + email + ".";
      },
      sent: "Thank you, we have received your request. One of our engineers will get back to you within 1 business day.",
      failed: function (email) {
        return "Sending failed. Please write directly to " + email + ".";
      }
    },
    de: {
      scopes: {
        sourcing: "Werkssuche & Fertigungsmanagement",
        inspection: "Inspektion vor Ort bei einem laufenden Auftrag",
        nda: "Zuerst NDA"
      },
      mailSubject: "Anfrage technische Prüfung — ",
      mailBody: ["Name & Position: ", "Firma & Land: ", "E-Mail: ", "Bedarf: ", "Technische Zusammenfassung:"],
      mailOpened: function (email) {
        return "Ihre Anfrage wurde in Ihrem E-Mail-Programm vorbereitet; Sie müssen sie nur noch senden. Falls sich nichts geöffnet hat, schreiben Sie bitte direkt an " + email + ".";
      },
      sent: "Vielen Dank, Ihre Anfrage ist eingegangen. Einer unserer Ingenieure meldet sich innerhalb von 1 Werktag.",
      failed: function (email) {
        return "Der Versand ist fehlgeschlagen. Bitte schreiben Sie direkt an " + email + ".";
      }
    },
    nl: {
      scopes: {
        sourcing: "Fabrieken zoeken & productiemanagement",
        inspection: "Inspectie ter plaatse bij een lopende order",
        nda: "Eerst een NDA"
      },
      mailSubject: "Aanvraag technische beoordeling — ",
      mailBody: ["Naam & functie: ", "Bedrijf & land: ", "E-mail: ", "Behoefte: ", "Technische samenvatting:"],
      mailOpened: function (email) {
        return "Uw aanvraag is klaargezet in uw e-mailprogramma; u hoeft alleen nog op verzenden te klikken. Is er niets geopend, schrijf dan rechtstreeks naar " + email + ".";
      },
      sent: "Bedankt, wij hebben uw aanvraag ontvangen. Een van onze engineers neemt binnen 1 werkdag contact met u op.",
      failed: function (email) {
        return "Verzenden is mislukt. Schrijf ons rechtstreeks via " + email + ".";
      }
    }
  };
  const T = I18N[LANG];

  // 3. 4 Aşamalı Çalışma Süreci Seçici
  const STEP_DATA = {
    tr: {
      "1": {
        eyebrow: "AŞAMA 01 · İHALE VE FABRİKA SEÇİMİ",
        title: "Teknik Dosya İncelemesi ve Gerçek Kapasite Eşleştirme",
        desc: "Teknik resim ve şartnamenizi inceler, işin gerçek makine/vinç/sertifika gereksinimini çıkarırız. Yalnızca sahada kapasitesini doğruladığımız fabrikalardan doğrudan sizin adınıza teklif toplarız.",
        action: "Üretim yapılabilirlik ön kontrolü, fabrika kısa listesi, şeffaf doğrudan teklif karşılaştırması.",
        deliverable: "Fabrika Yeterlilik Özeti + Doğrudan Üretici Teklifleri (Gizli marj olmadan)."
      },
      "2": {
        eyebrow: "AŞAMA 02 · İMALAT ÖNCESİ HİZALAMA",
        title: "Şartname, Kaynak Haritası ve ITP Mutabakatı",
        desc: "Sac kesilmeden veya talaş kaldırılmadan önce üreticiyle aynı teknik masaya otururuz. ITP (Inspection and Test Plan) üzerindeki zorunlu Hold ve Witness noktaları imalat takvimine işlenir.",
        action: "Revizyon doğrulama, WPS/PQR ve 3.1 sertifika planlaması, alt tedarikçi onay sınırlarının çizilmesi.",
        deliverable: "İmzalı Onaylı ITP Takvimi ve Üretim Başlangıç (Kick-off) Tutanağı."
      },
      "3": {
        eyebrow: "AŞAMA 03 · PROSES İÇİ SAHADA KONTROL",
        title: "Kritik Üretim Adımlarında Fiziksel Saha Denetimi",
        desc: "Hataların boya altında veya sevkiyat haftasında gizlenmesini önlemek için kritik aşamalarda fiilen atölyeye gireriz. Uygunsuzluk varsa üretim o noktada durdurulup düzeltme kaydı açılır.",
        action: "Malzeme heat no doğrulama, fit-up/boyut ölçümü, NDT (RT/UT/PT/MT) ve basınç testi tanıklığı.",
        deliverable: "Tarih Damgalı Saha Raporları, Ölçüm Föyleri ve Açık/Kapalı NCR Kayıtları."
      },
      "4": {
        eyebrow: "AŞAMA 04 · SEVKİYAT ÖNCESİ DOĞRULAMA",
        title: "Final Test, Paketleme Kontrolü ve Teknik Dosya (MRB)",
        desc: "Ürün kamyona yüklenmeden önce son boyutsal kontrolleri, yüzey temizliğini ve ihracat paketlemesini doğrularız. Ödeme serbestisi için gerekli kanıt setini tek dosyada sunarız.",
        action: "Final test tanıklığı, markalama/etiket kontrolü, paketleme ve yükleme öncesi görsel doğrulama.",
        deliverable: "Tamamlanmış Kalite Dosyası (MRB) ve Sevkiyat Onay Raporu."
      }
    },
    en: {
      "1": {
        eyebrow: "STAGE 01 · TENDER & FACTORY SELECTION",
        title: "Technical Package Review and Real-Capacity Matching",
        desc: "We review your drawings and specifications and work out what the job really needs in machines, cranes and certificates. We collect quotations on your behalf directly from factories whose capacity we have verified on site.",
        action: "Manufacturability pre-check, factory shortlist, transparent comparison of direct quotations.",
        deliverable: "Factory Capability Summary + Direct Manufacturer Quotations (with no hidden margin)."
      },
      "2": {
        eyebrow: "STAGE 02 · PRE-PRODUCTION ALIGNMENT",
        title: "Specification, Weld Map and ITP Agreement",
        desc: "Before any plate is cut or any chip is removed, we sit down at the same technical table with the manufacturer. The mandatory Hold and Witness points of the ITP (Inspection and Test Plan) are built into the production schedule.",
        action: "Revision verification, WPS/PQR and 3.1 certificate planning, setting approval limits for sub-suppliers.",
        deliverable: "Signed, Approved ITP Schedule and Production Kick-off Minutes."
      },
      "3": {
        eyebrow: "STAGE 03 · IN-PROCESS FIELD CONTROL",
        title: "Physical Field Inspection at Critical Production Steps",
        desc: "To stop defects from being hidden under paint or surfacing in the shipping week, we physically enter the workshop at critical stages. If there is a non-conformance, production stops at that point and a corrective record is opened.",
        action: "Heat number verification, fit-up/dimensional measurement, witnessing of NDT (RT/UT/PT/MT) and pressure tests.",
        deliverable: "Time-Stamped Field Reports, Measurement Sheets and Open/Closed NCR Records."
      },
      "4": {
        eyebrow: "STAGE 04 · PRE-SHIPMENT VERIFICATION",
        title: "Final Test, Packing Check and Technical Dossier (MRB)",
        desc: "Before the product is loaded onto the truck, we verify final dimensions, surface cleanliness and export packing. We hand over the full evidence set you need to release payment in a single dossier.",
        action: "Final test witnessing, marking/label check, visual verification of packing and loading.",
        deliverable: "Completed Quality Dossier (MRB) and Shipment Release Report."
      }
    },
    de: {
      "1": {
        eyebrow: "PHASE 01 · AUSSCHREIBUNG & WERKSAUSWAHL",
        title: "Prüfung der technischen Unterlagen und Abgleich mit der tatsächlichen Kapazität",
        desc: "Wir prüfen Ihre Zeichnungen und Spezifikationen und ermitteln, welche Maschinen, Krane und Zertifikate der Auftrag wirklich erfordert. In Ihrem Namen holen wir Angebote direkt bei Werken ein, deren Kapazität wir vor Ort überprüft haben.",
        action: "Vorprüfung der Herstellbarkeit, Shortlist von Werken, transparenter Vergleich der Direktangebote.",
        deliverable: "Zusammenfassung der Werksfähigkeiten + direkte Herstellerangebote (ohne versteckte Marge)."
      },
      "2": {
        eyebrow: "PHASE 02 · ABSTIMMUNG VOR FERTIGUNGSBEGINN",
        title: "Spezifikation, Schweißplan und ITP-Vereinbarung",
        desc: "Bevor ein Blech geschnitten oder ein Span abgehoben wird, setzen wir uns mit dem Hersteller an einen technischen Tisch. Die verbindlichen Hold- und Witness-Punkte des ITP (Inspection and Test Plan) werden in den Fertigungsplan eingetragen.",
        action: "Revisionsprüfung, Planung von WPS/PQR und 3.1-Zeugnissen, Festlegung der Freigabegrenzen für Unterlieferanten.",
        deliverable: "Unterzeichneter, freigegebener ITP-Zeitplan und Kick-off-Protokoll zum Fertigungsstart."
      },
      "3": {
        eyebrow: "PHASE 03 · FERTIGUNGSBEGLEITENDE KONTROLLE VOR ORT",
        title: "Physische Inspektion vor Ort bei kritischen Fertigungsschritten",
        desc: "Damit Fehler nicht unter dem Lack verschwinden oder erst in der Versandwoche auftauchen, sind wir in kritischen Phasen selbst in der Werkstatt. Bei einer Abweichung wird die Fertigung an dieser Stelle angehalten und ein Korrekturbericht eröffnet.",
        action: "Prüfung der Schmelznummern, Fit-up- und Maßkontrolle, Beiwohnung von ZfP (RT/UT/PT/MT) und Druckprüfungen.",
        deliverable: "Zeitgestempelte Prüfberichte, Messprotokolle und offene/geschlossene NCR-Einträge."
      },
      "4": {
        eyebrow: "PHASE 04 · PRÜFUNG VOR DEM VERSAND",
        title: "Abschlussprüfung, Verpackungskontrolle und technische Dokumentation (MRB)",
        desc: "Bevor das Produkt auf den Lkw geladen wird, prüfen wir Endmaße, Oberflächensauberkeit und Exportverpackung. Den vollständigen Nachweissatz für Ihre Zahlungsfreigabe übergeben wir in einer einzigen Dokumentation.",
        action: "Beiwohnung der Abschlussprüfung, Kontrolle von Kennzeichnung/Etiketten, Sichtprüfung von Verpackung und Verladung.",
        deliverable: "Vollständige Qualitätsdokumentation (MRB) und Versandfreigabebericht."
      }
    },
    nl: {
      "1": {
        eyebrow: "FASE 01 · AANBESTEDING & FABRIEKSKEUZE",
        title: "Beoordeling van het technisch pakket en matching op werkelijke capaciteit",
        desc: "Wij beoordelen uw tekeningen en specificaties en bepalen welke machines, kranen en certificaten de opdracht echt vraagt. Namens u vragen wij offertes rechtstreeks aan bij fabrieken waarvan wij de capaciteit ter plaatse hebben geverifieerd.",
        action: "Voorcontrole op maakbaarheid, shortlist van fabrieken, transparante vergelijking van directe offertes.",
        deliverable: "Samenvatting van de fabriekscapaciteit + directe offertes van fabrikanten (zonder verborgen marge)."
      },
      "2": {
        eyebrow: "FASE 02 · AFSTEMMING VÓÓR PRODUCTIE",
        title: "Afspraken over specificatie, lasplan en ITP",
        desc: "Voordat er een plaat wordt gesneden of er wordt verspaand, zitten wij met de fabrikant aan dezelfde technische tafel. De verplichte hold- en witnesspunten van het ITP (Inspection and Test Plan) worden in de productieplanning opgenomen.",
        action: "Revisiecontrole, planning van WPS/PQR en 3.1-certificaten, vastleggen van goedkeuringsgrenzen voor onderleveranciers.",
        deliverable: "Ondertekende, goedgekeurde ITP-planning en kick-offverslag van de productiestart."
      },
      "3": {
        eyebrow: "FASE 03 · CONTROLE TER PLAATSE TIJDENS PRODUCTIE",
        title: "Fysieke inspectie ter plaatse bij kritische productiestappen",
        desc: "Om te voorkomen dat fouten onder de verf verdwijnen of pas in de verzendweek opduiken, gaan wij in kritische fasen zelf de werkplaats in. Bij een afwijking wordt de productie op dat punt stilgezet en een correctierapport geopend.",
        action: "Verificatie van chargenummers, fit-up- en maatcontrole, bijwonen van NDT (RT/UT/PT/MT) en druktests.",
        deliverable: "Inspectierapporten met tijdstempel, meetstaten en open/gesloten NCR-registraties."
      },
      "4": {
        eyebrow: "FASE 04 · CONTROLE VÓÓR VERZENDING",
        title: "Eindtest, verpakkingscontrole en technisch dossier (MRB)",
        desc: "Voordat het product op de vrachtwagen gaat, controleren wij eindmaten, reinheid van het oppervlak en exportverpakking. De volledige bewijsset die u nodig heeft om de betaling vrij te geven, leveren wij in één dossier.",
        action: "Bijwonen van de eindtest, controle van markering/labels, visuele controle van verpakking en belading.",
        deliverable: "Volledig kwaliteitsdossier (MRB) en vrijgaverapport voor verzending."
      }
    }
  };
  const stepData = STEP_DATA[LANG];

  const processSelector = document.querySelector(".process-selector");
  const processDetailCard = document.getElementById("processDetailCard");
  const stepButtons = document.querySelectorAll(".step-pill");
  const stepEyebrow = document.getElementById("stepEyebrow");
  const stepTitle = document.getElementById("stepTitle");
  const stepDesc = document.getElementById("stepDesc");
  const stepAction = document.getElementById("stepAction");
  const stepDeliverable = document.getElementById("stepDeliverable");
  const mobileProcessQuery = window.matchMedia("(max-width: 900px)");
  let activeStepId = "1";

  function applyStepContent(stepId) {
    const data = stepData[stepId];
    if (!data) return;
    if (stepEyebrow) stepEyebrow.textContent = data.eyebrow;
    if (stepTitle) stepTitle.textContent = data.title;
    if (stepDesc) stepDesc.textContent = data.desc;
    if (stepAction) stepAction.textContent = data.action;
    if (stepDeliverable) stepDeliverable.textContent = data.deliverable;
  }

  function syncProcessLayout() {
    if (!processSelector || !processDetailCard) return;

    if (mobileProcessQuery.matches) {
      const activeBtn = processSelector.querySelector(".step-pill.is-active");
      if (activeBtn) {
        activeBtn.after(processDetailCard);
        processDetailCard.hidden = false;
      } else {
        processDetailCard.hidden = true;
      }
    } else {
      processSelector.after(processDetailCard);
      processDetailCard.hidden = false;
      if (!processSelector.querySelector(".step-pill.is-active")) {
        const fallbackBtn = processSelector.querySelector('[data-step="' + activeStepId + '"]') || stepButtons[0];
        if (fallbackBtn) {
          fallbackBtn.classList.add("is-active");
          fallbackBtn.setAttribute("aria-selected", "true");
          applyStepContent(fallbackBtn.getAttribute("data-step"));
        }
      }
    }
  }

  stepButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const stepId = btn.getAttribute("data-step");
      if (!stepData[stepId]) return;

      const isAlreadyActive = btn.classList.contains("is-active");

      // Mobilde açık aşamaya tekrar basılırsa daralt, diğerlerinde ilgili aşamanın altına aç
      if (mobileProcessQuery.matches && isAlreadyActive && processDetailCard && !processDetailCard.hidden) {
        btn.classList.remove("is-active");
        btn.setAttribute("aria-selected", "false");
        processDetailCard.hidden = true;
        return;
      }

      activeStepId = stepId;
      stepButtons.forEach(function (item) {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      applyStepContent(stepId);

      if (mobileProcessQuery.matches && processDetailCard) {
        btn.after(processDetailCard);
        processDetailCard.hidden = false;
        btn.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });

  if (mobileProcessQuery.addEventListener) {
    mobileProcessQuery.addEventListener("change", syncProcessLayout);
  }
  syncProcessLayout();

  // 4. Örnek Saha Raporu Modalı
  const reportModal = document.getElementById("reportModal");
  const openReportBtn = document.getElementById("openReportModal");
  const closeReportBtn = document.getElementById("closeReportModal");

  let lastFocused = null;

  function closeModal() {
    if (!reportModal || reportModal.hidden) return;
    reportModal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  if (openReportBtn && reportModal) {
    openReportBtn.addEventListener("click", function () {
      lastFocused = document.activeElement;
      reportModal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeReportBtn) closeReportBtn.focus();
    });

    // Odak modal içinde kalsın (Tab / Shift+Tab)
    reportModal.addEventListener("keydown", function (event) {
      if (event.key !== "Tab") return;
      const focusables = reportModal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  if (closeReportBtn) {
    closeReportBtn.addEventListener("click", closeModal);
  }

  if (reportModal) {
    reportModal.addEventListener("click", function (event) {
      if (event.target === reportModal) closeModal();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModal();
  });

  // 5. Mobil kart görünümü için tablo hücrelerine sütun başlığı etiketi
  document.querySelectorAll(".portal-table").forEach(function (table) {
    const headers = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) {
      return th.textContent.trim();
    });
    table.querySelectorAll("tbody tr").forEach(function (row) {
      Array.prototype.forEach.call(row.children, function (cell, i) {
        if (headers[i]) cell.setAttribute("data-label", headers[i]);
      });
    });
  });

  // 6. İletişim Formu (Web3Forms — https://web3forms.com)
  // WEB3FORMS_KEY'e Web3Forms'un e-postayla gönderdiği "Access Key" yazılınca form doğrudan
  // rfq@ adresine iletilir. (Bu anahtar herkese açık olacak şekilde tasarlanmıştır, gizli değildir.)
  // Boş bırakılırsa, kullanıcının e-posta uygulamasında doldurulmuş bir RFQ e-postası açılır.
  const WEB3FORMS_KEY = "16c8a981-982e-456a-af94-fbd2a0671383";
  const FORM_ENDPOINT = WEB3FORMS_KEY ? "https://api.web3forms.com/submit" : "";
  const RFQ_EMAIL = "rfq@sqi.com.tr";

  const inquiryForm = document.getElementById("inquiryForm");
  const formFeedback = document.getElementById("formFeedback");

  function showFeedback(text, isError) {
    if (!formFeedback) return;
    formFeedback.hidden = false;
    formFeedback.textContent = text;
    formFeedback.classList.toggle("is-error", Boolean(isError));
  }

  function buildMailto(form) {
    const get = function (name) {
      const el = form.querySelector('[name="' + name + '"]');
      return el ? el.value.trim() : "";
    };
    const labels = T.scopes;
    const scopes = Array.prototype.map.call(form.querySelectorAll('input[name="scope"]:checked'), function (cb) {
      return labels[cb.value] || cb.value;
    });
    const subject = T.mailSubject + (get("company") || get("name"));
    const body = [
      T.mailBody[0] + get("name"),
      T.mailBody[1] + get("company"),
      T.mailBody[2] + get("email"),
      T.mailBody[3] + (scopes.join(", ") || "-"),
      "",
      T.mailBody[4],
      get("notes") || "-"
    ].join("\n");
    return "mailto:" + RFQ_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const submitBtn = inquiryForm.querySelector('button[type="submit"]');

      if (!FORM_ENDPOINT) {
        window.location.href = buildMailto(inquiryForm);
        showFeedback(T.mailOpened(RFQ_EMAIL));
        return;
      }

      // Spam tuzağı: gerçek kullanıcı bu gizli kutuyu görmez ve işaretlemez
      const trap = inquiryForm.querySelector('[name="botcheck"]');
      if (trap && trap.checked) return;

      const data = new FormData(inquiryForm);
      data.delete("botcheck");
      data.set("scope", Array.prototype.map.call(
        inquiryForm.querySelectorAll('input[name="scope"]:checked'),
        function (cb) { return cb.parentNode.textContent.trim(); }
      ).join(", ") || "-");
      data.append("access_key", WEB3FORMS_KEY);
      // Konu satırı ekip için Türkçe kalır; [EN]/[TR] etiketi hangi dilde yanıt verileceğini gösterir
      data.set("language", LANG.toUpperCase());
      data.append("subject", "SQI Web [" + LANG.toUpperCase() + "] — Teknik Değerlendirme Talebi: " + (data.get("company") || data.get("name")));
      data.append("from_name", "sqi.com.tr");
      data.append("replyto", data.get("email") || "");

      if (submitBtn) submitBtn.disabled = true;
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (json) {
            if (!res.ok || json.success === false) throw new Error(json.message || "HTTP " + res.status);
          });
        })
        .then(function () {
          inquiryForm.reset();
          showFeedback(T.sent);
        })
        .catch(function () {
          showFeedback(T.failed(RFQ_EMAIL), true);
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }
})();

