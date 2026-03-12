import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Star, CalendarDays } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import StepPersonalInfo from "@/components/registration/StepPersonalInfo";
import StepPaymentMethod from "@/components/registration/StepPaymentMethod";
import StepOnlinePayment from "@/components/registration/StepOnlinePayment";
import StepCashPayment from "@/components/registration/StepCashPayment";
import SuccessModal from "@/components/registration/SuccessModal";
import CountdownTimer from "@/components/registration/CountdownTimer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type RegistrationData = {
  name: string;
  batch: string;
  passing_year: string;
  mobile: string;
  email: string;
  payment_method: "online" | "cash";
  transaction_id: string;
  sender_number: string;
  reference_id: string;
  cash_collector_name: string;
  cash_collector_batch: string;
  contact_number: string;
  amount: number;
};

const initialData: RegistrationData = {
  name: "",
  batch: "",
  passing_year: "",
  mobile: "",
  email: "",
  payment_method: "online",
  transaction_id: "",
  sender_number: "",
  reference_id: "",
  cash_collector_name: "",
  cash_collector_batch: "",
  contact_number: "",
  amount: 0,
};

const Index = () => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<RegistrationData>(initialData);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { data: settings } = useSettings();
  const { toast } = useToast();

  const updateData = (partial: Partial<RegistrationData>) => {
    setData((prev) => ({ ...prev, ...partial }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const amount = settings?.ticket_price ?? 0;
      const insertData: any = {
        name: data.name.trim(),
        batch: data.batch.trim(),
        passing_year: data.passing_year.trim() || null,
        mobile: data.mobile.trim(),
        email: data.email.trim(),
        payment_method: data.payment_method,
        amount,
      };

      if (data.payment_method === "online") {
        insertData.transaction_id = data.transaction_id.trim();
        insertData.sender_number = data.sender_number.trim();
        insertData.reference_id = data.reference_id?.trim() || null;
      } else {
        insertData.cash_collector_name = data.cash_collector_name?.trim() || null;
        insertData.cash_collector_batch = data.cash_collector_batch?.trim() || null;
        insertData.contact_number = data.contact_number?.trim() || null;
      }

      const { error } = await supabase.from("registrations").insert(insertData);

      if (error) {
        if (error.message?.includes("idx_unique_transaction_id")) {
          toast({
            title: "ত্রুটি!",
            description: "এই Transaction ID আগেই ব্যবহৃত হয়েছে। অনুগ্রহ করে সঠিক Transaction ID দিন।",
            variant: "destructive",
          });
        } else {
          toast({
            title: "ত্রুটি!",
            description: "রেজিস্ট্রেশন সম্পন্ন হয়নি। আবার চেষ্টা করুন।",
            variant: "destructive",
          });
        }
        return;
      }

      // Send confirmation email
      try {
        await supabase.functions.invoke("send-registration-email", {
          body: {
            name: data.name.trim(),
            email: data.email.trim(),
            batch: data.batch.trim(),
            payment_method: data.payment_method,
            amount,
          },
        });
      } catch {
        // Email failure shouldn't block registration
      }

      setShowSuccess(true);
    } catch {
      toast({
        title: "ত্রুটি!",
        description: "কিছু একটা সমস্যা হয়েছে।",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <StepPersonalInfo data={data} updateData={updateData} onNext={() => setStep(2)} />;
      case 2:
        return <StepPaymentMethod data={data} updateData={updateData} onNext={() => setStep(3)} onBack={() => setStep(1)} />;
      case 3:
        return data.payment_method === "online" ? (
          <StepOnlinePayment data={data} updateData={updateData} settings={settings} onBack={() => setStep(2)} onSubmit={handleSubmit} submitting={submitting} />
        ) : (
          <StepCashPayment data={data} updateData={updateData} settings={settings} onBack={() => setStep(2)} onSubmit={handleSubmit} submitting={submitting} />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen islamic-pattern relative overflow-hidden">
      {/* Header */}
      <div className="gradient-emerald py-8 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="absolute text-gold-light animate-pulse" style={{ top: `${20 + Math.random() * 60}%`, left: `${10 + i * 20}%`, animationDelay: `${i * 0.5}s` }} size={16} />
          ))}
        </div>
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
          <Moon className="mx-auto mb-3 text-primary-foreground" size={40} />
          <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground font-display">
            {settings?.event_name || "স্কুল ইফতার মাহফিল"}
          </h1>
          <p className="text-primary-foreground/80 mt-2 text-sm">রেজিস্ট্রেশন ফর্ম</p>
        </motion.div>
      </div>

      {/* Countdown */}
      {settings?.event_date && <CountdownTimer eventDate={settings.event_date} />}

      {/* Progress */}
      <div className="max-w-lg mx-auto px-4 mt-6">
        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex-1">
              <div className={`h-2 rounded-full transition-all duration-500 ${s <= step ? "gradient-gold" : "bg-muted"}`} />
              <p className="text-xs text-muted-foreground mt-1 text-center">
                {s === 1 ? "তথ্য" : s === 2 ? "পেমেন্ট" : "জমা"}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="max-w-lg mx-auto px-4 pb-12">
        <AnimatePresence mode="wait">
          <motion.div key={step + data.payment_method} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -50, opacity: 0 }} transition={{ duration: 0.3 }}>
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>

      <SuccessModal
        open={showSuccess}
        onClose={() => { setShowSuccess(false); setData(initialData); setStep(1); }}
        paymentMethod={data.payment_method}
      />
    </div>
  );
};

export default Index;
