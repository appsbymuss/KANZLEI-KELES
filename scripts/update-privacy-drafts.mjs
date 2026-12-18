import { readFile, writeFile } from "node:fs/promises";

const privacyDrafts = {
  de: {
    intro:
      "ENTWURF â€“ vor VerÃ¶ffentlichung durch die RechtsanwÃ¤ltin zu bestÃ¤tigen. Hosting-Anbieter: [Hosting-Anbieter: noch zu ergÃ¤nzen]. Server-Logfile-Speicherdauer: [Speicherdauer: noch zu ergÃ¤nzen]. Im geprÃ¼ften Build sind EmailJS und Google Analytics 4 nicht konfiguriert; das Kontaktformular bietet den E-Mail-Fallback. Angaben zu einer spÃ¤teren Aktivierung sind VorschlÃ¤ge und durch die RechtsanwÃ¤ltin zu bestÃ¤tigen.",
    itemTexts: {
      "Hosting und Server-Logfiles":
        "Der Hosting-Anbieter verarbeitet technisch erforderliche Zugriffsdaten zur Bereitstellung und Sicherheit der Website. Rechtsgrundlage und Auftragsverarbeitung wie im bisherigen Entwurf sind vor VerÃ¶ffentlichung anwaltlich zu bestÃ¤tigen. Anbieter und Anschrift: [Hosting-Anbieter: noch zu ergÃ¤nzen]. Logfile-LÃ¶schung: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Kontaktaufnahme und Kontaktformular":
        "ENTWURF â€“ vor Einsatz durch die RechtsanwÃ¤ltin zu bestÃ¤tigen. Im geprÃ¼ften Build sind keine EmailJS-Zugangswerte konfiguriert; das Formular zeigt den E-Mail-Fallback und sendet nicht an EmailJS. Bei einer spÃ¤teren Aktivierung sind die Rolle von EmailJS als mÃ¶glicher Auftragsverarbeiter, Vertrag und tatsÃ¤chliche DatenflÃ¼sse zu prÃ¼fen. Eine mÃ¶gliche Ãœbermittlung in die USA sowie Ãœbermittlungsgrundlage und Garantien sind anhand der konkreten Konfiguration zu bestÃ¤tigen. Rechtsgrundlage als Vorschlag aus dem bisherigen Datenschutzhinweis: Art. 6 Abs. 1 lit. b DSGVO bei Mandatsanbahnung, sonst Art. 6 Abs. 1 lit. f DSGVO; vor Einsatz anwaltlich zu bestÃ¤tigen. Keine vertraulichen Mandatsunterlagen Ã¼bermitteln. Die Kontaktaufnahme begrÃ¼ndet kein Mandat.",
      "Cookies, Einwilligung und Google Analytics 4":
        "ENTWURF â€“ durch die RechtsanwÃ¤ltin vor einer Aktivierung zu bestÃ¤tigen. Google Analytics 4 ist derzeit deaktiviert; im geprÃ¼ften Build ist keine GA4-Mess-ID gesetzt. Falls GA4 spÃ¤ter aktiviert wird, soll es erst nach Einwilligung laden. Der bisherige Datenschutzhinweis nennt Â§ 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO als mÃ¶gliche Grundlage; diese Angaben sind vor Aktivierung anwaltlich zu bestÃ¤tigen. Eine Ãœbermittlung an Google LLC in den USA kann je nach Konfiguration nicht ausgeschlossen werden; konkrete Grundlage und Garantien: [durch RechtsanwÃ¤ltin zu bestÃ¤tigen]. Speicherdauer: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Rechte, Speicherdauer und Aufsicht":
        "Sie haben nach MaÃŸgabe der DSGVO Rechte auf Auskunft, Berichtigung, LÃ¶schung, EinschrÃ¤nkung, DatenÃ¼bertragbarkeit, Widerspruch, Widerruf sowie Beschwerde. Daten werden zweckgebunden gespeichert; konkrete Fristen: [Speicherdauer: noch zu ergÃ¤nzen]. ZustÃ¤ndige Aufsicht: Bayerisches Landesamt fÃ¼r Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach, https://www.lda.bayern.de.",
    },
  },
  en: {
    intro:
      "DRAFT â€” to be confirmed by the lawyer before publication. Hosting provider: [Hosting-Anbieter: noch zu ergÃ¤nzen]. Server-log retention: [Speicherdauer: noch zu ergÃ¤nzen]. In the reviewed build, EmailJS and Google Analytics 4 are not configured; the contact form provides an email fallback. Any details about later activation are proposals and must be confirmed by the lawyer.",
    itemTexts: {
      "Hosting and access logs":
        "The hosting provider processes technically necessary access data to provide and secure the website. The legal basis and any processor arrangement described in the existing draft must be confirmed by the lawyer before publication. Provider and address: [Hosting-Anbieter: noch zu ergÃ¤nzen]. Log deletion: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Contact and EmailJS form":
        "DRAFT â€” to be confirmed by the lawyer before use. No EmailJS credentials are configured in the reviewed build; the form displays the email fallback and does not send to EmailJS. If later enabled, verify EmailJS's possible role as processor, contract, and actual data flows. Any possible US transfer, transfer basis, and safeguards must be confirmed against the actual configuration. Proposed legal basis from the existing privacy draft: Art. 6(1)(b) GDPR for steps before a client engagement, otherwise Art. 6(1)(f) GDPR; the lawyer must confirm before use. Do not send confidential matter documents. An enquiry does not establish a client relationship.",
      "Consent and Google Analytics 4":
        "DRAFT â€” to be confirmed by the lawyer before activation. Google Analytics 4 is currently disabled; no GA4 measurement ID is set in the reviewed build. If enabled later, it is intended to load only after consent. The existing privacy draft suggests Â§ 25(1) TDDDG and Art. 6(1)(a) GDPR as possible bases; the lawyer must confirm these before activation. Depending on configuration, a transfer to Google LLC in the US cannot be ruled out; transfer basis and safeguards: [to be confirmed by the lawyer]. Retention: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Rights and supervisory authority":
        "Subject to statutory requirements, you may exercise rights of access, rectification, erasure, restriction, portability, objection, withdrawal of consent and complaint. Data is retained for its purpose; exact period: [Speicherdauer: noch zu ergÃ¤nzen]. Bavarian State Office for Data Protection Supervision (BayLDA), Promenade 18, 91522 Ansbach, Germany.",
    },
  },
  tr: {
    intro:
      "TASLAK â€” yayÄ±mlanmadan Ã¶nce avukat tarafÄ±ndan doÄŸrulanmalÄ±dÄ±r. BarÄ±ndÄ±rma saÄŸlayÄ±cÄ±sÄ±: [Hosting-Anbieter: noch zu ergÃ¤nzen]. Sunucu kayÄ±tlarÄ±nÄ±n saklama sÃ¼resi: [Speicherdauer: noch zu ergÃ¤nzen]. Ä°ncelenen derlemede EmailJS ve Google Analytics 4 yapÄ±landÄ±rÄ±lmamÄ±ÅŸtÄ±r; iletiÅŸim formu e-posta alternatifini gÃ¶sterir. Sonradan etkinleÅŸtirmeye iliÅŸkin bilgiler Ã¶neri niteliÄŸindedir ve avukat tarafÄ±ndan doÄŸrulanmalÄ±dÄ±r.",
    itemTexts: {
      "BarÄ±ndÄ±rma ve eriÅŸim kayÄ±tlarÄ±":
        "BarÄ±ndÄ±rma saÄŸlayÄ±cÄ±sÄ±, web sitesinin sunulmasÄ± ve gÃ¼venliÄŸi iÃ§in teknik eriÅŸim verilerini iÅŸler. Mevcut taslaktaki hukuki dayanak ve varsa veri iÅŸleme dÃ¼zenlemesi yayÄ±mdan Ã¶nce avukat tarafÄ±ndan doÄŸrulanmalÄ±dÄ±r. SaÄŸlayÄ±cÄ± ve adresi: [Hosting-Anbieter: noch zu ergÃ¤nzen]. KayÄ±tlarÄ±n silinme sÃ¼resi: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Ä°letiÅŸim ve EmailJS formu":
        "TASLAK â€” kullanÄ±mdan Ã¶nce avukat tarafÄ±ndan doÄŸrulanmalÄ±dÄ±r. Ä°ncelenen derlemede EmailJS bilgileri yapÄ±landÄ±rÄ±lmamÄ±ÅŸtÄ±r; form e-posta alternatifini gÃ¶sterir ve EmailJS'e gÃ¶nderim yapmaz. Sonradan etkinleÅŸtirilirse EmailJS'in olasÄ± veri iÅŸleyen rolÃ¼, sÃ¶zleÅŸmesi ve gerÃ§ek veri akÄ±ÅŸlarÄ± incelenmelidir. ABD'ye olasÄ± aktarÄ±m, aktarÄ±m dayanaÄŸÄ± ve gÃ¼venceler gerÃ§ek yapÄ±landÄ±rmaya gÃ¶re doÄŸrulanmalÄ±dÄ±r. Mevcut gizlilik taslaÄŸÄ±ndaki Ã¶nerilen hukuki dayanak: vekÃ¢let Ã¶ncesi iÅŸlemler iÃ§in GDPR md. 6/1-b, diÄŸer hÃ¢llerde md. 6/1-f; kullanÄ±mdan Ã¶nce avukat doÄŸrulamalÄ±dÄ±r. Gizli dosyalarÄ± gÃ¶ndermeyin. Ä°letiÅŸim tek baÅŸÄ±na mÃ¼vekkil iliÅŸkisi oluÅŸturmaz.",
      "Onay ve Google Analytics 4":
        "TASLAK â€” etkinleÅŸtirilmeden Ã¶nce avukat tarafÄ±ndan doÄŸrulanmalÄ±dÄ±r. Google Analytics 4 ÅŸu anda devre dÄ±ÅŸÄ±dÄ±r; incelenen derlemede GA4 Ã¶lÃ§Ã¼m kimliÄŸi bulunmamaktadÄ±r. Sonradan etkinleÅŸtirilirse yalnÄ±zca onaydan sonra yÃ¼klenmesi amaÃ§lanmaktadÄ±r. Mevcut gizlilik taslaÄŸÄ± olasÄ± dayanak olarak TDDDG Â§ 25/1 ve GDPR md. 6/1-a hÃ¼kÃ¼mlerini belirtir; etkinleÅŸtirmeden Ã¶nce avukat doÄŸrulamalÄ±dÄ±r. YapÄ±landÄ±rmaya baÄŸlÄ± olarak Google LLC'ye ABD aktarÄ±mÄ± gÃ¶z ardÄ± edilemez; aktarÄ±m dayanaÄŸÄ± ve gÃ¼venceler: [avukat tarafÄ±ndan doÄŸrulanacak]. Saklama sÃ¼resi: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Haklar ve denetim makamÄ±":
        "Yasal koÅŸullara baÄŸlÄ± olarak eriÅŸim, dÃ¼zeltme, silme, kÄ±sÄ±tlama, veri taÅŸÄ±nabilirliÄŸi, itiraz, onayÄ± geri Ã§ekme ve ÅŸikÃ¢yet haklarÄ±nÄ±z vardÄ±r. Veriler amaÃ§la sÄ±nÄ±rlÄ± tutulur; kesin sÃ¼re: [Speicherdauer: noch zu ergÃ¤nzen]. Bavyera Veri Koruma Denetim Dairesi (BayLDA), Promenade 18, 91522 Ansbach, Almanya.",
    },
  },
  ar: {
    intro:
      "Ù…Ø³ÙˆØ¯Ø© â€” ÙŠØ¬Ø¨ Ø£Ù† ØªØ¤ÙƒØ¯Ù‡Ø§ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ© Ù‚Ø¨Ù„ Ø§Ù„Ù†Ø´Ø±. Ù…Ø²ÙˆØ¯ Ø§Ù„Ø§Ø³ØªØ¶Ø§ÙØ©: [Hosting-Anbieter: noch zu ergÃ¤nzen]. Ù…Ø¯Ø© Ø§Ù„Ø§Ø­ØªÙØ§Ø¸ Ø¨Ø³Ø¬Ù„Ø§Øª Ø§Ù„Ø®Ø§Ø¯Ù…: [Speicherdauer: noch zu ergÃ¤nzen]. ÙÙŠ Ø§Ù„Ù†Ø³Ø®Ø© Ø§Ù„ØªÙŠ ØªÙ…Øª Ù…Ø±Ø§Ø¬Ø¹ØªÙ‡Ø§ØŒ Ù„Ù… ÙŠØªÙ… Ø¥Ø¹Ø¯Ø§Ø¯ EmailJS Ø£Ùˆ Google Analytics 4Ø› ÙˆÙŠØ¹Ø±Ø¶ Ù†Ù…ÙˆØ°Ø¬ Ø§Ù„ØªÙˆØ§ØµÙ„ Ø¨Ø¯ÙŠÙ„Ø§Ù‹ Ø¹Ø¨Ø± Ø§Ù„Ø¨Ø±ÙŠØ¯ Ø§Ù„Ø¥Ù„ÙƒØªØ±ÙˆÙ†ÙŠ. Ø£ÙŠ Ù…Ø¹Ù„ÙˆÙ…Ø§Øª Ø¹Ù† Ø§Ù„ØªÙØ¹ÙŠÙ„ Ù„Ø§Ø­Ù‚Ø§Ù‹ Ù‡ÙŠ Ù…Ù‚ØªØ±Ø­Ø§Øª ÙˆÙŠØ¬Ø¨ Ø£Ù† ØªØ¤ÙƒØ¯Ù‡Ø§ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ©.",
    itemTexts: {
      "Ø§Ù„Ø§Ø³ØªØ¶Ø§ÙØ© ÙˆØ³Ø¬Ù„Ø§Øª Ø§Ù„ÙˆØµÙˆÙ„":
        "ÙŠØ¹Ø§Ù„Ø¬ Ù…Ø²ÙˆØ¯ Ø§Ù„Ø§Ø³ØªØ¶Ø§ÙØ© Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„ÙˆØµÙˆÙ„ Ø§Ù„ØªÙ‚Ù†ÙŠØ© Ø§Ù„Ù„Ø§Ø²Ù…Ø© Ù„ØªØ´ØºÙŠÙ„ Ø§Ù„Ù…ÙˆÙ‚Ø¹ ÙˆØªØ£Ù…ÙŠÙ†Ù‡. ÙŠØ¬Ø¨ Ø£Ù† ØªØ¤ÙƒØ¯ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ© Ù‚Ø¨Ù„ Ø§Ù„Ù†Ø´Ø± Ø§Ù„Ø£Ø³Ø§Ø³ Ø§Ù„Ù‚Ø§Ù†ÙˆÙ†ÙŠ ÙˆØ£ÙŠ ØªØ±ØªÙŠØ¨ Ù„Ù…Ø¹Ø§Ù„Ø¬Ø© Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„ÙˆØ§Ø±Ø¯ ÙÙŠ Ø§Ù„Ù…Ø³ÙˆØ¯Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©. Ø§Ø³Ù… Ø§Ù„Ù…Ø²ÙˆØ¯ ÙˆØ¹Ù†ÙˆØ§Ù†Ù‡: [Hosting-Anbieter: noch zu ergÃ¤nzen]. Ø­Ø°Ù Ø§Ù„Ø³Ø¬Ù„Ø§Øª Ø¨Ø¹Ø¯: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Ø§Ù„ØªÙˆØ§ØµÙ„ ÙˆÙ†Ù…ÙˆØ°Ø¬ EmailJS":
        "Ù…Ø³ÙˆØ¯Ø© â€” ÙŠØ¬Ø¨ Ø£Ù† ØªØ¤ÙƒØ¯Ù‡Ø§ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ© Ù‚Ø¨Ù„ Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù…. Ù„Ù… ÙŠØªÙ… Ø¥Ø¹Ø¯Ø§Ø¯ Ø¨ÙŠØ§Ù†Ø§Øª EmailJS ÙÙŠ Ø§Ù„Ù†Ø³Ø®Ø© Ø§Ù„ØªÙŠ ØªÙ…Øª Ù…Ø±Ø§Ø¬Ø¹ØªÙ‡Ø§Ø› ÙŠØ¹Ø±Ø¶ Ø§Ù„Ù†Ù…ÙˆØ°Ø¬ Ø¨Ø¯ÙŠÙ„Ø§Ù‹ Ø¹Ø¨Ø± Ø§Ù„Ø¨Ø±ÙŠØ¯ ÙˆÙ„Ø§ ÙŠØ±Ø³Ù„ Ø¥Ù„Ù‰ EmailJS. Ø¥Ø°Ø§ ÙÙØ¹Ù‘Ù„ Ù„Ø§Ø­Ù‚Ø§Ù‹ØŒ ÙÙŠØ¬Ø¨ Ø§Ù„ØªØ­Ù‚Ù‚ Ù…Ù† Ø¯ÙˆØ± EmailJS Ø§Ù„Ù…Ø­ØªÙ…Ù„ ÙƒÙ…Ø¹Ø§Ù„Ø¬ Ø¨ÙŠØ§Ù†Ø§Øª ÙˆØ§Ù„Ø¹Ù‚Ø¯ ÙˆØªØ¯ÙÙ‚Ø§Øª Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„ÙØ¹Ù„ÙŠØ©. ÙŠØ¬Ø¨ Ø§Ù„ØªØ­Ù‚Ù‚ ÙˆÙÙ‚ Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯ Ø§Ù„ÙØ¹Ù„ÙŠ Ù…Ù† Ø£ÙŠ Ù†Ù‚Ù„ Ù…Ø­ØªÙ…Ù„ Ø¥Ù„Ù‰ Ø§Ù„ÙˆÙ„Ø§ÙŠØ§Øª Ø§Ù„Ù…ØªØ­Ø¯Ø© ÙˆØ£Ø³Ø§Ø³ Ø§Ù„Ù†Ù‚Ù„ ÙˆØ§Ù„Ø¶Ù…Ø§Ù†Ø§Øª. Ø§Ù„Ø£Ø³Ø§Ø³ Ø§Ù„Ù‚Ø§Ù†ÙˆÙ†ÙŠ Ø§Ù„Ù…Ù‚ØªØ±Ø­ ÙÙŠ Ù…Ø³ÙˆØ¯Ø© Ø§Ù„Ø®ØµÙˆØµÙŠØ© Ø§Ù„Ø­Ø§Ù„ÙŠØ©: Ø§Ù„Ù…Ø§Ø¯Ø© 6(1)(Ø¨) Ù…Ù† GDPR Ù„Ù„Ø®Ø·ÙˆØ§Øª Ø§Ù„Ø³Ø§Ø¨Ù‚Ø© Ù„Ù„ØªÙˆÙƒÙŠÙ„ØŒ ÙˆØ¥Ù„Ø§ Ø§Ù„Ù…Ø§Ø¯Ø© 6(1)(Ùˆ)Ø› ÙˆÙŠØ¬Ø¨ Ø£Ù† ØªØ¤ÙƒØ¯Ù‡ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ© Ù‚Ø¨Ù„ Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù…. ÙŠØ±Ø¬Ù‰ Ø¹Ø¯Ù… Ø¥Ø±Ø³Ø§Ù„ Ù…Ù„ÙØ§Øª Ø³Ø±ÙŠØ©. Ø§Ù„ØªÙˆØ§ØµÙ„ Ù„Ø§ ÙŠÙ†Ø´Ø¦ Ø¹Ù„Ø§Ù‚Ø© Ù…ÙˆÙƒÙ„.",
      "Ø§Ù„Ù…ÙˆØ§ÙÙ‚Ø© ÙˆGoogle Analytics 4":
        "Ù…Ø³ÙˆØ¯Ø© â€” ÙŠØ¬Ø¨ Ø£Ù† ØªØ¤ÙƒØ¯Ù‡Ø§ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ© Ù‚Ø¨Ù„ Ø§Ù„ØªÙØ¹ÙŠÙ„. Google Analytics 4 Ù…Ø¹Ø·Ù„ Ø­Ø§Ù„ÙŠØ§Ù‹Ø› ÙˆÙ„Ø§ ØªÙˆØ¬Ø¯ Ù…Ø¹Ø±Ù‘Ù Ù‚ÙŠØ§Ø³ GA4 ÙÙŠ Ø§Ù„Ù†Ø³Ø®Ø© Ø§Ù„ØªÙŠ ØªÙ…Øª Ù…Ø±Ø§Ø¬Ø¹ØªÙ‡Ø§. Ø¥Ø°Ø§ ÙÙØ¹Ù‘Ù„ Ù„Ø§Ø­Ù‚Ø§Ù‹ØŒ ÙÙ…Ù† Ø§Ù„Ù…Ù‚ØµÙˆØ¯ ØªØ­Ù…ÙŠÙ„Ù‡ Ø¨Ø¹Ø¯ Ø§Ù„Ù…ÙˆØ§ÙÙ‚Ø© ÙÙ‚Ø·. ØªØ°ÙƒØ± Ù…Ø³ÙˆØ¯Ø© Ø§Ù„Ø®ØµÙˆØµÙŠØ© Ø§Ù„Ø­Ø§Ù„ÙŠØ© Â§ 25(1) TDDDG ÙˆØ§Ù„Ù…Ø§Ø¯Ø© 6(1)(Ø£) Ù…Ù† GDPR ÙƒØ£Ø³Ø§Ø³ Ù…Ø­ØªÙ…Ù„Ø› ÙˆÙŠØ¬Ø¨ Ø£Ù† ØªØ¤ÙƒØ¯Ù‡ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ© Ù‚Ø¨Ù„ Ø§Ù„ØªÙØ¹ÙŠÙ„. ÙˆØ¨Ø­Ø³Ø¨ Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯ØŒ Ù„Ø§ ÙŠÙ…ÙƒÙ† Ø§Ø³ØªØ¨Ø¹Ø§Ø¯ Ø§Ù„Ù†Ù‚Ù„ Ø¥Ù„Ù‰ Google LLC ÙÙŠ Ø§Ù„ÙˆÙ„Ø§ÙŠØ§Øª Ø§Ù„Ù…ØªØ­Ø¯Ø©Ø› Ø£Ø³Ø§Ø³ Ø§Ù„Ù†Ù‚Ù„ ÙˆØ§Ù„Ø¶Ù…Ø§Ù†Ø§Øª: [ØªØ¤ÙƒØ¯Ù‡Ø§ Ø§Ù„Ù…Ø­Ø§Ù…ÙŠØ©]. Ù…Ø¯Ø© Ø§Ù„Ø§Ø­ØªÙØ§Ø¸: [Speicherdauer: noch zu ergÃ¤nzen].",
      "Ø§Ù„Ø­Ù‚ÙˆÙ‚ ÙˆØ§Ù„Ø¬Ù‡Ø© Ø§Ù„Ø±Ù‚Ø§Ø¨ÙŠØ©":
        "ÙˆÙÙ‚ Ø§Ù„Ø´Ø±ÙˆØ· Ø§Ù„Ù‚Ø§Ù†ÙˆÙ†ÙŠØ©ØŒ Ù„ÙƒÙ… Ø­Ù‚ÙˆÙ‚ Ø§Ù„ÙˆØµÙˆÙ„ ÙˆØ§Ù„ØªØµØ­ÙŠØ­ ÙˆØ§Ù„Ù…Ø­Ùˆ ÙˆØ§Ù„ØªÙ‚ÙŠÙŠØ¯ ÙˆÙ†Ù‚Ù„ Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª ÙˆØ§Ù„Ø§Ø¹ØªØ±Ø§Ø¶ ÙˆØ³Ø­Ø¨ Ø§Ù„Ù…ÙˆØ§ÙÙ‚Ø© ÙˆØªÙ‚Ø¯ÙŠÙ… Ø´ÙƒÙˆÙ‰. ØªÙØ­ÙØ¸ Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª Ù„Ù„ØºØ±Ø¶ Ø§Ù„Ù…Ø­Ø¯Ø¯Ø› Ø§Ù„Ù…Ø¯Ø© Ø§Ù„Ø¯Ù‚ÙŠÙ‚Ø©: [Speicherdauer: noch zu ergÃ¤nzen]. Ø§Ù„Ù…ÙƒØªØ¨ Ø§Ù„Ø¨Ø§ÙØ§Ø±ÙŠ Ù„Ù„Ø±Ù‚Ø§Ø¨Ø© Ø¹Ù„Ù‰ Ø­Ù…Ø§ÙŠØ© Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª (BayLDA)ØŒ Promenade 18ØŒ 91522 AnsbachØŒ Ø£Ù„Ù…Ø§Ù†ÙŠØ§.",
    },
  },
};

