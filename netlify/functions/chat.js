exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };

  const { message, style, lang } = JSON.parse(event.body || "{}");
  if (!message || message.length > 2000) {
    return { statusCode: 400, body: JSON.stringify({ reply: "Pesan tidak valid." }) };
  }

  const langName = { id: "Bahasa Indonesia", ms: "Bahasa Melayu", en: "English" }[lang] || "Bahasa Indonesia";
  const styleText = {
    simple: "Jawab singkat dan langsung ke inti.",
    detail: "Jawab dengan penjelasan yang lengkap dan jelas.",
    rinci: "Jawab secara terstruktur dengan poin-poin atau langkah-langkah yang rinci.",
  }[style] || "";

  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free",
      max_tokens: 4000,
      messages: [
        { role: "system", content: `Kamu adalah ZhenX.AI. Jawab dalam ${langName}. ${styleText}` },
        { role: "user", content: message },
      ],
    }),
  });

  const data = await r.json();
  const reply = data.choices?.[0]?.message?.content || "DEBUG: " + JSON.stringify(data).slice(0, 400);
  return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reply }) };
};
