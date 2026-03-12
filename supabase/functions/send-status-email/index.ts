import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { registrationId, status } = await req.json();

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: registration, error } = await supabaseAdmin
      .from("registrations")
      .select("*")
      .eq("id", registrationId)
      .single();

    if (error || !registration) {
      return new Response(JSON.stringify({ error: "Registration not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isApproved = status === "approved";
    const subject = isApproved
      ? "✅ রেজিস্ট্রেশন অ্যাপ্রুভড — স্কুল ইফতার মাহফিল"
      : "❌ রেজিস্ট্রেশন ডিক্লাইনড — স্কুল ইফতার মাহফিল";

    const statusBadge = isApproved
      ? '<span style="background: linear-gradient(135deg, #1a3a2a, #2d5a3f); color: #d4a843; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 600;">✅ অ্যাপ্রুভড</span>'
      : '<span style="background: #fde8e8; color: #c0392b; padding: 4px 14px; border-radius: 20px; font-size: 13px; font-weight: 600;">❌ ডিক্লাইনড</span>';

    const messageText = isApproved
      ? "আপনার রেজিস্ট্রেশন সফলভাবে অ্যাপ্রুভ হয়েছে! ইফতার মাহফিলে আপনাকে স্বাগতম। 🎉"
      : "দুঃখিত, আপনার রেজিস্ট্রেশন ডিক্লাইন করা হয়েছে। কোনো সমস্যা থাকলে অনুগ্রহ করে আয়োজকদের সাথে যোগাযোগ করুন।";

    const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #1a3a2a, #2d5a3f); padding: 30px 20px; border-radius: 16px 16px 0 0; text-align: center;">
        <div style="font-size: 40px; margin-bottom: 8px;">🌙</div>
        <h1 style="color: #d4a843; margin: 0; font-size: 22px;">স্কুল ইফতার মাহফিল</h1>
        <p style="color: rgba(212,168,67,0.7); margin: 5px 0 0; font-size: 13px;">রেজিস্ট্রেশন আপডেট</p>
      </div>
      <div style="background: #f8f5ef; padding: 25px 20px; border-radius: 0 0 16px 16px;">
        <h2 style="color: #1a3a2a; margin: 0 0 12px; font-size: 18px;">সালামু আলাইকুম, ${registration.name}!</h2>
        <p style="color: #555; font-size: 14px; line-height: 1.6;">${messageText}</p>
        
        <div style="background: white; padding: 16px; border-radius: 12px; margin: 16px 0; border: 1px solid #e8e0d0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #888; font-size: 13px;">নাম</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #1a3a2a; font-size: 13px;">${registration.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #888; font-size: 13px;">ব্যাচ</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #1a3a2a; font-size: 13px;">${registration.batch}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #888; font-size: 13px;">পেমেন্ট</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600; color: #1a3a2a; font-size: 13px;">৳${registration.amount}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #888; font-size: 13px;">স্ট্যাটাস</td>
              <td style="padding: 8px 0; text-align: right;">${statusBadge}</td>
            </tr>
          </table>
        </div>

        ${isApproved ? '<div style="text-align: center; margin: 20px 0;"><div style="display: inline-block; background: linear-gradient(135deg, #d4a843, #b8922e); color: #1a3a2a; padding: 10px 28px; border-radius: 25px; font-weight: 700; font-size: 14px;">🎉 ইফতারে স্বাগতম!</div></div>' : ''}

        <p style="color: #888; font-size: 12px; text-align: center; margin-top: 20px;">
          এই ইমেইলটি স্বয়ংক্রিয়ভাবে পাঠানো হয়েছে।
        </p>
      </div>
    </div>`;

    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: Deno.env.get("RESEND_FROM_EMAIL") || "onboarding@resend.dev",
        to: [registration.email],
        subject,
        html,
      }),
    });

    const emailData = await emailRes.json();

    return new Response(JSON.stringify({ success: true, emailData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
