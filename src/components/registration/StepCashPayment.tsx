import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, Phone, Info } from "lucide-react";
import type { RegistrationData } from "@/pages/Index";
import type { Tables } from "@/integrations/supabase/types";

interface Props {
  data: RegistrationData;
  updateData: (d: Partial<RegistrationData>) => void;
  settings: Tables<"settings"> | undefined | null;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
}

export default function StepCashPayment({ data, updateData, settings, onBack, onSubmit, submitting }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!data.contact_number?.trim()) e.contact_number = "আপনার যোগাযোগ নম্বর দিন";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) onSubmit();
  };

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">ক্যাশ পেমেন্ট</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Contact info */}
        <div className="bg-muted rounded-lg p-4 space-y-2">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-primary mt-0.5 shrink-0" />
            <p className="text-sm">
              অনুগ্রহ করে <span className="font-bold">৳{settings?.ticket_price ?? 0}</span> নিচের দায়িত্বপ্রাপ্ত ব্যক্তির কাছে সরাসরি জমা দিন।
            </p>
          </div>
          <div className="bg-background rounded-md p-3 mt-2">
            <p className="font-semibold">{settings?.cash_contact_name || "—"}</p>
            <p className="text-sm text-muted-foreground">ব্যাচ: {settings?.cash_contact_batch || "—"}</p>
            <div className="flex items-center gap-1 mt-1">
              <Phone size={14} className="text-primary" />
              <a href={`tel:${settings?.cash_contact_mobile}`} className="text-sm font-medium text-primary">
                {settings?.cash_contact_mobile || "—"}
              </a>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            ✉️ টাকা জমা দেওয়ার পর অ্যাডমিন অ্যাপ্রুভ করলে আপনি একটি কনফার্মেশন ইমেইল পাবেন।
          </p>
        </div>

        <div>
          <Label>টাকা কি ইতিমধ্যে জমা দিয়েছেন?</Label>
          <p className="text-xs text-muted-foreground mb-2">জমা দিয়ে থাকলে নিচের তথ্য দিন:</p>
        </div>

        <div>
          <Label htmlFor="cash_collector_name">কার কাছে জমা দিয়েছেন (নাম / ব্যাচ)</Label>
          <Input
            id="cash_collector_name"
            placeholder="রিপ্রেজেন্টেটিভের নাম"
            value={data.cash_collector_name}
            onChange={(e) => updateData({ cash_collector_name: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="cash_collector_batch">রিপ্রেজেন্টেটিভের ব্যাচ</Label>
          <Input
            id="cash_collector_batch"
            placeholder="যেমন: ২০২০"
            value={data.cash_collector_batch}
            onChange={(e) => updateData({ cash_collector_batch: e.target.value })}
          />
        </div>

        <div>
          <Label htmlFor="contact_number">আপনার যোগাযোগ নম্বর *</Label>
          <Input
            id="contact_number"
            placeholder="01XXXXXXXXX"
            value={data.contact_number}
            onChange={(e) => updateData({ contact_number: e.target.value })}
            className={errors.contact_number ? "border-destructive" : ""}
          />
          {errors.contact_number && <p className="text-destructive text-xs mt-1">{errors.contact_number}</p>}
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" onClick={onBack} className="flex-1">
            <ArrowLeft size={16} /> পেছনে
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 gradient-gold text-accent-foreground hover:opacity-90"
          >
            {submitting ? "জমা হচ্ছে..." : <>রেজিস্ট্রেশন জমা দিন <Send size={16} /></>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
