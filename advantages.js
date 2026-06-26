/**
 * RRP HUB DE CARREIRAS - APP DE MÓDULOS DE VANTAGENS VISUAIS
 * Insere dinamicamente os textos de benefício de conversão rápida sob os preços.
 */

const PLAN_BENEFITS_DATA = {
    "socio": "🥇 <b>Vantagem Exclusiva:</b> Edições 100% ilimitadas para você mudar o foco do currículo quando quiser, acesso direto à nossa comunidade de networking e suporte prioritário do Rafael.",
    "simples": "✓ <b>Vantagem Básica:</b> Layout limpo, objetivo e padronizado industrialmente. Ideal para inserções rápidas no mercado de trabalho e agências de emprego.",
    "app": "⚡ <b>Vantagem Tech:</b> Mapeamento avançado com tags de programação específicas para passar com facilidade pelos robôs e softwares de recrutamento de tecnologia.",
    "expresso": "🤖 <b>Vantagem Premium IA:</b> Arquitetura visual avançada gerada por algoritmos neurais para posições altamente competitivas e de liderança sênior."
};

document.addEventListener("DOMContentLoaded", () => {
    injectAdvantagesUnderPrices();
});

function injectAdvantagesUnderPrices() {
    // 1. Injeção no Plano Sócio
    const socioPriceBox = document.querySelector(".socio-card .plan-price");
    if (socioPriceBox) {
        const advBox = document.createElement("div");
        advBox.className = "plan-badge-advantages";
        advBox.innerHTML = PLAN_BENEFITS_DATA.socio;
        socioPriceBox.parentNode.insertBefore(advBox, socioPriceBox.nextSibling);
    }

    // 2. Injeção nos demais planos do catálogo
    const allPlanBoxes = document.querySelectorAll(".plan-box");
    allPlanBoxes.forEach(box => {
        const priceElement = box.querySelector(".plan-price");
        const planTitle = box.querySelector(".plan-name").innerText.toLowerCase();

        if (priceElement && !box.classList.contains("socio-card")) {
            const advBox = document.createElement("div");
            advBox.className = "plan-badge-advantages";

            if (planTitle.includes("simples")) {
                advBox.innerHTML = PLAN_BENEFITS_DATA.simples;
            } else if (planTitle.includes("app")) {
                advBox.innerHTML = PLAN_BENEFITS_DATA.app;
            } else if (planTitle.includes("expresso")) {
                advBox.innerHTML = PLAN_BENEFITS_DATA.expresso;
            }

            priceElement.parentNode.insertBefore(advBox, priceElement.nextSibling);
        }
    });
}
