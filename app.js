// ERELIM CORE - Motor Principal de Simulação, Interface e Economia

// Estado Global da Colônia
const ErelimState = {
  chronos: 259200, // 72 horas em segundos (72 * 3600)
  chronosPaused: false,
  alertLevel: "VERDE", // VERDE, AMARELO, LARANJA, VERMELHO, PRETO
  rationing: "normal", // normal, light, severe
  
  // Recursos Globais [Estoque, Capacidade, Produção Base, Consumo Base]
  resources: {
    energia: { name: "Energia (kW)", stock: 84000, capacity: 100000, prod: 1500, cons: 1450 },
    agua: { name: "Água (L/h)", stock: 65000, capacity: 80000, prod: 800, cons: 780 },
    oxigenio: { name: "Oxigênio (m³)", stock: 92000, capacity: 100000, prod: 900, cons: 880 },
    alimentos: { name: "Alimentos (Kg)", stock: 45000, capacity: 60000, prod: 600, cons: 620 },
    pecas: { name: "Peças Mecânicas", stock: 1200, capacity: 3000, prod: 30, cons: 28 },
    medicamentos: { name: "Medicamentos", stock: 1800, capacity: 5000, prod: 25, cons: 20 },
    combustivel: { name: "Combustível (L)", stock: 35000, capacity: 50000, prod: 100, cons: 120 },
    dados: { name: "Dados de Telemetria", stock: 8200, capacity: 20000, prod: 150, cons: 100 },
    creditos: { name: "Créditos Coloniais (CR)", stock: 120400, capacity: 1000000, prod: 500, cons: 400 },
    materiais_raros: { name: "Materiais Raros (g)", stock: 850, capacity: 5000, prod: 10, cons: 12 }
  },

  // Sistemas Internos
  reactor: {
    efficiency: 94,
    status: "OPERACIONAL", // OPERACIONAL, FLUTUANTE, CRÍTICO, DESLIGADO
    blackoutChance: 5,
    auxStatus: "STANDBY"
  },
  
  medical: {
    bedsOccupied: 432,
    bedsTotal: 600,
    queue: 89,
    doctors: 45,
    mutations: 1.4,
    epidemicLevel: 0
  },

  military: {
    readiness: 92,
    moral: 85,
    soldiers: 2400,
    drones: 120,
    vehicles: 18,
    loyalty: 88
  },

  politics: {
    influence: 80,
    corruption: 25,
    insurgency: 15,
    decrees: [
      { id: "dec_marcial", name: "Decreto de Lei Marcial", desc: "Aumenta a Segurança (+25%) e reduz a Criminalidade (-30%), mas reduz a Moral (-25%) e a Produção (-10%).", cost: 15000, active: false, votesYes: 0, votesNo: 0, status: "Votacao" },
      { id: "dec_racionamento", name: "Decreto de Racionamento Severo", desc: "Reduz o consumo de Alimentos e Água em 35%, mas aumenta a Mortalidade (+1.5%) e reduz a Moral (-30%).", cost: 5000, active: false, votesYes: 0, votesNo: 0, status: "Votacao" },
      { id: "dec_neogenis", name: "Modificações Cibernéticas Obrigatórias", desc: "Aumenta a eficiência industrial (+25%) e reduz hospitalizações (-15%), mas aumenta taxa de mutação (+5%) e revolta o Credo da Preservação.", cost: 40000, active: false, votesYes: 0, votesNo: 0, status: "Votacao" },
      { id: "dec_mercado", name: "Subsídio Livre ao Mercado Cinzento", desc: "Aumenta a renda da colônia (+20%) e o moral geral (+10%), mas aumenta a corrupção (+15%) e a criminalidade (+10%).", cost: 10000, active: false, votesYes: 0, votesNo: 0, status: "Votacao" }
    ]
  },

  research: [
    { id: "tech_fusao", category: "Energia", name: "Termofusão Otimizada", desc: "Aumenta a eficiência do reator principal em 15% e reduz a chance de apagões.", cost: 1200, time: 60, progress: 0, status: "completed", benefits: "Forte estabilização elétrica." },
    { id: "tech_baterias", category: "Energia", name: "Supercondutores Grafeno", desc: "Aumenta a capacidade das baterias coloniais em 50%.", cost: 800, time: 90, progress: 0, status: "available", benefits: "Baterias +50.000 kWh." },
    { id: "tech_ia_oraculo", category: "IA", name: "Processamento Neuronal Oráculo", desc: "Melhora o tempo de previsão do Oráculo e otimiza a logística colonial.", cost: 2000, time: 120, progress: 0, status: "locked", benefits: "Reduz consumo geral em 5%." },
    { id: "tech_drones", category: "IA", name: "Micro-Drones de Segurança", desc: "Aumenta a segurança dos setores em 15% sem usar efetivo humano.", cost: 1000, time: 45, progress: 0, status: "available", benefits: "Segurança nos setores +15." },
    { id: "tech_genica", category: "Biotecnologia", name: "Terapia Gênica Antirradiação", desc: "Reduz a taxa de mutação e a mortalidade geral da colônia.", cost: 1500, time: 80, progress: 0, status: "locked", benefits: "Mortalidade reduzida em 1%." },
    { id: "tech_hidro", category: "Agricultura", name: "Hidropônicos Automatizados", desc: "Aumenta a produção de alimentos em 30%.", cost: 900, time: 50, progress: 0, status: "completed", benefits: "Produção de Alimentos +30%." },
    { id: "tech_defesa", category: "Defesa", name: "Canhões Pulso Magnético", desc: "Melhora a defesa da elite e reduz revoltas.", cost: 1100, time: 70, progress: 0, status: "available", benefits: "Moral militar +10%." }
  ],

  // Cidadão Ativo de Jogo (Jogador)
  playerCitizenId: "ER-140-00008",
  
  // Permissões do Cidadão (Controladas pelo Mestre)
  permissions: {
    vote: true,
    ration: true,
    faction: true,
    promotion: true,
    transfer: true,
    credits: true
  },
  
  // Crises e Histórico
  activeCrises: [],
  selectedSectorId: 1
};

// Inicialização da Aplicação
window.addEventListener("DOMContentLoaded", () => {
  // Inicializa Banco de Dados
  if (window.ErelimDB) {
    window.ErelimDB.initialize();
  }
  
  // Carrega save local se existir
  loadLocalBackup();

  // Desenha os componentes iniciais
  generateSectorsMapSVG();
  populateFamilyDropdown();
  populateCustomEventDropdowns();
  syncPermissionCheckboxes();
  renderActiveTab();
  updateHUDResources();
  updateColonyStats();
  
  // Seletor de Cidadão Inicial do Jogador
  setupPlayerCitizenDashboard();

  // Iniciar Loop Principal da Simulação
  startSimulationLoop();
  
  // Event Listeners para botões do teclado e interações
  document.getElementById("citizen-search-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") performCitizenSearch();
  });
  
  // Adicionar log de inicialização
  addColonyLog("SISTEMA CENTRAL ERELIM INICIALIZADO. CHRONOS-Ω EM CURSO.", "VERDE");
});

// Loop Principal (Tempo Real)
function startSimulationLoop() {
  let tickCounter = 0;
  
  setInterval(() => {
    if (ErelimState.chronos <= 0) {
      ErelimState.chronos = 0;
      triggerColcollapse();
      return;
    }
    
    // Decrementa Chronos-Ω
    if (!ErelimState.chronosPaused) {
      ErelimState.chronos--;
      updateChronosTimer();
    }

    tickCounter++;
    
    // Ciclo Econômico e Simulação Geral (A cada 5 segundos = 1 Turno de Simulação)
    if (tickCounter >= 5) {
      tickCounter = 0;
      runSimulationTurn();
    }
  }, 1000);
}

