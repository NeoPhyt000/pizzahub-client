"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import LinkButton from "@/components/shared/LinkButton";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const MAX_IMAGES = 5;
const MAX_SIZE = 5 * 1024 * 1024;

const toForm = (item) => ({
  itemName: item?.itemName ?? "",
  category: item?.category ?? "",
  description: item?.description ?? "",
  price: item?.price != null ? String(item.price) : "",
  location: item?.location ?? "",
});

function validate(form, images) {
  const errors = {};
  if (form.itemName.trim().length < 3) errors.itemName = "Item name must be at least 3 characters";
  if (!form.category) errors.category = "Choose a category";
  if (form.description.trim().length < 10) errors.description = "Description must be at least 10 characters";
  if (!(Number(form.price) > 0)) errors.price = "Enter a price greater than 0";
  if (form.location.trim().length < 2) errors.location = "Enter the area or city";
  if (images.length === 0) errors.images = "Add at least one photo";
  return errors;
}

/** item = undefined -> create (POST). item = {...} -> edit (PUT). */
export default function MenuItemForm({ item, atLimit = false }) {
  const router = useRouter();
  const fileRef = useRef(null);
  const editing = !!item;

  const [form, setForm] = useState(() => toForm(item));
  const [images, setImages] = useState(() => (item?.images ?? []).map((url) => ({ id: url, url })));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("");

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  function handleFiles(e) {
    const picked = Array.from(e.target.files || []);
    e.target.value = "";
    const room = MAX_IMAGES - images.length;
    if (room <= 0) return toast.error(`You can add up to ${MAX_IMAGES} photos`);

    const valid = [];
    for (const file of picked.slice(0, room)) {
      if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) {
        toast.error(`${file.name} is not a PNG, JPG, WEBP or GIF image`);
      } else if (file.size > MAX_SIZE) {
        toast.error(`${file.name} is larger than 5MB`);
      } else {
        valid.push({ id: `${file.name}-${Date.now()}-${Math.random()}`, url: URL.createObjectURL(file), file });
      }
    }
    if (picked.length > room) toast.info(`Only ${MAX_IMAGES} photos fit. Extra files were skipped.`);
    if (valid.length) {
      setImages((prev) => [...prev, ...valid]);
      setErrors((er) => ({ ...er, images: undefined }));
    }
  }

  const removeImage = (id) => setImages((prev) => prev.filter((i) => i.id !== id));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form, images);
    setErrors(found);
    if (Object.keys(found).length) return toast.error("Please fix the highlighted fields");

    setLoading(true);
    try {
      const total = images.filter((i) => i.file).length;
      let done = 0;
      const urls = [];
      for (const img of images) {
        if (img.file) {
          setStep(`Uploading photo ${++done} of ${total}...`);
          const body = new FormData();
          body.append("image", img.file);
          const uploaded = await api("/api/upload", { method: "POST", body });
          urls.push(uploaded.url);
        } else {
          urls.push(img.url);
        }
      }

      setStep("Saving...");
      const data = await api(editing ? `/api/menu/${item.id}` : "/api/menu", {
        method: editing ? "PUT" : "POST",
        body: {
          itemName: form.itemName.trim(),
          category: form.category,
          description: form.description.trim(),
          price: Number(form.price),
          location: form.location.trim(),
          images: urls,
        },
      });
      toast.success(data.message);
      router.push("/dashboard/vendor/items");
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
      setStep("");
    }
  }

  const field = (id) => ({ id, "aria-invalid": !!errors[id] });
  const error = (id) => errors[id] && <p className="text-sm text-destructive">{errors[id]}</p>;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-8 lg:grid-cols-5">
      <div className="space-y-5 rounded-2xl border-2 border-ink bg-card p-5 shadow-hard-sm sm:p-6 lg:col-span-3">
        <div className="space-y-1.5">
          <Label htmlFor="itemName">Item name</Label>
          <Input {...field("itemName")} value={form.itemName} onChange={setField("itemName")} placeholder="Margherita Classica" />
          {error("itemName")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category">Category</Label>
          <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
            <SelectTrigger {...field("category")} className="w-full">
              <SelectValue>{form.category || "Choose a category"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {error("category")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea {...field("description")} rows={5} value={form.description} onChange={setField("description")} placeholder="What is on it? How is it made? Any allergens?" />
          {error("description")}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="price">Price ($)</Label>
            <Input {...field("price")} type="number" step="0.01" min="0" inputMode="decimal" value={form.price} onChange={setField("price")} placeholder="9.50" />
            {error("price")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location (area / city)</Label>
            <Input {...field("location")} value={form.location} onChange={setField("location")} placeholder="Gulshan, Dhaka" />
            {error("location")}
          </div>
        </div>
      </div>

      <div className="space-y-5 lg:col-span-2">
        <div className="space-y-3 rounded-2xl border-2 border-ink bg-card p-5 shadow-hard-sm sm:p-6">
          <div>
            <h2 className="text-lg">Photos</h2>
            <p className="text-sm text-muted-foreground">Upload 1 to {MAX_IMAGES} photos. The first one is the cover shown on cards.</p>
          </div>

          {images.length > 0 && (
            <ul className="grid grid-cols-3 gap-3">
              {images.map((img, i) => (
                <li key={img.id} className="relative aspect-square overflow-hidden rounded-xl border-2 border-ink bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                  {i === 0 && <span className="sticker absolute bottom-1 left-1 !px-2 !py-0 text-[10px]">Cover</span>}
                  <button
                    type="button"
                    onClick={() => removeImage(img.id)}
                    disabled={loading}
                    aria-label={`Remove photo ${i + 1}`}
                    className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full border-2 border-ink bg-background"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={loading || images.length >= MAX_IMAGES}
            className={cn(
              "flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-sm font-semibold transition-colors hover:bg-accent disabled:opacity-50",
              errors.images ? "border-destructive" : "border-ink"
            )}
          >
            <ImagePlus className="size-7" />
            {images.length ? "Add more photos" : "Choose photos"}
            <span className="text-xs font-normal text-muted-foreground">PNG, JPG, WEBP or GIF, up to 5MB each</span>
          </button>
          <input ref={fileRef} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleFiles} />
          {error("images")}
        </div>

        <div className="rounded-2xl border-2 border-dashed border-ink p-4 text-sm text-muted-foreground">
          {editing
            ? "Saving changes sends this item back to an admin for review. It stays hidden from customers until it is approved again."
            : "New items start as pending. They appear on the menu after an admin approves them."}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" disabled={loading || (atLimit && !editing)}>
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? step || "Saving..." : editing ? "Save changes" : "Submit for review"}
          </Button>
          <LinkButton href="/dashboard/vendor/items" variant="outline" size="lg" aria-disabled={loading}>
            Cancel
          </LinkButton>
        </div>
      </div>
    </form>
  );
}