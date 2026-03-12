import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/useSettings";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AdminSettings({ open, onClose }: Props) {
  const { data: settings } = useSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState({
    ticket_price: 0,
    bkash_number: "",
    nagad_number: "",
    cash_contact_name: "",
    cash_contact_batch: "",
    cash_contact_mobile: "",
    event_name: "",
    event_date: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        ticket_price: settings.ticket_price,
        bkash_number: settings.bkash_number || "",
        nagad_number: settings.nagad_number || "",
        cash_contact_name: settings.cash_contact_name || "",
        cash_contact_batch: settings.cash_contact_batch || "",
        cash_contact_mobile: settings.cash_contact_mobile || "",
        event_name: settings.event_name || "",
        event_date: settings.event_date ? settings.event_date.slice(0, 16) : "",
      });
    }
  }, [settings]);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    const updateData: any = { ...form, event_date: form.event_date ? new Date(form.event_date).toISOString() : null };
    const { error } = await supabase.from("settings").update(updateData).eq("id", settings.id);
    setSaving(false);

    if (error) {
      toast({ title: "ত্রুটি!", description: "সেটিংস সেভ হয়নি।", variant: "destructive" });
    } else {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast({ title: "সফল!", description: "সেটিংস আপডেট হয়েছে।" });
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>সেটিংস</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>ইভেন্টের নাম</Label>
            <Input value={form.event_name} onChange={(e) => setForm({ ...form, event_name: e.target.value })} />
          </div>
          <div>
            <Label>ইভেন্টের তারিখ ও সময় (কাউন্টডাউনের জন্য)</Label>
            <Input type="datetime-local" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
          </div>
          <div>
            <Label>টিকিটের মূল্য (৳)</Label>
            <Input type="number" value={form.ticket_price} onChange={(e) => setForm({ ...form, ticket_price: Number(e.target.value) })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>বিকাশ নম্বর</Label>
              <Input value={form.bkash_number} onChange={(e) => setForm({ ...form, bkash_number: e.target.value })} />
            </div>
            <div>
              <Label>নগদ নম্বর</Label>
              <Input value={form.nagad_number} onChange={(e) => setForm({ ...form, nagad_number: e.target.value })} />
            </div>
          </div>
          <hr className="border-border" />
          <p className="text-sm font-medium">ক্যাশ পেমেন্ট দায়িত্বপ্রাপ্ত ব্যক্তি</p>
          <div>
            <Label>নাম</Label>
            <Input value={form.cash_contact_name} onChange={(e) => setForm({ ...form, cash_contact_name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>ব্যাচ</Label>
              <Input value={form.cash_contact_batch} onChange={(e) => setForm({ ...form, cash_contact_batch: e.target.value })} />
            </div>
            <div>
              <Label>মোবাইল</Label>
              <Input value={form.cash_contact_mobile} onChange={(e) => setForm({ ...form, cash_contact_mobile: e.target.value })} />
            </div>
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full gradient-emerald text-primary-foreground">
            <Save size={16} /> {saving ? "সেভ হচ্ছে..." : "সেভ করুন"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
