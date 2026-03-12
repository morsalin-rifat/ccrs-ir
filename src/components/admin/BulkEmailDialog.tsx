import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Send, Mail } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function BulkEmailDialog({ open, onClose }: Props) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      toast({ title: "ত্রুটি!", description: "সাবজেক্ট ও মেসেজ দিন।", variant: "destructive" });
      return;
    }

    setSending(true);
    try {
      const { error } = await supabase.functions.invoke("send-bulk-email", {
        body: { subject, message },
      });

      if (error) throw error;

      toast({ title: "সফল!", description: "ইমেইল পাঠানো হচ্ছে।" });
      setSubject("");
      setMessage("");
      onClose();
    } catch {
      toast({ title: "ত্রুটি!", description: "ইমেইল পাঠানো যায়নি।", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail size={18} /> বাল্ক ইমেইল পাঠান
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">সকল অ্যাপ্রুভড অংশগ্রহণকারীদের ইমেইল পাঠান।</p>
        <div className="space-y-4 mt-2">
          <div>
            <Label>সাবজেক্ট</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="ইমেইলের বিষয়" />
          </div>
          <div>
            <Label>মেসেজ</Label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="আপনার বার্তা লিখুন..."
              rows={5}
            />
          </div>
          <Button onClick={handleSend} disabled={sending} className="w-full gradient-gold text-accent-foreground">
            <Send size={16} /> {sending ? "পাঠানো হচ্ছে..." : "ইমেইল পাঠান"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