// Atualizar Exibição do Timer
function updateChronosTimer() {
  const timerEl = document.getElementById("chronos-timer");
  if (!timerEl) return;
  
  const days = Math.floor(ErelimState.chronos / 86400);
  const hours = Math.floor((ErelimState.chronos % 86400) / 3600);
  const minutes = Math.floor((ErelimState.chronos % 3600) / 60);
  const seconds = ErelimState.chronos % 60;
  
  let formatted = "";
  if (days > 0) {
    formatted += `${days}d `;
  }
  formatted += `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  
  timerEl.textContent = formatted;
  
  // Piscar vermelho se estiver abaixo de 12 horas (43200s)
  if (ErelimState.chronos < 43200) {
    timerEl.style.animation = "blink 0.5s infinite";
  } else {
    timerEl.style.animation = "";
  }
}

// Rodar Turno da Simulação (Lógica de Recursos e Eventos)
function runSimulationTurn() {
  // Som de pulso econômico sutil
  if (window.ErelimSound) {
    window.ErelimSound.playBeep(400, 0.05, 0.01);
  }

  // 1. Processar Recursos
  const res = ErelimState.resources;
  
  // Fatores de racionamento
  let consMultiplier = 1.0;
  let moralPenalty = 0;
  let mortBonus = 0;
  if (ErelimState.rationing === "light") {
    consMultiplier = 0.85;
    moralPenalty = 2;
  } else if (ErelimState.rationing === "severe") {
    consMultiplier = 0.65;
    moralPenalty = 6;
    mortBonus = 0.2;
  }

  // Processar Pesquisas Ativas
  ErelimState.research.forEach(t => {
    if (t.status === "researching") {
      t.progress += 10;
      if (t.progress >= 100) {
        t.progress = 100;
        t.status = "completed";
        addColonyLog(`PESQUISA COMPLETA: ${t.name}. Benefício: ${t.benefits}`, "VERDE");
        if (window.ErelimSound) window.ErelimSound.playSuccess();
        applyTechBenefits(t.id);
      }
    }
  });

  // Atualizar Recursos Globais
  Object.keys(res).forEach(key => {
    const r = res[key];
    const actualCons = Math.floor(r.cons * consMultiplier);
    const flow = r.prod - actualCons;
    r.stock = Math.max(0, Math.min(r.capacity, r.stock + flow));
  });

  // 2. Simular Setores
  if (window.ErelimDB) {
    window.ErelimDB.sectors.forEach(s => {
      // Impacto de recursos zerados no moral e mortalidade do setor
      let lackOfResources = false;
      if (res.agua.stock <= 0 || res.oxigenio.stock <= 0 || res.alimentos.stock <= 0) {
        lackOfResources = true;
      }

      if (lackOfResources) {
        s.moral = Math.max(0, s.moral - 5);
        s.mortalityRate = Math.min(10, s.mortalityRate + 0.5);
        s.crime = Math.min(100, s.crime + 3);
      } else {
        // Balanço natural
        s.moral = Math.max(10, Math.min(100, s.moral - moralPenalty + (s.energy > 50 ? 1 : -2)));
        s.crime = Math.max(5, Math.min(100, s.crime + (s.moral < 40 ? 2 : -1)));
      }

      // Taxas de mortalidade e natalidade afetam população
      const change = Math.floor(s.population * ((s.birthRate - s.mortalityRate) / 100) * 0.05);
      s.population = Math.max(100, s.population + change);

      // Histórico de População
      s.populationHistory.push(s.population);
      if (s.populationHistory.length > 10) s.populationHistory.shift();

      // Apagões locais
      if (s.energy < 40 && Math.random() > 0.6) {
        s.eventsHistory.push(`Apagão parcial devido a baixa reserva do reator.`);
      }
    });
  }

  // 3. Simular Ala Médica (Epidemia, Quarentena)
  if (ErelimState.medical.epidemicLevel > 0) {
    const medsConsumed = Math.min(res.medicamentos.stock, ErelimState.medical.doctors * 5);
    res.medicamentos.stock -= medsConsumed;
    
    if (res.medicamentos.stock <= 0) {
      ErelimState.medical.epidemicLevel = Math.min(100, ErelimState.medical.epidemicLevel + 4);
      addColonyLog("EPIDEMIA DESCONTROLADA POR FALTA DE MEDICAMENTOS!", "VERMELHO");
    } else {
      ErelimState.medical.epidemicLevel = Math.max(0, ErelimState.medical.epidemicLevel - 3);
    }
  }

  // 4. Lógica de Alertas
  evaluateAlertLevel();

  // 5. Chance de Evento Aleatório (15%)
  if (Math.random() < 0.15) {
    triggerRandomEvent();
  }

  // 6. Atualizar UI se abas econômicas/mapas estiverem abertas
  updateHUDResources();
  updateColonyStats();
  renderActiveTab();
  
  // Auto Save no LocalStorage
  saveLocalBackup();
}

// Salvar Estado
function saveLocalBackup() {
  localStorage.setItem("erelim_save_state", JSON.stringify({
    chronos: ErelimState.chronos,
    resources: ErelimState.resources,
    reactor: ErelimState.reactor,
    medical: ErelimState.medical,
    military: ErelimState.military,
    politics: ErelimState.politics,
    research: ErelimState.research,
    alertLevel: ErelimState.alertLevel,
    rationing: ErelimState.rationing,
    permissions: ErelimState.permissions,
    activeCrises: ErelimState.activeCrises,
    selectedSectorId: ErelimState.selectedSectorId
  }));
}

// Carregar Estado
function loadLocalBackup() {
  const data = localStorage.getItem("erelim_save_state");
  if (!data) return;
  try {
    const parsed = JSON.parse(data);
    ErelimState.chronos = parsed.chronos;
    ErelimState.resources = parsed.resources;
    ErelimState.reactor = parsed.reactor;
    ErelimState.medical = parsed.medical;
    ErelimState.military = parsed.military;
    ErelimState.politics = parsed.politics;
    ErelimState.research = parsed.research;
    ErelimState.alertLevel = parsed.alertLevel;
    ErelimState.rationing = parsed.rationing;
    ErelimState.permissions = parsed.permissions || {
      vote: true,
      ration: true,
      faction: true,
      promotion: true,
      transfer: true,
      credits: true
    };
    ErelimState.activeCrises = parsed.activeCrises || [];
    ErelimState.selectedSectorId = parsed.selectedSectorId || 1;
  } catch (e) {
    console.warn("Erro ao ler backup local", e);
  }
}

// Avaliar Nível de Alerta Geral da Colônia
function evaluateAlertLevel() {
  let criticalCount = 0;
  const res = ErelimState.resources;
  
  // Checar recursos críticos
  if (res.agua.stock < res.agua.capacity * 0.15) criticalCount++;
  if (res.oxigenio.stock < res.oxigenio.capacity * 0.15) criticalCount++;
  if (res.alimentos.stock < res.alimentos.capacity * 0.15) criticalCount++;
  if (res.energia.stock < res.energia.capacity * 0.15) criticalCount++;
  
  if (ErelimState.reactor.status === "CRÍTICO") criticalCount += 2;
  if (ErelimState.medical.epidemicLevel > 40) criticalCount += 2;
  
  let newLevel = "VERDE";
  if (criticalCount >= 4) {
    newLevel = "VERMELHO";
  } else if (criticalCount >= 2) {
    newLevel = "LARANJA";
  } else if (criticalCount >= 1) {
    newLevel = "AMARELO";
  }

  // Se o Chronos estiver no fim, entra em colapso eminente (Preto)
  if (ErelimState.chronos < 7200) { // 2 horas
    newLevel = "PRETO";
  }
  
  if (newLevel !== ErelimState.alertLevel) {
    ErelimState.alertLevel = newLevel;
    const badge = document.getElementById("alert-status");
    if (badge) {
      badge.className = `alert-badge alert-${newLevel.toLowerCase()}`;
      badge.textContent = `ALERTA ${newLevel}`;
    }
    addColonyLog(`MUDANÇA DE ALERTA GERAL: STATUS ${newLevel}`, newLevel);
    
    // Tocar alarme sonoro nas crises graves
    if (window.ErelimSound) {
      if (newLevel === "VERMELHO" || newLevel === "PRETO") {
        window.ErelimSound.playAlertAlarm();
      } else {
        window.ErelimSound.stopAlarm();
      }
    }
  }
}

// Aplicar Benefícios de Tecnologias
function applyTechBenefits(techId) {
  if (techId === "tech_baterias") {
    ErelimState.resources.energia.capacity += 50000;
  } else if (techId === "tech_ia_oraculo") {
    Object.keys(ErelimState.resources).forEach(k => {
      ErelimState.resources[k].cons = Math.floor(ErelimState.resources[k].cons * 0.95);
    });
  } else if (techId === "tech_drones") {
    if (window.ErelimDB) {
      window.ErelimDB.sectors.forEach(s => {
        s.security = Math.min(100, s.security + 15);
      });
    }
    ErelimState.military.drones += 100;
  } else if (techId === "tech_genica") {
    if (window.ErelimDB) {
      window.ErelimDB.sectors.forEach(s => {
        s.mortalityRate = Math.max(0.1, s.mortalityRate - 1.0);
      });
    }
  }
}

// Adicionar Logs do Terminal
function addColonyLog(msg, level = "INFO") {
  const logMsg = `[${level}] - ${new Date().toLocaleTimeString()} - ${msg}`;
  ErelimState.activeCrises.push(logMsg);
  if (ErelimState.activeCrises.length > 50) ErelimState.activeCrises.shift();
  
  // Log no banco geral
  if (window.ErelimDB) {
    window.ErelimDB.logs.push(logMsg);
  }

  // Atualizar footer ticker
  const ticker = document.getElementById("scrolling-ticker-logs");
  if (ticker) {
    ticker.innerHTML = ErelimState.activeCrises.slice(-5).map(l => `<span>${l}</span>`).join("");
  }

  // Atualizar log da central de comando se ativa
  const cmdLogs = document.getElementById("command-center-logs");
  if (cmdLogs) {
    cmdLogs.innerHTML += `${logMsg}<br>`;
    cmdLogs.scrollTop = cmdLogs.scrollHeight;
  }
}

// Atualizar HUD do topo
function updateHUDResources() {
  const tickerEl = document.getElementById("main-resources-ticker");
  if (!tickerEl) return;
  
  let html = "";
  const resList = ["energia", "agua", "oxigenio", "alimentos", "pecas"];
  
  resList.forEach(key => {
    const r = ErelimState.resources[key];
    const flow = r.prod - r.cons;
    const flowClass = flow >= 0 ? "flow-positive" : "flow-negative";
    const flowSign = flow >= 0 ? "+" : "";
    const isDeficit = r.stock < r.capacity * 0.15 ? "deficit" : "";
    
    html += `
      <div class="res-card ${isDeficit}">
        <span class="res-name">${r.name}</span>
        <div class="res-val-box">
          <span class="res-val">${r.stock.toLocaleString()}</span>
          <span class="res-flow ${flowClass}">${flowSign}${flow}/t</span>
        </div>
      </div>
    `;
  });
  
  tickerEl.innerHTML = html;
}

// Atualizar dados agregados da colônia
function updateColonyStats() {
  let totalPop = 0;
  let avgStability = 0;
  
  if (window.ErelimDB) {
    window.ErelimDB.sectors.forEach(s => {
      totalPop += s.population;
      avgStability += s.moral;
    });
    avgStability = Math.floor(avgStability / 20);
  } else {
    totalPop = 103422;
    avgStability = 78;
  }
  
  document.getElementById("hud-pop-total").textContent = totalPop.toLocaleString();
  document.getElementById("hud-stability").textContent = `${avgStability}%`;
  
  // Risco de apagão com base no nível das baterias
  const energyRes = ErelimState.resources.energia;
  const batteryPct = (energyRes.stock / energyRes.capacity) * 100;
  const blackoutRisk = Math.max(0, Math.floor(100 - batteryPct));
  
  document.getElementById("hud-blackout-risk").textContent = `${blackoutRisk}%`;
  if (blackoutRisk > 40) {
    document.getElementById("hud-blackout-risk").className = "res-val flow-negative";
  } else {
    document.getElementById("hud-blackout-risk").className = "res-val flow-positive";
  }

  // Castas pop
  document.getElementById("caste-alpha-pop").textContent = Math.floor(totalPop * 0.06).toLocaleString();
  document.getElementById("caste-beta-pop").textContent = Math.floor(totalPop * 0.33).toLocaleString();
  document.getElementById("caste-gamma-pop").textContent = Math.floor(totalPop * 0.61).toLocaleString();
}

// Alternar Abas (Tabs)
function switchTab(tabId) {
  if (window.ErelimSound) {
    window.ErelimSound.playClick();
  }
  
  const sections = document.querySelectorAll("main section");
  sections.forEach(s => s.classList.remove("active"));
  
  const target = document.getElementById(`tab-${tabId}`);
  if (target) {
    target.classList.add("active");
  }

  const buttons = document.querySelectorAll("aside button");
  buttons.forEach(b => b.classList.remove("active"));
  
  // Encontrar o botão certo
  const btn = Array.from(buttons).find(b => b.getAttribute("onclick").includes(`'${tabId}'`));
  if (btn) btn.classList.add("active");

  renderActiveTab();
}

// Renderizar aba ativa
function renderActiveTab() {
  const activeSection = document.querySelector("main section.active");
  if (!activeSection) return;
  
  const id = activeSection.id;
  
  if (id === "tab-sector-map") {
    // Redesenhar o mapa caso o estado dos setores tenha mudado
    updateSectorMapColors();
    renderSectorDetails(ErelimState.selectedSectorId);
  } else if (id === "tab-player-panel") {
    renderPlayerDashboard();
  } else if (id === "tab-citizen-db") {
    performCitizenSearch();
  } else if (id === "tab-families") {
    renderFamilyTree(document.getElementById("family-select").value);
  } else if (id === "tab-economic") {
    renderEconomicConsole();
  } else if (id === "tab-energy") {
    renderEnergySchematic();
  } else if (id === "tab-medical") {
    renderMedicalDashboard();
  } else if (id === "tab-military") {
    renderMilitaryDashboard();
  } else if (id === "tab-research") {
    renderResearchTree();
  } else if (id === "tab-council") {
    renderCouncilPanel();
  }
}

// Desenhar o mapa SVG de setores (Layout em Anel de Rosca / Torus de 20 Setores)
function generateSectorsMapSVG() {
  const svg = document.getElementById("sector-orbital-svg");
  if (!svg) return;
  
  let html = "";
  const cx = 250;
  const cy = 250;
  const R_in = 140;  // Raio interno da rosca
  const R_out = 220; // Raio externo da rosca
  
  // Grade radial de fundo para a rosca
  html += `
    <circle cx="${cx}" cy="${cy}" r="${R_in}" fill="none" stroke="rgba(0,240,255,0.08)" stroke-width="1.5" />
    <circle cx="${cx}" cy="${cy}" r="${R_out}" fill="none" stroke="rgba(0,240,255,0.08)" stroke-width="1.5" />
  `;

  const totalSectors = 20;
  const angleStep = (2 * Math.PI) / totalSectors;
  const offset = -Math.PI / 2; // Começar no topo

  for (let i = 0; i < totalSectors; i++) {
    const sId = i + 1;
    const a1 = offset + i * angleStep;
    const a2 = offset + (i + 1) * angleStep;
    
    // Vértices do segmento
    const x1 = cx + R_in * Math.cos(a1);
    const y1 = cy + R_in * Math.sin(a1);
    
    const x2 = cx + R_out * Math.cos(a1);
    const y2 = cy + R_out * Math.sin(a1);
    
    const x3 = cx + R_out * Math.cos(a2);
    const y3 = cy + R_out * Math.sin(a2);
    
    const x4 = cx + R_in * Math.cos(a2);
    const y4 = cy + R_in * Math.sin(a2);
    
    // Ângulo central para o texto do número do setor
    const a_mid = (a1 + a2) / 2;
    const R_mid = (R_in + R_out) / 2;
    const tx = cx + R_mid * Math.cos(a_mid);
    const ty = cy + R_mid * Math.sin(a_mid) + 4; // Ajuste fino do alinhamento vertical
    
    // Desenha as divisórias de setores na rosca
    html += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(0,240,255,0.15)" stroke-width="1" />`;

    // Caminho da fatia da rosca
    const pathD = `M ${x1} ${y1} L ${x2} ${y2} A ${R_out} ${R_out} 0 0 1 ${x3} ${y3} L ${x4} ${y4} A ${R_in} ${R_in} 0 0 0 ${x1} ${y1} Z`;

    html += `
      <g style="cursor:pointer;" onclick="selectSectorOnMap(${sId})">
        <path d="${pathD}" class="sector-node" id="sector-node-${sId}" />
        <text x="${tx}" y="${ty}" font-size="10" font-family="Share Tech Mono" fill="#fff" text-anchor="middle" style="pointer-events:none; font-weight:bold;">S${sId}</text>
      </g>
    `;
  }

  svg.innerHTML = html;
}

