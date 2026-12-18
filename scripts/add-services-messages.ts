// This script adds the required Services message keys to all 4 locale files
// Run with: tsx scripts/add-services-messages.ts

import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

const locales = ["de", "en", "tr", "ar"] as const;

const servicesMessages = {
  de: {
    Services: {
      eyebrow: "RECHTSGEBIETE",
      title: "Unsere <em>Rechtsgebiete</em>",
      intro: "Wir beraten und vertreten Sie in den folgenden Rechtsgebieten – persönlich, digital und bundesweit nach Terminvereinbarung.",
      prev: "Vorherige Rechtsgebiete",
      next: "Nächste Rechtsgebiete",
      page: "Seite {n} von {total}",
      goTo: "Zu Seite {n}",
      all: "Alle Rechtsgebiete",
      cta: "Mehr erfahren",
      topics: {
        auslaenderrecht: ["Fachkräfteverfahren", "Studienvisum", "Aufenthaltstitel"],
        verkehrsrecht: ["Bußgeld", "Unfall", "Fahrerlaubnis"],
        arbeitsrecht: ["Kündigung", "Lohnansprüche", "Abrechnung"],
        familienrecht: ["Scheidung", "Unterhalt", "Sorgerecht"],
        mietrecht: ["Mietvertrag", "Nebenkosten", "Kündigung"],
        strafrecht: ["Ermittlungsverfahren", "Verteidigung"],
      },
    },
  },
  en: {
    Services: {
      eyebrow: "AREAS OF LAW",
      title: "Our <em>areas of law</em>",
      intro: "We advise and represent you in the following areas – personally, digitally and nationwide by appointment.",
      prev: "Previous areas of law",
      next: "Next areas of law",
      page: "Page {n} of {total}",
      goTo: "Go to page {n}",
      all: "All areas of law",
      cta: "Learn more",
      topics: {
        auslaenderrecht: ["Skilled worker procedure", "Study visa", "Residence permit"],
        verkehrsrecht: ["Fines", "Accident", "Driving licence"],
        arbeitsrecht: ["Dismissal", "Pay claims", "Settlement"],
        familienrecht: ["Divorce", "Maintenance", "Parental responsibility"],
        mietrecht: ["Tenancy agreement", "Service charges", "Termination"],
        strafrecht: ["Investigation proceedings", "Defence"],
      },
    },
  },
  tr: {
    Services: {
      eyebrow: "HUKUK ALANLARI",
      title: "Hukuk <em>alanlarımız</em>",
      intro: "Aşağıdaki hukuk alanlarında randevu ile kişisel ve çevrim içi danışmanlık ve Almanya genelinde temsil sunuyoruz.",
      prev: "Önceki hukuk alanları",
      next: "Sonraki hukuk alanları",
      page: "{total} sayfanın {n}. sayfası",
      goTo: "{n}. sayfaya git",
      all: "Tüm hukuk alanları",
      cta: "Daha fazla bilgi",
      topics: {
        auslaenderrecht: ["Nitelikli işgücü prosedürü", "Öğrenci vizesi", "Oturma izni"],
        verkehrsrecht: ["Para cezası", "Kaza", "Sürücü belgesi"],
        arbeitsrecht: ["Fesih", "Ücret talepleri", "Hesaplaşma"],
        familienrecht: ["Boşanma", "Nafaka", "Velayet"],
        mietrecht: ["Kira sözleşmesi", "Yan giderler", "Fesih"],
        strafrecht: ["Soruşturma", "Savunma"],
      },
    },
  },
  ar: {
    Services: {
      eyebrow: "مجالات الممارسة",
      title: "مجالات <em>ممارستنا</em>",
      intro: "نقدم المشورة والتمثيل في المجالات التالية، بموعد مسبق حضورياً ورقمياً وفي جميع أنحاء ألمانيا.",
      prev: "مجالات الممارسة السابقة",
      next: "مجالات الممارسة التالية",
      page: "صفحة {n} من {total}",
      goTo: "الانتقال إلى الصفحة {n}",
      all: "جميع مجالات الممارسة",
      cta: "اقرأ المزيد",
      topics: {
        auslaenderrecht: ["إجراء العمالة الماهرة", "تأشيرة الدراسة", "تصريح الإقامة"],
        verkehrsrecht: ["الغرامات", "الحوادث", "رخصة القيادة"],
        arbeitsrecht: ["الفصل", "مطالبات الأجور", "التسوية"],
        familienrecht: ["الطلاق", "النفقة", "الولاية"],
        mietrecht: ["عقد الإيجار", "التكاليف الإضافية", "الإنهاء"],
        strafrecht: ["إجراءات التحقيق", "الدفاع"],
      },
    },
  },
};

function addServicesMessages() {
  for (const locale of locales) {
    const filePath = resolve(__dirname, `../messages/${locale}.json`);
    const content = JSON.parse(readFileSync(filePath, "utf-8"));

    // Add Services messages to ui
    if (!content.ui.Services) {
      content.ui.Services = servicesMessages[locale].Services;
    } else {
      // Merge with existing
      content.ui.Services = { ...content.ui.Services, ...servicesMessages[locale].Services };
    }

    writeFileSync(filePath, JSON.stringify(content, null, 2));
    console.log(`Updated ${locale}.json`);
  }
}

addServicesMessages();
console.log("Done!");