"use client";

import "./_EnquiryForm.scss";
import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckIcon, PlusIcon, SparkIcon } from "@/components/ui/Icons/Icons";
import { enquiryTypes, type ContactSettings, type EnquiryPayload, type EnquiryOption, type EnquiryResponse } from "@/types/contact";
import { normalizeEditorText } from "@/lib/api/normalize";
import EditorText from "@/components/ui/EditorText/EditorText";

export type EnquiryLabels = {
  step1: string; step2: string; step3: string;
  typesLegend: string;
  fullName: string; organisation: string; email: string; emailHint: string; phone: string; phoneHint: string; optional: string;
  location: string; message: string; messageHint: string;
  techTitle: string; techBody: string; techField: string;
  privacyTitle: string; privacyBody: string;
  submit: string; sending: string;
  summaryKicker: string; progress: string; nextTitle: string; nextBody: string; contactTitle: string; contactBody: string;
  businessHours: string; map: string; reference: string;
  urgentTitle: string; urgentBody: string;
  errorRequired: string; errorEmail: string; errorSummary: string; errorServer: string;
  successTitle: string; successBody: string; another: string;
};

type Field = "fullName" | "organisation" | "email" | "message";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function OptionalLabel({ label, optional }: { label: string; optional: string }) {
  const hasSuffix = /(?:\(?optional\)?|\(?اختياري\)?)[.،:]?$/i.test(normalizeEditorText(label));
  return <><EditorText>{label}</EditorText>{!hasSuffix && <> <span><EditorText>{optional}</EditorText></span></>}</>;
}