function findObjectEnd(source, start) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === "{") depth += 1;
    else if (character === "}" && --depth === 0) return index + 1;
  }
  throw new Error("Could not locate the end of the privacy JSON object.");
}

for (const [locale, draft] of Object.entries(privacyDrafts)) {
  const file = `messages/${locale}.json`;
  const source = await readFile(file, "utf8");
  const pagesStart = source.indexOf('"pages"');
  const privacyKey = source.indexOf('"privacy":', pagesStart);
  const objectStart = source.indexOf("{", privacyKey);
  if (pagesStart < 0 || privacyKey < 0 || objectStart < 0) {
    throw new Error(`Could not find pages.privacy in ${file}.`);
  }
  const objectEnd = findObjectEnd(source, objectStart);
  const page = JSON.parse(source.slice(objectStart, objectEnd));
  page.intro = draft.intro;
  for (const [title, text] of Object.entries(draft.itemTexts)) {
    const item = page.items.find((candidate) => candidate.title === title);
    if (!item) throw new Error(`Missing privacy item "${title}" in ${file}.`);
    item.text = text;
  }
  const updated = `${source.slice(0, objectStart)}${JSON.stringify(page)}${source.slice(objectEnd)}`;
  JSON.parse(updated);
  await writeFile(file, updated);
  console.log(`Updated privacy drafts in ${file}`);
}
