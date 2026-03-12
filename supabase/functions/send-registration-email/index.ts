import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, batch, payment_method, amount } = await req.json();

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff;">
      <div style="background: linear-gradient(135deg, #1a3a2a, #2d5a3f); padding: 30px 20px; border-radius: 16px 16px 0 0; text-align: center;">
        <div style="font-size: 40px; margin-bottom: 8px;">🌙</div>
        <h1 style="color: #d4a843; margin: 0; font-size: 22px;">স্কুল ইফতার মাহফিল</h1>
        <p style="color: rgba(212,168,67,0.7); margin: 5px 0 0; font-size: 13px;">রেজিস্ট্রেশন কনফার্মেশন</p>
      </div>
      <div style="background: #f8f5ef; padding: 25px 20px; border-radius: 0 0 16px 16px;">
        <h2 style="color: #1a3a2a; margin: 0 0 12px; font-size: 18px;">সালামু আলাইকুম, ${name}! 👋</h2>
        <p style="color: #555; font-size: 14px; line-height: 1.6;">আপনার রেজিস্ট্রেশন সফলভাবে গ্রহণ করা হয়েছে। অ্যাডমিন যাচাই করার পর আপনাকে ইমেইলে জানানো হবে।</p>
        
        <div style="background: white; padding: 16px; border-radius: 12px; margin: 16px 0; border: 1px solid #e8e0d0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 6px 0; color: #888; font-size: 13px;">নাম</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1a3a2a; font-size: 13px;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #888; font-size: 13px;">ব্যাচ</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1a3a2a; font-size: 13px;">${batch}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #888; font-size: 13px;">পেমেন্ট</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #1a3a2a; font-size: 13px;">${payment_method === 'online' ? 'অনলাইন' : 'ক্যাশ'} — ৳${amount}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #888; font-size: 13px;">স্ট্যাটাস</td>
              <td style="padding: 6px 0; text-align: right; font-size: 13px;">
                <span style="background: #fff3cd; color: #856404; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;">⏳ পেন্ডিং</span>
              </td>
            </tr>
          </table>
        </div>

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
        to: [email],
        subject: "🌙 রেজিস্ট্রেশন গ্রহণ করা হয়েছে — স্কুল ইফতার মাহফিল",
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
