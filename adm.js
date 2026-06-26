let activeEditingClientIndex = null;
let profitChartContextInstance = null;

function refreshAdminManagementTable() {
    const tableBody = document.getElementById('admin-table-rows-container');
    tableBody.innerHTML = '';
    
    if(localClientsCollection.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">Nenhum cliente cadastrado no banco.</td></tr>`;
        return;
    }

    localClientsCollection.forEach((client, pos) => {
        const rowElement = document.createElement('tr');
        rowElement.innerHTML = `
            <td><strong>${client.name}</strong></td>
            <td>${client.email}</td>
            <td><code>${client.pass}</code></td>
            <td><span style="color: var(--cyan-primary); font-weight:bold;">${client.selectedPlan}</span></td>
            <td>${client.historyDetails}</td>
            <td><button class="btn-action-table" onclick="loadClientIntoGoogleDocs(${pos})">Processar</button></td>
        `;
        tableBody.appendChild(rowElement);
    });
}

// FILTRO DE BUSCA POR NOME SOLICITADO
function filterAdminTableByName() {
    const query = document.getElementById('admin-search-input').value.toUpperCase();
    const rows = document.getElementById('admin-table-rows-container').getElementsByTagName('tr');

    for (let i = 0; i < rows.length; i++) {
        const tdName = rows[i].getElementsByTagName('td')[0];
        if (tdName) {
            const txt = tdName.textContent || tdName.innerText;
            rows[i].style.display = (txt.toUpperCase().indexOf(query) > -1) ? "" : "none";
        }
    }
}

function loadClientIntoGoogleDocs(pos) {
    activeEditingClientIndex = pos;
    const client = localClientsCollection[pos];
    const workspace = document.getElementById('live-google-docs-workspace');
    
    if(client.customCompiledHTML) {
        workspace.innerHTML = client.customCompiledHTML;
    } else {
        workspace.innerHTML = `
            <div style="font-family: Arial, sans-serif; color: #111; padding: 15px; background: #fff;">
                <h2>${client.name.toUpperCase()}</h2>
                <p>E-mail: ${client.email} | Plano: ${client.selectedPlan}</p>
                <hr style="margin: 15px 0;">
                <p>${client.historyDetails}</p>
            </div>
        `;
    }
}

function saveActiveWorkspaceContent() {
    if(activeEditingClientIndex === null) return alert("Selecione um cliente.");
    localClientsCollection[activeEditingClientIndex].customCompiledHTML = document.getElementById('live-google-docs-workspace').innerHTML;
    localStorage.setItem('rrp_storage_database', JSON.stringify(localClientsCollection));
    alert("Alterações salvas no perfil do cliente!");
}

function generateProfessionalPDF() {
    if(activeEditingClientIndex === null) return alert("Selecione um cliente.");
    const element = document.getElementById('live-google-docs-workspace');
    const safeName = localClientsCollection[activeEditingClientIndex].name.replace(/\s+/g, '_').toLowerCase();
    html2pdf().set({ margin: 15, filename: `curriculo_${safeName}.pdf`, jsPDF: { format: 'a4' } }).from(element).save();
}

function buildAdminProfitChart() {
    const ctx = document.getElementById('businessProfitChart').getContext('2d');
    let revenue = localClientsCollection.reduce((total, obj) => total + (obj.financialValue || 0), 0);
    if (profitChartContextInstance) profitChartContextInstance.destroy();
    profitChartContextInstance = new Chart(ctx, {
        type: 'bar', data: { labels: ['Faturamento'], datasets: [{ label: 'Lucro Total (R$)', data: [revenue], backgroundColor: ['#d4af37'] }] },
        options: { responsive: true, maintainAspectRatio: false }
    });
}
