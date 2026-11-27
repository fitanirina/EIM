import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Alert, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import api from './components/api';
import ForfaitScreen from './screens/ForfaitScreen';
import MeterView from './components/MeterView';

const roles = [
  { key: 'usager', label: 'Usager simple' },
  { key: 'pme', label: 'Usager PME' },
  { key: 'technicien', label: 'Technicien' },
  { key: 'gestionnaire', label: 'Gestionnaire' },
  { key: 'autorite', label: 'Autorité' }
];

const roleIcons = {
  usager: 'person',
  pme: 'apartment',
  technicien: 'build',
  gestionnaire: 'dashboard',
  autorite: 'gavel'
};

const actionIcons = {
  payer: 'payment',
  changer_forfait: 'autorenew',
  activer_payg: 'toggle-on',
  consulter_missions: 'assignment',
  scan_qr: 'qr-code-scanner',
  noter_intervention: 'edit'
};

export default function App() {
  const [roleKey, setRoleKey] = useState('usager');
  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [offlineNotes, setOfflineNotes] = useState([]);
  const [page, setPage] = useState('home');
  const [pageProps, setPageProps] = useState({});

  useEffect(() => {
    loadDashboard(roleKey);
    loadOfflineNotes();
  }, [roleKey]);

  const loadDashboard = async (key) => {
    setDashboardLoading(true);
    const data = await api.getDashboard(key);
    setDashboard(data);
    setDashboardLoading(false);
  };

  const loadOfflineNotes = async () => {
    const saved = await AsyncStorage.getItem('offlineNotes');
    if (saved) setOfflineNotes(JSON.parse(saved));
  };

  const saveOfflineNote = async () => {
    if (!note.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir une note avant de l’enregistrer');
      return;
    }
    const updated = [...offlineNotes, { role: roleKey, note, date: new Date().toLocaleString() }];
    await AsyncStorage.setItem('offlineNotes', JSON.stringify(updated));
    setOfflineNotes(updated);
    setNote('');
    setMessage('Note hors ligne enregistrée.');
  };

  const handleAction = async (actionKey, payload = {}) => {
    // navigation actions
    if (actionKey === 'changer_forfait') return navigate('forfait', { abonnementId: dashboard?.abonnementId });
    if (actionKey === 'voir_meter') return navigate('meter', { abonnementId: dashboard?.abonnementId });

    setActionLoading(actionKey);
    setMessage('Traitement en cours...');
    const result = await api.postAction(roleKey, actionKey, payload);
    setMessage(result.message || JSON.stringify(result));
    setActionLoading(null);
  };

  const navigate = (to, props = {}) => {
    setPage(to);
    setPageProps(props);
  };

  if (dashboardLoading && !dashboard) return (
    <View style={[styles.container, { justifyContent:'center', alignItems:'center' }]}>
      <ActivityIndicator size="large" />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EIM Mobile</Text>
      <Text style={styles.subtitle}>Interface mobile de supervision et maintenance.</Text>

      <View style={styles.pickerWrapper}>
        <Text style={styles.label}>Rôle actif :</Text>
        <View style={styles.roleButtons}>
          {roles.map((role) => (
            <TouchableOpacity key={role.key} style={[styles.roleButton, roleKey === role.key && styles.roleButtonActive]} onPress={() => setRoleKey(role.key)}>
              <MaterialIcons name={roleIcons[role.key]} size={18} color={roleKey === role.key ? '#ffffff' : '#0f172a'} style={styles.roleIcon} />
              <Text style={[styles.roleButtonText, roleKey === role.key && styles.roleButtonTextActive]}>{role.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {page === 'home' && (
        <ScrollView style={{ padding: 16 }}>
          {dashboard ? (
            <>
              {dashboardLoading && <Text style={styles.smallLoading}>Actualisation des données...</Text>}
              {dashboard.status && (
                <View style={[styles.statusBox, styles[`status_${dashboard.status.variant}`]]}>
                  <Text style={styles.statusTitle}>{dashboard.status.label}</Text>
                  {dashboard.status.detail ? <Text style={styles.statusDetail}>{dashboard.status.detail}</Text> : null}
                </View>
              )}

              <View>
                {dashboard.indicateurs.map((item) => (
                  <View key={item.label} style={styles.card}>
                    <Text style={styles.cardTitle}>{item.label}</Text>
                    <Text style={styles.cardValue}>{item.value}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.actions}>
                {dashboard.actions.map((action) => (
                  <TouchableOpacity
                    key={action.key}
                    style={[styles.actionButton, actionLoading === action.key && styles.actionButtonDisabled]}
                    onPress={() => handleAction(action.key)}
                    disabled={!!actionLoading}
                  >
                    <MaterialIcons name={actionIcons[action.key] || 'touch-app'} size={18} color="#ffd300" style={styles.actionIcon} />
                    <Text style={styles.actionButtonText}>{actionLoading === action.key ? 'En cours...' : action.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {dashboard.sections?.map((section) => (
                <View key={section.title} style={styles.sectionCard}>
                  <Text style={styles.sectionHeading}>{section.title}</Text>
                  {section.items?.map((item, index) => (
                    <View key={`${section.title}-${index}`} style={{ marginBottom:8 }}>
                      {typeof item === 'string' ? <Text style={styles.sectionItem}>• {item}</Text> : (
                        <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                          <Text>{item.label}</Text>
                          <TouchableOpacity style={styles.smallBtn} onPress={() => {
                            if (item.action === 'voir_forfait') return navigate('forfait', { abonnementId: item.abonnementId });
                            if (item.action === 'gerer_payg') return handleAction('activer_payg', { abonnementId: item.abonnementId, statut: 'activer' });
                            if (item.action === 'voir_meter') return navigate('meter', { abonnementId: item.abonnementId });
                          }}>
                            <Text style={{ color:'#fff' }}>{item.action ? item.action.replace(/_/g,' ') : 'Ouvrir'}</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              ))}

              <View style={styles.offlineBlock}>
                <Text style={styles.sectionTitle}>Intervention hors ligne</Text>
                <TextInput style={styles.textInput} placeholder="Saisir une note ou un constat" value={note} onChangeText={setNote} multiline />
                <TouchableOpacity style={styles.saveButton} onPress={saveOfflineNote}><Text style={styles.saveButtonText}>Enregistrer hors ligne</Text></TouchableOpacity>
              </View>

              <View style={styles.notesList}>
                <Text style={styles.sectionTitle}>Notes hors ligne</Text>
                {offlineNotes.map((item, index) => (
                  <View key={`${item.date}-${index}`} style={styles.noteItem}>
                    <Text style={styles.noteText}>{item.note}</Text>
                    <Text style={styles.noteMeta}>{item.date}</Text>
                  </View>
                ))}
              </View>

              {message ? <Text style={styles.message}>{message}</Text> : null}
            </>
          ) : (
            <Text style={styles.loading}>Chargement...</Text>
          )}
        </ScrollView>
      )}

      {page === 'forfait' && (
        <ForfaitScreen abonnementId={pageProps.abonnementId} onBack={() => navigate('home')} />
      )}

      {page === 'meter' && (
        <View style={{ padding:16 }}>
          <TouchableOpacity onPress={() => navigate('home')} style={{ marginBottom:12 }}><Text>← Retour</Text></TouchableOpacity>
          <MeterView abonnementId={pageProps.abonnementId} />
        </View>
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdf4e8',
    padding: 16,
    paddingTop: 40
  },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 6, color: '#0f172a' },
  subtitle: { fontSize: 14, marginBottom: 16, color: '#334155' },
  pickerWrapper: { marginBottom: 16, backgroundColor: '#fff', borderRadius: 14, padding: 14 },
  label: { fontWeight: '700', marginBottom: 10, color: '#0f172a' },
  roleButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  roleButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#e2e8f0', marginBottom: 8 },
  roleButtonActive: { backgroundColor: '#fb923c' },
  roleButtonText: { color: '#0f172a', fontWeight: '600' },
  roleIcon: { marginRight: 8 },
  roleButtonTextActive: { color: '#ffd300' },
  statusBox: { borderRadius: 16, padding: 14, marginBottom: 16 },
  status_success: { backgroundColor: '#e6f4ea' },
  status_warning: { backgroundColor: '#fff4e5' },
  status_danger: { backgroundColor: '#fee2e2' },
  statusTitle: { fontWeight: '700', color: '#0f172a' },
  statusDetail: { marginTop: 4, color: '#475569' },
  card: { backgroundColor: '#ffffff', borderRadius: 18, padding: 18, marginBottom: 12 },
  cardTitle: { fontWeight: '700', marginBottom: 6, color: '#475569' },
  cardValue: { fontSize: 16, color: '#0033a0' },
  actions: { marginTop: 12, marginBottom: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionButton: { backgroundColor: '#fb923c', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16, minWidth: '48%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  actionIcon: { marginRight: 8 },
  actionButtonText: { color: '#ffd300', fontWeight: '700', textAlign: 'center' },
  sectionCard: { backgroundColor: '#f8fafc', borderRadius: 18, padding: 16, marginBottom: 14 },
  sectionHeading: { fontSize: 16, fontWeight: '700', marginBottom: 8, color: '#0f172a' },
  sectionItem: { color: '#475569', marginBottom: 4 },
  offlineBlock: { marginBottom: 24, backgroundColor: '#ffffff', borderRadius: 18, padding: 16 },
  textInput: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 14, padding: 14, marginBottom: 12, minHeight: 90, backgroundColor: '#f8fafc' },
  saveButton: { backgroundColor: '#fb923c', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16 },
  saveButtonText: { color: '#ffd300', fontWeight: '700', textAlign: 'center' },
  notesList: { marginBottom: 24 },
  noteItem: { backgroundColor: '#f8fafc', borderRadius: 14, padding: 14, marginBottom: 10 },
  noteText: { color: '#0f172a' },
  noteMeta: { marginTop: 8, fontSize: 12, color: '#64748b' },
  message: { marginTop: 10, color: '#047857', fontWeight: '700' },
  loading: { marginTop: 22, color: '#475569' },
  smallBtn: { backgroundColor: '#fb923c', padding: 8, borderRadius: 8 },
  btnTextWhite: { color:'#fff' },
  actionButtonDisabled: { opacity: 0.6 },
  smallLoading: { marginBottom: 10, color: '#475569', fontStyle: 'italic' }
});
