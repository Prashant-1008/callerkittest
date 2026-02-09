import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  AppState,
  AppStateStatus,
} from 'react-native';
import { EnableSpamButton } from './src/components/EnableSpamButton';
import { AfterCallCard, AfterCallInfo } from './src/components/AfterCallCard';

// Demo: show after-call card for the known spam number when app comes to foreground.
// In a full app you would detect "call ended" via CallKit or system APIs and then show this.
const DEMO_SPAM_AFTER_CALL: AfterCallInfo = {
  number: '7011175102',
  category: 'Loan Scam',
};

export default function App() {
  const [afterCallInfo, setAfterCallInfo] = useState<AfterCallInfo | null>(null);

  const handleAppStateChange = useCallback((state: AppStateStatus) => {
    if (state === 'active') {
      // Optional: in a real app you could check last call number from CallKit and match spam list
      // For demo we leave afterCallInfo as user-dismissable or set from elsewhere
    }
  }, []);

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  }, [handleAppStateChange]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.title}>Spam Caller ID</Text>
        <Text style={styles.subtitle}>
          Labels spam and fraud numbers on the iPhone call screen using CallKit.
        </Text>
      </View>

      <EnableSpamButton />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Setup</Text>
        <Text style={styles.steps}>
          1. Tap "Enable Spam Protection" above.{'\n'}
          2. Open Settings → Phone → Call Blocking & Identification.{'\n'}
          3. Turn ON "Spam Caller ID".{'\n'}
          4. Call or receive a call from a known spam number to see the label.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>After a call (demo)</Text>
        <Text style={styles.steps}>
          If you just had a call from 7011175102, we show a warning card below.
        </Text>
        <AfterCallCard info={afterCallInfo} />
        <Text
          style={styles.link}
          onPress={() =>
            setAfterCallInfo((prev) => (prev ? null : DEMO_SPAM_AFTER_CALL))
          }
        >
          {afterCallInfo ? 'Dismiss demo card' : 'Show demo fraud card'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 24,
    paddingBottom: 48,
  },
  header: {
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 15,
    color: '#555',
    marginTop: 6,
    lineHeight: 22,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  steps: {
    fontSize: 14,
    color: '#444',
    lineHeight: 22,
  },
  link: {
    marginTop: 8,
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '500',
  },
});
