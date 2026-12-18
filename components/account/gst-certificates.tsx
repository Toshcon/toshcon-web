"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { gstCertificatesSchema, type GstCertificate } from "@/validations/gst.schema";

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error) && typeof error.response?.data?.message === "string") return error.response.data.message;
  return error instanceof Error ? error.message : "Unable to upload. Please try again.";
}

export function GstCertificates() {
  const router = useRouter();
  const [documents, setDocuments] = useState<GstCertificate[]>();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const load = useCallback(async (signal?: AbortSignal) => {
    const { data } = await axios.get("/api/account/gst-certificates", { signal });
    return gstCertificatesSchema.parse(data).data;
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then((documents) => { if (!controller.signal.aborted) setDocuments(documents); })
      .catch((error) => { if (!controller.signal.aborted) setError(errorMessage(error)); });
    return () => controller.abort();
  }, [load]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !files.length) return;
    setError(""); setMessage("");
    const invalid = files.some((file) => !/\.(pdf|png|jpe?g|webp|gif|avif)$/i.test(file.name) || !file.size || file.size > (/\.pdf$/i.test(file.name) ? 20 : 20) * 1024 * 1024);
    if (invalid) { setError("Choose non-empty PDF files up to 20 MB or supported images up to 20 MB each."); return; }
    const form = event.currentTarget;
    setBusy(true);
    try {
      for (const file of files) {
        setCurrentFile(file.name); setProgress(0);
        const { data } = await axios.post("/api/account/gst-upload-url", { name: file.name, mimeType: file.type, size: file.size });
        try {
          await axios.put(data.uploadUrl, file, { headers: data.headers, withCredentials: false, timeout: 120_000,
            onUploadProgress: (event) => { if (event.total) setProgress(Math.min(99, Math.round(event.loaded * 100 / event.total))); } });
        } catch { throw new Error("The file could not be uploaded to storage. Please try again."); }
        await axios.post("/api/account/gst-certificates", { key: data.key, name: file.name });
        setProgress(100);
      }
      setFiles([]); form.reset();
      setMessage("GST certificates submitted. Your organisation is awaiting admin approval.");
    } catch (error) { setError(`${errorMessage(error)} Any certificates already submitted are kept below.`); }
    finally {
      setBusy(false); setCurrentFile("");
      await load().then(setDocuments).catch((error) => setError(errorMessage(error)));
      router.refresh();
    }
  }

  return <Card><CardHeader><CardTitle>GST certificates</CardTitle></CardHeader><CardContent className="space-y-4">
    <p className="text-sm text-muted-foreground">Upload your GST registration certificates for organisation approval. A new submission returns your organisation to pending review.</p>
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="gst-files" className="block text-sm font-medium">Choose GST certificates</label>
      <Input id="gst-files" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.avif" disabled={busy} className="h-auto py-2" onChange={(event) => setFiles(Array.from(event.target.files ?? []))} />
      <p className="text-xs text-muted-foreground">PDF up to 20 MB · PNG, JPG, WebP, GIF, AVIF up to 20 MB each</p>
      <Button type="submit" disabled={busy || !files.length}>{busy ? "Submitting…" : "Submit certificates for approval"}</Button>
    </form>
    {busy && <div className="space-y-2" role="status"><p className="text-sm">{currentFile} · {progress}%</p><progress aria-label="Certificate upload progress" className="w-full" value={progress} max={100} /></div>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {message && <p role="status" className="text-sm">{message}</p>}
    {documents === undefined ? <Button variant="outline" disabled={busy} onClick={() => { setError(""); void load().then(setDocuments).catch((error) => setError(errorMessage(error))); }}>Load submitted certificates</Button> : documents.length ? <ul className="space-y-3">{documents.map((file) => <li key={file.id} className="space-y-1 rounded-lg border p-3"><a className="text-sm font-medium text-primary underline" href={`/api/account/gst-certificates/${file.id}/file`} target="_blank" rel="noopener noreferrer">{file.name}</a><p className="text-xs text-muted-foreground">{file.isVerified ? "Approved" : "Pending review"} · {new Date(file.createdAt).toLocaleDateString("en-IN")}</p></li>)}</ul> : <p className="text-sm text-muted-foreground">No GST certificates submitted yet.</p>}
  </CardContent></Card>;
}
