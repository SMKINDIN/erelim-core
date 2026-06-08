// ERELIM CORE - Banco de Dados de População, Famílias e Setores

const FIRST_NAMES = [
  "Aaron", "Alia", "Balthazar", "Caleb", "Dalia", "Elena", "Felix", "Gideon", "Hana", "Isaac",
  "Jesper", "Kira", "Logan", "Mira", "Nathan", "Orla", "Paul", "Rhea", "Silas", "Talia",
  "Uri", "Valerie", "Wyatt", "Xenia", "Yosef", "Zora", "Marcus", "Kaelen", "Lyra", "Vesper",
  "Dax", "Trystan", "Elysia", "Soren", "Selene", "Orion", "Nova", "Aethelgard", "Cassian", "Riddick"
];

const SURNAMES = [
  "Vance", "Kovacs", "Atreides", "Deckard", "Seldon", "Haldeman", "Gibson", "Miller", "Turing", "Vesper",
  "Acheron", "Morozov", "Solokov", "Vanderbilt", "Ashby", "Ragnar", "Weyland", "Tyrell", "Chiba", "Wallace",
  "Kane", "Sterling", "Kross", "Aldrin", "Sagan", "Lovelace", "Tesla", "Musk", "Gagarin", "Armstrong",
  "Nakamoto", "Bohr", "Curie", "Fermi", "Oppenheimer", "Newton", "Hawking", "Penrose", "Asimov", "Clarke"
];

const PROFESSIONS = {
  Alpha: ["Alto Conselheiro", "Administrador Sênior", "Cientista-Chefe", "Juiz Supremo", "Diretor de Reator"],
  Beta: ["Engenheiro de Fusão", "Operador de Reciclagem", "Médico Avançado", "Oficial de Segurança", "Desenvolvedor de IA", "Logístico de Suprimentos", "Técnico Hidropônico"],
  Gamma: ["Trabalhador Braçal", "Patrulheiro de Setor", "Operador de Drones", "Comerciante Paralelo", "Reciclador de Lixo", "Artista de Holonet", "Desocupado", "Sucateiro"]
};

const RELIGIONS = [
  "Credo da Terra Verde (Nostálgicos)",
  "Preservacionismo do Silêncio",
  "Cientificismo Racionalista",
  "NeoGenismo Evolucionário",
  "Nihilismo de Chronos"
];

const FACTIONS = {
  CONSELHO_CENTRAL: "Conselho Central",
  CREDO_PRESERVACAO: "Credo da Preservação",
  VIGILIA_NEOGENIS: "Vigília NeoGenis",
  MERCADO_CINZENTO: "Mercado Cinzento",
  GANGUES_SETORES_INFERIORES: "Gangues dos Setores Inferiores"
};

const SECTOR_NAMES = [
  "Elite e Comando Supremo", "Administração e Diplomacia", "Defesa e Comando Militar",
  "Medicina Avançada", "Tecnologia e IA", "Pesquisa Científica", "Engenharia e Infraestrutura",
  "Segurança Civil", "Comunicação e Informação", "Educação e Formação", "Saúde Pública",
  "Energia e Reciclagem", "Suprimentos", "Transporte Interno", "Manutenção Mecânica",
  "Serviços Essenciais", "Produção Básica", "Trabalhadores Braçais", "Subproletariado",
  "Zona Marginal"
];

class ErelimDatabase {
  constructor() {
    this.sectors = [];
    this.citizens = {};
    this.families = {};
    this.logs = [];
    this.factions = {};
  }

  initialize() {
    this.initSectors();
    this.initFactions();
    this.seedDatabase();
  }

