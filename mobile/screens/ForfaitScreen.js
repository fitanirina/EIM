import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import api from '../components/api';

export default function ForfaitScreen({ abonnementId, onBack }) {
  const [forfaits, setForfaits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const utilisateurId = 1; // placeholder

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    const data = await api.getForfaits();
    setForfaits(data || []);
    setLoading(false);
  };

  const subscribe = async (forfaitId) => {
    setMessage('En cours...');
    const res = await api.subscribeForfait(utilisateurId, forfaitId);
    setMessage(res.message || 'Ok');
    load();
  };

  const change = async (forfaitId) => {
    if (!abonnementId) return setMessage('Aucun abonnement sélectionné');
    setMessage('Changement en cours...');
    const res = await api.changeForfait(abonnementId, forfaitId);
    setMessage(res.message || 'Ok');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}><Text>← Retour</Text></TouchableOpacity>
      <Text style={styles.title}>Forfaits disponibles</Text>
      {loading ? <ActivityIndicator /> : (
        <ScrollView style={styles.list}>
          {forfaits.map((f) => (
            <View key={f.id} style={styles.card}>
              <Text style={styles.cardTitle}>{f.nom} — {f.prix} MGA</Text>
              <Text>{f.description}</Text>
              <Text>Quantité: {f.quantite} {f.unite}</Text>
              <View style={styles.row}>
                <TouchableOpacity style={styles.btn} onPress={() => subscribe(f.id)}>
                  <Text style={styles.btnText}>S'abonner</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnSecondary} onPress={() => change(f.id)}>
                  <Text style={styles.btnText}>Changer</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:16, backgroundColor:'#fff' },
  backButton: { marginBottom:12 },
  title: { fontSize:20, fontWeight:'700', marginBottom:12 },
  list: { flex:1 },
  card: { backgroundColor:'#f8fafc', padding:12, borderRadius:12, marginBottom:10 },
  cardTitle: { fontWeight:'700', marginBottom:6 },
  row: { flexDirection:'row', gap:8, marginTop:8 },
  btn: { backgroundColor:'#fb923c', padding:10, borderRadius:8 },
  btnSecondary: { backgroundColor:'#e2e8f0', padding:10, borderRadius:8 },
  btnText: { color:'#fff', fontWeight:'700' },
  message: { marginTop:12, color:'#047857', fontWeight:'700' }
});
