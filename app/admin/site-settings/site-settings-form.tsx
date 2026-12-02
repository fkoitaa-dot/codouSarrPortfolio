"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import type { AdminSiteSettings } from "../../_lib/site-settings";
import { legacySocialLinks } from "../../_lib/legacy-public-settings";
import styles from "../admin.module.css";
import { saveSiteSettingsAction } from "./actions";

type LinkRow = { label: string; url: string };
type ActionResult = Awaited<ReturnType<typeof saveSiteSettingsAction>>;

export function SiteSettingsForm({ settings }: { settings: AdminSiteSettings }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [links, setLinks] = useState<LinkRow[]>(
    settings.social_links
      ? Object.entries(settings.social_links).map(([label, url]) => ({ label, url }))
      : legacySocialLinks.map(({ label, url }) => ({ label, url })),
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        const actionResult = await saveSiteSettingsAction(formData);
        setResult(actionResult);
        if (actionResult.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error saving site settings.", error);
        setResult({
          status: "error",
          message: "Les paramètres n’ont pas pu être enregistrés. Réessayez.",
        });
      }
    });
  }

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>Identité et informations générales</h2>
      <div className={styles["formGrid"]}>
        <label className={styles["formField"]}>
          <span>Nom du portfolio — français</span>
          <input
            className={styles["formInput"]}
            name="site_name_fr"
            maxLength={160}
            defaultValue={settings.site_name_fr ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Nom du portfolio — anglais</span>
          <input
            className={styles["formInput"]}
            name="site_name_en"
            maxLength={160}
            defaultValue={settings.site_name_en ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Logo (chemin local ou URL HTTPS)</span>
          <input
            className={styles["formInput"]}
            name="logo_url"
            maxLength={2048}
            placeholder="/images/logo.png"
            defaultValue={settings.logo_url ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Favicon (chemin local ou URL HTTPS)</span>
          <input
            className={styles["formInput"]}
            name="favicon_url"
            maxLength={2048}
            placeholder="/images/favicon.png"
            defaultValue={settings.favicon_url ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Informations générales — français</span>
          <textarea
            className={styles["formTextarea"]}
            name="general_info_fr"
            maxLength={3000}
            rows={4}
            defaultValue={settings.general_info_fr ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Informations générales — anglais</span>
          <textarea
            className={styles["formTextarea"]}
            name="general_info_en"
            maxLength={3000}
            rows={4}
            defaultValue={settings.general_info_en ?? ""}
          />
        </label>
      </div>

      <h2 className={styles["subsectionHeading"]}>Langues et apparence</h2>
      <fieldset className={styles["settingFieldset"]}>
        <legend className={styles["definitionLabel"]}>Langues disponibles</legend>
        {(["fr", "en"] as const).map((language) => (
          <label className={styles["settingCheckbox"]} key={language}>
            <input
              type="checkbox"
              name="available_languages"
              value={language}
              defaultChecked={settings.available_languages.includes(language)}
            />
            <span>{language === "fr" ? "Français" : "English"}</span>
          </label>
        ))}
      </fieldset>
      <label className={`${styles["formField"]} ${styles["settingSelect"]}`}>
        <span>Thème par défaut</span>
        <select
          className={styles["formInput"]}
          name="default_theme"
          defaultValue={settings.default_theme}
        >
          <option value="light">Clair</option>
          <option value="dark">Sombre</option>
        </select>
        <span className={styles["formHelp"]}>
          Le choix enregistré par un visiteur dans son navigateur reste prioritaire.
        </span>
      </label>

      <h2 className={styles["subsectionHeading"]}>Référencement SEO</h2>
      <div className={styles["formGrid"]}>
        <label className={styles["formField"]}>
          <span>Titre SEO — français</span>
          <input
            className={styles["formInput"]}
            name="seo_title_fr"
            maxLength={180}
            defaultValue={settings.seo_title_fr ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Titre SEO — anglais</span>
          <input
            className={styles["formInput"]}
            name="seo_title_en"
            maxLength={180}
            defaultValue={settings.seo_title_en ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Description SEO — français</span>
          <textarea
            className={styles["formTextarea"]}
            name="seo_description_fr"
            maxLength={500}
            rows={3}
            defaultValue={settings.seo_description_fr ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Description SEO — anglais</span>
          <textarea
            className={styles["formTextarea"]}
            name="seo_description_en"
            maxLength={500}
            rows={3}
            defaultValue={settings.seo_description_en ?? ""}
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Image de partage Open Graph (chemin local ou URL HTTPS)</span>
          <input
            className={styles["formInput"]}
            name="og_image_url"
            maxLength={2048}
            placeholder="/images/partage.png"
            defaultValue={settings.og_image_url ?? ""}
          />
        </label>
      </div>

      <h2 className={styles["subsectionHeading"]}>Réseaux sociaux</h2>
      <p className={styles["formHelp"]}>Seuls des liens publics HTTPS doivent être ajoutés ici.</p>
      <div className={styles["socialSettingsList"]}>
        {links.map((link, index) => (
          <div className={styles["socialSettingsRow"]} key={`${index}-${link.label}`}>
            <label className={styles["formField"]}>
              <span>Nom du réseau</span>
              <input
                className={styles["formInput"]}
                name="social_label"
                maxLength={60}
                value={link.label}
                onChange={(event) =>
                  setLinks((current) =>
                    current.map((item, rowIndex) =>
                      rowIndex === index ? { ...item, label: event.target.value } : item,
                    ),
                  )
                }
              />
            </label>
            <label className={styles["formField"]}>
              <span>Adresse HTTPS</span>
              <input
                className={styles["formInput"]}
                name="social_url"
                type="url"
                maxLength={2048}
                value={link.url}
                onChange={(event) =>
                  setLinks((current) =>
                    current.map((item, rowIndex) =>
                      rowIndex === index ? { ...item, url: event.target.value } : item,
                    ),
                  )
                }
              />
            </label>
            <button
              className={styles["secondaryButton"]}
              type="button"
              onClick={() => {
                if (
                  (link.label || link.url) &&
                  !window.confirm(
                    `Supprimer le lien « ${link.label || "sans nom"} » du formulaire ?`,
                  )
                ) {
                  return;
                }
                setLinks((current) => current.filter((_, rowIndex) => rowIndex !== index));
              }}
            >
              Supprimer
            </button>
          </div>
        ))}
      </div>
      <button
        className={styles["secondaryButton"]}
        type="button"
        onClick={() => setLinks((current) => [...current, { label: "", url: "" }])}
      >
        Ajouter un réseau social
      </button>

      {result ? (
        <p
          className={styles[result.status === "error" ? "notice" : "formSuccess"]}
          role={result.status === "error" ? "alert" : "status"}
        >
          {result.message}
        </p>
      ) : null}
      <div className={styles["formActions"]}>
        <button className={styles["primaryButton"]} type="submit" disabled={pending}>
          {pending ? "Enregistrement..." : "Enregistrer les paramètres"}
        </button>
      </div>
    </form>
  );
}
