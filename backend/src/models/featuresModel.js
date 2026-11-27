const usagerSimpleFeatures = {
    dashboard: {
        energySummary: {
            currentPlan: 'Forfait Bronze',
            kwhRemaining: 150,
            totalKwh: 200,
            estimatedDuration: '5 jours',
        },
        waterSummary: {
            currentPlan: 'Forfait Eau Basique',
            m3Remaining: 10,
            totalM3: 15,
            estimatedDuration: '10 jours',
        },
        realtimeConsumption: {
            energy: [
                { time: '08:00', value: 2.5 },
                { time: '09:00', value: 3.1 },
                { time: '10:00', value: 2.8 },
                { time: '11:00', value: 3.5 },
            ],
            water: [
                { time: '08:00', value: 0.1 },
                { time: '09:00', value: 0.2 },
                { time: '10:00', value: 0.15 },
                { time: '11:00', value: 0.25 },
            ],
        },
        latestTransactions: [
            { id: 'T001', type: 'Recharge Énergie', amount: 10000, date: '2023-10-26', status: 'Completed' },
            { id: 'T002', type: 'Paiement Eau', amount: 5000, date: '2023-10-25', status: 'Completed' },
        ],
        reportOutageButton: {
            types: ['électricité', 'eau'],
            form: {
                type: '',
                description: '',
                photo: false,
            },
        },
        waterConsumptionCard: {
            m3PerDay: 0.75,
            comparisonPreviousMonth: '+5%',
        },
    },
    payments: {
        expressRechargeOptions: [5000, 10000, 20000, 'custom'],
        paymentMethods: ['mobile money', 'carte', 'crédit pré-enregistré'],
        automaticRecharge: {
            energy: { active: true, threshold: 20 }, // kWh
            water: { active: false, threshold: 3 }, // m3
        },
        transactionHistory: [
            { id: 'P001', type: 'Recharge Énergie', amount: 10000, method: 'Mobile Money', date: '2023-10-26', status: 'Completed' },
            { id: 'P002', type: 'Paiement Facture Eau', amount: 7500, method: 'Carte Bancaire', date: '2023-10-20', status: 'Completed' },
        ],
        payWaterBill: {
            available: true,
            amount: 7500,
        },
    },
    consumption: {
        realtimeGraph: {
            energy: {
                data: [
                    { hour: '00:00', value: 1.2 }, { hour: '01:00', value: 1.1 }, // ...
                ],
                trend: 'stable',
            },
            water: {
                data: [
                    { hour: '00:00', value: 0.05 }, { hour: '01:00', value: 0.04 }, // ...
                ],
                trend: 'increasing',
            },
        },
        comparisonPreviousDay: {
            energy: '-10%',
            water: '+2%',
        },
        customThresholdAlerts: {
            energy: { active: true, threshold: 50 }, // kWh
            water: { active: true, threshold: 1 }, // m3
        },
        estimatedBreakdown: {
            lighting: '30%',
            sockets: '50%',
            appliances: '20%',
        },
        ecoScore: 75, // out of 100
    },
    plans: {
        currentEnergyPlan: { name: 'Forfait Bronze', type: 'Prépayé', quantityAvailable: 150 },
        currentWaterPlan: { name: 'Forfait Eau Basique', type: 'Mensuel', quantityAvailable: 10 },
        suggestion: 'Pensez au Forfait Argent pour plus d'avantages.',
    },
    transactions: {
        history: [
            { date: '2023-10-26', amount: 10000, mode: 'Mobile Money', status: 'Completed', type: 'Énergie' },
            { date: '2023-10-25', amount: 5000, mode: 'Crédit', status: 'Completed', type: 'Énergie' },
            { date: '2023-10-20', amount: 7500, mode: 'Carte Bancaire', status: 'Completed', type: 'Eau' },
        ],
        filters: ['month'],
        export: ['CSV'],
    },
    settings: {
        common: {
            changePassword: true,
            notifications: {
                email: { alert: true, outage: true, bill: true, waterReminder: true },
                sms: { alert: false, outage: true, bill: false, waterReminder: false },
                push: { alert: true, outage: true, bill: true, waterReminder: true },
            },
            language: ['fr', 'en'],
            theme: ['light', 'dark'],
            contactInfo: {
                email: 'user.simple@example.com',
                phone: '+261 34 00 000 00',
            },
            unitPreferences: {
                energy: 'kWh',
                water: 'm³',
            },
            twoFactorAuth: false,
            dataDownload: true,
            deleteAccount: true,
        },
        waterMeterManagement: {
            coupled: true,
            alerts: {
                leakDetection: { active: true },
                abnormalConsumptionThreshold: { active: true, threshold: 2 }, // m3/day
            },
        },
    },
};

