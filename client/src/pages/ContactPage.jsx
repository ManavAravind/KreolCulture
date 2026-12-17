import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Send } from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { submitContact } from "../services/contactService.js";

const CONTACT_TOPICS = [
  "Story Pitch",
  "Subscription/Shop Support",
  "Press & Partnerships",
  "General Inquiry",
];

const INITIAL_FORM = {
  name: "",
  email: "",
  topic: "General Inquiry",
  subject: "",
  message: "",
};

export const ContactPage = () => {
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) {
      errors.name = "Name is required.";
    }
    if (
      !form.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errors.email = "A valid email address is required.";
    }
    if (!form.subject.trim()) {
      errors.subject = "Subject is required.";
    }
    if (!form.message.trim()) {
      errors.message = "Message is required.";
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        topic: form.topic,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSubmittedRecord(res?.submission || form);
      setForm(INITIAL_FORM);
      showToast("Inquiry sent to the KreolCulture editorial desk.", "success");
    } catch (err) {
      setFieldErrors(err.errors || {});
      setFormError(err.message || "Could not submit your inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
          Editorial Desk &amp; Inquiries
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          Contact KreolCulture
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
          Reach our editors with story pitches, print subscription questions, or
          cultural partnership proposals.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left Info Column */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-line bg-sand/70 p-6 sm:p-7">
            <h2 className="font-display text-xl font-bold text-ink">
              International Editorial Desk
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Our commissioning editors work across Port Louis, Fort-de-France,
              London, and New Orleans to cover Creole arts, language, foodways,
              and community life.
            </p>

            <dl className="mt-6 space-y-4 border-t border-line pt-5 text-sm">
              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-ink">Desk Hours</dt>
                  <dd className="text-xs text-muted">
                    Monday – Friday, 09:00 – 17:30 UTC
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-terracotta"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-ink">Correspondent Hubs</dt>
                  <dd className="text-xs text-muted">
                    Indian Ocean • Lesser Antilles • Haiti • Louisiana • Diaspora
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-semibold text-ink">Response Window</dt>
                  <dd className="text-xs text-muted">
                    Typically within 2 business days
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-white/75 p-6">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Select a Topic to Pre-Fill
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {CONTACT_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => updateField("topic", topic)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    form.topic === topic
                      ? "border-teal bg-teal text-ivory"
                      : "border-line bg-ivory text-ink hover:border-teal"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Form Column */}
        <section className="rounded-3xl border border-line bg-white/85 p-6 shadow-sm sm:p-8 lg:col-span-7">
          {submittedRecord ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal/15 text-teal">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink">
                Message Received
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                Thank you,{" "}
                <span className="font-semibold text-ink">
                  {submittedRecord.name}
                </span>
                . Your inquiry regarding{" "}
                <span className="font-semibold text-ink">
                  {submittedRecord.subject}
                </span>{" "}
                has been logged for our editorial team.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="mt-6 inline-flex items-center rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl font-bold text-ink">
                Send a Note
              </h2>
              <p className="mt-1 text-sm text-muted">
                All fields marked are reviewed directly by our editorial and
                reader support team.
              </p>

              {formError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-terracotta/35 bg-terracotta/10 px-4 py-3 text-sm text-terracotta"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-muted"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="Solange Delacroix"
                      className="mt-1.5 w-full rounded-xl border border-line bg-ivory/70 px-3.5 py-2.5 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs text-terracotta">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-muted"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="solange@example.org"
                      className="mt-1.5 w-full rounded-xl border border-line bg-ivory/70 px-3.5 py-2.5 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-terracotta">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-semibold uppercase tracking-wider text-muted"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={form.topic}
                      onChange={(e) => updateField("topic", e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-line bg-ivory/70 px-3.5 py-2.5 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                    >
                      {CONTACT_TOPICS.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold uppercase tracking-wider text-muted"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => updateField("subject", e.target.value)}
                      placeholder="Pitch or inquiry headline"
                      className="mt-1.5 w-full rounded-xl border border-line bg-ivory/70 px-3.5 py-2.5 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                    />
                    {fieldErrors.subject && (
                      <p className="mt-1 text-xs text-terracotta">
                        {fieldErrors.subject}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={form.message}
                    onChange={(e) => updateField("message", e.target.value)}
                    placeholder="Share your story idea, subscription question, or partnership note..."
                    className="mt-1.5 w-full rounded-xl border border-line bg-ivory/70 px-3.5 py-2.5 text-sm text-ink focus:border-teal focus:bg-white focus:outline-none"
                  />
                  {fieldErrors.message && (
                    <p className="mt-1 text-xs text-terracotta">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-widest text-ivory transition hover:bg-terracotta disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {submitting ? "Sending..." : "Submit Inquiry"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
