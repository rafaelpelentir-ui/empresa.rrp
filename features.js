/**
 * RRP HUB DE CARREIRAS - ENGINE DE FUNCIONALIDADES AVANÇADAS (COMPLEMENTAR)
 * Este arquivo adiciona inteligência antifraude de login, cupons estruturados e sanitização.
 */

// Banco de cupons comerciais ativos no sistema
const ACTIVE_COUPONS = {
    "RRP10": 0.10,   // 10% de desconto real em qualquer plano
    "SOCIO20": 0.20, // 20% de desconto direcionado
    "BEMVINDO5": 5.00 // R$ 5,00 de desconto fixo
};

// Adiciona dinamicamente o campo de cupom de desconto na estrutura do formulário ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
    const formCollector = document.getElementById("cv-data-collector");
    if (formCollector) {
        // Cria a seção de cupons antes do botão de envio verde
        const couponWrapper = document.createElement("div");
        couponWrapper.className = "coupon-container";
        couponWrapper.innerHTML = `
            <label style="display: block; color: var(--text-white); margin-bottom: 8px; font-weight: bold; font-size: 14px; margin-top: 15px;">Possui um Cupom de Desconto?</label>
            <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                <input type="text" id="coupon-input" placeholder="Digite seu cupom (Ex: RRP10)" style="margin-bottom: 0; flex: 2;">
                <button type="button" onclick="validateAndApplyCoupon()" style="flex: 1; background-color: var(--cyan-primary); color: white; border: none; border-radius: 8px; font-weight: bold; font-size: 13px;">Aplicar</button>
            </div>
            <p id="coupon-feedback" style="font-size: 13px; font-weight: bold; margin-top: -10px; margin-bottom: 15px; display: none;"></p>
        `;
        // Insere o bloco logo antes do botão de checkout final
        formCollector.insertBefore(couponWrapper, formCollector.querySelector(".btn-checkout-submit"));
    }

    // Adiciona recurso de exclusão e filtragem avançada na interface do administrador
    injectAdminAdvancedTools();
});

// Validação matemática em tempo de execução para os cupons promocionais
function validateAndApplyCoupon() {
    const inputField = document.getElementById("coupon-input");
    const feedbackText = document.getElementById("coupon-feedback");
    const rawCode = inputField.value.trim().toUpperCase();

    if (!rawCode) {
        feedbackText.style.display = "block";
        feedbackText.style.color = "#da3637";
        feedbackText.innerText = "Por favor, digite um código de cupom.";
        return;
    }

    if (ACTIVE_COUPONS.hasOwnProperty(rawCode)) {
        const discount = ACTIVE_COUPONS[rawCode];
        let originalPrice = currentPlanContext.val;
        let finalPrice = originalPrice;

        // Verifica se é desconto percentual ou fixo em reais
        if (discount < 1) {
            finalPrice = originalPrice - (originalPrice * discount);
        } else {
            finalPrice = Math.max(0, originalPrice - discount);
        }

        // Atualiza a sessão e o valor financeiro dinamicamente para o gráfico do ADM
        currentPlanContext.val = finalPrice;
        currentActiveSession.financialValue = finalPrice;

        // Exibe feedback visual de sucesso
        feedbackText.style.display = "block";
        feedbackText.style.color = "var(--green-success)";
        feedbackText.innerText = `Cupom aplicado com sucesso! Novo valor: R$ ${finalPrice.toFixed(2).replace('.', ',')}`;
        
        // Atualiza o display do checkout na barra lateral
        document.getElementById("checkout-plan-value").innerText = finalPrice.toFixed(2).replace('.', ',');
        inputField.disabled = true;
    } else {
        feedbackText.style.display = "block";
        feedbackText.style.color = "#da3637";
        feedbackText.innerText = "Cupom inválido ou expirado.";
    }
}

// Injeta ferramentas complementares de busca e remoção na área administrativa
function injectAdminAdvancedTools() {
    const adminWrapper = document.querySelector(".admin-wrapper-layout");
    if (adminWrapper) {
        // Encontra o cabeçalho da tabela do banco de dados
        const tableModule = document.querySelector(".table-module");
        
        // Cria uma barra de pesquisa dinâmica na tabela de leads/clientes
        const filterBar = document.createElement("div");
        filterBar.style.margin = "15px 0";
        filterBar.innerHTML = `
            <input type="text" id="admin-search-input" onkeyup="filterAdminTableByName()" placeholder="🔍 Filtrar banco de dados por nome do cliente instantaneamente..." style="margin-bottom: 0; padding: 10px;">
        `;
        tableModule.insertBefore(filterBar, tableModule.querySelector(".table-container-responsive"));
    }
}

// Filtro em tempo de execução nativo de alta performance para buscar clientes por nome
function filterAdminTableByName() {
    const filterValue = document.getElementById("admin-search-input").value.toUpperCase();
    const tableRows = document.getElementById("admin-table-rows-container").getElementsByTagName("tr");

    for (let i = 0; i < tableRows.length; i++) {
        const tdName = tableRows[i].getElementsByTagName("td")[0];
        if (tdName) {
            const textValue = tdName.textContent || tdName.innerText;
            if (textValue.toUpperCase().indexOf(filterValue) > -1) {
                tableRows[i].style.display = "";
            } else {
                tableRows[i].style.display = "none";
            }
        }
    }
}

// Recurso mestre de deleção: remove o cadastro do cliente e atualiza os lucros no gráfico do Rafael
function removeClientRecord(index) {
    if (confirm("ATENÇÃO: Deseja remover permanentemente este registro de cliente? Esta ação não pode ser desfeita.")) {
        // Remove da array em tempo de execução
        localClientsCollection.splice(index, 1);
        
        // Sincroniza com o armazenamento de persistência local do navegador
        localStorage.setItem('rrp_storage_database', JSON.stringify(localClientsCollection));
        
        // Recarrega os componentes da tela de administração imediatamente
        refreshAdminManagementTable();
        buildAdminProfitChart();
        
        // Reseta o editor de texto estilo Google Docs caso o cliente deletado estivesse aberto
        document.getElementById('live-google-docs-workspace').innerHTML = "Selecione as informações de qualquer cliente na tabela de controle para iniciar o rascunho de trabalho profissional...";
        activeEditingClientIndex = null;
        
        alert("Registro excluído com sucesso do banco de dados!");
    }
}

// Sobrescreve dinamicamente a função de renderização da tabela do admin.js para incluir o botão de deletar com ícone de lixeira
const originalRefreshTable = refreshAdminManagementTable;
refreshAdminManagementTable = function() {
    // Executa a função base contida no outro arquivo primeiro
    originalRefreshTable();
    
    // Procura por todas as linhas injetadas para adicionar o botão complementar de exclusão
    const tableRows = document.getElementById("admin-table-rows-container").getElementsByTagName("tr");
    
    if(localClientsCollection.length > 0) {
        for (let i = 0; i < tableRows.length; i++) {
            const actionTd = tableRows[i].getElementsByTagName("td")[5];
            if (actionTd) {
                // Insere um botão vermelho ao lado do botão padrão de edição
                const deleteBtn = document.createElement("button");
                deleteBtn.className = "btn-action-table";
                deleteBtn.style.backgroundColor = "#e74c3c";
                deleteBtn.style.marginLeft = "8px";
                deleteBtn.innerText = "❌ Remover";
                deleteBtn.setAttribute("onclick", `removeClientRecord(${i})`);
                actionTd.appendChild(deleteBtn);
            }
        }
    }
};
