function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const botToken = process.env.BOT_TOKEN;
  const chatId = process.env.CHAT_ID;

  if (!botToken || !chatId) {
    return res.status(500).json({
      ok: false,
      error: "Server konfiguratsiyasi to'liq emas (BOT_TOKEN yoki CHAT_ID yo'q)."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const {
      recipientName = "Mehmon",
      date,
      time,
      food,
      dessert,
      extras = [],
      note = ""
    } = body;

    if (!date || !time || !food || !dessert) {
      return res.status(400).json({
        ok: false,
        error: "Majburiy maydonlar to'ldirilmagan."
      });
    }

    const extrasList = Array.isArray(extras) && extras.length > 0
      ? extras.map(escapeHtml).join(", ")
      : "Tanlanmadi";

    const lines = [
      `💌 <b>Yangi uchrashuv javobi!</b>`,
      ``,
      `👩 <b>Kimdan:</b> ${escapeHtml(recipientName)}`,
      `📅 <b>Sana:</b> ${escapeHtml(date)}`,
      `⏰ <b>Soat:</b> ${escapeHtml(time)}`,
      `🍽️ <b>Taom:</b> ${escapeHtml(food)}`,
      `🍰 <b>Shirinlik:</b> ${escapeHtml(dessert)}`,
      `🎁 <b>Qo'shimcha:</b> ${extrasList}`
    ];

    if (note && String(note).trim()) {
      lines.push(`📝 <b>Izoh:</b> ${escapeHtml(String(note).trim())}`);
    }

    const tgResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "HTML"
      })
    });

    const tgData = await tgResponse.json().catch(() => ({}));

    if (!tgResponse.ok || !tgData.ok) {
      return res.status(502).json({
        ok: false,
        error: "Telegramga yuborishda xatolik yuz berdi."
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: "Kutilmagan server xatoligi."
    });
  }
};
