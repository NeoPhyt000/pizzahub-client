"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PageHeader from "@/components/dashboard/PageHeader";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/roles";

const MAX_SIZE = 4 * 1024 * 1024;
const initials = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join("") || "U";

function Form({ user, onSaved }) {
  const fileRef = useRef(null);
  const isVendor = user.role === "vendor";
  const [name, setName] = useState(user.name ?? "");
  const [businessName, setBusinessName] = useState(user.businessName ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleFile(e) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(picked.type)) return toast.error("Please choose a PNG, JPG, WEBP or GIF image");
    if (picked.size > MAX_SIZE) return toast.error("Image must be 4MB or smaller");
    setFile(picked);
    setImage(URL.createObjectURL(picked));
  }

  function removePhoto() {
    setImage("");
    setFile(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    if (name.trim().length < 2) found.name = "Enter your full name";
    if (isVendor && businessName.trim().length < 2) found.businessName = "Enter your restaurant name";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      let url = image;
      if (file) {
        const body = new FormData();
        body.append("image", file);
        url = (await api("/api/upload", { method: "POST", body })).url;
      }
      const data = await api("/api/users/me", {
        method: "PATCH",
        body: { name: name.trim(), image: url, ...(isVendor ? { businessName: businessName.trim() } : {}) },
      });
      setFile(null);
      setImage(url);
      await onSaved();
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-2xl space-y-6 rounded-2xl border-2 border-ink bg-card p-5 shadow-hard-sm sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar className="size-20 border-2 border-ink">
          <AvatarImage src={image || undefined} alt={name || "Profile"} />
          <AvatarFallback className="bg-secondary text-xl font-bold text-secondary-foreground">{initials(name)}</AvatarFallback>
        </Avatar>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => fileRef.current?.click()}>
              <ImagePlus className="size-4" /> {image ? "Change photo" : "Add photo"}
            </Button>
            {image && (
              <Button type="button" variant="outline" disabled={saving} onClick={removePhoto}>
                <X className="size-4" /> Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">Optional. PNG, JPG, WEBP or GIF, up to 4MB.</p>
        </div>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFile} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />
        {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
      </div>

      {isVendor && (
        <div className="space-y-1.5">
          <Label htmlFor="businessName">Restaurant name</Label>
          <Input id="businessName" value={businessName} onChange={(e) => setBusinessName(e.target.value)} aria-invalid={!!errors.businessName} />
          {errors.businessName && <p className="text-sm text-destructive">{errors.businessName}</p>}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={user.email} disabled />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="role">Account role</Label>
          <Input id="role" value={ROLE_LABEL[user.role] ?? "Customer"} disabled />
        </div>
      </div>

      <Button type="submit" size="lg" disabled={saving}>
        {saving && <Loader2 className="size-4 animate-spin" />}
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

export default function ProfileForm() {
  const { data: session, refetch } = useSession();
  return (
    <>
      <PageHeader title="Profile settings" description="Update how your name and photo appear on PizzaHub." />
      {session?.user && <Form key={session.user.id} user={session.user} onSaved={refetch} />}
    </>
  );
}