  initSectors() {
    this.sectors = SECTOR_NAMES.map((name, index) => {
      const id = index + 1;
      
      // Diferenciar o perfil dos setores (Elites vs Trabalhadores vs Marginais)
      let popRatio = 0.05; // Média
      let baseCrime = 10;
      let baseMoral = 70;
      let baseSanitation = 85;
      let baseEnergy = 90;
      let baseSecurity = 80;
      let prodRatio = 1;
      let consRatio = 1;

      if (id <= 3) { // Elites
        popRatio = 0.02;
        baseCrime = 5;
        baseMoral = 85;
        baseSanitation = 95;
        baseEnergy = 98;
        baseSecurity = 95;
        prodRatio = 0.5;
        consRatio = 1.8;
      } else if (id <= 6) { // Pesquisa e Medicina
        popRatio = 0.03;
        baseCrime = 8;
        baseMoral = 75;
        baseSanitation = 90;
        baseEnergy = 95;
        baseSecurity = 85;
        prodRatio = 1.2;
        consRatio = 1.3;
      } else if (id <= 11) { // Serviços de classe média
        popRatio = 0.05;
        baseCrime = 15;
        baseMoral = 65;
        baseSanitation = 80;
        baseEnergy = 85;
        baseSecurity = 70;
        prodRatio = 1.0;
        consRatio = 1.0;
      } else if (id <= 16) { // Industrial e Infraestrutura
        popRatio = 0.08;
        baseCrime = 25;
        baseMoral = 50;
        baseSanitation = 60;
        baseEnergy = 70;
        baseSecurity = 60;
        prodRatio = 2.2;
        consRatio = 1.2;
      } else { // Trabalhadores braçais e Marginais (17 a 20)
        popRatio = 0.14;
        baseCrime = id === 20 ? 85 : 50;
        baseMoral = id === 20 ? 25 : 40;
        baseSanitation = id === 20 ? 15 : 35;
        baseEnergy = id === 20 ? 30 : 55;
        baseSecurity = id === 20 ? 10 : 35;
        prodRatio = 1.5;
        consRatio = 0.7;
      }

      const population = Math.floor(103422 * popRatio);

      // Distribuir facções baseadas no tipo de setor
      const sectorFactions = [];
      if (id <= 3) sectorFactions.push(FACTIONS.CONSELHO_CENTRAL, FACTIONS.CREDO_PRESERVACAO);
      else if (id <= 6) sectorFactions.push(FACTIONS.CONSELHO_CENTRAL, FACTIONS.VIGILIA_NEOGENIS);
      else if (id <= 11) sectorFactions.push(FACTIONS.CONSELHO_CENTRAL, FACTIONS.MERCADO_CINZENTO);
      else if (id <= 16) sectorFactions.push(FACTIONS.MERCADO_CINZENTO, FACTIONS.VIGILIA_NEOGENIS);
      else sectorFactions.push(FACTIONS.GANGUES_SETORES_INFERIORES, FACTIONS.MERCADO_CINZENTO);

      return {
        id,
        name,
        population,
        crime: baseCrime,
        sanitation: baseSanitation,
        energy: baseEnergy,
        production: Math.floor(population * prodRatio * 0.1),
        moral: baseMoral,
        health: baseSanitation + 5 > 100 ? 100 : baseSanitation + 5,
        education: id <= 3 ? 95 : id <= 10 ? 80 : 40,
        security: baseSecurity,
        politicalInfluence: id <= 3 ? 85 : id <= 10 ? 50 : 15,
        factionsPresent: sectorFactions,
        resourcesProduced: id >= 12 && id <= 17 ? ["Energia", "Água", "Alimentos", "Peças Mecânicas"] : ["Dados", "Créditos"],
        resourcesConsumed: ["Energia", "Água", "Oxigênio", "Alimentos"],
        mortalityRate: id >= 18 ? 4.5 : 1.2, // % anual aproximada
        birthRate: id >= 18 ? 5.2 : 2.1,
        eventsHistory: [`Setor ${name} inicializado no banco colonial no Ano 140.`],
        populationHistory: [population - 120, population - 80, population - 45, population]
      };
    });
  }

