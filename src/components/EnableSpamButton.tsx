import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Linking,
  View,
  ActivityIndicator,
} from 'react-native';
import { SpamCallerModule } from '../types/native';

const SETTINGS_CALL_BLOCKING = 'app-settings:phone#call-blocking-identification';

export function EnableSpamButton() {
  const [loading, setLoading] = useState(false);

  const handleEnableSpamProtection = async () => {
    setLoading(true);
    try {
      await SpamCallerModule.reloadCallDirectory();
      Alert.alert(
        'Spam protection',
        'Call Directory has been reloaded. If the label still does not appear:\n\n' +
          '1. Open Settings → Phone → Call Blocking & Identification\n' +
          '2. Enable "Spam Caller ID" under "Allow These Apps To Block Calls And Provide Caller ID"\n' +
          '3. Return here and tap "Enable Spam Protection" again.',
        [
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
          { text: 'OK' },
        ]
      );
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      Alert.alert(
        'Error',
        message + '\n\nMake sure Call Directory is enabled in Settings → Phone → Call Blocking & Identification.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleEnableSpamProtection}
        disabled={loading}
        activeOpacity={0.8}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Enable Spam Protection</Text>
        )}
      </TouchableOpacity>
      <Text style={styles.hint}>
        Reloads the spam list and requests Call Directory permission. Enable the app in Settings → Phone → Call Blocking & Identification.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 16,
  },
  button: {
    backgroundColor: '#E53935',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  hint: {
    marginTop: 12,
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    paddingHorizontal: 4,
  },
});
