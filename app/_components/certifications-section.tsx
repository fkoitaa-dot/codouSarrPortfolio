import type { Language } from "../_lib/localization";
import { messages } from "../_lib/localization";
import type { PublicCertification } from "../_lib/public-content-types";

function formatObtainedDate(value: string, language: Language) {
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat(language === "fr" ? "fr-FR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function CertificationsSection({
  certifications,
  language,
}: {
  certifications: PublicCertification[];
  language: Language;
}) {
  if (certifications.length === 0) return null;

  const copy = messages[language].certifications;

  return (
    <section id="certifications" className="section section-white">
      <div className="container-coco">
        <div className="section-head">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2>
            {copy.headingFirst}
            <br />
            <em>{copy.headingSecond}</em>
          </h2>
          <p className="section-intro">{copy.intro}</p>
        </div>
        <div className="certification-grid">
          {certifications.map((certification) => {
            const name =
              language === "en" && certification.name_en
                ? certification.name_en
                : certification.name;
            const issuer =
              language === "en" && certification.issuer_en
                ? certification.issuer_en
                : certification.issuer;
            const description =
              language === "en" && certification.description_en
                ? certification.description_en
                : certification.description;

            return (
              <article className="certification-card" key={certification.id}>
                <h3>{name}</h3>
                {issuer ? <p className="certification-issuer">{issuer}</p> : null}
                {certification.obtained_on ? (
                  <p className="certification-date">
                    <span>{copy.obtained}</span>{" "}
                    {formatObtainedDate(certification.obtained_on, language)}
                  </p>
                ) : null}
                {description ? <p className="certification-description">{description}</p> : null}
                <div className="certification-links">
                  {certification.document_public ? (
                    <a href={`/api/certifications/${certification.id}/document`}>{copy.document}</a>
                  ) : null}
                  {certification.verification_url ? (
                    <a
                      href={certification.verification_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {copy.verification}
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