const usagerPMEFeatures = {
    dashboard: {
        energySummary: {
            currentPlan: 'Forfait Gold PME',
            kwhRemaining: 1500,
            totalKwh: 2000,
            estimatedDuration: '15 jours',
        },
        waterSummary: {
            currentPlan: 'Forfait Eau Pro',
            m3Remaining: 100,
            totalM3: 150,
            estimatedDuration: '20 jours',
        },
        realtimeConsumption: {
            energy: [
                { time: '08:00', value: 15.5 },
                { time: '09:00', value: 20.1 },
                { time: '10:00', value: 18.8 },
                { time: '11:00', value: 22.5 },
            ],
            water: [
                { time: '08:00', value: 1.1 },
                { time: '09:00', value: 1.5 },
                { time: '10:00', value: 1.3 },
                { time: '11:00', value: 1.8 },
            ],
        },
        latestTransactions: [
            { id: 'TPME001', type: 'Recharge Énergie', amount: 100000, date: '2023-10-26', status: 'Completed' },
            { id: 'TPME002', type: 'Paiement Eau', amount: 25000, date: '2023-10-25', status: 'Completed' },
        ],
        reportOutageButton: {
            types: ['électricité', 'eau'],
            priority: ['critique', 'normal'],
            form: {
                type: '',
                description: '',
                priority: '',
            },
        },
        multiZoneAlerts: [
            { zone: 'Atelier', status: 'green' },
            { zone: 'Bureau', status: 'orange' },
            { zone: 'Stock', status: 'red' },
        ],
        waterConsumptionCard: {
            m3PerDay: 5.75,
            comparisonPreviousMonth: '+10%',
        },
    },
    payments: {
        expressRechargeOptions: [50000, 100000, 200000, 'custom'],
        paymentMethods: ['mobile money', 'carte', 'virement bancaire'],
        automaticRecharge: {
            energy: { active: true, threshold: 200 }, // kWh
            water: { active: true, threshold: 10 }, // m3
        },
        transactionHistory: [
            { id: 'PPME001', type: 'Recharge Énergie', amount: 100000, method: 'Virement', date: '2023-10-26', status: 'Completed' },
            { id: 'PPME002', type: 'Paiement Facture Eau', amount: 25000, method: 'Carte Bancaire', date: '2023-10-20', status: 'Completed' },
        ],
        detailedInvoice: {
            available: true,
            withVAT: true,
            export: ['PDF'],
        },
        payWaterBill: {
            available: true,
            amount: 25000,
        },
    },
    consumption: {
        realtimeGraph: {
            energy: {
                data: [
                    { hour: '00:00', value: 10.2 }, { hour: '01:00', value: 9.8 }, // ...
                ],
                trend: 'increasing',
            },
            water: {
                data: [
                    { hour: '00:00', value: 0.8 }, { hour: '01:00', value: 0.7 }, // ...
                ],
                trend: 'stable',
            },
        },
        comparisonPreviousDay: {
            energy: '+5%',
            water: '-3%',
        },
        customThresholdAlerts: {
            energy: { active: true, threshold: 500 }, // kWh
            water: { active: true, threshold: 5 }, // m3
        },
        estimatedBreakdown: {
            lighting: '20%',
            machines: '60%',
            office: '20%',
        },
        ecoScore: 60,
        byZone: {
            energy: {
                atelier: { current: 50, trend: 'up' },
                bureau: { current: 20, trend: 'down' },
                stock: { current: 30, trend: 'stable' },
            },
            water: {
                atelier: { current: 2, trend: 'up' },
                bureau: { current: 1, trend: 'down' },
                stock: { current: 0.5, trend: 'stable' },
            },
        },
    },
    plans: {
        currentEnergyPlan: { name: 'Forfait Gold PME', type: 'Postpayé', quantityAvailable: 1500 },
        currentWaterPlan: { name: 'Forfait Eau Pro', type: 'Mensuel', quantityAvailable: 100 },
        multiplePlans: true,
        suggestion: 'Optimisez vos coûts avec le Forfait Platine PME.',
    },
    multiZoneAlerts: {
        zones: [
            { name: 'Atelier', threshold: { energy: 100, water: 5 }, indicator: 'red' },
            { name: 'Bureau', threshold: { energy: 50, water: 2 }, indicator: 'orange' },
            { name: 'Stock', threshold: { energy: 75, water: 3 }, indicator: 'green' },
        ],
        customizableThresholds: true,
    },
    timeSlots: {
        programming: [
            { name: 'Nuit', interval: '22:00-06:00', limitation: { energy: '50%', water: 'auto-cut' } },
            { name: 'Weekend', interval: 'Sat-Sun', limitation: { energy: '20%', water: 'auto-cut' } },
        ],
    },
    settings: {
        common: {
            changePassword: true,
            notifications: {
                email: { alert: true, outage: true, bill: true, waterReminder: true },
                sms: { alert: true, outage: true, bill: true, waterReminder: true },
                push: { alert: true, outage: true, bill: true, waterReminder: true },
            },
            language: ['fr', 'en'],
            theme: ['light', 'dark'],
            contactInfo: {
                email: 'pme.user@example.com',
                phone: '+261 32 00 000 00',
            },
            unitPreferences: {
                energy: 'kWh',
                water: 'm³',
            },
            twoFactorAuth: true,
            dataDownload: true,
            deleteAccount: false,
        },
        zoneManagement: {
            zones: [
                { name: 'Atelier', associatedEquipment: ['Machine A', 'Machine B'] },
                { name: 'Bureau', associatedEquipment: ['Climatiseur', 'Ordinateurs'] },
            ],
        },
    },
};