  initFactions() {
    this.factions = {
      [FACTIONS.CONSELHO_CENTRAL]: {
        name: FACTIONS.CONSELHO_CENTRAL,
        membersCount: 8200,
        influence: 80,
        resources: 90,
        popularity: 45,
        description: "O governo oligárquico de Erelim, liderado pelos remanescentes da Geração Alpha. Foco em controle, lei e ordem.",
        goals: "Manter a ordem colonial a todo custo e racionar os recursos até encontrar uma solução para o Chronos-Ω."
      },
      [FACTIONS.CREDO_PRESERVACAO]: {
        name: FACTIONS.CREDO_PRESERVACAO,
        membersCount: 15400,
        influence: 55,
        resources: 40,
        popularity: 60,
        description: "Facção religiosa que venera o antigo estilo de vida terrestre e rejeita tecnologias invasivas ou modificação genética.",
        goals: "Preservar a pureza da memória da Terra e preparar a colônia para o retorno espiritual ao planeta de origem."
      },
      [FACTIONS.VIGILIA_NEOGENIS]: {
        name: FACTIONS.VIGILIA_NEOGENIS,
        membersCount: 12100,
        influence: 65,
        resources: 75,
        popularity: 50,
        description: "Grupo de cientistas e tecnocratas que advoga por modificações cibernéticas e engenharia genética forçada para sobrevivência.",
        goals: "Acelerar a evolução humana para suportar as condições hostis do espaço profundo e da colônia degradada."
      },
      [FACTIONS.MERCADO_CINZENTO]: {
        name: FACTIONS.MERCADO_CINZENTO,
        membersCount: 22000,
        influence: 45,
        resources: 80,
        popularity: 65,
        description: "Sindicato de contrabando, escambo e comércio não oficial que domina as trocas de peças e rações nos setores industriais.",
        goals: "Sobreviver através do lucro e do livre comércio, ignorando as restrições burocráticas do Conselho Central."
      },
      [FACTIONS.GANGUES_SETORES_INFERIORES]: {
        name: FACTIONS.GANGUES_SETORES_INFERIORES,
        membersCount: 38000,
        influence: 20,
        resources: 30,
        popularity: 35,
        description: "Milícias populares e gangues armadas organizadas nos setores mais pobres e na Zona Marginal contra a opressão da elite.",
        goals: "Redistribuir os suprimentos da elite, derrubar as defesas militares e tomar o controle das hidropônicas."
      }
    };
  }

  seedDatabase() {
    console.log("Semeando população e famílias...");
    // 1. Criar famílias bases
    for (let i = 0; i < 150; i++) {
      const name = SURNAMES[i % SURNAMES.length] + " " + (Math.floor(i / SURNAMES.length) > 0 ? "II" : "");
      const sectorId = Math.floor(Math.random() * 20) + 1;
      
      let prestige = 50;
      let influence = 50;
      let patrimony = 10000;
      
      if (sectorId <= 3) {
        prestige = 80 + Math.floor(Math.random() * 20);
        influence = 75 + Math.floor(Math.random() * 25);
        patrimony = 80000 + Math.floor(Math.random() * 120000);
      } else if (sectorId >= 18) {
        prestige = 10 + Math.floor(Math.random() * 25);
        influence = 5 + Math.floor(Math.random() * 20);
        patrimony = 500 + Math.floor(Math.random() * 2500);
      }

      this.families[name] = {
        name,
        patrimony,
        prestige,
        influence,
        history: `Família estabelecida no Setor ${sectorId} no início da colonização.`,
        members: []
      };
    }

    const familyKeys = Object.keys(this.families);

    // 2. Gerar Cidadãos (Pool de 1200 detalhados)
    let citizenCount = 0;
    
    // Gerar 3 gerações dentro de famílias para dar consistência
    familyKeys.forEach((famName) => {
      const sectorId = Math.floor(Math.random() * 20) + 1;
      
      // Alpha (Avós, 70-98 anos)
      const hasGrandparents = Math.random() > 0.4;
      let gp1Id = null;
      let gp2Id = null;

      if (hasGrandparents) {
        const gp1Age = 70 + Math.floor(Math.random() * 25);
        gp1Id = `ER-140-${String(++citizenCount).padStart(5, '0')}`;
        const gp1 = this.createCitizenObject(gp1Id, famName, gp1Age, "Alpha", sectorId);
        gp1.profession = PROFESSIONS.Alpha[Math.floor(Math.random() * PROFESSIONS.Alpha.length)];
        gp1.maritalStatus = "Casado(a)";
        this.citizens[gp1Id] = gp1;

        const gp2Age = gp1Age - 5 + Math.floor(Math.random() * 10);
        gp2Id = `ER-140-${String(++citizenCount).padStart(5, '0')}`;
        const gp2 = this.createCitizenObject(gp2Id, famName, gp2Age, "Alpha", sectorId);
        gp2.profession = PROFESSIONS.Alpha[Math.floor(Math.random() * PROFESSIONS.Alpha.length)];
        gp2.maritalStatus = "Casado(a)";
        gp2.relationships.spouse = gp1Id;
        gp1.relationships.spouse = gp2Id;
        this.citizens[gp2Id] = gp2;

        this.families[famName].members.push(gp1Id, gp2Id);
      }

      // Beta (Pais, 32-68 anos)
      const parentCount = 1 + Math.floor(Math.random() * 2); // 1 a 2 filhos Beta
      for (let p = 0; p < parentCount; p++) {
        const parentAge = 32 + Math.floor(Math.random() * 32);
        const pId = `ER-140-${String(++citizenCount).padStart(5, '0')}`;
        const parent = this.createCitizenObject(pId, famName, parentAge, "Beta", sectorId);
        parent.profession = PROFESSIONS.Beta[Math.floor(Math.random() * PROFESSIONS.Beta.length)];
        
        if (gp1Id) parent.relationships.parents.push(gp1Id);
        if (gp2Id) parent.relationships.parents.push(gp2Id);
        
        if (gp1Id) this.citizens[gp1Id].relationships.children.push(pId);
        if (gp2Id) this.citizens[gp2Id].relationships.children.push(pId);

        this.citizens[pId] = parent;
        this.families[famName].members.push(pId);

        // Gamma (Netos, 15-30 anos)
        const childCount = Math.floor(Math.random() * 3); // 0 a 2 filhos Gamma por pai/mãe Beta
        for (let c = 0; c < childCount; c++) {
          const childAge = 15 + Math.floor(Math.random() * 15);
          const cId = `ER-140-${String(++citizenCount).padStart(5, '0')}`;
          const child = this.createCitizenObject(cId, famName, childAge, "Gamma", sectorId);
          child.profession = PROFESSIONS.Gamma[Math.floor(Math.random() * PROFESSIONS.Gamma.length)];
          child.relationships.parents.push(pId);
          parent.relationships.children.push(cId);

          this.citizens[cId] = child;
          this.families[famName].members.push(cId);
        }
      }
    });

    console.log(`População detalhada gerada: ${citizenCount} cidadãos organizados em ${familyKeys.length} linhagens.`);
  }

