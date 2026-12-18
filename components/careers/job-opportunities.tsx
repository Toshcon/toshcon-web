"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft, ArrowUpRight, Briefcase, CheckCircle2, Eye, LoaderCircle, MapPin, X } from "lucide-react";
import { FormField } from "@/components/auth/form-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { APIS } from "@/constants/apis";
import { applicationCreatedSchema, applicationFieldsSchema, resumeUploadResponseSchema, resumeUploadSchema, type Career } from "@/validations/career.schema";

const employmentLabels: Record<string, string> = {
  full_time: "Full time", part_time: "Part time", contract: "Contract", internship: "Internship",
};

function ApplicationForm({ job, onBusyChange }: { job: Career; onBusyChange: (busy: boolean) => void }) {
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "uploading" | "submitting">("idle");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const submitLock = useRef(false);
  const attempt = useRef<{ id: string; key: string | null; uploaded: boolean } | null>(null);
  const busy = phase !== "idle";

  useEffect(() => { heading.current?.focus(); }, []);

  async function post(action: "resume" | "apply", body: unknown) {
    const response = await fetch(APIS.client.careerAction(job.id, action), {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.message === "string" ? data.message : "Unable to submit your application. Please try again.");
    return data;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current) return;
    const form = new FormData(event.currentTarget);
    const resume = form.get("resume");
    const fields = applicationFieldsSchema.safeParse({
      name: form.get("name"), email: form.get("email"), mobile: form.get("mobile"), currentLocation: form.get("currentLocation"),
    });
    if (!fields.success) { setError(fields.error.issues[0]?.message ?? "Check your details."); return; }
    if (!(resume instanceof File)) { setError("Choose a PDF resume."); return; }
    const current = attempt.current ?? { id: crypto.randomUUID(), key: null, uploaded: false };
    const uploadInput = resumeUploadSchema.safeParse({ applicationId: current.id, name: resume.name, mimeType: resume.type, size: resume.size });
    if (!uploadInput.success) { setError(uploadInput.error.issues[0]?.message ?? "Choose a valid PDF resume."); return; }
    attempt.current = current;
    submitLock.current = true;
    onBusyChange(true);
    setError("");
    try {
      if (!current.uploaded) {
        setPhase("uploading");
        const upload = resumeUploadResponseSchema.parse(await post("resume", uploadInput.data));
        current.key = upload.key;
        const response = await fetch(upload.uploadUrl, { method: "PUT", headers: upload.headers, body: resume, signal: AbortSignal.timeout(120000) });
        if (!response.ok && response.status !== 412) throw new Error("Resume upload failed. Please try again.");
        current.uploaded = true;
      }
      setPhase("submitting");
      const saved = applicationCreatedSchema.parse(await post("apply", { ...fields.data, id: current.id, resumeKey: current.key }));
      setSubmittedId(saved.id);
    } catch (error) {
      setError(error instanceof Error && error.name !== "TimeoutError" ? error.message : "The request took too long. Please try again.");
    } finally {
      submitLock.current = false;
      setPhase("idle");
      onBusyChange(false);
    }
  }

  return (
    <section id={`apply-${job.id}`} aria-labelledby={`apply-heading-${job.id}`} className="space-y-4">
      <h3 ref={heading} tabIndex={-1} id={`apply-heading-${job.id}`} className="text-base font-semibold outline-none">Your details</h3>
      {submittedId ? (
        <div role="status" className="flex items-start gap-3 rounded-lg border bg-accent/50 p-4">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 space-y-2">
            <p className="font-medium">Application submitted</p>
            <p className="text-sm text-muted-foreground">Your application for {job.title} has been received.</p>
            <p className="text-xs text-muted-foreground">Application reference: {submittedId}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={busy}>
          <fieldset disabled={busy} className="min-w-0 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full name" name="name" required autoComplete="name" maxLength={250} pattern=".*\S.*" />
              <FormField label="Email address" name="email" type="email" required autoComplete="email" maxLength={320} />
              <FormField label="Mobile number" name="mobile" type="tel" required autoComplete="tel" minLength={7} maxLength={30} />
              <FormField label="Current location" name="currentLocation" required autoComplete="address-level2" maxLength={250} pattern=".*\S.*" placeholder="City, state" />
            </div>
            <div className="space-y-2">
              <label htmlFor={`resume-${job.id}`} className="text-sm font-medium">Resume</label>
              <input id={`resume-${job.id}`} name="resume" type="file" accept=".pdf,application/pdf" required
                aria-describedby={`resume-help-${job.id}`} onChange={() => { attempt.current = null; setError(""); }}
                className="block w-full min-w-0 rounded-lg border bg-background px-3 py-2 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <p id={`resume-help-${job.id}`} className="text-xs text-muted-foreground">PDF only, up to 5 MB.</p>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex justify-end">
              <Button type="submit" disabled={busy} className="h-10 w-full px-5 sm:w-auto">
                {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
                {phase === "uploading" ? "Uploading resume…" : phase === "submitting" ? "Submitting…" : "Submit application"}
              </Button>
            </div>
          </fieldset>
        </form>
      )}
    </section>
  );
}

function jobSummary(description: string) {
  const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " ", "#160": " " };
  return description.replace(/<[^>]*>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|nbsp|#160);/g, (_match, entity: string) => entities[entity])
    .replace(/\s+/g, " ").trim();
}

function closingDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export function JobOpportunities({ jobs }: { jobs: Career[] }) {
  const [dialog, setDialog] = useState<{ job: Career; view: "details" | "apply" } | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <main className="mx-auto w-full min-w-0 max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <Link href="/" className="text-xl font-semibold tracking-tight text-primary">Toshcon</Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}><ArrowLeft aria-hidden="true" />Your account</Link>
      </header>
      <div className="max-w-2xl py-8 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Work with us</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Careers at Toshcon</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">Explore our current openings and find a role that matches your experience.</p>
      </div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Open positions</h2>
        <span className="text-sm text-muted-foreground">{jobs.length} {jobs.length === 1 ? "opportunity" : "opportunities"}</span>
      </div>
      {jobs.length === 0 && (
        <div className="rounded-xl border border-dashed px-6 py-12 text-center">
          <h3 className="text-lg font-semibold">No open positions right now</h3>
          <p className="mt-2 text-sm text-muted-foreground">Please check back for new opportunities.</p>
        </div>
      )}
      <div className="space-y-3">
        {jobs.map((job) => (
          <article key={job.id} className="min-w-0 rounded-xl border bg-card p-5 [overflow-wrap:anywhere] sm:p-6">
            <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-2.5">
                <p className="text-xs text-muted-foreground">
                  {job.department && <><span className="font-medium text-primary">{job.department}</span><span className="mx-2 text-border" aria-hidden="true">/</span></>}
                  {job.jobId}
                </p>
                <h3 className="text-lg font-semibold tracking-tight">{job.title}</h3>
                <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground sm:text-sm">
                  <li className="flex min-w-0 items-center gap-1.5"><MapPin className="size-3.5 shrink-0" aria-hidden="true" />{job.location}</li>
                  <li className="flex min-w-0 items-center gap-1.5"><Briefcase className="size-3.5 shrink-0" aria-hidden="true" />{employmentLabels[job.employmentType] ?? job.employmentType.replace(/_/g, " ")}</li>
                  {job.experience && <li>{job.experience}</li>}
                </ul>
                <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{jobSummary(job.description)}</p>
              </div>
              <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:shrink-0">
                <Button type="button" variant="outline" className="h-9 px-3" aria-haspopup="dialog" aria-label={`View details for ${job.title}`} onClick={() => setDialog({ job, view: "details" })}>
                  <Eye aria-hidden="true" />View details
                </Button>
                <Button type="button" className="h-9 px-3" aria-haspopup="dialog" aria-label={`Apply for ${job.title}`} onClick={() => setDialog({ job, view: "apply" })}>
                  Apply now<ArrowUpRight aria-hidden="true" />
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Dialog.Root open={dialog !== null} onOpenChange={(open) => { if (!open && !submitting) setDialog(null); }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
          <Dialog.Popup initialFocus={title} className="fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] min-w-0 max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-background shadow-xl outline-none [overflow-wrap:anywhere]">
            {dialog && <>
              <div className="flex shrink-0 items-start justify-between gap-4 border-b p-5 sm:p-6">
                <div className="min-w-0 space-y-2">
                  <Dialog.Title ref={title} tabIndex={-1} className="text-xl font-semibold tracking-tight outline-none">
                    {dialog.view === "apply" ? `Apply for ${dialog.job.title}` : dialog.job.title}
                  </Dialog.Title>
                  <Dialog.Description className="text-sm text-muted-foreground">
                    {dialog.job.jobId}{dialog.job.department && ` · ${dialog.job.department}`}
                  </Dialog.Description>
                </div>
                <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close" disabled={submitting} />}><X aria-hidden="true" /></Dialog.Close>
              </div>
              <div className="min-h-0 min-w-0 overflow-y-auto p-5 sm:p-6">
                {dialog.view === "apply" ? <ApplicationForm key={dialog.job.id} job={dialog.job} onBusyChange={setSubmitting} /> : (
                  <div className="space-y-6">
                    <dl className="grid gap-4 rounded-lg border bg-accent/30 p-4 sm:grid-cols-2">
                      {[
                        ["Location", dialog.job.location],
                        ["Employment type", employmentLabels[dialog.job.employmentType] ?? dialog.job.employmentType.replace(/_/g, " ")],
                        ["Experience", dialog.job.experience || "Not specified"],
                        ["Closing date", dialog.job.closesAt ? closingDate(dialog.job.closesAt) : "Not specified"],
                      ].map(([label, value]) => <div key={label} className="min-w-0 space-y-1"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm font-medium">{value}</dd></div>)}
                    </dl>
                    <section className="min-w-0 space-y-3">
                      <h3 className="text-sm font-semibold">About the role</h3>
                      {/<\/?[a-z][^>]*>/i.test(dialog.job.description) ? (
                        <div className="text-sm leading-7 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_h1]:my-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:my-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:my-3 [&_h3]:font-semibold [&_h4]:font-semibold [&_h5]:font-semibold [&_h6]:font-semibold [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: dialog.job.description }} />
                      ) : <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{dialog.job.description}</p>}
                    </section>
                    {dialog.job.requirements && <section className="min-w-0 space-y-3"><h3 className="text-sm font-semibold">Requirements</h3><p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{dialog.job.requirements}</p></section>}
                  </div>
                )}
              </div>
              {dialog.view === "details" && <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t bg-accent/30 p-4">
                <Dialog.Close render={<Button variant="outline" className="h-9 px-4" />}>Close</Dialog.Close>
                <Button className="h-9 px-4" onClick={() => setDialog({ job: dialog.job, view: "apply" })}>Apply for this role<ArrowUpRight aria-hidden="true" /></Button>
              </div>}
            </>}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}