// Atualizar cores dos nós do mapa
function updateSectorMapColors() {
  if (!window.ErelimDB) return;
  
  window.ErelimDB.sectors.forEach(s => {
    const node = document.getElementById(`sector-node-${s.id}`);
    if (!node) return;
    
    let cls = "sector-node";
    if (s.id === ErelimState.selectedSectorId) {
      cls += " active-selection";
    } else if (s.energy < 40) {
      cls += " blackout";
    } else if (s.crime > 60) {
      cls += " rebel";
    } else if (s.moral < 35) {
      cls += " critical";
    }
    
    node.setAttribute("class", cls);
  });
}

// Selecionar Setor
function selectSectorOnMap(id) {
  ErelimState.selectedSectorId = id;
  if (window.ErelimSound) window.ErelimSound.playClick();
  updateSectorMapColors();
  renderSectorDetails(id);
}

// Detalhes do Setor
function renderSectorDetails(id) {
  const panel = document.getElementById("sector-details-panel");
  if (!panel || !window.ErelimDB) return;
  
  const s = window.ErelimDB.sectors.find(item => item.id === id);
  if (!s) return;
  
  // Criar o gráfico SVG Glow
  let maxPop = Math.max(...s.populationHistory);
  let minPop = Math.min(...s.populationHistory);
  let pathD = "";
  
  s.populationHistory.forEach((p, idx) => {
    const x = 50 + (idx * 25);
    const norm = maxPop === minPop ? 0.5 : (p - minPop) / (maxPop - minPop);
    const y = 80 - (norm * 50); // Mapeia entre y=30 e y=80
    pathD += `${idx === 0 ? 'M' : 'L'} ${x} ${y} `;
  });

  const isAdmin = document.getElementById("access-role-selector").value === "MESTRE";

  panel.innerHTML = `
    <div class="panel-header">
      <span>Setor ${s.id}: ${s.name}</span>
      ${isAdmin ? `<button class="btn-sys btn-sm btn-warning" onclick="openSectorEditModal(${s.id})">⚙️ Editar</button>` : ""}
    </div>
    <div style="display: flex; flex-direction: column; gap: 15px;">
      
      <div class="profile-details-grid">
        <div class="profile-detail-item">
          <span class="profile-detail-label">População Local</span>
          <div class="profile-detail-val">${s.population.toLocaleString()} Hab</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Moral do Setor</span>
          <div class="profile-detail-val" style="color: ${s.moral < 40 ? 'var(--color-red)' : 'var(--color-green)'}">${s.moral}%</div>
          <div class="status-bar-container">
            <div class="status-bar ${s.moral > 65 ? 'high' : (s.moral > 35 ? 'med' : 'low')}" style="width: ${s.moral}%;"></div>
          </div>
        </div>
        
        <div class="profile-detail-item">
          <span class="profile-detail-label">Criminalidade</span>
          <div class="profile-detail-val" style="color: ${s.crime > 50 ? 'var(--color-orange)' : 'var(--color-neon-blue)'}">${s.crime}%</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Distribuição de Energia</span>
          <div class="profile-detail-val">${s.energy}% Eficácia</div>
        </div>

        <div class="profile-detail-item">
          <span class="profile-detail-label">Saneamento & Saúde</span>
          <div class="profile-detail-val">${s.sanitation}% / ${s.health}%</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Educação Básica</span>
          <div class="profile-detail-val">${s.education}%</div>
        </div>
      </div>

      <div class="reactor-schematic" style="background: rgba(0,0,0,0.25);">
        <span class="profile-detail-label">Gráfico Histórico de População</span>
        <svg width="100%" height="90" style="background:rgba(0,0,0,0.3); border: 1px solid rgba(0,240,255,0.05);">
          <path d="${pathD}" fill="none" stroke="var(--color-neon-blue)" stroke-width="2" style="filter: drop-shadow(0 0 3px var(--color-neon-blue-glow));" />
          <!-- Eixos e marcas simples -->
          <line x1="20" y1="80" x2="280" y2="80" stroke="rgba(255,255,255,0.1)" />
          <text x="25" y="85" font-size="8" fill="rgba(255,255,255,0.3)" font-family="Share Tech Mono">Ciclos Passados</text>
          <text x="260" y="85" font-size="8" fill="rgba(255,255,255,0.3)" font-family="Share Tech Mono">Agora</text>
        </svg>
      </div>

      <div style="font-size:0.8rem;">
        <div class="profile-detail-label" style="margin-bottom:5px;">Facções Influentes</div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          ${s.factionsPresent.map(f => `<span class="alert-badge alert-yellow" style="font-size:0.7rem; padding: 2px 6px;">${f}</span>`).join("")}
        </div>
      </div>

      <div style="font-size:0.8rem;">
        <div class="profile-detail-label">Recursos Produzidos / Consumidos</div>
        <div style="margin-top:3px;">
          <strong style="color:var(--color-green);">Prod:</strong> ${s.resourcesProduced.join(", ")}<br>
          <strong style="color:var(--color-orange);">Cons:</strong> ${s.resourcesConsumed.join(", ")}
        </div>
      </div>

      <div style="font-size:0.8rem; border-top:1px dashed rgba(0,240,255,0.1); padding-top:10px;">
        <div class="profile-detail-label">Eventos Locais Recentes</div>
        <ul style="padding-left:15px; margin-top:5px; opacity:0.8; line-height:1.3;">
          ${s.eventsHistory.slice(-3).map(e => `<li>${e}</li>`).join("")}
        </ul>
      </div>

    </div>
  `;
}

// Buscar Cidadão
function performCitizenSearch() {
  const query = document.getElementById("citizen-search-input").value;
  const tbody = document.getElementById("citizen-table-body");
  if (!tbody || !window.ErelimDB) return;
  
  const results = window.ErelimDB.searchCitizens(query);
  
  let html = "";
  if (results.length === 0) {
    html = `<tr><td colspan="9" style="text-align:center; opacity:0.5;">Nenhum cidadão localizado no banco central.</td></tr>`;
  } else {
    results.forEach(c => {
      const isDead = c.status === "Dead";
      const statusBadge = isDead 
        ? `<span class="alert-badge alert-red" style="font-size:0.75rem; padding:1px 5px;">ÓBITO</span>`
        : `<span class="alert-badge alert-green" style="font-size:0.75rem; padding:1px 5px;">ATIVO</span>`;
        
      html += `
        <tr style="opacity: ${isDead ? 0.5 : 1};">
          <td font-family="Share Tech Mono">${c.id}</td>
          <td><strong>${c.name} ${c.surname}</strong></td>
          <td>${c.age}</td>
          <td>${c.generation}</td>
          <td>${c.profession}</td>
          <td>Setor ${c.sectorId}</td>
          <td>${c.faction}</td>
          <td>${statusBadge}</td>
          <td>
            <button class="btn-sys btn-sm" onclick="viewCitizenDetails('${c.id}')">👁️ Inspecionar</button>
          </td>
        </tr>
      `;
    });
  }
  tbody.innerHTML = html;
}

// Inspecionar Detalhes do Cidadão no Modal
function viewCitizenDetails(id) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  
  const citizen = window.ErelimDB.getCitizen(id);
  if (!citizen) return;
  
  const modal = document.getElementById("citizen-modal");
  const content = document.getElementById("citizen-modal-content");
  
  const isAdmin = document.getElementById("access-role-selector").value === "MESTRE";
  const isDead = citizen.status === "Dead";

  content.innerHTML = `
    <div class="panel-header">
      <span>PERFIL CIVIL: ${citizen.id}</span>
      <button class="btn-sys btn-sm btn-danger" onclick="closeCitizenModal()">X</button>
    </div>
    
    <div class="profile-card" style="margin-bottom:20px;">
      <div class="profile-avatar-box">
        <img src="${citizen.photo}" alt="Avatar">
      </div>
      
      <div class="profile-details-grid">
        <div class="profile-detail-item">
          <span class="profile-detail-label">Nome Completo</span>
          <div class="profile-detail-val" style="font-size:1.1rem;">${citizen.name} ${citizen.surname}</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Idade / Geração</span>
          <div class="profile-detail-val">${citizen.age} Anos (${citizen.generation})</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Profissão</span>
          <div class="profile-detail-val">${citizen.profession}</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Setor / Residência</span>
          <div class="profile-detail-val">Setor ${citizen.sectorId} (${citizen.housing})</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Estado Civil</span>
          <div class="profile-detail-val">${citizen.maritalStatus}</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Saldo de Créditos</span>
          <div class="profile-detail-val">${citizen.credits.toLocaleString()} CR (Salário: ${citizen.income} CR)</div>
        </div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:20px;">
      <div class="res-card">
        <span class="res-name">Condição Física</span>
        <span class="res-val" style="color: ${citizen.physicalCondition > 65 ? 'var(--color-green)' : (citizen.physicalCondition > 35 ? 'var(--color-yellow)' : 'var(--color-red)')}">${citizen.physicalCondition}%</span>
        <div class="status-bar-container">
          <div class="status-bar ${citizen.physicalCondition > 65 ? 'high' : (citizen.physicalCondition > 35 ? 'med' : 'low')}" style="width: ${citizen.physicalCondition}%;"></div>
        </div>
      </div>
      <div class="res-card">
        <span class="res-name">Estabilidade Mental</span>
        <span class="res-val" style="color: ${citizen.psychologicalCondition > 65 ? 'var(--color-green)' : (citizen.psychologicalCondition > 35 ? 'var(--color-yellow)' : 'var(--color-red)')}">${citizen.psychologicalCondition}%</span>
        <div class="status-bar-container">
          <div class="status-bar ${citizen.psychologicalCondition > 65 ? 'high' : (citizen.psychologicalCondition > 35 ? 'med' : 'low')}" style="width: ${citizen.psychologicalCondition}%;"></div>
        </div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:20px; font-size:0.85rem;">
      <div class="glass-panel" style="padding:10px; background:rgba(0,0,0,0.2);">
        <div class="profile-detail-label">Alinhamento Social</div>
        <strong>Afiliação:</strong> ${citizen.faction}<br>
        <strong>Religião:</strong> ${citizen.religion}<br>
        <strong>Lealdade Conselho:</strong> ${citizen.loyalty}%
      </div>
      <div class="glass-panel" style="padding:10px; background:rgba(0,0,0,0.2);">
        <div class="profile-detail-label">Inventário de Posse</div>
        <ul style="padding-left:15px;">
          ${citizen.inventory.map(item => `<li>${item}</li>`).join("")}
        </ul>
      </div>
    </div>

    <div style="font-size:0.8rem; display:flex; flex-direction:column; gap:8px;">
      <div>
        <strong style="color:var(--color-orange);">Histórico Médico:</strong>
        <p style="opacity:0.8; margin-top:2px;">${citizen.medicalHistory.join(" | ")}</p>
      </div>
      <div>
        <strong style="color:var(--color-red);">Ficha Criminal:</strong>
        <p style="opacity:0.8; margin-top:2px;">${citizen.criminalHistory.join(" | ")}</p>
      </div>
    </div>

    ${isAdmin && !isDead ? `
      <div class="panel-header" style="margin-top:25px; border-color:var(--color-red); color:var(--color-red);">PAINEL DE PUNIÇÕES / PRIVILÉGIOS (GM)</div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn-sys btn-danger btn-sm" onclick="handleGMExecuteCitizen('${citizen.id}')">☠️ Decretar Óbito (Execução)</button>
        <button class="btn-sys btn-warning btn-sm" onclick="handleGMModifyCredits('${citizen.id}', 1000)">💰 Conceder 1.000 CR</button>
        <button class="btn-sys btn-warning btn-sm" onclick="handleGMModifyCredits('${citizen.id}', -1000)">💸 Confiscar 1.000 CR</button>
        <button class="btn-sys btn-sm" onclick="handleGMHealCitizen('${citizen.id}')">🏥 Forçar Regeneração Médica</button>
      </div>
    ` : ""}
  `;
  
  modal.classList.add("active");
}

