import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, ArrowRight } from "lucide-react";
import type { RegistrationData } from "@/pages/Index";

interface Props {
  data: RegistrationData;
  updateData: (d: Partial<RegistrationData>) => void;
  onNext: () => void;
}

export default function StepPersonalInfo({ data, updateData, onNext }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!data.name.trim()) e.name = "নাম দিন";
    if (!data.batch.trim()) e.batch = "ব্যাচ সিলেক্ট করুন";
    if (!data.passing_year.trim()) e.passing_year = "বছর দিন";
    if (!data.mobile.trim()) e.mobile = "মোবাইল নম্বর দিন";
    else if (!/^01[3-9]\d{8}$/.test(data.mobile.trim()))
      e.mobile = "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)";
    if (!data.email.trim()) e.email = "ইমেইল দিন";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
      e.email = "সঠিক ইমেইল দিন";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (validate()) onNext();
  };

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <User className="text-primary" size={20} />
          ব্যক্তিগত তথ্য
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="name">পূর্ণ নাম *</Label>
          <Input
            id="name"
            placeholder="আপনার পূর্ণ নাম"
            value={data.name}
            onChange={(e) => updateData({ name: e.target.value })}
            className={errors.name ? "border-destructive" : ""}
          />
          {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>ব্যাচ *</Label>
            <Select value={data.batch} onValueChange={(v) => updateData({ batch: v })}>
              <SelectTrigger className={errors.batch ? "border-destructive" : ""}>
                <SelectValue placeholder="সিলেক্ট করুন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PSC">PSC</SelectItem>
                <SelectItem value="JSC">JSC</SelectItem>
                <SelectItem value="SSC">SSC</SelectItem>
              </SelectContent>
            </Select>
            {errors.batch && <p className="text-destructive text-xs mt-1">{errors.batch}</p>}
          </div>
          <div>
            <Label htmlFor="passing_year">বছর *</Label>
            <Input
              id="passing_year"
              placeholder="যেমন: ২০২২"
              value={data.passing_year}
              onChange={(e) => updateData({ passing_year: e.target.value })}
              className={errors.passing_year ? "border-destructive" : ""}
            />
            {errors.passing_year && <p className="text-destructive text-xs mt-1">{errors.passing_year}</p>}
          </div>
        </div>

        <div>
          <Label htmlFor="mobile">মোবাইল নম্বর *</Label>
          <Input
            id="mobile"
            placeholder="01XXXXXXXXX"
            value={data.mobile}
            onChange={(e) => updateData({ mobile: e.target.value })}
            className={errors.mobile ? "border-destructive" : ""}
          />
          {errors.mobile && <p className="text-destructive text-xs mt-1">{errors.mobile}</p>}
        </div>

        <div>
          <Label htmlFor="email">ইমেইল *</Label>
          <Input
            id="email"
            type="email"
            placeholder="your@email.com"
            value={data.email}
            onChange={(e) => updateData({ email: e.target.value })}
            className={errors.email ? "border-destructive" : ""}
          />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
        </div>

        <Button onClick={handleNext} className="w-full gradient-emerald text-primary-foreground hover:opacity-90">
          পরবর্তী ধাপ <ArrowRight size={16} />
        </Button>
      </CardContent>
    </Card>
  );
}
