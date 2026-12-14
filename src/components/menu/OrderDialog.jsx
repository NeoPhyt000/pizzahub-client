"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import LinkButton from "@/components/shared/LinkButton";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/constants";

// Local date as YYYY-MM-DD (not UTC), so "today" matches what the customer sees
const todayLocal = () => new Date().toLocaleDateString("sv-SE");

function validate({ date, address, message }) {
  const errors = {};
  if (!date) errors.date = "Choose a delivery date";
  else if (date < todayLocal()) errors.date = "Delivery date cannot be in the past";
  if (address.trim().length < 8) errors.address = "Enter your full delivery address (at least 8 characters)";
  if (message.length > 500) errors.message = "Keep the note under 500 characters";
  return errors;
}

export default function OrderDialog({ item, open, onOpenChange }) {
  const [form, setForm] = useState({ date: "", address: "", message: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(null);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  function handleOpenChange(next) {
    if (loading) return;
    if (!next) {
      setPlaced(null);
      setErrors({});
    }
    onOpenChange(next);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const data = await api("/api/orders", {
        method: "POST",
        body: {
          itemId: item.id,
          deliveryDate: form.date,
          deliveryAddress: form.address.trim(),
          message: form.message.trim(),
        },
      });
      toast.success(data.message);
      setPlaced({ date: form.date });
    } catch (err) {
      if (err.errors?.length) {
        const mapped = {};
        err.errors.forEach((x) => {
          const key = { deliveryDate: "date", deliveryAddress: "address", message: "message" }[x.field];
          if (key) mapped[key] = x.message;
        });
        setErrors(mapped);
      }
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-ink sm:max-w-lg">
        {placed ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <CheckCircle2 className="size-14 text-basil" />
            <DialogHeader className="items-center">
              <DialogTitle className="font-display text-2xl">Order placed</DialogTitle>
              <DialogDescription>The restaurant will accept or decline it soon. You can cancel while it is pending.</DialogDescription>
            </DialogHeader>

            <div className="ticket w-full max-w-xs p-4 text-left text-sm">
              <p className="font-bold">{item.itemName}</p>
              <p>Delivery: {placed.date}</p>
              <div className="perforation my-2" />
              <p className="font-bold text-primary">STATUS: PENDING</p>
            </div>

            <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
              <LinkButton href="/dashboard/customer/orders">View my orders</LinkButton>
              <Button variant="outline" onClick={() => toast.info("Online payment is not part of this version. Pay in cash when your order arrives.")}>
                Pay now
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Order {item.itemName}</DialogTitle>
              <DialogDescription>
                {formatPrice(item.price)} from {item.vendor?.businessName || item.vendor?.name}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label htmlFor="deliveryDate">Delivery date</Label>
              <Input id="deliveryDate" type="date" min={todayLocal()} value={form.date} onChange={update("date")} aria-invalid={!!errors.date} />
              {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deliveryAddress">Delivery address</Label>
              <Textarea id="deliveryAddress" rows={3} value={form.address} onChange={update("address")} placeholder="House, road, area, city" aria-invalid={!!errors.address} />
              {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="orderMessage">Note for the kitchen (optional)</Label>
              <Textarea id="orderMessage" rows={2} value={form.message} onChange={update("message")} placeholder="Extra cheese, no onions, ring the bell..." aria-invalid={!!errors.message} />
              {errors.message && <p className="text-sm text-destructive">{errors.message}</p>}
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="size-4 animate-spin" />}
                {loading ? "Placing order..." : "Place order"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}