function closeCitizenModal() {
  document.getElementById("citizen-modal").classList.remove("active");
}

// Lógica de Linhagens Familiares
function populateFamilyDropdown() {
  const select = document.getElementById("family-select");
  if (!select || !window.ErelimDB) return;
  
  const keys = Object.keys(window.ErelimDB.families);
  select.innerHTML = keys.map(k => `<option value="${k}">Linhagem ${k}</option>`).join("");
  
  // Renderizar a primeira família por padrão
  if (keys.length > 0) {
    renderFamilyTree(keys[0]);
  }
}

// Renderizar Árvore Genealógica SVG Dinâmica
function renderFamilyTree(familyName) {
  const svg = document.getElementById("family-tree-svg");
  const panel = document.getElementById("family-details-panel");
  if (!svg || !panel || !window.ErelimDB) return;
  
  const fam = window.ErelimDB.getFamily(familyName);
  if (!fam) return;

  // Renderizar Dados da Família ao lado
  panel.innerHTML = `
    <div class="panel-header">Linhagem ${fam.name}</div>
    <div style="display: flex; flex-direction: column; gap: 15px; font-size: 0.85rem;">
      <div>
        <span class="profile-detail-label">Prestígio & Influência</span>
        <div class="profile-detail-val">Prestígio: ${fam.prestige} | Influência: ${fam.influence}</div>
      </div>
      <div>
        <span class="profile-detail-label">Patrimônio Declarado</span>
        <div class="profile-detail-val">${fam.patrimony.toLocaleString()} CR</div>
      </div>
      <div>
        <span class="profile-detail-label">Histórico da Linhagem</span>
        <p style="opacity: 0.8; margin-top:3px; line-height:1.3;">${fam.history}</p>
      </div>
      
      <div class="admin-only" style="display: ${document.getElementById("access-role-selector").value === "MESTRE" ? 'block' : 'none'}; border-top: 1px dashed rgba(255,140,0,0.2); padding-top:10px;">
        <span class="profile-detail-label" style="color:var(--color-orange);">Edição de Família (GM)</span>
        <div style="display:flex; gap:10px; margin-top:5px;">
          <button class="btn-sys btn-sm btn-warning" onclick="adjustFamilyInfluence('${familyName}', 10)">+10 Influência</button>
          <button class="btn-sys btn-sm btn-warning" onclick="adjustFamilyInfluence('${familyName}', -10)">-10 Influência</button>
        </div>
      </div>
    </div>
  `;

  // Renderizar Árvore SVG
  // Encontrar membros da família e organizar em gerações
  const members = fam.members.map(id => window.ErelimDB.getCitizen(id)).filter(Boolean);
  
  const generations = {
    Alpha: members.filter(c => c.generation === "Alpha"),
    Beta: members.filter(c => c.generation === "Beta"),
    Gamma: members.filter(c => c.generation === "Gamma")
  };

  let html = "";
  
  // Desenhar linhas de conexão
  // Posições base:
  // Alpha Y = 60px
  // Beta Y = 200px
  // Gamma Y = 340px
  
  // Mapear posições X dos membros para desenhar conexões
  const xCoords = {};
  
  // Renderizar nós Alpha
  const alphaCount = generations.Alpha.length;
  generations.Alpha.forEach((c, idx) => {
    const x = 150 + (idx * 220) + (3 - alphaCount) * 50;
    const y = 50;
    xCoords[c.id] = { x, y };
    
    html += drawTreeNode(c, x, y);
  });

  // Renderizar nós Beta
  const betaCount = generations.Beta.length;
  generations.Beta.forEach((c, idx) => {
    const x = 100 + (idx * 180) + (4 - betaCount) * 40;
    const y = 200;
    xCoords[c.id] = { x, y };
    
    html += drawTreeNode(c, x, y);
  });

  // Renderizar nós Gamma
  const gammaCount = generations.Gamma.length;
  generations.Gamma.forEach((c, idx) => {
    const x = 80 + (idx * 150) + (5 - gammaCount) * 35;
    const y = 350;
    xCoords[c.id] = { x, y };
    
    html += drawTreeNode(c, x, y);
  });

  // Conectar Pais a Filhos
  members.forEach(c => {
    const coords = xCoords[c.id];
    if (!coords) return;
    
    // Conectar aos pais
    c.relationships.parents.forEach(pId => {
      const pCoords = xCoords[pId];
      if (pCoords) {
        html += `<path d="M ${pCoords.x + 60} ${pCoords.y + 40} L ${pCoords.x + 60} ${(pCoords.y + coords.y)/2} L ${coords.x + 60} ${(pCoords.y + coords.y)/2} L ${coords.x + 60} ${coords.y}" class="tree-line" />`;
      }
    });

    // Conectar ao cônjuge (casamento)
    const spId = c.relationships.spouse;
    if (spId && xCoords[spId]) {
      const spCoords = xCoords[spId];
      // Apenas desenhar a linha uma vez
      if (c.id < spId) {
        html += `<line x1="${coords.x + 120}" y1="${coords.y + 20}" x2="${spCoords.x}" y2="${spCoords.y + 20}" class="tree-line" stroke-width="3" />`;
      }
    }
  });

  svg.innerHTML = html;
}

// Auxiliar para desenhar caixa de árvore
function drawTreeNode(c, x, y) {
  const isDead = c.status === "Dead";
  const borderClass = isDead ? "tree-node-box dead" : "tree-node-box";
  const titleColor = isDead ? "dead" : "";
  
  return `
    <g transform="translate(${x}, ${y})" style="cursor:pointer;" onclick="viewCitizenDetails('${c.id}')">
      <rect width="130" height="45" class="${borderClass}" />
      <text x="8" y="16" class="tree-text" font-weight="bold">${c.name} ${c.surname}</text>
      <text x="8" y="28" class="tree-text-sub">${c.id}</text>
      <text x="8" y="38" class="tree-text-sub ${titleColor}">${c.generation} - ${c.profession.substring(0, 16)}</text>
    </g>
  `;
}

// Ajustar prestígio/influência da família
function adjustFamilyInfluence(name, amt) {
  if (!window.ErelimDB) return;
  const fam = window.ErelimDB.getFamily(name);
  if (fam) {
    fam.influence = Math.max(0, Math.min(100, fam.influence + amt));
    fam.prestige = Math.max(0, Math.min(100, fam.prestige + amt));
    renderFamilyTree(name);
    addColonyLog(`Família ${name} teve influência ajustada em ${amt} pontos.`, "AMARELO");
  }
}

// Renderizar aba Econômica
function renderEconomicConsole() {
  const tbody = document.getElementById("economic-table-body");
  if (!tbody) return;
  
  let html = "";
  
  // Taxas de racionamento
  let consMultiplier = 1.0;
  if (ErelimState.rationing === "light") consMultiplier = 0.85;
  else if (ErelimState.rationing === "severe") consMultiplier = 0.65;

  const isAdmin = document.getElementById("access-role-selector").value === "MESTRE";

  Object.keys(ErelimState.resources).forEach(key => {
    const r = ErelimState.resources[key];
    const actualCons = Math.floor(r.cons * consMultiplier);
    const flow = r.prod - actualCons;
    const flowClass = flow >= 0 ? "flow-positive" : "flow-negative";
    const flowSign = flow >= 0 ? "+" : "";
    
    let statusMsg = "Estável";
    let statusClass = "flow-positive";
    if (r.stock <= 0) {
      statusMsg = "CRÍTICO - ESGOTADO";
      statusClass = "flow-negative";
    } else if (r.stock < r.capacity * 0.2) {
      statusMsg = "Reserva Baixa";
      statusClass = "flow-negative";
    }

    html += `
      <tr>
        <td><strong>${r.name}</strong></td>
        <td>${r.stock.toLocaleString()}</td>
        <td>${r.capacity.toLocaleString()}</td>
        <td>${r.prod}/t</td>
        <td>${actualCons}/t</td>
        <td class="${flowClass}">${flowSign}${flow}/turno</td>
        <td class="${statusClass}"><strong>${statusMsg}</strong></td>
        ${isAdmin ? `<td><button class="btn-sys btn-sm" onclick="openResourceEditModal('${key}')">✏️ Editar</button></td>` : ""}
      </tr>
    `;
  });
  
  tbody.innerHTML = html;
}

// Configurar Racionamento
function setRationing(level) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  ErelimState.rationing = level;
  addColonyLog(`NÍVEL DE RACIONAMENTO ESTABELECIDO: ${level.toUpperCase()}`, "AMARELO");
  renderActiveTab();
}

