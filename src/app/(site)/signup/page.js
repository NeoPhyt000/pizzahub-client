"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, ImagePlus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell from "@/components/auth/AuthShell";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordInput from "@/components/auth/PasswordInput";
import { signUp } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashboardPath } from "@/lib/roles";
import { passwordRules, validateSignUp } from "@/lib/validators";
import PageLoader from "@/components/shared/PageLoader";
import { useRedirectIfSignedIn } from "@/lib/useRedirectIfSignedIn";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "customer", title: "Customer", text: "Order pizza from local shops" },
  { value: "vendor", title: "Vendor", text: "I own a restaurant" },
];

const poster = {
  headline: "Pick a role, grab a slice.",
  points: [
    "Customers browse real menus and track every order.",
    "Vendors publish their menu and manage incoming orders in one place.",
    "Premium vendors get a badge and a spot on the home page.",
  ],
};

export default function SignUpPage() {
  const router = useRouter();
  const checking = useRedirectIfSignedIn();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer", businessName: "" });
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  function handleFile(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(picked.type)) {
      toast.error("Please choose a PNG, JPG, WEBP or GIF image");
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller");
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  function removeFile() {
    setFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateSignUp(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      let image;
      if (file) {
        const body = new FormData();
        body.append("image", file);
        let res;
        try {
          res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload/avatar`, { method: "POST", body });
        } catch {
          throw new Error("Cannot reach the server to upload your photo. Try again or remove the photo.");
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Photo upload failed. Try again or remove the photo.");
        image = data.url;
      }

      const { error } = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image,
        role: form.role,
        businessName: form.role === "vendor" ? form.businessName.trim() : undefined,
      });
      if (error) throw new Error(error.message || "Could not create your account");

      clearToken();
      toast.success("Welcome to PizzaHub! Your account is ready.");
      router.push(dashboardPath(form.role));
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }
  
    if (checking) return <PageLoader label="Checking your session..." />;
  return (
    <AuthShell title="Create your account" subtitle="It takes about a minute." poster={poster}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* role */}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">I am signing up as</legend>
          <div className="grid grid-cols-2 gap-3" role="radiogroup">
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                role="radio"
                aria-checked={form.role === r.value}
                onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                className={cn(
                  "rounded-xl border-2 p-3 text-left transition-all",
                  form.role === r.value ? "border-ink bg-accent shadow-hard-sm" : "border-border bg-background hover:border-ink"
                )}
              >
                <span className="block font-bold">{r.title}</span>
                <span className="block text-xs text-muted-foreground">{r.text}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" value={form.name} onChange={update("name")} aria-invalid={!!errors.name} />
          {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
        </div>

        {form.role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Restaurant name</Label>
            <Input id="businessName" value={form.businessName} onChange={update("businessName")} aria-invalid={!!errors.businessName} />
            {errors.businessName && <p className="text-sm text-destructive">{errors.businessName}</p>}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={update("email")} aria-invalid={!!errors.email} />
          {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={update("password")} aria-invalid={!!errors.password} />
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs">
            {passwordRules.map((rule) => {
              const ok = rule.test(form.password);
              return (
                <li key={rule.key} className={cn("flex items-center gap-1", ok ? "text-basil" : "text-muted-foreground")}>
                  <Check className={cn("size-3.5", !ok && "opacity-30")} /> {rule.label}
                </li>
              );
            })}
          </ul>
        </div>

        {/* optional photo */}
        <div className="space-y-1.5">
          <Label>Profile photo (optional)</Label>
          <div className="flex items-center gap-3">
            {preview ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Selected profile preview" className="size-14 rounded-full border-2 border-ink object-cover" />
                <Button type="button" variant="outline" size="sm" onClick={removeFile}>
                  <X className="size-4" /> Remove
                </Button>
              </>
            ) : (
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                <ImagePlus className="size-4" /> Choose photo
              </Button>
            )}
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFile} />
          </div>
          <p className="text-xs text-muted-foreground">You can skip this and add a photo later.</p>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          {loading ? "Creating account..." : "Create account"}
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleButton label="Sign up with Google" />

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/signin" className="font-bold text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}