const technicienFeatures = {
    dashboard: {
        interventionsInProgress: {
            count: 3,
            urgency: 'high',
        },
        latestFieldAlerts: [
            { id: 'A001', type: 'Panne Énergie', location: 'Antananarivo', urgency: 'critique', date: '2023-10-27' },
            { id: 'A002', type: 'Fuite Eau', location: 'Toamasina', urgency: 'normale', date: '2023-10-27' },
        ],
    },
    explainIntervention: {
        form: {
            type: ['dépannage', 'préventif'],
            fluidType: ['électricité', 'eau'],
            equipment: '',
            description: '',
            partsChanged: [],
            photos: { before: true, after: true },
            actualDuration: '',
            digitalSignature: true,
        },
    },
    interventionsInProgress: {
        list: [
            { id: 'I001', status: 'En cours', date: '2023-10-27', client: 'Usager PME X', priority: 'Critique' },
            { id: 'I002', status: 'Planifiée', date: '2023-10-28', client: 'Usager Simple Y', priority: 'Normale' },
        ],
        buttons: ['Démarrer', 'Terminer'],
    },
    alertsMap: {
        interactive: true,
        colorCodes: {
            red: 'Zone à traiter (urgence)',
            yellow: 'Inspection programmée',
            green: 'OK / Résolu',
        },
        waterLeakIcon: true,
        legend: true,
        buttons: ['Consulter zone', 'Démarrer intervention'],
        filters: ['géographique', 'type de fluide'],
    },
    settings: {
        common: {
            changePassword: true,
            notifications: {
                email: { alert: true, outage: true, bill: false, waterReminder: true },
                sms: { alert: true, outage: true, bill: false, waterReminder: true },
                push: { alert: true, outage: true, bill: false, waterReminder: true },
            },
            language: ['fr', 'en'],
            theme: ['light', 'dark'],
            contactInfo: {
                email: 'technicien@example.com',
                phone: '+261 33 00 000 00',
            },
            unitPreferences: {
                energy: 'kWh',
                water: 'm³',
            },
            twoFactorAuth: false,
            dataDownload: false,
            deleteAccount: false,
        },
        fieldPreferences: {
            offlineMode: true,
            notifications: true,
        },
    },
};

