import React, { useRef, useState } from 'react';
import {
  BackHandler, Keyboard, KeyboardAvoidingView, Modal, Pressable,
  ScrollView, StatusBar, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { calculatePayroll, fields } from './payroll.mjs';

const initialInputs = { hours: '', rate: '', taxRate: '' };
const resultRows = [
  ['pay', 'Pay'],
  ['overtime', 'Overtime pay'],
  ['total', 'Total pay'],
  ['tax', 'Tax'],
];
const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <PayCalculator />
    </SafeAreaProvider>
  );
}

function PayCalculator() {
  const [screen, setScreen] = useState('Calculator');
  const [drawer, setDrawer] = useState(false);
  const [inputs, setInputs] = useState(initialInputs);
  const [result, setResult] = useState(null);
  const [validation, setValidation] = useState(null);
  const inputRefs = useRef({});

  React.useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'Calculator') return false;
      setScreen('Calculator');
      return true;
    });
    return () => back.remove();
  }, [screen]);

  function navigate(nextScreen) {
    setDrawer(false);
    setScreen(nextScreen);
  }

  function calculate() {
    const outcome = calculatePayroll(inputs);
    if (outcome.error) {
      setValidation(outcome);
      inputRefs.current[outcome.field]?.focus();
      return;
    }
    Keyboard.dismiss();
    setValidation(null);
    setResult(outcome);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open navigation drawer"
          style={styles.menu}
          onPress={() => { Keyboard.dismiss(); setDrawer(true); }}
        >
          {[0, 1, 2].map(line => <View key={line} style={styles.menuLine} />)}
        </Pressable>
        <Text accessibilityRole="header" style={styles.headerTitle}>Pay Calculator</Text>
      </View>

      <KeyboardAvoidingView style={styles.body} behavior="height">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          {screen === 'Calculator' ? (
            <>
              <Text accessibilityRole="header" style={styles.title}>Calculate your pay</Text>
              <View style={styles.card}>
                {fields.map(({ key, label, unit, placeholder }, index) => (
                  <View key={key} style={styles.field}>
                    <Text style={styles.label}>{label}</Text>
                    <View style={[styles.inputRow, validation?.field === key && styles.invalid]}>
                      <TextInput
                        ref={input => { inputRefs.current[key] = input; }}
                        accessibilityLabel={label}
                        style={styles.input}
                        value={inputs[key]}
                        placeholder={placeholder}
                        placeholderTextColor="#64748b"
                        keyboardType="decimal-pad"
                        returnKeyType={index < fields.length - 1 ? 'next' : 'done'}
                        onSubmitEditing={() => {
                          const next = fields[index + 1];
                          if (next) inputRefs.current[next.key]?.focus();
                          else calculate();
                        }}
                        onChangeText={value => {
                          setInputs(previous => ({ ...previous, [key]: value }));
                          setValidation(null);
                          setResult(null);
                        }}
                      />
                      <Text style={styles.unit}>{unit}</Text>
                    </View>
                  </View>
                ))}
                {validation && <Text accessibilityLiveRegion="polite" style={styles.error}>{validation.error}</Text>}
                <Pressable accessibilityRole="button" style={styles.button} onPress={calculate}>
                  <Text style={styles.buttonText}>Calculate pay</Text>
                </Pressable>
              </View>
              <View style={[styles.card, styles.results]} accessibilityLiveRegion="polite">
                <Text accessibilityRole="header" style={styles.sectionTitle}>Pay breakdown</Text>
                {resultRows.map(([key, label]) => (
                  <View key={key} style={[styles.resultRow, key === 'total' && styles.total]}>
                    <Text style={styles.label}>{label}</Text>
                    <Text style={styles.amount}>{result ? currency.format(result[key]) : '—'}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
              <Text accessibilityRole="header" style={styles.title}>About</Text>
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Kamran Omar</Text>
                <Text style={styles.aboutDetail}>Student ID 101564373</Text>
                <Text style={styles.aboutDetail}>COMP3074 · Assignment 2</Text>
              </View>
              <Pressable accessibilityRole="button" style={[styles.button, styles.results]} onPress={() => navigate('Calculator')}>
                <Text style={styles.buttonText}>Back to calculator</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={drawer} transparent animationType="fade" onRequestClose={() => setDrawer(false)}>
        <SafeAreaView style={styles.overlay} accessibilityViewIsModal>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Close navigation drawer"
            onPress={() => setDrawer(false)}
          />
          <View style={styles.drawer}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>Pay Calculator</Text>
            {['Calculator', 'About'].map(item => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: item === screen }}
                style={[styles.drawerItem, item === screen && styles.total]}
                onPress={() => navigate(item)}
              >
                <Text style={styles.label}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#10243a' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, minHeight: 54 },
  menu: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', gap: 4 },
  menuLine: { width: 20, height: 2, borderRadius: 1, backgroundColor: '#fff' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginLeft: 8 },
  body: { flex: 1, backgroundColor: '#eef3f8' },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', padding: 16 },
  title: { fontSize: 27, fontWeight: '800', color: '#10243a', marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#d8e2ed' },
  field: { marginBottom: 10 },
  label: { color: '#17314a', fontSize: 15, fontWeight: '600' },
  inputRow: { marginTop: 4, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#b4c6d8', borderRadius: 8 },
  input: { flex: 1, minHeight: 42, paddingHorizontal: 12, fontSize: 17, color: '#10243a' },
  unit: { paddingHorizontal: 12, color: '#455b70', fontWeight: '600' },
  invalid: { borderColor: '#a4222a' },
  error: { color: '#a4222a', marginBottom: 10 },
  button: { minHeight: 46, backgroundColor: '#006158', borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  results: { marginTop: 12 },
  sectionTitle: { color: '#10243a', fontSize: 19, fontWeight: '800', marginBottom: 6 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingVertical: 6, paddingHorizontal: 8 },
  total: { backgroundColor: '#dff3ed', borderRadius: 7 },
  amount: { color: '#10243a', fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'], flexShrink: 1, textAlign: 'right' },
  aboutDetail: { color: '#455b70', fontSize: 16, marginTop: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(8, 23, 38, 0.56)' },
  drawer: { flex: 1, width: '78%', maxWidth: 320, backgroundColor: '#fff', padding: 18 },
  drawerItem: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, marginTop: 6 },
});
