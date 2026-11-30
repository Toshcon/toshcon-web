"use client";

import { useState } from "react";
import { getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/auth/form-field";
import { saveOnboarding } from "@/services/server/auth";
import { onboardingSchema, type UserType } from "@/validations";
import { authError } from "@/lib/auth-errors";

const choices: { value: UserType; label: string }[] = [
  { value: "normal", label: "Normal user" }, { value: "dealer", label: "Dealer" },
  { value: "oem", label: "OEM" }, { value: "epc", label: "EPC" }, { value: "other", label: "Other" },
];
const organisationFields = [
  { name: "name", label: "Organisation name", autoComplete: "organization", maxLength: 200 },
  { name: "gstNumber", label: "GST number (optional)", maxLength: 15 },
  { name: "email", label: "Organisation email", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "phone", label: "Organisation phone", type: "tel", autoComplete: "tel", maxLength: 30 },
  { name: "address", label: "Address", autoComplete: "street-address", maxLength: 500 },
  { name: "city", label: "City", autoComplete: "address-level2", maxLength: 100 },
  { name: "state", label: "State", autoComplete: "address-level1", maxLength: 100 },
  { name: "pincode", label: "Pincode / postal code", autoComplete: "postal-code", maxLength: 12 },
  { name: "country", label: "Country", autoComplete: "country-name", maxLength: 100 },
];

export function OnboardingForm({ name, email, logout }: { name: string; email: string; logout: () => Promise<void> }) {
  const router = useRouter();
  const [userType, setUserType] = useState<UserType>("normal");
  const [otherUserType, setOtherUserType] = useState("");
  const [step, setStep] = useState<"type" | "organisation">("type");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const needsOrganisation = ["dealer", "oem", "epc"].includes(userType);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (step === "type" && needsOrganisation) { setStep("organisation"); return; }
    const form = new FormData(event.currentTarget);
    const input = needsOrganisation ? { userType, organisation: Object.fromEntries(organisationFields.map((field) => [field.name, String(form.get(field.name) ?? "")])) }
      : userType === "other" ? { userType, otherUserType } : { userType };
    const parsed = onboardingSchema.safeParse(input);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details."); return; }
    setBusy(true);
    try {
      const session = await getSession();
      if (!session?.accessToken || session.error) { router.replace("/auth/signin"); return; }
      await saveOnboarding(parsed.data, session.accessToken);
      router.replace("/"); router.refresh();
    } catch (failure) { setError(authError(failure)); setBusy(false); }
  }

  return <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-5 p-4 sm:p-8">
    <p className="text-xl font-semibold text-primary">Toshcon</p>
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl"><h1>{step === "type" ? "Choose your user type" : "Organisation information"}</h1></CardTitle>
        <CardDescription>{name} · {email}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm text-muted-foreground">{step === "type" ? "Tell us how you will use Toshcon." : `Complete your ${choices.find((choice) => choice.value === userType)?.label} account with your organisation details.`}</p>
        <form onSubmit={submit} className="space-y-5">
          <fieldset disabled={busy} className="space-y-4">
            <legend className="sr-only">{step === "type" ? "User type" : "Organisation details"}</legend>
            {step === "type" ? <>
              <div className="grid gap-3 sm:grid-cols-2">{choices.map((choice) => <label key={choice.value} className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 has-checked:border-primary has-checked:bg-primary/5"><input type="radio" name="userType" value={choice.value} checked={userType === choice.value} onChange={() => { setUserType(choice.value); setError(""); }} className="accent-primary" /><span className="text-sm font-medium">{choice.label}</span></label>)}</div>
              {userType === "other" && <FormField name="otherUserType" label="Tell us your user type" required maxLength={120} value={otherUserType} onChange={(event) => setOtherUserType(event.target.value)} />}
            </> : <div className="grid gap-4 sm:grid-cols-2">{organisationFields.map((field) => <FormField key={field.name} {...field} required={field.name !== "gstNumber"} defaultValue={field.name === "country" ? "India" : undefined} />)}</div>}
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex gap-3">
            {step === "organisation" && <Button type="button" variant="outline" disabled={busy} onClick={() => { setStep("type"); setError(""); }}>Back</Button>}
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : step === "type" && needsOrganisation ? "Continue" : "Save and continue"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
    <form action={logout}><Button type="submit" variant="ghost">Sign out</Button></form>
  </main>;
}
