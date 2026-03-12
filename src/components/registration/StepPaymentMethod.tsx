import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Banknote, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import type { RegistrationData } from "@/pages/Index";

interface Props {
  data: RegistrationData;
  updateData: (d: Partial<RegistrationData>) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepPaymentMethod({ data, updateData, onNext, onBack }: Props) {
  const { data: settings } = useSettings();

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">পেমেন্ট পদ্ধতি নির্বাচন</CardTitle>
        {settings && (
          <p className="text-sm text-muted-foreground">
            টিকিটের মূল্য: <span className="font-bold text-accent">৳{settings.ticket_price}</span>
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Online Payment Card */}
        <button
          onClick={() => updateData({ payment_method: "online" })}
          className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
            data.payment_method === "online"
              ? "border-primary bg-primary/5 shadow-md"
              : "border-border hover:border-primary/40"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-full ${data.payment_method === "online" ? "gradient-emerald" : "bg-muted"}`}>
              <CreditCard size={20} className={data.payment_method === "online" ? "text-primary-foreground" : "text-muted-foreground"} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">অনলাইন পেমেন্ট</h3>
                {data.payment_method === "online" && <Check size={18} className="text-primary" />}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                বিকাশ / নগদ দিয়ে পেমেন্ট করুন
              </p>
            </div>
          </div>
        </button>

        {/* Cash Payment Card */}
        <button
          onClick={() => updateData({ payment_method: "cash" })}
          className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
            data.payment_method === "cash"
              ? "border-primary bg-primary/5 shadow-md"
              : "border-border hover:border-primary/40"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-full ${data.payment_method === "cash" ? "gradient-emerald" : "bg-muted"}`}>
              <Banknote size={20} className={data.payment_method === "cash" ? "text-primary-foreground" : "text-muted-foreground"} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">ক্যাশ পেমেন্ট</h3>
                {data.payment_method === "cash" && <Check size={18} className="text-primary" />}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                দায়িত্বপ্রাপ্ত ব্যক্তির কাছে সরাসরি জমা দিন
              </p>
            </div>
          </div>
        </button>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" onClick={onBack} className="flex-1">
            <ArrowLeft size={16} /> পেছনে
          </Button>
          <Button onClick={onNext} className="flex-1 gradient-emerald text-primary-foreground hover:opacity-90">
            পরবর্তী <ArrowRight size={16} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
