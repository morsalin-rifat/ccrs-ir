import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Users, CheckCircle, Clock, DollarSign, LogOut, Search, Check, X, Moon, Settings, Mail, Download, Eye, FileSpreadsheet,
} from "lucide-react";
import AdminSettings from "@/components/admin/AdminSettings";
import BulkEmailDialog from "@/components/admin/BulkEmailDialog";
import { motion } from "framer-motion";
import { format } from "date-fns";

type StatusFilter = "all" | "pending" | "approved" | "declined";
type PaymentFilter = "all" | "online" | "cash";

export default function AdminDashboard() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [showSettings, setShowSettings] = useState(false);
  const [showBulkEmail, setShowBulkEmail] = useState(false);
  const [selectedReg, setSelectedReg] = useState<any>(null);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate("/admin");
    }
  }, [user, isAdmin, loading, navigate]);

  const { data: registrations = [], isLoading } = useQuery({
    queryKey: ["registrations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: isAdmin,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "approved" | "declined" }) => {
      const { error } = await supabase.from("registrations").update({ status }).eq("id", id);
      if (error) throw error;
      try {
        await supabase.functions.invoke("send-status-email", { body: { registrationId: id, status } });
      } catch {}
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      toast({ title: "সফল!", description: "স্ট্যাটাস আপডেট হয়েছে।" });
    },
    onError: () => {
      toast({ title: "ত্রুটি!", description: "আপডেট ব্যর্থ হয়েছে।", variant: "destructive" });
    },
  });

  const filtered = registrations.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (paymentFilter !== "all" && r.payment_method !== paymentFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return r.name.toLowerCase().includes(q) || r.mobile.includes(q) || r.batch.includes(q) || r.email.toLowerCase().includes(q);
    }
    return true;
  });

  const stats = {
    total: registrations.length,
    approved: registrations.filter((r) => r.status === "approved").length,
    pending: registrations.filter((r) => r.status === "pending").length,
    totalAmount: registrations.filter((r) => r.status === "approved").reduce((sum, r) => sum + Number(r.amount), 0),
  };

  const exportCSV = () => {
    const headers = ["নাম", "ব্যাচ", "বছর", "মোবাইল", "ইমেইল", "পেমেন্ট", "টাকা", "TrxID", "Sender", "Ref ID", "ক্যাশ কালেক্টর", "স্ট্যাটাস", "সাবমিশন টাইম"];
    const rows = filtered.map((r) => [
      r.name, r.batch, r.passing_year || "", r.mobile, r.email,
      r.payment_method === "online" ? "অনলাইন" : "ক্যাশ",
      r.amount, r.transaction_id || "", r.sender_number || "", r.reference_id || "",
      r.cash_collector_name || "",
      r.status === "approved" ? "অ্যাপ্রুভড" : r.status === "declined" ? "ডিক্লাইনড" : "পেন্ডিং",
      format(new Date(r.created_at), "yyyy-MM-dd HH:mm"),
    ]);
    const csvContent = [headers, ...rows].map((row) => row.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations_${format(new Date(), "yyyyMMdd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-emerald px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="text-primary-foreground" size={24} />
            <h1 className="text-lg font-bold text-primary-foreground">অ্যাডমিন ড্যাশবোর্ড</h1>
          </div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" onClick={exportCSV} className="text-primary-foreground hover:bg-primary-foreground/10" title="CSV ডাউনলোড">
              <FileSpreadsheet size={18} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowBulkEmail(true)} className="text-primary-foreground hover:bg-primary-foreground/10">
              <Mail size={18} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)} className="text-primary-foreground hover:bg-primary-foreground/10">
              <Settings size={18} />
            </Button>
            <Button variant="ghost" size="icon" onClick={signOut} className="text-primary-foreground hover:bg-primary-foreground/10">
              <LogOut size={18} />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "মোট রেজিস্ট্রেশন", value: stats.total, icon: Users, color: "text-primary" },
            { label: "অ্যাপ্রুভড", value: stats.approved, icon: CheckCircle, color: "text-emerald-light" },
            { label: "পেন্ডিং", value: stats.pending, icon: Clock, color: "text-accent" },
            { label: "সংগৃহীত (৳)", value: `৳${stats.totalAmount}`, icon: DollarSign, color: "text-gold" },
          ].map((kpi, i) => (
            <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}>
              <Card>
                <CardContent className="p-4">
                  <kpi.icon className={`${kpi.color} mb-1`} size={20} />
                  <p className="text-2xl font-bold">{kpi.value}</p>
                  <p className="text-xs text-muted-foreground">{kpi.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input placeholder="নাম, মোবাইল, ব্যাচ বা ইমেইল দিয়ে খুঁজুন..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-3">
            <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
              <TabsList className="h-8">
                <TabsTrigger value="all" className="text-xs px-3 h-6">সব</TabsTrigger>
                <TabsTrigger value="pending" className="text-xs px-3 h-6">পেন্ডিং</TabsTrigger>
                <TabsTrigger value="approved" className="text-xs px-3 h-6">অ্যাপ্রুভড</TabsTrigger>
                <TabsTrigger value="declined" className="text-xs px-3 h-6">ডিক্লাইনড</TabsTrigger>
              </TabsList>
            </Tabs>
            <Tabs value={paymentFilter} onValueChange={(v) => setPaymentFilter(v as PaymentFilter)}>
              <TabsList className="h-8">
                <TabsTrigger value="all" className="text-xs px-3 h-6">সব পেমেন্ট</TabsTrigger>
                <TabsTrigger value="online" className="text-xs px-3 h-6">অনলাইন</TabsTrigger>
                <TabsTrigger value="cash" className="text-xs px-3 h-6">ক্যাশ</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Data Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>নাম</TableHead>
                    <TableHead>ব্যাচ</TableHead>
                    <TableHead>মোবাইল</TableHead>
                    <TableHead>টাকা</TableHead>
                    <TableHead>টাইপ</TableHead>
                    <TableHead>TrxID / তথ্য</TableHead>
                    <TableHead>সময়</TableHead>
                    <TableHead>স্ট্যাটাস</TableHead>
                    <TableHead>অ্যাকশন</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">লোড হচ্ছে...</TableCell></TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">কোনো রেজিস্ট্রেশন পাওয়া যায়নি</TableCell></TableRow>
                  ) : (
                    filtered.map((r) => (
                      <TableRow key={r.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedReg(r)}>
                        <TableCell className="font-medium">
                          <div>
                            <p>{r.name}</p>
                            <p className="text-xs text-muted-foreground">{r.email}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">{r.batch} {r.passing_year && `'${r.passing_year}`}</TableCell>
                        <TableCell className="font-mono text-xs">{r.mobile}</TableCell>
                        <TableCell className="font-mono text-xs font-bold">৳{r.amount}</TableCell>
                        <TableCell>
                          <Badge variant={r.payment_method === "online" ? "default" : "secondary"}>
                            {r.payment_method === "online" ? "অনলাইন" : "ক্যাশ"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          {r.payment_method === "online" ? (
                            <div><p className="font-mono">{r.transaction_id}</p><p className="text-muted-foreground">{r.sender_number}</p></div>
                          ) : (
                            <div><p>{r.cash_collector_name || "—"}</p><p className="text-muted-foreground">{r.contact_number || "—"}</p></div>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{format(new Date(r.created_at), "dd/MM HH:mm")}</TableCell>
                        <TableCell>
                          <Badge
                            variant={r.status === "approved" ? "default" : r.status === "declined" ? "destructive" : "outline"}
                            className={r.status === "approved" ? "bg-primary" : ""}
                          >
                            {r.status === "pending" ? "পেন্ডিং" : r.status === "approved" ? "অ্যাপ্রুভড" : "ডিক্লাইনড"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {r.status === "pending" && (
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button size="sm" variant="ghost" onClick={() => updateStatus.mutate({ id: r.id, status: "approved" })} className="h-7 px-2 text-primary hover:text-primary">
                                <Check size={14} />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => updateStatus.mutate({ id: r.id, status: "declined" })} className="h-7 px-2 text-destructive hover:text-destructive">
                                <X size={14} />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Detail Modal */}
      <Dialog open={!!selectedReg} onOpenChange={() => setSelectedReg(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>রেজিস্ট্রেশন বিস্তারিত</DialogTitle>
          </DialogHeader>
          {selectedReg && (
            <div className="space-y-3 text-sm">
              {[
                { label: "নাম", value: selectedReg.name },
                { label: "ইমেইল", value: selectedReg.email },
                { label: "মোবাইল", value: selectedReg.mobile },
                { label: "ব্যাচ", value: selectedReg.batch },
                { label: "বছর", value: selectedReg.passing_year || "—" },
                { label: "পেমেন্ট পদ্ধতি", value: selectedReg.payment_method === "online" ? "অনলাইন" : "ক্যাশ" },
                { label: "পরিমাণ", value: `৳${selectedReg.amount}` },
                ...(selectedReg.payment_method === "online" ? [
                  { label: "Transaction ID", value: selectedReg.transaction_id || "—" },
                  { label: "প্রেরকের নম্বর", value: selectedReg.sender_number || "—" },
                  { label: "রেফারেন্স ID", value: selectedReg.reference_id || "—" },
                ] : [
                  { label: "ক্যাশ কালেক্টর", value: selectedReg.cash_collector_name || "—" },
                  { label: "কালেক্টর ব্যাচ", value: selectedReg.cash_collector_batch || "—" },
                  { label: "যোগাযোগ নম্বর", value: selectedReg.contact_number || "—" },
                ]),
                { label: "স্ট্যাটাস", value: selectedReg.status === "approved" ? "✅ অ্যাপ্রুভড" : selectedReg.status === "declined" ? "❌ ডিক্লাইনড" : "⏳ পেন্ডিং" },
                { label: "সাবমিশন টাইম", value: format(new Date(selectedReg.created_at), "dd/MM/yyyy hh:mm:ss a") },
                { label: "আপডেট টাইম", value: format(new Date(selectedReg.updated_at), "dd/MM/yyyy hh:mm:ss a") },
              ].map((item) => (
                <div key={item.label} className="flex justify-between py-1.5 border-b border-border last:border-0">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-medium text-right max-w-[60%] break-all">{item.value}</span>
                </div>
              ))}
              {selectedReg.status === "pending" && (
                <div className="flex gap-2 pt-2">
                  <Button size="sm" onClick={() => { updateStatus.mutate({ id: selectedReg.id, status: "approved" }); setSelectedReg(null); }} className="flex-1 gradient-emerald text-primary-foreground">
                    <Check size={14} /> অ্যাপ্রুভ
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => { updateStatus.mutate({ id: selectedReg.id, status: "declined" }); setSelectedReg(null); }} className="flex-1">
                    <X size={14} /> ডিক্লাইন
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AdminSettings open={showSettings} onClose={() => setShowSettings(false)} />
      <BulkEmailDialog open={showBulkEmail} onClose={() => setShowBulkEmail(false)} />
    </div>
  );
}