export default function EnquiryForm({ labels, locale, types, defaultType, settings, initialType = defaultType }: { labels: EnquiryLabels; locale: string; types: EnquiryOption[]; defaultType: string; settings?: ContactSettings; initialType?: string }) {
  const id = useId();
  const [type, setType] = useState(initialType);
  const [values, setValues] = useState({ fullName: "", organisation: "", email: "", phone: "", location: "", message: "", technicalDetails: "" });
  const [showTech, setShowTech] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [reference, setReference] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof typeof values) => (v: string) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k as Field]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const required: { key: Field | "type"; label: string; done: boolean }[] = [
    { key: "fullName", label: labels.fullName, done: !!values.fullName.trim() },
    { key: "organisation", label: labels.organisation, done: !!values.organisation.trim() },
    { key: "email", label: labels.email, done: EMAIL.test(values.email.trim()) },
    { key: "type", label: labels.typesLegend, done: Boolean(type) },
    { key: "message", label: labels.message, done: !!values.message.trim() },
  ];
  const doneCount = required.filter((r) => r.done).length;

  const validate = () => {
    const e: Partial<Record<Field, string>> = {};
    if (!values.fullName.trim()) e.fullName = labels.errorRequired;
    if (!values.organisation.trim()) e.organisation = labels.errorRequired;
    if (!values.email.trim()) e.email = labels.errorRequired;
    else if (!EMAIL.test(values.email.trim())) e.email = labels.errorEmail;
    if (!values.message.trim()) e.message = labels.errorRequired;
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = (Object.keys(e) as Field[])[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("sending");
    const payload: EnquiryPayload = { type, ...values, locale };
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await res.json()) as EnquiryResponse;
      if (data.ok) {
        setServerMessage(data.message ?? "");
        setReference(data.reference ?? "");
        setStatus("done");
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setValues({ fullName: "", organisation: "", email: "", phone: "", location: "", message: "", technicalDetails: "" });
    setType(defaultType);
    setShowTech(false);
    setReference("");
    setStatus("idle");
  };

  const fieldProps = (k: Field) => ({
    id: `${id}-${k}`,
    name: k,
    value: values[k],
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [errors[k] ? `${id}-${k}-err` : "", k === "email" || k === "message" ? `${id}-${k}-hint` : ""].filter(Boolean).join(" ") || undefined,
  });
  const err = (k: Field) =>
    errors[k] ? (
      <p className="enq_field__error" id={`${id}-${k}-err`}>
        <EditorText>{errors[k]}</EditorText>
      </p>
    ) : null;

  return (
    <section className="enq_section" aria-label={labels.summaryKicker}>
      <div className="container">
        <div className="row enq_section__row">
          <div className="col-12 col-lg-7">
            {status === "done" ? (
              <div className="enq_success" role="status">
                <span className="enq_success__icon" aria-hidden="true">
                  <CheckIcon size={22} />
                </span>
                <h2><EditorText>{labels.successTitle}</EditorText></h2>
                <p><EditorText>{serverMessage || labels.successBody}</EditorText></p>
                {reference && <p><strong>{labels.reference}:</strong> <bdi>{reference}</bdi></p>}
                <button type="button" className="enq_submit enq_submit--ghost" onClick={reset}>
                  <EditorText>{labels.another}</EditorText>
                </button>
              </div>
            ) : (
              <form ref={formRef} className="enq_form" noValidate onSubmit={onSubmit}>
                {Object.values(errors).some(Boolean) && (
                  <p className="enq_form__summary" role="alert">
                    <EditorText>{labels.errorSummary}</EditorText>
                  </p>
                )}

                <fieldset className="enq_step">
                  <legend>
                    <span aria-hidden="true">1</span>
                    <EditorText>{labels.step1}</EditorText>
                  </legend>
                  <div className="enq_types" role="radiogroup" aria-label={labels.typesLegend}>
                    {types.map(({ slug: tp, title, body }, i) => (
                      <label key={tp} className={`enq_type enq_type--${enquiryTypes[i % enquiryTypes.length]} ${type === tp ? "is_selected" : ""}`}>
                        <input type="radio" name="type" value={tp} checked={type === tp} onChange={() => setType(tp)} />
                        <span className="enq_type__mark" aria-hidden="true">
                          <i />
                          <i />
                        </span>
                        <span className="enq_type__title"><EditorText>{title}</EditorText></span>
                        <span className="enq_type__body"><EditorText>{body}</EditorText></span>
                        <span className="enq_type__check" aria-hidden="true">
                          <CheckIcon size={11} />
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="enq_step">
                  <legend>
                    <span aria-hidden="true">2</span>
                    <EditorText>{labels.step2}</EditorText>
                  </legend>
                  <div className="enq_grid">
                    <div className="enq_field">
                      <label htmlFor={`${id}-fullName`}><EditorText>{labels.fullName}</EditorText></label>
                      <input type="text" autoComplete="name" required onChange={(e) => set("fullName")(e.target.value)} {...fieldProps("fullName")} />
                      {err("fullName")}
                    </div>
                    <div className="enq_field">
                      <label htmlFor={`${id}-organisation`}><EditorText>{labels.organisation}</EditorText></label>
                      <input type="text" autoComplete="organization" required onChange={(e) => set("organisation")(e.target.value)} {...fieldProps("organisation")} />
                      {err("organisation")}
                    </div>
                    <div className="enq_field">
                      <label htmlFor={`${id}-email`}><EditorText>{labels.email}</EditorText></label>
                      <input type="email" autoComplete="email" inputMode="email" dir="ltr" required onChange={(e) => set("email")(e.target.value)} {...fieldProps("email")} />
                      <p className="enq_field__hint" id={`${id}-email-hint`}>
                        <EditorText>{labels.emailHint}</EditorText>
                      </p>
                      {err("email")}
                    </div>
                    <div className="enq_field">
                      <label htmlFor={`${id}-phone`}>
                        <OptionalLabel label={labels.phone} optional={labels.optional} />
                      </label>
                      <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" inputMode="tel" dir="ltr" value={values.phone} aria-describedby={`${id}-phone-hint`} onChange={(e) => set("phone")(e.target.value)} />
                      <p className="enq_field__hint" id={`${id}-phone-hint`}>
                        <EditorText>{labels.phoneHint}</EditorText>
                      </p>
                    </div>
                    <div className="enq_field enq_field--full">
                      <label htmlFor={`${id}-location`}>
                        <OptionalLabel label={labels.location} optional={labels.optional} />
                      </label>
                      <input id={`${id}-location`} name="location" type="text" autoComplete="address-level2" value={values.location} onChange={(e) => set("location")(e.target.value)} />
                    </div>
                  </div>
                </fieldset>

                <fieldset className="enq_step">
                  <legend>
                    <span aria-hidden="true">3</span>
                    <EditorText>{labels.step3}</EditorText>
                  </legend>
                  <div className="enq_field enq_field--full">
                    <label htmlFor={`${id}-message`}><EditorText>{labels.message}</EditorText></label>
                    <textarea rows={5} required onChange={(e) => set("message")(e.target.value)} {...fieldProps("message")} />
                    <p className="enq_field__hint" id={`${id}-message-hint`}>
                      <EditorText>{labels.messageHint}</EditorText>
                    </p>
                    {err("message")}
                  </div>

                  <div className={`enq_tech ${showTech ? "is_open" : ""}`}>
                    <button type="button" className="enq_tech__toggle" aria-expanded={showTech} aria-controls={`${id}-tech`} onClick={() => setShowTech((v) => !v)}>
                      <span className="enq_tech__icon" aria-hidden="true">
                        <PlusIcon size={11} />
                      </span>
                      <span>
                        <strong><EditorText>{labels.techTitle}</EditorText></strong>
                        <small><EditorText>{labels.techBody}</EditorText></small>
                      </span>
                    </button>
                    <div id={`${id}-tech`} className="enq_tech__panel" hidden={!showTech}>
                      <label htmlFor={`${id}-technicalDetails`}>
                        <OptionalLabel label={labels.techField} optional={labels.optional} />
                      </label>
                      <textarea id={`${id}-technicalDetails`} name="technicalDetails" rows={4} value={values.technicalDetails} onChange={(e) => set("technicalDetails")(e.target.value)} />
                    </div>
                  </div>
                </fieldset>

                {labels.privacyBody.trim() !== "" && (
                  <div className="enq_privacy">
                    <p><EditorText>{labels.privacyTitle}</EditorText></p>
                    <p><EditorText>{labels.privacyBody}</EditorText></p>
                  </div>
                )}

                {status === "error" && (
                  <p className="enq_form__summary" role="alert">
                    <EditorText>{labels.errorServer}</EditorText>
                  </p>
                )}

                <button type="submit" className="enq_submit" disabled={status === "sending" || types.length === 0}>
                  <span><EditorText>{status === "sending" ? labels.sending : labels.submit}</EditorText></span>
                  <ArrowRight size={14} />
                </button>
              </form>
            )}
          </div>

          <aside className="col-12 col-lg-4 enq_aside">
            <div className="enq_summary">
              <p className="enq_kicker"><EditorText>{labels.summaryKicker}</EditorText></p>
              <p className="enq_summary__type"><EditorText>{types.find((o) => o.slug === type)?.title}</EditorText></p>
              <p className="enq_summary__progress">{labels.progress.replace("{done}", String(doneCount)).replace("{total}", String(required.length))}</p>
              <span className="enq_summary__bar" aria-hidden="true">
                <span style={{ width: `${(doneCount / required.length) * 100}%` }} />
              </span>
              <ul>
                {required.map((r) => (
                  <li key={r.key} className={r.done ? "is_done" : ""}>
                    <span aria-hidden="true" />
                    <EditorText>{r.label}</EditorText>
                  </li>
                ))}
              </ul>
            </div>
            <div className="enq_note">
              <p className="enq_kicker"><EditorText>{labels.nextTitle}</EditorText></p>
              <p><EditorText>{labels.nextBody}</EditorText></p>
            </div>
            <div className="enq_note">
              <p className="enq_kicker"><EditorText>{labels.contactTitle}</EditorText></p>
              {settings && Object.values(settings).some(Boolean) ? (
                <div className="enq_contact_details">
                  {settings.headOffice && <p><strong><EditorText>{labels.location}</EditorText>:</strong> <EditorText>{settings.headOffice}</EditorText></p>}
                  {settings.businessHours && <p><strong><EditorText>{labels.businessHours}</EditorText>:</strong> <EditorText>{settings.businessHours}</EditorText></p>}
                  {settings.phone && <p><strong><EditorText>{labels.phone}</EditorText>:</strong> <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} dir="ltr"><EditorText>{settings.phone}</EditorText></a></p>}
                  {settings.publicEmail && <p><strong><EditorText>{labels.email}</EditorText>:</strong> <a href={`mailto:${settings.publicEmail}`} dir="ltr"><EditorText>{settings.publicEmail}</EditorText></a></p>}
                  {settings.mapLink && <p><a href={settings.mapLink} target="_blank" rel="noopener noreferrer"><EditorText>{labels.map}</EditorText></a></p>}
                </div>
              ) : settings ? null : <p><EditorText>{labels.contactBody}</EditorText></p>}
            </div>
            <div className="enq_note enq_note--urgent">
              <span aria-hidden="true">
                <SparkIcon size={12} />
              </span>
              <div>
                <p><EditorText>{labels.urgentTitle}</EditorText></p>
                <p><EditorText>{labels.urgentBody}</EditorText></p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