const gestionnaireFeatures = {
    dashboard: {
        keyIndicators: {
            openOutages: 12,
            slaResolutionRate: '95%',
            activeSubscribers: 2500,
        },
    },
    viewAlerts: {
        list: [
            { id: 'AL001', type: 'Panne signalée', user: 'Usager Simple A', date: '2023-10-27' },
            { id: 'AL002', type: 'Dépassement seuil eau', user: 'Usager PME B', date: '2023-10-27' },
        ],
        acknowledgement: true,
        transformToOutage: true,
    },
    manageOutages: {
        interactiveMap: true,
        colorCodes: {
            red: 'À traiter',
            yellow: 'En cours',
            green: 'Résolu',
        },
        legend: true,
        outageDetails: true,
        assignTechnician: true,
        slaTracking: true,
        filterByType: ['électricité', 'eau'],
        differentiatedIcon: {
            electricity: '⚡',
            water: '💧',
        },
    },
    subscribers: {
        table: [
            { id: 'SUB001', name: 'Usager Simple A', type: 'Simple', status: 'Actif', plan: 'Bronze', history: true },
            { id: 'SUB002', name: 'Usager PME B', type: 'PME', status: 'Actif', plan: 'Gold', history: true },
        ],
        search: true,
        filter: ['role', 'status'],
    },
    payg: {
        prepaidMeters: {
            energy: [{ id: 'EM001', balance: 5000 }],
            water: [{ id: 'WM001', balance: 2000 }],
        },
        manualBlockUnlock: true,
        rechargeConsumptionHistory: true,
    },
    settings: {
        common: {
            changePassword: true,
            notifications: {
                email: { alert: true, outage: true, bill: true, waterReminder: true },
                sms: { alert: true, outage: true, bill: true, waterReminder: true },
                push: { alert: true, outage: true, bill: true, waterReminder: true },
            },
            language: ['fr', 'en'],
            theme: ['light', 'dark'],
            contactInfo: {
                email: 'gestionnaire@example.com',
                phone: '+261 30 00 000 00',
            },
            unitPreferences: {
                energy: 'kWh',
                water: 'm³',
            },
            twoFactorAuth: true,
            dataDownload: true,
            deleteAccount: false,
        },
        configuration: {
            sla: true,
            globalThresholds: true,
            technicianManagement: true,
        },
    },
};

const autoriteFeatures = {
    dashboard: {
        macroIndicators: {
            totalSavings: { energy: '150 MWh', water: '5000 m³' },
            co2Reduction: '100 tonnes',
            outageRate: '2%',
        },
    },
    impactReport: {
        periodSelection: true,
        scopeSelection: ['région', 'type usagers'],
        pdfGeneration: true,
        graphsInterpretations: true,
    },
    dataExport: {
        types: ['conso énergie', 'conso eau', 'paiements', 'pannes', 'alertes'],
        formats: ['CSV', 'JSON'],
        scheduledEmailExport: true,
    },
    regionalPlan: {
        map: true,
        colorCodes: {
            red: 'Secteur en réparation (intervention en cours)',
            yellow: 'Maintenance programmée',
            green: 'Normal',
            stressHydrique: 'Secteur avec stress hydrique', // Added for water management
        },
        legend: true,
        readOnly: true,
    },
    settings: {
        common: {
            changePassword: true,
            notifications: {
                email: { alert: true, outage: true, bill: true, waterReminder: true },
                sms: { alert: false, outage: false, bill: false, waterReminder: false },
                push: { alert: false, outage: false, bill: false, waterReminder: false },
            },
            language: ['fr', 'en'],
            theme: ['light', 'dark'],
            contactInfo: {
                email: 'autorite@example.com',
                phone: '+261 31 00 000 00',
            },
            unitPreferences: {
                energy: 'kWh',
                water: 'm³',
            },
            twoFactorAuth: true,
            dataDownload: true,
            deleteAccount: false,
        },
        regionalParameters: {
            objectives: true,
            reporting: true,
        },
    },
};

module.exports = {
    usagerSimpleFeatures,
    usagerPMEFeatures,
    technicienFeatures,
    gestionnaireFeatures,
    autoriteFeatures,
};
