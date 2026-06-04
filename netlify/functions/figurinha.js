const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function json(statusCode, body) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(body)
  };
}

function safeText(value, maxLength = 120) {
  return String(value || "")
    .replace(/[<>"'&]/g, "")
    .trim()
    .slice(0, maxLength);
}

function buildPrompt(data) {
  const nome = safeText(data.nome, 50);
  const clube = safeText(data.clube, 60);
  const idade = safeText(data.idade, 12);
  const peso = safeText(data.peso, 8);
  const altura = safeText(data.altura, 8);

  return [
    "Crie uma figurinha vertical de album da Copa do Mundo 2026, estilo colecionavel premium.",
    "Use a foto enviada como principal referencia do rosto da crianca, mantendo uma aparencia natural, alegre e familiar.",
    `O personagem deve usar uniforme de futebol amarelo e verde inspirado no Brasil, com detalhes personalizados do clube ${clube}.`,
    `Inclua os dados no layout da figurinha: nome ${nome}, idade ${idade} anos, peso ${peso} kg, altura ${altura} cm.`,
    "Composicao vertical 2:3, fundo azul esverdeado com numero 26 grande, visual esportivo, brilhante, nitido, pronto para album.",
    "Nao inclua marca d'agua. Nao inclua logos oficiais de marcas comerciais."
  ].join(" ");
}

function getImageBase64FromDataUrl(dataUrl) {
  const value = String(dataUrl || "");
  const match = value.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/);
  return match ? match[1] : "";
}

exports.handler = async function handler(event) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers, body: "" };

  if (event.httpMethod !== "POST") {
    return json(405, { error: "Metodo nao permitido" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return json(500, { error: "Configure OPENAI_API_KEY nas variaveis de ambiente da Netlify." });
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const fotoDataUrl = body.fotoDataUrl || body.foto || "";
    const imageBase64 = getImageBase64FromDataUrl(fotoDataUrl);

    if (!imageBase64) {
      return json(400, { error: "Envie uma foto valida em base64." });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5",
        input: [{
          role: "user",
          content: [
            { type: "input_text", text: buildPrompt(body) },
            { type: "input_image", image_url: `data:image/jpeg;base64,${imageBase64}` }
          ]
        }],
        tools: [{
          type: "image_generation",
          size: "1024x1536",
          quality: "medium"
        }]
      })
    });

    const result = await response.json();

    if (!response.ok) {
      return json(response.status, {
        error: result && result.error && result.error.message ? result.error.message : "Falha ao gerar imagem."
      });
    }

    const imageCall = (result.output || []).find((item) => item.type === "image_generation_call");
    const generated = imageCall && imageCall.result;

    if (!generated) {
      return json(502, { error: "A OpenAI nao retornou uma imagem." });
    }

    return json(200, {
      imageBase64: generated,
      mimeType: "image/png",
      stickerId: `fig_${Date.now()}`
    });
  } catch (error) {
    return json(500, { error: error.message || "Erro interno ao gerar figurinha." });
  }
};