  createCitizenObject(id, lastName, age, generation, sectorId) {
    const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const factionKeys = Object.keys(this.factions);
    
    // Lealdade política baseada na geração e setor
    let loyalty = 50;
    let faction = FACTIONS.MERCADO_CINZENTO;
    
    if (generation === "Alpha") {
      loyalty = 75 + Math.floor(Math.random() * 20);
      faction = Math.random() > 0.5 ? FACTIONS.CONSELHO_CENTRAL : FACTIONS.CREDO_PRESERVACAO;
    } else if (generation === "Beta") {
      loyalty = 45 + Math.floor(Math.random() * 30);
      faction = Math.random() > 0.4 ? FACTIONS.CONSELHO_CENTRAL : FACTIONS.VIGILIA_NEOGENIS;
    } else { // Gamma
      loyalty = 15 + Math.floor(Math.random() * 45);
      faction = Math.random() > 0.5 ? FACTIONS.GANGUES_SETORES_INFERIORES : FACTIONS.MERCADO_CINZENTO;
    }

    // Condição física e psicológica dependente da idade/geração e do setor
    let healthPhys = 80;
    let healthPsy = 75;
    
    if (generation === "Alpha") {
      healthPhys = 30 + Math.floor(Math.random() * 30); // Saúde debilitada
      healthPsy = 55 + Math.floor(Math.random() * 25);
    } else if (sectorId >= 18) {
      healthPhys = 50 + Math.floor(Math.random() * 30); // Trabalhadores braçais/marginais
      healthPsy = 30 + Math.floor(Math.random() * 40);
    } else {
      healthPhys = 70 + Math.floor(Math.random() * 25);
      healthPsy = 60 + Math.floor(Math.random() * 30);
    }

    const education = generation === "Alpha" ? "Superior" : (sectorId <= 8 ? "Médio" : "Básico");
    const credits = generation === "Alpha" ? 5000 + Math.floor(Math.random() * 10000) : (sectorId <= 3 ? 3000 : 200 + Math.floor(Math.random() * 800));

    // Inventário
    const possibleItems = ["Kit Médico", "Ração Sintética", "Água Purificada", "Peça Sobressalente", "E-Tablet Colonial", "Foto da Antiga Terra", "Cartão de Acesso Alfa", "Estimulante Químico"];
    const inventory = ["Ração Sintética"];
    if (Math.random() > 0.3) inventory.push(possibleItems[Math.floor(Math.random() * possibleItems.length)]);
    if (Math.random() > 0.7) inventory.push(possibleItems[Math.floor(Math.random() * possibleItems.length)]);

    return {
      id,
      name: firstName,
      surname: lastName,
      photo: `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${firstName}${lastName}`,
      age,
      generation,
      sectorId,
      profession: "Trabalhador",
      maritalStatus: Math.random() > 0.6 ? "Divorciado(a)" : "Solteiro(a)",
      educationLevel: education,
      physicalCondition: healthPhys,
      psychologicalCondition: healthPsy,
      loyalty,
      faction,
      religion: RELIGIONS[Math.floor(Math.random() * RELIGIONS.length)],
      income: Math.floor(credits * 0.15),
      credits,
      housing: `Setor ${sectorId}, Bloco ${Math.floor(Math.random() * 90) + 10}, Unidade ${Math.floor(Math.random() * 400) + 100}`,
      inventory,
      medicalHistory: [`Exame físico no Ano 139: Saúde geral em ${healthPhys}%`],
      criminalHistory: sectorId >= 18 && Math.random() > 0.7 ? ["Furto de ração energética (Ano 138)"] : ["Nenhum registro criminal."],
      professionalHistory: ["Designado para a infraestrutura básica de Erelim no Ano 135."],
      relationships: {
        spouse: null,
        parents: [],
        children: []
      },
      status: "Alive"
    };
  }

