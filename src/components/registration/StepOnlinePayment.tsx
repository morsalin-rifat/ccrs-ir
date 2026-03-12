import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Send, Copy, CheckCheck } from "lucide-react";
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

export default function StepOnlinePayment({ data, updateData, settings, onBack, onSubmit, submitting }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<string | null>(null);

  const copyNumber = (num: string, label: string) => {
    navigator.clipboard.writeText(num);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!data.transaction_id.trim()) e.transaction_id = "Transaction ID দিন";
    if (!data.sender_number.trim()) e.sender_number = "প্রেরকের নম্বর দিন";
    else if (!/^01[3-9]\d{8}$/.test(data.sender_number.trim()))
      e.sender_number = "সঠিক নম্বর দিন";
    if (!data.reference_id.trim()) e.reference_id = "রেফারেন্স ID দিন";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) onSubmit();
  };

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">অনলাইন পেমেন্ট তথ্য</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Payment numbers */}
        <div className="bg-muted rounded-lg p-4 space-y-3">
          <p className="text-sm font-medium">নিচের নম্বরে ৳{settings?.ticket_price ?? 0} পাঠান:</p>
          {settings?.bkash_number && (
            <div className="flex items-center justify-between bg-background rounded-md p-3">
              <div>
                <span className="text-xs font-medium text-muted-foreground">বিকাশ</span>
                <p className="font-mono font-bold">{settings.bkash_number}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => copyNumber(settings.bkash_number!, "bkash")}>
                {copied === "bkash" ? <CheckCheck size={16} className="text-primary" /> : <Copy size={16} />}
              </Button>
            </div>
          )}
          {settings?.nagad_number && (
            <div className="flex items-center justify-between bg-background rounded-md p-3">
              <div>
                <span className="text-xs font-medium text-muted-foreground">নগদ</span>
                <p className="font-mono font-bold">{settings.nagad_number}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => copyNumber(settings.nagad_number!, "nagad")}>
                {copied === "nagad" ? <CheckCheck size={16} className="text-primary" /> : <Copy size={16} />}
              </Button>
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="transaction_id">Transaction ID *</Label>
          <Input
            id="transaction_id"
            placeholder="যেমন: TXN123456789"
            value={data.transaction_id}
            onChange={(e) => updateData({ transaction_id: e.target.value })}
            className={errors.transaction_id ? "border-destructive" : ""}
          />
          {errors.transaction_id && <p className="text-destructive text-xs mt-1">{errors.transaction_id}</p>}
          <p className="text-xs text-muted-foreground mt-1">⚠️ একই Transaction ID দুইবার গ্রহণযোগ্য নয়</p>
        </div>

        <div>
          <Label htmlFor="sender_number">প্রেরকের নম্বর *</Label>
          <Input
            id="sender_number"
            placeholder="01XXXXXXXXX"
            value={data.sender_number}
            onChange={(e) => updateData({ sender_number: e.target.value })}
            className={errors.sender_number ? "border-destructive" : ""}
          />
          {errors.sender_number && <p className="text-destructive text-xs mt-1">{errors.sender_number}</p>}
        </div>

        <div>
          <Label htmlFor="reference_id">রেফারেন্স ID *</Label>
          <Input
            id="reference_id"
            placeholder="যেমন: name-ssc22"
            value={data.reference_id}
            onChange={(e) => updateData({ reference_id: e.target.value })}
            className={errors.reference_id ? "border-destructive" : ""}
          />
          {errors.reference_id && <p className="text-destructive text-xs mt-1">{errors.reference_id}</p>}
          <p className="text-xs text-muted-foreground mt-1">ফরম্যাট: আপনার নাম-ব্যাচবছর (যেমন: rahim-ssc22)</p>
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
