// Banco de dados simulado em tempo de execução (reinicia ao atualizar a página)
let clientsDatabase = [];
let currentSessionUser = null;
let currentSelectedPlan = {};

// Gerenciador de Navegação entre Telas
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
    
    // Inicializa o gráfico se entrar na tela do ADM
    if(screenId === 'screen-admin') {
        renderProfitChart();
    }
}

// Controle do Modal de Idiomas
function toggleConfigModal() {
    const modal = document.getElementById('config-modal');
    modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
}

// Tela 1: Cadastro de Usuário
function handleRegister(event) {
    event.preventDefault();
    currentSessionUser = {
        name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        pass: document.getElementById('reg-pass').value,
        cvData: '',
        plan: ''
    };
    
    showScreen('screen-catalog');
}

// Tela 2: Autenticação do Administrador
function handleAdminLogin(event) {
    event.preventDefault();
    const passwordInput = document.getElementById('adm-pass').value;
    
    if (passwordInput === '0608') {
        toggleConfigModal(); // Fecha o modal de config
        document.getElementById('adm-pass').value = ''; // Limpa campo
        updateAdminTable();
        showScreen('screen-admin');
    } else {
        alert('Senha incorreta do Administrador!');
    }
}

// Tela 3: Seleção de Plano do Catálogo
function selectPlan(name, price, description) {
    currentSelectedPlan = { name, price, description };
    
    // Injeta informações dinamicamente no App 2 (Checkout)
    document.getElementById('display-plan-name').innerText = name;
    document.getElementById('display-plan-desc').innerText = description;
    document.getElementById('display-plan-price').innerText = price.toFixed(2).replace('.', ',');
    
    // Limpa estado anterior do redirecionamento
    document.getElementById('support-redirect').classList.add('hidden');
    document.getElementById('cur-area').value = '';
    document.getElementById('cur-exp').value = '';

    showScreen('screen-checkout');
}

// Tela 4: Processamento do Formulário do Currículo
function handleCheckout(event) {
    event.preventDefault();
    
    const area = document.getElementById('cur-area').value;
    const exp = document.getElementById('cur-exp').value;
    
    // Atualiza o objeto do cliente e empurra para a base de dados do ADM
    currentSessionUser.plan = currentSelectedPlan.name;
    currentSessionUser.price = currentSelectedPlan.price;
    currentSessionUser.cvData = `Área: ${area} | Detalhes: ${exp}`;
    
    // Adiciona uma cópia profunda ao banco de dados do ADM
    clientsDatabase.push({...currentSessionUser});
    
    // Exibe a seção de suporte com o redirecionamento
    document.getElementById('support-redirect').classList.remove('hidden');
    
    // Constrói o link direto do WhatsApp personalizado
    const message = encodeURIComponent(`Olá Rafael, acabei de enviar meus dados pelo RRP Hub para o plano ${currentSelectedPlan.name}. Quero gerar meu currículo!`);
    document.getElementById('whatsapp-link').href = `https://whatsapp.com{message}`;
}

// Administração: Atualização da Tabela de Clientes
function updateAdminTable() {
    const tbody = document.getElementById('clients-tbody');
    tbody.innerHTML = '';
    
    if(clientsDatabase.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">Nenhum cliente cadastrado até o momento.</td></tr>`;
        return;
    }

    clientsDatabase.forEach((client, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${client.name}</strong></td>
            <td>${client.email}</td>
            <td><code>${client.pass}</code></td>
            <td><span style="color:var(--accent-blue)">${client.plan}</span></td>
            <td>${client.cvData}</td>
            <td><button style="padding: 5px 10px; font-size:12px;" onclick="loadToEditor(${index})">Trabalhar Documento</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// Carrega os dados do cliente direto no Workspace "Google Docs" do ADM
function loadToEditor(index) {
    const client = clientsDatabase[index];
    const editor = document.getElementById('google-docs-editor');
    
    editor.innerHTML = `
        <h1>CURRÍCULO PROFISSIONAL</h1>
        <hr>
        <p><b>Nome:</b> ${client.name}</p>
        <p><b>Contato:</b> ${client.email}</p>
        <p><b>Plano Contratado:</b> ${client.plan}</p>
        <br>
        <h3>Histórico e Informações Coletadas:</h3>
        <p>${client.cvData}</p>
        <br>
        <p><i>[Comece a editar o layout final corporativo a partir daqui...]</i></p>
    `;
}

// Gráfico de Lucros do ADM usando Chart.js
let profitChartInstance = null;
function renderProfitChart() {
    const ctx = document.getElementById('profitChart').getContext('2d');
    
    // Calcula o total acumulado por plano
    let totalLucro = clientsDatabase.reduce((acc, curr) => acc + (curr.price || 0), 0);
    
    if (profitChartInstance) {
        profitChartInstance.destroy();
    }
    
    profitChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Total Arrecadado (R$)'],
            datasets: [{
                label: 'Lucro Líquido Atual',
                data: [totalLucro],
                backgroundColor: ['#238636'],
                borderColor: ['#58a6ff'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}