  // Operações de Cidadão
  getCitizen(id) {
    // Se não estiver no pool ativo, gerar estatisticamente para criar a ilusão de 100.000+ cidadãos
    if (!this.citizens[id]) {
      const match = id.match(/^ER-140-(\d+)$/);
      if (match) {
        const num = parseInt(match[1]);
        if (num > 0 && num <= 104000) {
          // Criar dinamicamente e salvar no banco
          const gen = num % 3 === 0 ? "Alpha" : (num % 3 === 1 ? "Beta" : "Gamma");
          const sect = (num % 20) + 1;
          const famName = SURNAMES[num % SURNAMES.length] + " " + (num % 5 === 0 ? "III" : "");
          
          if (!this.families[famName]) {
            this.families[famName] = {
              name: famName,
              patrimony: 5000,
              prestige: 40,
              influence: 30,
              history: "Família colonial simulada via busca.",
              members: []
            };
          }
          
          const citizen = this.createCitizenObject(id, famName, gen === "Alpha" ? 75 : (gen === "Beta" ? 48 : 22), gen, sect);
          this.citizens[id] = citizen;
          this.families[famName].members.push(id);
        }
      }
    }
    return this.citizens[id];
  }

  searchCitizens(query) {
    const list = Object.values(this.citizens);
    const q = query.toLowerCase();
    
    // Busca no pool ativo primeiro
    let results = list.filter(c => 
      c.id.toLowerCase().includes(q) || 
      c.name.toLowerCase().includes(q) || 
      c.surname.toLowerCase().includes(q) || 
      c.profession.toLowerCase().includes(q)
    );

    // Se poucos resultados, gerar alguns dinâmicos baseados no ID buscado
    if (results.length < 5 && query.startsWith("ER-140-")) {
      const citizen = this.getCitizen(query.toUpperCase());
      if (citizen) results.push(citizen);
    }
    
    return results.slice(0, 30); // limitar a 30 resultados
  }

  // Operações de Família
  getFamily(name) {
    return this.families[name];
  }

  executeCitizen(id) {
    const citizen = this.getCitizen(id);
    if (citizen && citizen.status === "Alive") {
      citizen.status = "Dead";
      citizen.physicalCondition = 0;
      citizen.medicalHistory.push(`Morte decretada por Comando Supremo (Administrador) no ciclo atual.`);
      
      // Atualizar estatísticas do setor
      const sector = this.sectors.find(s => s.id === citizen.sectorId);
      if (sector) {
        sector.population = Math.max(0, sector.population - 1);
        sector.eventsHistory.push(`Cidadão registrado ${citizen.id} faleceu por ordem do Comando Supremo.`);
      }
      return true;
    }
    return false;
  }
}

const ErelimDB = new ErelimDatabase();
window.ErelimDB = ErelimDB;
