const usagerSimpleFeatures = {
    dashboard: {
        titre: 'Tableau de bord usager simple',
        energySummary: {
            currentPlan: 'Forfait Bronze',
            kwhRemaining: 150,
            totalKwh: 200,
            progressPercentage: 75,
            estimatedDuration: '5 jours',
        },
        waterSummary: {
            currentPlan: 'Forfait Eau Basique',
            m3Remaining: 10,
            totalM3: 15,
            progressPercentage: 67,
            estimatedDuration: '10 jours',
        },
        realtimeConsumption: {
            energy: [
                { time: '08:00', value: 2.5 },
                { time: '09:00', value: 3.1 },
                { time: '10:00', value: 2.8 },
                { time: '11:00', value: 3.5 },
                { time: '12:00', value: 4.2 },
                { time: '13:00', value: 3.9 },
            ],
            water: [
                { time: '08:00', value: 0.1 },
                { time: '09:00', value: 0.2 },
                { time: '10:00', value: 0.15 },
                { time: '11:00', value: 0.25 },
                { time: '12:00', value: 0.3 },
                { time: '13:00', value: 0.22 },
            ],
        },
        latestTransactions: [
            { id: 'T001', type: 'Recharge Énergie', amount: 10000, date: '2023-10-26', status: 'Completed' },
            { id: 'T002', type: 'Paiement Eau', amount: 5000, date: '2023-10-25', status: 'Completed' },
            { id: 'T003', type: 'Recharge Énergie', amount: 5000, date: '2023-10-20', status: 'Completed' },
        ],
        reportOutageButton: {
            label: 'Signaler une panne',
            types: ['Électricité', 'Eau'],
            form: {
                type: '',
                description: '',
                photo: false,
            },
        },
        waterConsumptionCard: {
            title: 'Consommation eau',
            m3PerDay: 0.75,
            comparisonPreviousMonth: '+5%',
            leakAlert: false,
        },
    },
    payments: {
        titre: 'Paiements',
        expressRechargeOptions: [
            { value: 5000, label: '5 000 Ar' },
            { value: 10000, label: '10 000 Ar' },
            { value: 20000, label: '20 000 Ar' },
            { value: 'custom', label: 'Montant personnalisé' },
        ],
        paymentMethods: [
            { id: 'mobile_money', label: 'Mobile Money' },
            { id: 'carte', label: 'Carte bancaire' },
            { id: 'credit', label: 'Crédit pré-enregistré' },
        ],
        automaticRecharge: {
            energy: { active: true, threshold: 20 },
            water: { active: false, threshold: 3 },
        },
        transactionHistory: [
            { id: 'P001', type: 'Recharge Énergie', amount: 10000, method: 'Mobile Money', date: '2023-10-26', status: 'Completed' },
            { id: 'P002', type: 'Paiement Facture Eau', amount: 7500, method: 'Carte Bancaire', date: '2023-10-20', status: 'Completed' },
            { id: 'P003', type: 'Recharge Énergie', amount: 20000, method: 'Crédit', date: '2023-10-15', status: 'Completed' },
        ],
        payWaterBill: {
            available: true,
            amount: 7500,
        },
    },
    consumption: {
        titre: 'Consommation',
        realtimeGraph: {
            energy: {
                data: [
                    { hour: '00:00', value: 1.2 }, { hour: '03:00', value: 1.1 },
                ],
                trend: 'stable',
                trendIndicator: '→',
            },
            water: {
                data: [
                    { hour: '00:00', value: 0.05 }, { hour: '03:00', value: 0.04 },
                ],
                trend: 'increasing',
                trendIndicator: '↑',
            },
        },
        comparisonPreviousDay: {
            energy: '-10%',
            water: '+2%',
        },
        customThresholdAlerts: {
            energy: { active: true, threshold: 50 },
            water: { active: true, threshold: 1 },
        },
        estimatedBreakdown: {
            lighting: '30%',
            sockets: '50%',
            appliances: '20%',
        },
        ecoScore: {
            value: 75,
            max: 100,
            label: 'Score éco',
        },
    },
    plans: {
        titre: 'Forfaits',
        currentEnergyPlan: {
            name: 'Forfait Bronze',
            type: 'Prépayé',
            quantityAvailable: 150,
            unit: 'kWh',
        },
        currentWaterPlan: {
            name: 'Forfait Eau Basique',
            type: 'Mensuel',
            quantityAvailable: 10,
            unit: 'm³',
        },
        suggestion: 'Pensez au Forfait Argent pour plus d\'avantages.',
        rechargeButton: { label: 'Recharger', action: 'recharge' },
    },
    transactions: {
        titre: 'Transactions',
        history: [
            { date: '2023-10-26', amount: 10000, mode: 'Mobile Money', status: 'Complété', type: 'Énergie' },
            { date: '2023-10-25', amount: 5000, mode: 'Crédit', status: 'Complété', type: 'Énergie' },
            { date: '2023-10-20', amount: 7500, mode: 'Carte Bancaire', status: 'Complété', type: 'Eau' },
            { date: '2023-10-15', amount: 20000, mode: 'Mobile Money', status: 'Complété', type: 'Énergie' },
        ],
        filters: {
            parMois: true,
            parType: ['Énergie', 'Eau'],
        },
        export: {
            format: 'CSV',
            label: 'Exporter en CSV',
        },
    },
    settings: {
        titre: 'Paramètres',
        common: {
            changePassword: { label: 'Changer mot de passe', enabled: true },
            notifications: {
                email: {
                    alert: true,
                    panne: true,
                    facture: true,
                    relanceEau: true,
                },
                sms: {
                    alert: false,
                    panne: true,
                    facture: false,
                    relanceEau: false,
                },
                push: {
                    alert: true,
                    panne: true,
                    facture: true,
                    relanceEau: true,
                },
            },
            language: {
                options: ['Français', 'English'],
                current: 'Français',
            },
            theme: {
                options: ['Clair', 'Sombre'],
                current: 'Clair',
            },
            contactInfo: {
                email: 'user.simple@example.com',
                phone: '+261 34 00 000 00',
            },
            unitPreferences: {
                energy: { current: 'kWh', options: ['kWh', 'Wh'] },
                water: { current: 'm³', options: ['m³', 'L'] },
            },
            twoFactorAuth: { enabled: false },
            dataDownload: { enabled: true, label: 'Télécharger mes données (RGPD)' },
            deleteAccount: { enabled: true, label: 'Supprimer mon compte' },
        },
        waterSettings: {
            gestionCompteur: {
                enabled: true,
                label: 'Gérer mon compteur d\'eau',
                coupled: true,
            },
            alertesFuite: {
                active: true,
                label: 'Alertes de fuite',
            },
            seuilAnormal: {
                active: true,
                value: 2,
                unit: 'm³/jour',
                label: 'Seuil de consommation anormale',
            },
        },
    },
};

module.exports = usagerSimpleFeatures;