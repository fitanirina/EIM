import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import api from './api';

export default function MeterView({ abonnementId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!abonnementId) return;
    const res = await api.getMeter(abonnementId);
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const t = setInterval(fetchData, 5000);
    return () => clearInterval(t);
  }, [abonnementId]);

  if (!abonnementId) return <Text>Aucun abonnement.</Text>;
  if (loading) return <ActivityIndicator />;
  if (!data) return <Text>Erreur lecture compteur.</Text>;

  return (
    <View style={styles.container}>
      <View style={styles.card}><Text style={styles.label}>Puissance instantanée</Text><Text style={styles.value}>{Number(data.instant_power_kw).toFixed(2)} kW</Text></View>
      <View style={styles.card}><Text style={styles.label}>Total aujourd'hui</Text><Text style={styles.value}>{Number(data.total_kwh_today).toFixed(2)} kWh</Text></View>
      <View style={styles.card}><Text style={styles.label}>Dernière MAJ</Text><Text>{new Date(data.timestamp).toLocaleTimeString()}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({ container:{}, card:{ padding:12, backgroundColor:'#fff', borderRadius:10, marginBottom:8 }, label:{ color:'#475569' }, value:{ fontSize:18, fontWeight:'700' } });