// Renderizar aba Energia
function renderEnergySchematic() {
  const r = ErelimState.reactor;
  const statusBox = document.getElementById("reactor-status-box");
  if (!statusBox) return;
  
  statusBox.textContent = `REATOR PRINCIPAL ${r.status} (${r.efficiency}% Eficiência)`;
  if (r.status === "OPERACIONAL") {
    statusBox.className = "reactor-core-status";
  } else {
    statusBox.className = "reactor-core-status failing";
  }
  
  document.getElementById("energy-reactor-main").textContent = `${Math.floor(1200 * (r.efficiency / 100))} kW`;
  document.getElementById("energy-reactor-aux").textContent = r.auxStatus === "OPERACIONAL" ? "300 kW (ATIVO)" : "0 kW (Standby)";
  
  const batteryPct = (ErelimState.resources.energia.stock / ErelimState.resources.energia.capacity) * 100;
  document.getElementById("energy-batteries").textContent = `${ErelimState.resources.energia.stock.toLocaleString()} / ${ErelimState.resources.energia.capacity.toLocaleString()} kWh`;
  document.getElementById("energy-battery-bar").style.width = `${batteryPct}%`;
  
  if (batteryPct > 50) {
    document.getElementById("energy-battery-bar").className = "status-bar high";
  } else if (batteryPct > 20) {
    document.getElementById("energy-battery-bar").className = "status-bar med";
  } else {
    document.getElementById("energy-battery-bar").className = "status-bar low";
  }

  // Tabela de Setores de Energia
  const tbody = document.getElementById("energy-sectors-table");
  if (tbody && window.ErelimDB) {
    let html = "";
    window.ErelimDB.sectors.forEach(s => {
      let statusClass = "flow-positive";
      let statusMsg = "Alimentado";
      if (s.energy < 40) {
        statusClass = "flow-negative";
        statusMsg = "Apagão Local";
      } else if (s.energy < 75) {
        statusClass = "flow-negative";
        statusMsg = "Carga Instável";
      }

      html += `
        <tr>
          <td>Setor ${s.id} - ${s.name}</td>
          <td>${Math.floor(s.population * 0.015)} kW</td>
          <td>${s.energy}%</td>
          <td class="${statusClass}"><strong>${statusMsg}</strong></td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  }
}

// Ligar/Desligar Apagão de Setores (GM)
function toggleBlackoutAll() {
  if (!window.ErelimDB) return;
  const isBlackout = window.ErelimDB.sectors[0].energy === 0;
  window.ErelimDB.sectors.forEach(s => {
    s.energy = isBlackout ? 95 : 0;
    s.eventsHistory.push(isBlackout ? "Energia reestabelecida pelo comando." : "APAGÃO TOTAL DECRETADO.");
  });
  ErelimState.reactor.status = isBlackout ? "OPERACIONAL" : "CRÍTICO";
  addColonyLog(isBlackout ? "Grades elétricas religadas nos 20 setores." : "APAGÃO GERAL IMPOSTO NA COLÔNIA.", "VERMELHO");
  renderActiveTab();
}

// Renderizar aba Médica
function renderMedicalDashboard() {
  document.getElementById("med-mutations").textContent = `${ErelimState.medical.mutations}% da Pop`;
  
  const epi = ErelimState.medical.epidemicLevel;
  const epiEl = document.getElementById("med-epidemic");
  epiEl.textContent = epi === 0 ? "Inexistente (0%)" : `SURTO ATIVO (${epi}%)`;
  
  if (epi > 40) {
    epiEl.className = "res-val flow-negative";
  } else if (epi > 0) {
    epiEl.className = "res-val flow-negative";
  } else {
    epiEl.className = "res-val flow-positive";
  }

  document.getElementById("med-beds").textContent = `${ErelimState.medical.bedsOccupied} / ${ErelimState.medical.bedsTotal}`;
  document.getElementById("med-queue").textContent = `${ErelimState.medical.queue} Cidadãos`;
  document.getElementById("med-doctors").textContent = ErelimState.medical.doctors;
  document.getElementById("med-vaccines").textContent = `${ErelimState.resources.medicamentos.stock.toLocaleString()} doses`;
}

// Renderizar aba Militar
function renderMilitaryDashboard() {
  document.getElementById("mil-readiness").textContent = `${ErelimState.military.readiness}%`;
  document.getElementById("mil-moral").textContent = `${ErelimState.military.moral}%`;
  document.getElementById("mil-soldiers").textContent = ErelimState.military.soldiers;
  document.getElementById("mil-drones").textContent = ErelimState.military.drones;
  document.getElementById("mil-vehicles").textContent = ErelimState.military.vehicles;
  
  document.getElementById("mil-loyalty").textContent = `${ErelimState.military.loyalty}%`;
  document.getElementById("mil-loyalty-bar").style.width = `${ErelimState.military.loyalty}%`;
  
  const bar = document.getElementById("mil-loyalty-bar");
  if (ErelimState.military.loyalty > 70) bar.className = "status-bar high";
  else if (ErelimState.military.loyalty > 40) bar.className = "status-bar med";
  else bar.className = "status-bar low";
}

// Renderizar Tecnologia (Tech Tree)
function renderResearchTree() {
  const container = document.getElementById("tech-tree-grid-container");
  if (!container) return;
  
  let html = "";
  const isAdmin = document.getElementById("access-role-selector").value === "MESTRE";

  ErelimState.research.forEach(t => {
    let statusClass = "locked";
    if (t.status === "completed") statusClass = "completed";
    else if (t.status === "researching") statusClass = "researching";
    else if (t.status === "available") statusClass = "";

    const pct = t.progress;
    
    html += `
      <div class="tech-node ${statusClass}">
        <span class="res-name" style="color:var(--color-neon-blue);">${t.category}</span>
        ${isAdmin ? `<button class="btn-sys btn-sm" style="position:absolute; top:5px; right:5px; padding:2px 5px; font-size:0.65rem;" onclick="openResearchEditModal('${t.id}')">✏️ Editar</button>` : ""}
        <div class="tech-title" style="margin-top: ${isAdmin ? '15px' : '0px'};">${t.name}</div>
        <p style="font-size:0.75rem; opacity:0.8; margin-top:5px;">${t.desc}</p>
        <div class="tech-cost" style="margin-top:8px;">Custo: ${t.cost} Dados / Ciclos: ${t.time}s</div>
        
        ${t.status === "available" ? `
          <button class="btn-sys btn-sm" style="margin-top:10px; width:100%;" onclick="startResearching('${t.id}')">Iniciar Pesquisa</button>
        ` : ""}
        
        ${t.status === "researching" ? `
          <div class="tech-bar-bg">
            <div class="tech-bar" style="width: ${pct}%;"></div>
          </div>
          <div style="font-size:0.7rem; text-align:right; margin-top:3px; color:var(--color-yellow);">${pct}%</div>
        ` : ""}
      </div>
    `;
  });
  
  container.innerHTML = html;
}

// Iniciar Pesquisa
function startResearching(techId) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  
  const t = ErelimState.research.find(item => item.id === techId);
  const dataRes = ErelimState.resources.dados;
  
  if (t && dataRes.stock >= t.cost) {
    // Parar qualquer pesquisa em andamento
    ErelimState.research.forEach(item => {
      if (item.status === "researching") item.status = "available";
    });
    
    dataRes.stock -= t.cost;
    t.status = "researching";
    t.progress = 0;
    addColonyLog(`INICIADA INVESTIGAÇÃO CIENTÍFICA: ${t.name}`, "AMARELO");
    renderActiveTab();
  } else {
    if (window.ErelimSound) window.ErelimSound.playError();
    alert("Dados insuficientes para iniciar esta pesquisa.");
  }
}

// Renderizar painel político
function renderCouncilPanel() {
  const list = document.getElementById("active-laws-list");
  if (!list) return;
  
  let html = "";
  ErelimState.politics.decrees.forEach(d => {
    let btnText = d.active ? "Desativar Decreto" : "Decretar Lei";
    let statusBadge = d.active 
      ? `<span class="alert-badge alert-green" style="font-size:0.75rem; padding:1px 5px;">ATIVADO</span>`
      : `<span class="alert-badge alert-orange" style="font-size:0.75rem; padding:1px 5px;">PROPOSTA</span>`;

    html += `
      <div class="inbox-item">
        <div class="inbox-item-header">
          <strong>${d.name}</strong>
          ${statusBadge}
        </div>
        <p style="margin: 5px 0;">${d.desc}</p>
        
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
          <div font-family="Share Tech Mono">Fundo Conselheiro: ${d.cost} CR</div>
          
          <div style="display:flex; gap:5px;">
            <button class="btn-sys btn-sm" onclick="voteDecree('${d.id}', true)" ${ErelimState.permissions.vote ? "" : "disabled style='opacity:0.5; cursor:not-allowed;'"}>👍 Sim (${d.votesYes})</button>
            <button class="btn-sys btn-sm btn-danger" onclick="voteDecree('${d.id}', false)" ${ErelimState.permissions.vote ? "" : "disabled style='opacity:0.5; cursor:not-allowed;'"}>👎 Não (${d.votesNo})</button>
            <button class="btn-sys btn-sm btn-warning admin-only" style="display: ${document.getElementById("access-role-selector").value === "MESTRE" ? 'inline-block' : 'none'};" onclick="toggleDecreeGM('${d.id}')">${btnText}</button>
          </div>
        </div>
      </div>
    `;
  });
  
  list.innerHTML = html;

  // Facções Relações
  const facList = document.getElementById("pol-factions-list");
  if (facList && window.ErelimDB) {
    let fHtml = "";
    Object.keys(window.ErelimDB.factions).forEach(k => {
      const f = window.ErelimDB.factions[k];
      fHtml += `
        <div class="res-card" style="margin-bottom:5px;">
          <span class="res-name" style="font-weight:bold; color:var(--color-neon-blue);">${f.name}</span>
          <div style="font-size:0.75rem; opacity:0.8; margin-top:3px;">
            Influência: ${f.influence}% | Membros: ${f.membersCount.toLocaleString()} | Popularidade: ${f.popularity}%
          </div>
        </div>
      `;
    });
    facList.innerHTML = fHtml;
  }
}

// Votar no Decreto (Cidadão / Facções simulados)
function voteDecree(id, yes) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  const d = ErelimState.politics.decrees.find(item => item.id === id);
  if (d) {
    if (yes) d.votesYes++;
    else d.votesNo++;
    
    // Simular votos das facções de apoio a cada ciclo
    d.votesYes += Math.floor(Math.random() * 8);
    d.votesNo += Math.floor(Math.random() * 5);
    
    renderCouncilPanel();
  }
}

// Forçar ativação de decreto (GM)
function toggleDecreeGM(id) {
  const d = ErelimState.politics.decrees.find(item => item.id === id);
  if (d) {
    d.active = !d.active;
    addColonyLog(`COMANDO SUPREMO ${d.active ? 'APROVOU' : 'REVOGOU'} O DECRETO: ${d.name}`, "VERMELHO");
    
    // Aplicar efeitos imediatos
    if (d.id === "dec_marcial") {
      ErelimState.military.readiness = d.active ? 100 : 92;
      ErelimState.politics.insurgency = d.active ? 5 : 15;
    }
    
    renderActiveTab();
  }
}

// Terminal Oráculo AI - Enviar Mensagem (Estilo retro typewriter)
function sendOracleMessage() {
  const input = document.getElementById("oracle-input");
  const screen = document.getElementById("oracle-terminal-text");
  if (!input || !screen || !input.value.trim()) return;
  
  const text = input.value.trim().toLowerCase();
  input.value = "";
  
  if (window.ErelimSound) window.ErelimSound.playBeep(800, 0.08);

  screen.innerHTML += `<br><span style="color:var(--color-yellow);">> USER: ${text}</span>`;
  screen.scrollTop = screen.scrollHeight;
  
  let response = "";
  if (text === "help") {
    response = "> COMANDOS DISPONÍVEIS: \n  - 'status': Diagnóstico global de sistemas\n  - 'analisar reator': Relatório do núcleo térmico\n  - 'mutações': Índice mutagênico setorial\n  - 'silencio': Registros históricos da Terra.";
  } else if (text === "status") {
    response = `> RELATÓRIO DO ORÁCULO:\n  - Chronos-Ω: ${Math.floor(ErelimState.chronos/3600)} horas restantes.\n  - Energia: ${ErelimState.resources.energia.stock} kW em reserva.\n  - Status Alimentar: Nível de risco ${ErelimState.resources.alimentos.stock < 10000 ? 'ALTO' : 'ESTÁVEL'}.`;
  } else if (text === "analisar reator") {
    response = `> DIAGNÓSTICO DO REATOR PRINCIPAL:\n  - Frequência: 55Hz\n  - Integridade: ${ErelimState.reactor.efficiency}%\n  - STATUS: ${ErelimState.reactor.status}\n  - Risco de pane nos sistemas inferiores: ALTO. Peças necessárias.`;
  } else if (text === "mutações") {
    response = `> SISTEMA DE SAÚDE GENÉTICA:\n  - Geração Gamma apresenta 15% de variação cromossômica.\n  - Taxa mutagênica global: ${ErelimState.medical.mutations}%.\n  - Cuidado: Contaminação no Setor 20 sob investigação.`;
  } else if (text === "silencio") {
    response = "> ANO 140 P.S.V. (PÓS-SILÊNCIO VERDE)\n  - A Terra cessou transmissões de rádio no século passado.\n  - Toda esperança repousa nas anteparas de Erelim.\n  - Não há sinal de retorno. Não há plano B.";
  } else {
    const cryptic = [
      "> ALERTA: Emissões cósmicas excedendo tolerância estrutural.",
      "> LOG: Fatores sociais apontam para colapso da Geração Gamma em breve.",
      "> DIAGNÓSTICO: Oxigênio residual contém traços de ferrugem atmosférica.",
      "> PROTOCOLO: Em caso de falha total do Reator, ative cápsulas de criostase de classe Alpha."
    ];
    response = cryptic[Math.floor(Math.random() * cryptic.length)];
  }

  // Typewriter effect sutil
  let index = 0;
  screen.innerHTML += `<br><span id="typing-oracle" style="color:var(--color-neon-blue);"></span>`;
  const typingSpan = document.getElementById("typing-oracle");
  
  function type() {
    if (index < response.length) {
      // Sons de escrita sutil
      if (window.ErelimSound && Math.random() > 0.6) window.ErelimSound.playBeep(1000, 0.01, 0.005);
      
      typingSpan.innerHTML += response.charAt(index) === '\n' ? '<br>' : response.charAt(index);
      index++;
      screen.scrollTop = screen.scrollHeight;
      setTimeout(type, 15);
    } else {
      typingSpan.id = ""; // Limpa id para a próxima mensagem
    }
  }
  
  setTimeout(type, 100);
}

// Dashboard de Cidadão do Jogador (Perfil à esquerda)
function setupPlayerCitizenDashboard() {
  // Configura o Cidadão padrão Trystan Vance para o Cidadão Jogador
  if (window.ErelimDB) {
    const c = window.ErelimDB.getCitizen(ErelimState.playerCitizenId);
    if (c) {
      console.log("Cidadão do Jogador definido:", c.name, c.surname);
    }
  }
}

// Inspecionar perfil próprio do jogador
function viewSelfPlayerProfile() {
  viewCitizenDetails(ErelimState.playerCitizenId);
}

// Triggers de Desastres do Mestre (GM Dashboard)
function triggerCrisis(type) {
  if (window.ErelimSound) window.ErelimSound.playAlertAlarm();
  
  let msg = "";
  if (type === "falha_reator") {
    ErelimState.reactor.status = "CRÍTICO";
    ErelimState.reactor.efficiency = 62;
    ErelimState.resources.energia.stock = Math.floor(ErelimState.resources.energia.stock * 0.5);
    msg = "SOBRECARGA NO REATOR PRINCIPAL! Eficiência reduzia para 62%. Pane de energia parcial.";
  } else if (type === "epidemia") {
    ErelimState.medical.epidemicLevel = 45;
    msg = "EPIDEMIA INFECCIOSA ATIVA! Ala médica do Setor 11 em quarentena de emergência.";
  } else if (type === "greve") {
    ErelimState.resources.alimentos.prod = Math.floor(ErelimState.resources.alimentos.prod * 0.3);
    ErelimState.resources.pecas.prod = 5;
    msg = "GREVE OPERÁRIA GERAL! Produção industrial nos setores inferiores paralisada.";
  } else if (type === "sabotagem") {
    ErelimState.resources.oxigenio.stock = Math.floor(ErelimState.resources.oxigenio.stock * 0.3);
    ErelimState.resources.agua.stock = Math.floor(ErelimState.resources.agua.stock * 0.3);
    msg = "SABOTAGEM NO SISTEMA DE SUPRIMENTOS! Oxigênio e Água vazando para o vácuo!";
  } else if (type === "rebeliao") {
    if (window.ErelimDB) {
      const s = window.ErelimDB.sectors.find(item => item.id === 20);
      s.crime = 100;
      s.moral = 0;
      s.eventsHistory.push("INSURGÊNCIA POPULAR ARMADA DECLARADA.");
    }
    msg = "REBELIÃO ARMADA NA ZONA MARGINAL (Setor 20)! Forças de elite alocadas.";
  } else if (type === "golpe_estado") {
    ErelimState.military.loyalty = 30;
    ErelimState.politics.influence = 20;
    msg = "GOLPE DE ESTADO EM CURSO! Lealdade militar fragmentada.";
  } else if (type === "mutacao") {
    ErelimState.medical.mutations = 8.5;
    msg = "MUTAÇÕES ACELERADAS! Radiação cósmica vazando através das blindagens.";
  } else if (type === "oraculo_alerta") {
    msg = "MENSAGEM CRÍTICA DO ORÁCULO: 'O contador Chronos-Ω aproxima-se do limite operacional físico. Preparem o sacrifício de massa.'";
  }

  addColonyLog(msg, "CRÍTICO");
  evaluateAlertLevel();
  renderActiveTab();
}

// Modificadores de Chronos (GM)
function adjustChronos(secs) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  ErelimState.chronos = Math.max(0, ErelimState.chronos + secs);
  updateChronosTimer();
  addColonyLog(`Contador Chronos-Ω ajustado manualmente pelo Mestre.`, "AMARELO");
}

function toggleChronosPause() {
  if (window.ErelimSound) window.ErelimSound.playClick();
  ErelimState.chronosPaused = !ErelimState.chronosPaused;
  const btn = document.getElementById("btn-chronos-pause");
  if (btn) {
    btn.textContent = ErelimState.chronosPaused ? "▶️ Retomar Timer" : "⏸️ Pausar Timer";
    btn.className = ErelimState.chronosPaused ? "btn-sys btn-sm btn-warning active" : "btn-sys btn-sm btn-warning";
  }
  addColonyLog(`Fluxo de tempo Chronos-Ω ${ErelimState.chronosPaused ? 'PAUSADO' : 'RETOMADO'}.`, "AMARELO");
}

function resetChronos() {
  if (window.ErelimSound) window.ErelimSound.playClick();
  ErelimState.chronos = 259200; // 72h
  updateChronosTimer();
  addColonyLog("Contador Chronos-Ω reiniciado em 72:00:00.", "VERDE");
}

// Forçar passagem manual de turno (GM)
function runForceTurn() {
  runSimulationTurn();
  addColonyLog("Ciclo econômico forçado manualmente pelo Comando Supremo.", "AMARELO");
}

// Adicionar recursos gerais (GM)
function addGlobalResources(amt) {
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  Object.keys(ErelimState.resources).forEach(k => {
    ErelimState.resources[k].stock = Math.min(ErelimState.resources[k].capacity, ErelimState.resources[k].stock + amt);
  });
  ErelimState.reactor.efficiency = 100;
  ErelimState.reactor.status = "OPERACIONAL";
  addColonyLog(`Mestre reabasteceu +${amt} unidades de suprimentos gerais.`, "VERDE");
  renderActiveTab();
}

// Chaves de Acesso de Role (Cidadão vs Mestre)
function switchAccessRole(role) {
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  
  const adminElements = document.querySelectorAll(".admin-only");
  if (role === "MESTRE") {
    adminElements.forEach(el => el.style.display = "block");
    addColonyLog("ACESSO AUTORIZADO: MESTRE DE RPG (ADMINISTRADOR SUPREMO).", "VERMELHO");
  } else {
    adminElements.forEach(el => el.style.display = "none");
    // Se estiver na aba do mestre, voltar para central
    const activeSection = document.querySelector("main section.active");
    if (activeSection && activeSection.id === "tab-master-console") {
      switchTab("command-center");
    }
  }
  
  // Sincronizar checkboxes de permissão e atualizar painel
  syncPermissionCheckboxes();
  renderActiveTab();
}

// Sintetizar áudio mute
function toggleMuteSound() {
  if (window.ErelimSound) {
    const isMuted = window.ErelimSound.toggleMute();
    const btn = document.getElementById("sound-toggle");
    if (btn) {
      btn.textContent = isMuted ? "🔊 SOM OFF" : "🔊 SOM ON";
      btn.className = isMuted ? "mute-btn muted" : "mute-btn";
    }
  }
}

// Lógica de Fim do Jogo / Colapso
function triggerColcollapse() {
  if (window.ErelimSound) {
    window.ErelimSound.stopAlarm();
    window.ErelimSound.playError();
  }
  
  document.body.innerHTML = `
    <div style="background-color:#1a0003; color:#ff003c; height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; font-family:'Share Tech Mono', monospace; text-shadow:0 0 5px rgba(255,0,60,0.5);">
      <h1 style="font-size:3.5rem; margin-bottom:20px; letter-spacing:5px; animation:blink 0.5s infinite;">ERELIM COLAPSOU</h1>
      <h2 style="font-size:1.5rem; opacity:0.8; letter-spacing:2px; margin-bottom:40px;">O CRONÔMETRO CHRONOS-Ω CHEGOU A ZERO</h2>
      <p style="max-width:600px; text-align:center; line-height:1.6; font-size:1.1rem; opacity:0.7;">
        O reator principal da colônia colapsou termicamente, rompendo as anteparas e fundindo os setores inferiores. A rede neural do Oráculo cessou sua operação. Toda a atmosfera vazou para o espaço profundo. Não há sobreviventes na Colônia Erelim.<br><br>
        O silêncio é definitivo.
      </p>
      <button onclick="location.reload()" class="btn-sys btn-danger" style="margin-top:40px; padding:12px 24px;">RECONECTAR REDE CENTRAL</button>
    </div>
  `;
}

// Exportação de Relatórios e Backups
function exportData(type) {
  if (window.ErelimSound) window.ErelimSound.playSuccess();

  if (type === "csv" && window.ErelimDB) {
    // Gerar CSV de Setores
    let csv = "ID,Nome,Populacao,Crime,Energia,Moral,Saude,Seguranca\n";
    window.ErelimDB.sectors.forEach(s => {
      csv += `${s.id},"${s.name}",${s.population},${s.crime},${s.energy},${s.moral},${s.health},${s.security}\n`;
    });
    
    downloadFile(csv, "relatorio_setores_erelim.csv", "text/csv");
  } else if (type === "json") {
    // Gerar Save completo em JSON
    const dataStr = localStorage.getItem("erelim_save_state");
    if (dataStr) {
      downloadFile(dataStr, `erelim_core_backup_${new Date().toISOString().split('T')[0]}.json`, "application/json");
    }
  }
}

function downloadFile(content, fileName, contentType) {
  const a = document.createElement("a");
  const file = new Blob([content], {type: contentType});
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
}

// Restaurar do JSON
function importBackupJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed.chronos && parsed.resources) {
        localStorage.setItem("erelim_save_state", e.target.result);
        loadLocalBackup();
        if (window.ErelimSound) window.ErelimSound.playSuccess();
        alert("Simulação restaurada com sucesso do arquivo de backup!");
        location.reload();
      } else {
        throw new Error("Formato inválido");
      }
    } catch (err) {
      if (window.ErelimSound) window.ErelimSound.playError();
      alert("Falha na validação do arquivo de backup. Formato incompatível.");
    }
  };
  reader.readAsText(file);
}

// GM: Criar Cidadão NPC
function openCreateNPCModal() {
  if (window.ErelimSound) window.ErelimSound.playClick();
  
  // Popular select de setores
  const select = document.getElementById("npc-sector");
  if (select && window.ErelimDB) {
    select.innerHTML = window.ErelimDB.sectors.map(s => `<option value="${s.id}">Setor ${s.id} - ${s.name}</option>`).join("");
  }
  
  document.getElementById("npc-creation-modal").classList.add("active");
}

function closeNPCModal() {
  document.getElementById("npc-creation-modal").classList.remove("active");
}

function handleCreateNPC(e) {
  e.preventDefault();
  
  const name = document.getElementById("npc-name").value;
  const surname = document.getElementById("npc-surname").value;
  const age = parseInt(document.getElementById("npc-age").value);
  const gen = document.getElementById("npc-generation").value;
  const sectorId = parseInt(document.getElementById("npc-sector").value);
  const prof = document.getElementById("npc-profession").value;
  const faction = document.getElementById("npc-faction").value;
  const credits = parseInt(document.getElementById("npc-credits").value);

  if (!window.ErelimDB) return;

  // Gerar ID sequencial
  const nextIdNum = Object.keys(window.ErelimDB.citizens).length + 2000;
  const id = `ER-140-${String(nextIdNum).padStart(5, '0')}`;
  
  const newC = window.ErelimDB.createCitizenObject(id, surname, age, gen, sectorId);
  newC.name = name;
  newC.profession = prof;
  newC.faction = faction;
  newC.credits = credits;
  newC.income = Math.floor(credits * 0.15);
  
  // Adicionar ao banco
  window.ErelimDB.citizens[id] = newC;
  
  // Adicionar à família correspondente
  if (window.ErelimDB.families[surname]) {
    window.ErelimDB.families[surname].members.push(id);
  } else {
    // Nova família
    window.ErelimDB.families[surname] = {
      name: surname,
      patrimony: credits,
      prestige: 40,
      influence: 30,
      history: `Linhagem iniciada pelo NPC cadastrado ${name}.`,
      members: [id]
    };
  }

  // Atualizar setor
  const sector = window.ErelimDB.sectors.find(s => s.id === sectorId);
  if (sector) {
    sector.population += 1;
    sector.eventsHistory.push(`Novo cidadão registrado sob ID ${id}.`);
  }

  if (window.ErelimSound) window.ErelimSound.playSuccess();
  closeNPCModal();
  addColonyLog(`Novo cadastro civil criado: ${id} (${name} ${surname})`, "VERDE");
  
  // Atualizar aba ativa
  renderActiveTab();
}

// GM: Punir / Privilegiar cidadãos do modal
function handleGMExecuteCitizen(id) {
  if (window.ErelimDB && window.ErelimDB.executeCitizen(id)) {
    if (window.ErelimSound) window.ErelimSound.playError();
    addColonyLog(`EXECUÇÃO CIVIL CONFIRMADA: Cidadão ${id} removido da grade de sobrevivência.`, "CRÍTICO");
    closeCitizenModal();
    renderActiveTab();
  }
}

function handleGMModifyCredits(id, amt) {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(id);
  if (c) {
    c.credits = Math.max(0, c.credits + amt);
    if (window.ErelimSound) window.ErelimSound.playSuccess();
    addColonyLog(`Ajuste de créditos para ${id}: ${amt} CR. Novo Saldo: ${c.credits} CR`, "AMARELO");
    viewCitizenDetails(id); // Recarregar modal
  }
}

function handleGMHealCitizen(id) {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(id);
  if (c) {
    c.physicalCondition = 100;
    c.psychologicalCondition = 100;
    c.medicalHistory.push(`Regeneração celular imposta por intervenção do Comando Supremo (Ano 140).`);
    if (window.ErelimSound) window.ErelimSound.playSuccess();
    addColonyLog(`Cidadão ${id} regenerado clinicamente.`, "VERDE");
    viewCitizenDetails(id); // Recarregar modal
  }
}

// ==========================================
// SISTEMAS DE EDIÇÃO DINÂMICA DO MESTRE (GM)
// ==========================================

// --- Modais de Recursos ---
function openResourceEditModal(resKey = null) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  
  const keyInput = document.getElementById("res-key");
  const nameInput = document.getElementById("res-display-name");
  const stockInput = document.getElementById("res-stock");
  const capacityInput = document.getElementById("res-capacity");
  const prodInput = document.getElementById("res-prod");
  const consInput = document.getElementById("res-cons");
  
  if (resKey && ErelimState.resources[resKey]) {
    const r = ErelimState.resources[resKey];
    keyInput.value = resKey;
    keyInput.readOnly = true;
    nameInput.value = r.name;
    stockInput.value = r.stock;
    capacityInput.value = r.capacity;
    prodInput.value = r.prod;
    consInput.value = r.cons;
  } else {
    keyInput.value = "";
    keyInput.readOnly = false;
    nameInput.value = "";
    stockInput.value = 1000;
    capacityInput.value = 5000;
    prodInput.value = 100;
    consInput.value = 80;
  }
  
  document.getElementById("resource-edit-modal").classList.add("active");
}

function closeResourceEditModal() {
  document.getElementById("resource-edit-modal").classList.remove("active");
}

function handleSaveResource(e) {
  e.preventDefault();
  const key = document.getElementById("res-key").value.trim().toLowerCase();
  const name = document.getElementById("res-display-name").value.trim();
  const stock = parseInt(document.getElementById("res-stock").value);
  const capacity = parseInt(document.getElementById("res-capacity").value);
  const prod = parseInt(document.getElementById("res-prod").value);
  const cons = parseInt(document.getElementById("res-cons").value);
  
  const isNew = !ErelimState.resources[key];
  
  ErelimState.resources[key] = {
    name,
    stock,
    capacity,
    prod,
    cons
  };
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  closeResourceEditModal();
  addColonyLog(`${isNew ? 'NOVO RECURSO CADASTRADO' : 'RECURSO ALTERADO'}: ${name} (${key})`, "AMARELO");
  
  updateHUDResources();
  renderActiveTab();
}

// --- Modais de Pesquisas ---
function openResearchEditModal(techId = null) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  
  const idHidden = document.getElementById("tech-id-hidden");
  const keyInput = document.getElementById("tech-key");
  const catInput = document.getElementById("tech-category");
  const nameInput = document.getElementById("tech-name");
  const descInput = document.getElementById("tech-desc");
  const costInput = document.getElementById("tech-cost");
  const timeInput = document.getElementById("tech-time");
  const benefitsInput = document.getElementById("tech-benefits");
  const statusInput = document.getElementById("tech-status");
  
  if (techId) {
    const t = ErelimState.research.find(item => item.id === techId);
    if (t) {
      idHidden.value = techId;
      keyInput.value = techId;
      keyInput.readOnly = true;
      catInput.value = t.category;
      nameInput.value = t.name;
      descInput.value = t.desc;
      costInput.value = t.cost;
      timeInput.value = t.time;
      benefitsInput.value = t.benefits;
      statusInput.value = t.status;
    }
  } else {
    idHidden.value = "";
    keyInput.value = "tech_" + Math.random().toString(36).substring(2, 7);
    keyInput.readOnly = false;
    catInput.value = "Energia";
    nameInput.value = "";
    descInput.value = "";
    costInput.value = 1000;
    timeInput.value = 60;
    benefitsInput.value = "";
    statusInput.value = "available";
  }
  
  document.getElementById("research-edit-modal").classList.add("active");
}

function closeResearchEditModal() {
  document.getElementById("research-edit-modal").classList.remove("active");
}

function handleSaveResearch(e) {
  e.preventDefault();
  const idHidden = document.getElementById("tech-id-hidden").value;
  const key = document.getElementById("tech-key").value.trim().toLowerCase();
  const category = document.getElementById("tech-category").value;
  const name = document.getElementById("tech-name").value.trim();
  const desc = document.getElementById("tech-desc").value.trim();
  const cost = parseInt(document.getElementById("tech-cost").value);
  const time = parseInt(document.getElementById("tech-time").value);
  const benefits = document.getElementById("tech-benefits").value.trim();
  const status = document.getElementById("tech-status").value;
  
  if (idHidden) {
    // Editar
    const t = ErelimState.research.find(item => item.id === idHidden);
    if (t) {
      t.category = category;
      t.name = name;
      t.desc = desc;
      t.cost = cost;
      t.time = time;
      t.benefits = benefits;
      t.status = status;
      if (status === "completed") t.progress = 100;
    }
    addColonyLog(`TECNOLOGIA EDITADA: ${name}`, "AMARELO");
  } else {
    // Adicionar nova
    ErelimState.research.push({
      id: key,
      category,
      name,
      desc,
      cost,
      time,
      progress: status === "completed" ? 100 : 0,
      status,
      benefits
    });
    addColonyLog(`NOVA TECNOLOGIA CADASTRADA NA ÁRVORE: ${name}`, "AMARELO");
  }
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  closeResearchEditModal();
  renderActiveTab();
}

// --- Modais de Setores ---
function openSectorEditModal(sectorId) {
  if (window.ErelimSound) window.ErelimSound.playClick();
  
  if (!window.ErelimDB) return;
  const s = window.ErelimDB.sectors.find(item => item.id === sectorId);
  if (!s) return;
  
  document.getElementById("edit-sector-id-hidden").value = sectorId;
  document.getElementById("edit-sector-name").value = `Setor ${s.id} - ${s.name}`;
  document.getElementById("edit-sector-pop").value = s.population;
  document.getElementById("edit-sector-moral").value = s.moral;
  document.getElementById("edit-sector-crime").value = s.crime;
  document.getElementById("edit-sector-energy").value = s.energy;
  document.getElementById("edit-sector-sanitation").value = s.sanitation;
  document.getElementById("edit-sector-health").value = s.health;
  document.getElementById("edit-sector-security").value = s.security;
  document.getElementById("edit-sector-birth").value = s.birthRate;
  document.getElementById("edit-sector-death").value = s.mortalityRate;
  
  document.getElementById("sector-edit-modal").classList.add("active");
}

function closeSectorEditModal() {
  document.getElementById("sector-edit-modal").classList.remove("active");
}

function handleSaveSector(e) {
  e.preventDefault();
  const sectorId = parseInt(document.getElementById("edit-sector-id-hidden").value);
  if (!window.ErelimDB) return;
  
  const s = window.ErelimDB.sectors.find(item => item.id === sectorId);
  if (s) {
    s.population = parseInt(document.getElementById("edit-sector-pop").value);
    s.moral = parseInt(document.getElementById("edit-sector-moral").value);
    s.crime = parseInt(document.getElementById("edit-sector-crime").value);
    s.energy = parseInt(document.getElementById("edit-sector-energy").value);
    s.sanitation = parseInt(document.getElementById("edit-sector-sanitation").value);
    s.health = parseInt(document.getElementById("edit-sector-health").value);
    s.security = parseInt(document.getElementById("edit-sector-security").value);
    s.birthRate = parseFloat(document.getElementById("edit-sector-birth").value);
    s.mortalityRate = parseFloat(document.getElementById("edit-sector-death").value);
    
    s.eventsHistory.push("Indicadores operacionais alterados pelo Comando Supremo.");
  }
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  closeSectorEditModal();
  addColonyLog(`INDICADORES DO SETOR ${sectorId} MODIFICADOS MANUALMENTE`, "AMARELO");
  
  updateColonyStats();
  renderActiveTab();
}

// ===============================================
// SISTEMA DE PERMISSÕES, NARRATIVA E AÇÕES (JOGADOR/GM)
// ===============================================

function populateCustomEventDropdowns() {
  const resSelect = document.getElementById("cust-ev-res-key");
  if (resSelect) {
    let options = '<option value="none">Nenhum Impacto</option>';
    Object.keys(ErelimState.resources).forEach(k => {
      options += `<option value="${k}">${ErelimState.resources[k].name}</option>`;
    });
    resSelect.innerHTML = options;
  }
  
  const sectorSelect = document.getElementById("cust-ev-sector-id");
  if (sectorSelect && window.ErelimDB) {
    let options = '<option value="none">Nenhum Setor</option>';
    window.ErelimDB.sectors.forEach(s => {
      options += `<option value="${s.id}">Setor ${s.id} - ${s.name}</option>`;
    });
    sectorSelect.innerHTML = options;
  }

  // Setores no player panel transfer dropdown
  const playerSectSelect = document.getElementById("player-transfer-sector-select");
  if (playerSectSelect && window.ErelimDB) {
    playerSectSelect.innerHTML = window.ErelimDB.sectors.map(s => 
      `<option value="${s.id}">Setor ${s.id} - ${s.name}</option>`
    ).join("");
  }
}

function syncPermissionCheckboxes() {
  const p = ErelimState.permissions;
  if (document.getElementById("perm-vote")) document.getElementById("perm-vote").checked = p.vote;
  if (document.getElementById("perm-ration")) document.getElementById("perm-ration").checked = p.ration;
  if (document.getElementById("perm-faction")) document.getElementById("perm-faction").checked = p.faction;
  if (document.getElementById("perm-promotion")) document.getElementById("perm-promotion").checked = p.promotion;
  if (document.getElementById("perm-transfer")) document.getElementById("perm-transfer").checked = p.transfer;
  if (document.getElementById("perm-credits")) document.getElementById("perm-credits").checked = p.credits;
}

function updatePermissionsState() {
  ErelimState.permissions.vote = document.getElementById("perm-vote").checked;
  ErelimState.permissions.ration = document.getElementById("perm-ration").checked;
  ErelimState.permissions.faction = document.getElementById("perm-faction").checked;
  ErelimState.permissions.promotion = document.getElementById("perm-promotion").checked;
  ErelimState.permissions.transfer = document.getElementById("perm-transfer").checked;
  ErelimState.permissions.credits = document.getElementById("perm-credits").checked;
  
  saveLocalBackup();
  addColonyLog("Permissões e regras do cidadão atualizadas pelo Mestre.", "AMARELO");
  
  renderActiveTab();
}

function renderPlayerDashboard() {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(ErelimState.playerCitizenId);
  if (!c) return;
  
  // Renderizar o perfil esquerdo
  const profileCard = document.getElementById("player-profile-card");
  if (profileCard) {
    profileCard.innerHTML = `
      <div class="profile-avatar-box">
        <img src="${c.photo}" alt="Avatar">
      </div>
      <div class="profile-details-grid">
        <div class="profile-detail-item">
          <span class="profile-detail-label">Meu Registro</span>
          <div class="profile-detail-val" style="font-size:1.15rem; color:var(--color-neon-blue);">${c.id}</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Nome Completo</span>
          <div class="profile-detail-val">${c.name} ${c.surname}</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Idade / Geração</span>
          <div class="profile-detail-val">${c.age} Anos (${c.generation})</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Cargo Profissional</span>
          <div class="profile-detail-val">${c.profession} (Renda: ${c.income} CR)</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Saldo de Créditos</span>
          <div class="profile-detail-val" style="color:var(--color-yellow); font-weight:bold;">${c.credits.toLocaleString()} CR</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Setor de Residência</span>
          <div class="profile-detail-val">Setor ${c.sectorId} (${c.housing})</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Afiliação Política</span>
          <div class="profile-detail-val">${c.faction}</div>
        </div>
        <div class="profile-detail-item">
          <span class="profile-detail-label">Crença Religiosa</span>
          <div class="profile-detail-val">${c.religion}</div>
        </div>
      </div>
    `;
  }
  
  // Condições de saúde
  document.getElementById("player-health-phys").textContent = `${c.physicalCondition}%`;
  document.getElementById("player-health-phys-bar").style.width = `${c.physicalCondition}%`;
  const physBar = document.getElementById("player-health-phys-bar");
  if (c.physicalCondition > 65) physBar.className = "status-bar high";
  else if (c.physicalCondition > 35) physBar.className = "status-bar med";
  else physBar.className = "status-bar low";

  document.getElementById("player-health-psy").textContent = `${c.psychologicalCondition}%`;
  document.getElementById("player-health-psy-bar").style.width = `${c.psychologicalCondition}%`;
  const psyBar = document.getElementById("player-health-psy-bar");
  if (c.psychologicalCondition > 65) psyBar.className = "status-bar high";
  else if (c.psychologicalCondition > 35) psyBar.className = "status-bar med";
  else psyBar.className = "status-bar low";

  // Inventário
  const invBody = document.getElementById("player-inventory-body");
  if (invBody) {
    if (c.inventory.length === 0) {
      invBody.innerHTML = `<tr><td colspan="3" style="text-align:center; opacity:0.5;">Inventário Vazio.</td></tr>`;
    } else {
      let invHtml = "";
      c.inventory.forEach(item => {
        let type = "Utilitário";
        let desc = "Pode ser negociado ou consumido.";
        if (item.includes("Foto")) { type = "Histórico"; desc = "Aumenta estabilidade mental em caso de crise."; }
        else if (item.includes("Ração")) { type = "Suprimento"; desc = "Ração calórica padrão."; }
        else if (item.includes("Kit") || item.includes("Estimulante")) { type = "Médico"; desc = "Restaura integridade física."; }
        else if (item.includes("Card")) { type = "Acesso"; desc = "Permite entrar em áreas restritas."; }
        
        invHtml += `
          <tr>
            <td><strong>${item}</strong></td>
            <td>${type}</td>
            <td style="opacity:0.7;">${desc}</td>
          </tr>
        `;
      });
      invBody.innerHTML = invHtml;
    }
  }

  // --- Habilitar / Desabilitar Botões por Permissões ---
  const p = ErelimState.permissions;
  
  // Ração
  const btnRation = document.getElementById("btn-action-ration");
  const lockRation = document.getElementById("msg-lock-ration");
  if (p.ration) {
    btnRation.disabled = false;
    lockRation.style.display = "none";
  } else {
    btnRation.disabled = true;
    lockRation.style.display = "block";
  }

  // Fação
  const btnFaction = document.getElementById("btn-action-faction");
  const selectFaction = document.getElementById("player-faction-select");
  const lockFaction = document.getElementById("msg-lock-faction");
  if (p.faction) {
    btnFaction.disabled = false;
    selectFaction.disabled = false;
    lockFaction.style.display = "none";
  } else {
    btnFaction.disabled = true;
    selectFaction.disabled = true;
    lockFaction.style.display = "block";
  }

  // Transferência
  const btnTransfer = document.getElementById("btn-action-transfer");
  const selectTransfer = document.getElementById("player-transfer-sector-select");
  const lockTransfer = document.getElementById("msg-lock-transfer");
  if (p.transfer) {
    btnTransfer.disabled = false;
    selectTransfer.disabled = false;
    lockTransfer.style.display = "none";
  } else {
    btnTransfer.disabled = true;
    selectTransfer.disabled = true;
    lockTransfer.style.display = "block";
  }

  // Promoção
  const btnPromotion = document.getElementById("btn-action-promotion");
  const lockPromotion = document.getElementById("msg-lock-promotion");
  if (p.promotion) {
    btnPromotion.disabled = false;
    lockPromotion.style.display = "none";
  } else {
    btnPromotion.disabled = true;
    lockPromotion.style.display = "block";
  }

  // Gastar Créditos (Comprar item)
  const btnCredits = document.getElementById("btn-action-credits");
  const selectMarketItem = document.getElementById("player-market-item-select");
  const lockCredits = document.getElementById("msg-lock-credits");
  if (p.credits) {
    btnCredits.disabled = false;
    selectMarketItem.disabled = false;
    lockCredits.style.display = "none";
  } else {
    btnCredits.disabled = true;
    selectMarketItem.disabled = true;
    lockCredits.style.display = "block";
  }
}

function playerActionRequestRation() {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(ErelimState.playerCitizenId);
  const resFood = ErelimState.resources.alimentos;

  if (c.credits < 100) {
    if (window.ErelimSound) window.ErelimSound.playError();
    alert("Créditos insuficientes (Necessário 100 CR).");
    return;
  }
  if (resFood.stock < 5) {
    if (window.ErelimSound) window.ErelimSound.playError();
    alert("Reserva de alimentos da colônia esgotada!");
    return;
  }

  c.credits -= 100;
  c.physicalCondition = Math.min(100, c.physicalCondition + 10);
  resFood.stock -= 5;
  c.medicalHistory.push("Ração extra adquirida por 100 CR (Integridade +10%).");
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  addColonyLog(`Cidadão ${c.id} adquiriu Ração Extra por 100 CR.`, "VERDE");
  
  updateHUDResources();
  renderPlayerDashboard();
}

function playerActionTransferSector() {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(ErelimState.playerCitizenId);
  const targetSectorId = parseInt(document.getElementById("player-transfer-sector-select").value);
  
  if (c.sectorId === targetSectorId) {
    alert("Você já reside neste setor.");
    return;
  }

  // Remover população do antigo setor
  const oldS = window.ErelimDB.sectors.find(s => s.id === c.sectorId);
  if (oldS) {
    oldS.population = Math.max(0, oldS.population - 1);
    oldS.eventsHistory.push(`Cidadão ${c.id} transferido para Setor ${targetSectorId}.`);
  }
  
  // Adicionar no novo
  const newS = window.ErelimDB.sectors.find(s => s.id === targetSectorId);
  if (newS) {
    newS.population += 1;
    newS.eventsHistory.push(`Cidadão ${c.id} alocado vindo do Setor ${c.sectorId}.`);
  }

  c.sectorId = targetSectorId;
  c.housing = `Setor ${targetSectorId}, Bloco ${Math.floor(Math.random()*90)+10}, Unidade ${Math.floor(Math.random()*400)+100}`;
  c.professionalHistory.push(`Transferência residencial aprovada para o Setor ${targetSectorId}.`);
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  addColonyLog(`Cidadão ${c.id} transferiu sua residência para o Setor ${targetSectorId}.`, "VERDE");
  
  updateColonyStats();
  renderPlayerDashboard();
}

function playerActionJoinFaction() {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(ErelimState.playerCitizenId);
  const targetFaction = document.getElementById("player-faction-select").value;
  
  if (c.faction === targetFaction) {
    alert("Você já está filiado a esta facção.");
    return;
  }

  const oldFac = c.faction;
  c.faction = targetFaction;
  c.professionalHistory.push(`Afiliação política alterada de ${oldFac} para ${targetFaction}.`);

  // Ajustar popularidade das facções
  if (window.ErelimDB.factions[oldFac]) window.ErelimDB.factions[oldFac].membersCount--;
  if (window.ErelimDB.factions[targetFaction]) window.ErelimDB.factions[targetFaction].membersCount++;
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  addColonyLog(`Cidadão ${c.id} mudou sua aliança política para: ${targetFaction}.`, "VERDE");
  
  renderPlayerDashboard();
}

function playerActionRequestPromotion() {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(ErelimState.playerCitizenId);

  if (c.credits < 300) {
    if (window.ErelimSound) window.ErelimSound.playError();
    alert("Créditos insuficientes para custear a taxa de petição (300 CR).");
    return;
  }

  c.credits -= 300;
  c.professionalHistory.push("Petição de promoção de cargo enviada ao Comando Supremo (Ano 140).");
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  addColonyLog(`CIDADÃO ${c.id} ENVIOU PETIÇÃO DE PROMOÇÃO DE CARGO. Custo: 300 CR.`, "AMARELO");
  
  renderPlayerDashboard();
}

function playerActionBuyItem() {
  if (!window.ErelimDB) return;
  const c = window.ErelimDB.getCitizen(ErelimState.playerCitizenId);
  const item = document.getElementById("player-market-item-select").value;

  if (c.credits < 150) {
    if (window.ErelimSound) window.ErelimSound.playError();
    alert("Créditos insuficientes (Necessário 150 CR).");
    return;
  }

  c.credits -= 150;
  c.inventory.push(item);
  
  if (window.ErelimSound) window.ErelimSound.playSuccess();
  addColonyLog(`Cidadão ${c.id} adquiriu ${item} do mercado por 150 CR.`, "VERDE");
  
  renderPlayerDashboard();
}

function handleTriggerCustomEvent(e) {
  e.preventDefault();
  
  const title = document.getElementById("cust-ev-title").value.trim();
  const severity = document.getElementById("cust-ev-severity").value;
  const desc = document.getElementById("cust-ev-desc").value.trim();
  
  const resKey = document.getElementById("cust-ev-res-key").value;
  const resVal = parseInt(document.getElementById("cust-ev-res-val").value);
  
  const sectorIdVal = document.getElementById("cust-ev-sector-id").value;
  const sectorVar = document.getElementById("cust-ev-sect-var").value;
  const sectorVal = parseInt(document.getElementById("cust-ev-sect-val").value);
  
  // 1. Aplicar Impacto de Recurso
  if (resKey !== "none" && ErelimState.resources[resKey]) {
    const r = ErelimState.resources[resKey];
    r.stock = Math.max(0, Math.min(r.capacity, r.stock + resVal));
  }
  
  // 2. Aplicar Impacto de Setor
  if (sectorIdVal !== "none" && window.ErelimDB) {
    const sId = parseInt(sectorIdVal);
    const s = window.ErelimDB.sectors.find(item => item.id === sId);
    if (s) {
      if (sectorVar === "moral") s.moral = Math.max(0, Math.min(100, s.moral + sectorVal));
      else if (sectorVar === "crime") s.crime = Math.max(0, Math.min(100, s.crime + sectorVal));
      else if (sectorVar === "population") s.population = Math.max(10, s.population + sectorVal);
      else if (sectorVar === "energy") s.energy = Math.max(0, Math.min(100, s.energy + sectorVal));
      
      s.eventsHistory.push(`[EVENTO NARRATIVO] ${title} - Variável ${sectorVar} ajustada em ${sectorVal}.`);
    }
  }
  
  // 3. Registrar Alerta
  const fullMsg = `${title.toUpperCase()}: ${desc}`;
  addColonyLog(fullMsg, severity);
  
  if (window.ErelimSound) {
    if (severity === "VERMELHO" || severity === "PRETO" || severity === "LARANJA") {
      window.ErelimSound.playAlertAlarm();
    } else {
      window.ErelimSound.playSuccess();
    }
  }

  // Resetar campos
  document.getElementById("cust-ev-title").value = "";
  document.getElementById("cust-ev-desc").value = "";
  document.getElementById("cust-ev-res-val").value = "0";
  document.getElementById("cust-ev-sect-val").value = "0";
  
  evaluateAlertLevel();
  updateColonyStats();
  renderActiveTab();
}
