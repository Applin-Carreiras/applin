import Script from "next/script";

export default function TypebotBubble() {
  const isEnabled = process.env.NEXT_PUBLIC_TYPEBOT_ENABLED === "true";
  const typebotSlug = process.env.NEXT_PUBLIC_TYPEBOT_SLUG || "qualificacao-teste";

  // Feature Flag: enquanto desativado, não renderiza nada e zero scripts são baixados
  if (!isEnabled) {
    return null;
  }

  return (
    <Script
      id="typebot-bubble-init"
      type="module"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          import Typebot from 'https://cdn.jsdelivr.net/npm/@typebot.io/js@0.3/dist/web.js';
          Typebot.initBubble({
            typebot: ${JSON.stringify(typebotSlug)},
            previewMessage: {
              message: "Olá! Quer fazer um diagnóstico rápido de currículo?",
              autoShowDelay: 2000,
            },
            theme: {
              button: {
                backgroundColor: "#0f172a",
              },
            },
          });
        `,
      }}
    />
  );
}
