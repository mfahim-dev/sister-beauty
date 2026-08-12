import { useTranslation } from "react-i18next";
import { siteConfig } from "../config/siteConfig";

export default function Privacy() {
  const { i18n } = useTranslation();
  const isIt = i18n.language === "it";

  const sections = isIt
    ? [
        ["Dati raccolti", "Raccogliamo solo i dati necessari per gestire gli appuntamenti: nome, indirizzo email, numero di telefono, trattamento, orario e note facoltative."],
        ["Come utilizziamo i dati", "Utilizziamo i dati per verificare l'indirizzo email, confermare e gestire l'appuntamento, inviare comunicazioni operative e proteggere il servizio da abusi."],
        ["Conservazione", "I codici di verifica scadono automaticamente. I dati degli appuntamenti vengono conservati solo per il tempo necessario alla gestione dello studio, agli obblighi amministrativi e alla risoluzione di eventuali contestazioni."],
        ["Condivisione e sicurezza", "I dati sono trattati dai fornitori tecnici necessari per hosting, database ed email. Non vendiamo i dati personali. Applichiamo controlli di accesso, registri amministrativi e protezioni contro accessi non autorizzati."],
        ["I tuoi diritti", "Puoi richiedere accesso, correzione, cancellazione o limitazione dei tuoi dati, quando applicabile, contattando lo studio."],
      ]
    : [
        ["Information we collect", "We collect only the information required to manage appointments: name, email address, phone number, treatment, appointment time and optional notes."],
        ["How we use information", "We use this information to verify email ownership, confirm and manage appointments, send operational messages and protect the service against abuse."],
        ["Retention", "Verification codes expire automatically. Appointment information is retained only as long as needed for studio operations, administrative obligations and resolving potential disputes."],
        ["Sharing and security", "Information is processed by the technical providers required for hosting, database and email delivery. We do not sell personal information. Access controls, administrative audit records and abuse protections are applied."],
        ["Your rights", "You may request access, correction, deletion or restriction of your information where applicable by contacting the studio."],
      ];

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
      <div className="rounded-3xl border border-rosegold-200 bg-white/90 p-6 shadow-sm sm:p-10">
        <span className="text-xs font-semibold uppercase tracking-wider text-wine">
          {isIt ? "Trasparenza e protezione dei dati" : "Transparency and data protection"}
        </span>
        <h1 className="mt-3 font-display text-3xl font-medium text-ink sm:text-4xl">
          {isIt ? "Informativa sulla Privacy" : "Privacy Policy"}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-warmgrey">
          {isIt
            ? "Questa informativa descrive come Sister Beauty Studio gestisce i dati forniti attraverso il sito e il sistema di prenotazione."
            : "This notice explains how Sister Beauty Studio handles information submitted through the website and appointment system."}
        </p>

        <div className="mt-8 space-y-7">
          {sections.map(([title, body]) => (
            <div key={title}>
              <h2 className="font-display text-xl font-medium text-ink">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-warmgrey">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-rosegold-200 bg-rosegold-50/60 p-5 text-sm text-warmgrey">
          <p className="font-semibold text-ink">{isIt ? "Contatto privacy" : "Privacy contact"}</p>
          <a className="mt-1 inline-block text-wine underline underline-offset-4" href={`mailto:${siteConfig.email}`}>
            {siteConfig.email}
          </a>
          <p className="mt-3 text-xs">
            {isIt ? "Ultimo aggiornamento: agosto 2026" : "Last updated: August 2026"}
          </p>
        </div>
      </div>
    </section>
  );
}
