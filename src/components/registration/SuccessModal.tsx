import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Moon } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  open: boolean;
  onClose: () => void;
  paymentMethod: "online" | "cash";
}

export default function SuccessModal({ open, onClose, paymentMethod }: Props) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="flex flex-col items-center py-4"
        >
          <div className="relative mb-4">
            <div className="w-20 h-20 rounded-full gradient-emerald flex items-center justify-center">
              <CheckCircle2 className="text-primary-foreground" size={40} />
            </div>
            <Moon className="absolute -top-2 -right-2 text-accent" size={24} />
          </div>

          <h2 className="text-xl font-bold mb-2">জাযাকাল্লাহু খাইরান!</h2>
          <p className="text-muted-foreground text-sm mb-4">
            {paymentMethod === "online"
              ? "আপনার রেজিস্ট্রেশন সফলভাবে জমা হয়েছে। অ্যাডমিন যাচাই করার পর আপনাকে ইমেইলে জানানো হবে।"
              : "আপনার রেজিস্ট্রেশন অনুরোধ গ্রহণ করা হয়েছে। দায়িত্বপ্রাপ্ত ব্যক্তির কাছে টাকা জমা দিন, অ্যাডমিন অ্যাপ্রুভ করার পর কনফার্মেশন ইমেইল পাবেন।"}
          </p>

          <Button onClick={onClose} className="gradient-gold text-accent-foreground hover:opacity-90">
            ঠিক আছে
          </Button>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
