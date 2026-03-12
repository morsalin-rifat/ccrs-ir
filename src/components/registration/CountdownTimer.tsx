import { useState, useEffect } from "react";
import { CalendarDays, Clock } from "lucide-react";

interface Props {
  eventDate: string;
}

export default function CountdownTimer({ eventDate }: Props) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const calc = () => {
      const diff = new Date(eventDate).getTime() - Date.now();
      if (diff <= 0) { setExpired(true); return; }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [eventDate]);

  if (expired) return null;

  const items = [
    { label: "দিন", value: timeLeft.days },
    { label: "ঘণ্টা", value: timeLeft.hours },
    { label: "মিনিট", value: timeLeft.minutes },
    { label: "সেকেন্ড", value: timeLeft.seconds },
  ];

  return (
    <div className="max-w-lg mx-auto px-4 mt-4">
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <div className="flex items-center gap-2 justify-center mb-3">
          <CalendarDays size={16} className="text-accent" />
          <span className="text-xs font-medium text-muted-foreground">ইভেন্ট শুরু হতে বাকি</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {items.map((item) => (
            <div key={item.label} className="text-center">
              <div className="gradient-emerald text-primary-foreground text-xl font-bold rounded-lg py-2">
                {String(item.value).padStart(2, "0")}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
