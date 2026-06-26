function navigateTo(screenId) {
    // Esconde todas as telas do app
    document.querySelectorAll('.app-screen').forEach(view => view.classList.remove('active'));
    
    // Mostra a tela selecionada com a nova animação
    document.getElementById(screenId).classList.add('active');
    
    // Força a página a subir para o topo (essencial para parecer uma nova página)
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if(screenId === 'screen-admin-panel' && typeof buildAdminProfitChart === 'function') {
        buildAdminProfitChart();
    }
}
let localClientsCollection = JSON.parse(localStorage.getItem('rrp_storage_database')) || [];
let currentActiveSession = null;

// MOTOR COMPLETO DE IDIOMAS COM TRADUÇÃO EM TEMPO REAL
const translations = {
    pt: {
        config_title: "Configurações do App", select_lang_label: "Idioma / Language:", restricted_area: "Área Restrita", btn_enter_adm: "Entrar como ADM",
        brand_sub: "Inteligência Artificial & Direcionamento Profissional", welcome_title: "Seja bem-vindo, se sinta em casa!", create_account_desc: "Crie uma conta forte para garantir a segurança dos seus dados.", security_badge: "🔒 Seus dados profissionais estão criptografados", btn_register: "Criar Conta e Ver Planos",
        adm_auth_title: "Autenticação ADM", adm_step1_sub: "Insira a primeira senha mestre", btn_verify: "Verificar Chave", btn_back: "Voltar", adm_step2_sub: "Confirme a sua identidade administrativa", btn_access_panel: "Acessar Painel",
        tag_socio: "SÓCIO RECORRENTE", title_socio: "Plano Sócio 🥇", per_month: "/ mês", adv_socio: "🥇 <b>Vantagem Suprema:</b> Altere e acrescente tudo o que você quiser no seu próprio currículo de forma ilimitada todos os meses!", f_socio_1: "Seja sócio ativo da nossa plataforma", f_socio_2: "3 Certificados Profissionais a cada 2 semanas", f_socio_3: "Atualizações e revisões livres e ilimitadas", f_all_logo: "Logomarca RRP inclusa sem custos", btn_select_socio: "Selecionar Sócio",
        title_simples: "Simples", adv_simples: "✓ <b>Vantagem Comercial:</b> Formatação rápida e limpa focado no mercado operacional clássico.", f_simples_1: "Dados básicos completos", f_simples_2: "Até 4 experiências profissionais", f_simples_3: "Adicional: +R$ 4,00 por experiência extra", btn_select_standard: "Selecionar",
        title_app: "App Currículo", adv_app: "⚡ <b>Vantagem de Mercado:</b> Palavras-chave exatas da área Tech para vencer sistemas de triagem robóticos (ATS).", f_app_1: "Focado em Programação / Mercado Tech", f_app_2: "Envio automatizado para até 3 lugares/empresas", f_app_3: "Adicional: +R$ 3,00 por envio extra",
        title_expresso: "Expresso", adv_expresso: "🤖 <b>Vantagem Tecnológica:</b> Processado por Inteligência Artificial avançada sob design estético exclusivo.", f_expresso_1: "Criado 100% completo por Inteligência Artificial", f_expresso_2: "Design Premium Altamente Exclusivo", f_expresso_3: "Entrega na empresa: +R$ 4,00 se desejar", btn_want_vip: "Quero o VIP",
        about_platform_title: "Sobre a Plataforma", selected_plan_label: "Plano Selecionado:", value_label: "Valor:", rules_title: "⚙️ Informações de Entrega e Pagamento:", delivery_rule: "Entrega do currículo:", payment_rule: "Forma de Pagamento:", support_rule: "Canal de Suporte:", form_main_title: "Insira suas informações profissionais", label_target_area: "Sua Área de Atuação Desejada", label_experiences: "Suas Experiências, Idiomas e Competências", btn_buy_cv: "COMPRAR CURRÍCULO", support_alert_msg: "Agora só falar com o Rafael no suporte!", support_sub_msg: "Os seus dados foram salvos. Clique abaixo para enviar no canal oficial.", btn_whatsapp_action: "Falar com Rafael no Suporte Agora", btn_back_plans: "Voltar para os Planos"
    },
    en: {
        config_title: "App Settings", select_lang_label: "Language:", restricted_area: "Restricted Area", btn_enter_adm: "Enter as ADM",
        brand_sub: "Artificial Intelligence & Professional Mentoring", welcome_title: "Welcome, make yourself at home!", create_account_desc: "Create a strong account to secure your personal professional data.", security_badge: "🔒 Your professional data is fully encrypted", btn_register: "Create Account & View Plans",
        adm_auth_title: "ADM Authentication", adm_step1_sub: "Enter the first master password", btn_verify: "Verify Key", btn_back: "Back", adm_step2_sub: "Confirm your administrative identity", btn_access_panel: "Access Panel",
        tag_socio: "RECURRING MEMBER", title_socio: "Partner Plan 🥇", per_month: "/ mo", adv_socio: "🥇 <b>Supreme Advantage:</b> Change and add whatever you want to your resume without limits every month!", f_socio_1: "Be an active partner in our platform", f_socio_2: "3 Professional Certificates every 2 weeks", f_socio_3: "Free and unlimited professional updates", f_all_logo: "RRP Logo included at no extra cost", btn_select_socio: "Select Partner",
        title_simples: "Simple Standard", adv_simples: "✓ <b>Commercial Advantage:</b> Quick and clean formatting focused on the classic operational market.", f_simples_1: "Complete basic details", f_simples_2: "Up to 4 professional experiences", f_simples_3: "Additional: +R$ 4.00 per extra experience", btn_select_standard: "Select Plan",
        title_app: "App Resume", adv_app: "⚡ <b>Market Advantage:</b> Exact keywords from Tech area to beat automatic screening systems (ATS).", f_app_1: "Focused on Programming / Tech Market", f_app_2: "Automated submission to up to 3 platforms", f_app_3: "Additional: +R$ 3.00 per extra send",
        title_expresso: "Express VIP", adv_expresso: "🤖 <b>Technological Advantage:</b> Processed by advanced Artificial Intelligence under exclusive design.", f_expresso_1: "Created 100% complete by Artificial Intelligence", f_expresso_2: "Highly Exclusive Premium Layout Design", f_expresso_3: "Direct delivery to company: +R$ 4.00 if desired", btn_want_vip: "I Want VIP",
        about_platform_title: "About the Platform", selected_plan_label: "Selected Plan:", value_label: "Price:", rules_title: "⚙️ Delivery & Payment Information:", delivery_rule: "Resume delivery:", payment_rule: "Payment Method:", support_rule: "Support Channel:", form_main_title: "Enter your professional information", label_target_area: "Your Target Field of Work", label_experiences: "Your Experiences, Languages and Core Skills", btn_buy_cv: "PURCHASE RESUME", support_alert_msg: "Now just talk to Rafael on support!", support_sub_msg: "Your data has been saved. Click below to send information to the official channel.", btn_whatsapp_action: "Talk to Rafael on Support Now", btn_back_plans: "Back to Plans"
    },
    es: {
        config_title: "Configuraciones", select_lang_label: "Idioma:", restricted_area: "Área Restringida", btn_enter_adm: "Entrar como ADM",
        brand_sub: "Inteligencia Artificial y Orientación Profesional", welcome_title: "¡Bienvenido, siéntase en casa!", create_account_desc: "Cree una cuenta sólida para garantizar la seguridad de sus datos.", security_badge: "🔒 Sus datos profesionales están cifrados", btn_register: "Crear Cuenta y Ver Planes",
        adm_auth_title: "Autenticación ADM", adm_step1_sub: "Ingrese la primera contraseña maestra", btn_verify: "Verificar", btn_back: "Volver", adm_step2_sub: "Confirme su identidad administrativa", btn_access_panel: "Acceder al Panel",
        tag_socio: "SOCIO RECURRENTE", title_socio: "Plan de Socio 🥇", per_month: "/ mes", adv_socio: "🥇 <b>Ventaja Suprema:</b> ¡Cambie y agregue todo lo que quiera en su propio currículum sin límites todos los meses!", f_socio_1: "Sea socio activo de nuestra plataforma", f_socio_2: "3 Certificados Profesionales cada 2 semanas", f_socio_3: "Actualizaciones y revisiones libres e ilimitadas", f_all_logo: "Logotipo de RRP incluido de forma gratuita", btn_select_socio: "Seleccionar Socio",
        title_simples: "Simple", adv_simples: "✓ <b>Ventaja Comercial:</b> Formato rápido y limpio centrado en el mercado operativo clásico.", f_simples_1: "Datos básicos completos estructurados", f_simples_2: "Hasta 4 experiencias profesionales incluidas", f_simples_3: "Adicional: +R$ 4,00 por experiencia extra", btn_select_standard: "Seleccionar",
        title_app: "App Currículum", adv_app: "⚡ <b>Ventaja de Mercado:</b> Palabras clave exactas del área Tech para vencer sistemas de cribado (ATS).", f_app_1: "Centrado en Programación / Mercado Técnico", f_app_2: "Envío automatizado a hasta 3 ubicaciones", f_app_3: "Adicional: +R$ 3,00 por envío adicional",
        title_expresso: "Expreso VIP", adv_expresso: "🤖 <b>Ventaja Tecnológica:</b> Procesado por Inteligencia Artificial avanzada bajo diseño exclusivo.", f_expresso_1: "Creado 100% completo por Inteligencia Artificial", f_expresso_2: "Diseño Premium Altamente Exclusivo", f_expresso_3: "Entrega a la empresa: +R$ 4,00 si lo desea", btn_want_vip: "Quiero el VIP",
        about_platform_title: "Sobre la Plataforma", selected_plan_label: "Plan Seleccionado:", value_label: "Precio:", rules_title: "⚙️ Información de Entrega y Pago:", delivery_rule: "Entrega del currículum:", payment_rule: "Forma de Pago:", support_rule: "Canal de Soporte:", form_main_title: "Ingrese su información profesional", label_target_area: "Su Área de Trabajo Deseada", label_experiences: "Sus Experiencias, Idiomas y Competencias", btn_buy_cv: "COMPRAR CURRÍCULUM", support_alert_msg: "¡Ahora solo hable com Rafael en soporte!", support_sub_msg: "Sus datos han sido guardados. Haga clic abajo para enviarlos al canal oficial.", btn_whatsapp_action: "Hablar con Rafael en Soporte Ahora", btn_back_plans: "Volver a los Planes"
    }
};

function changeAppLanguage(lang) {
    const dictionary = translations[lang] || translations.pt;
    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.getAttribute("data-i18n");
        if (dictionary[key]) {
            element.innerHTML = dictionary[key];
        }
    });
}

function navigateTo(screenId) {
    document.querySelectorAll('.app-screen').forEach(view => view.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    if(screenId === 'screen-admin-panel' && typeof buildAdminProfitChart === 'function') {
        buildAdminProfitChart();
    }
}

function toggleSettingsModal() {
    const modal = document.getElementById('settings-modal');
    modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
}

function executeUserRegistration(event) {
