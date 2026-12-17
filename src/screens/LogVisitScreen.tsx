import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../theme';
import { OUTCOMES, type Outcome } from '../types';
import type { NewVisitInput } from '../useVisits';

interface Props {
  onSave: (input: NewVisitInput) => void;
}

export function LogVisitScreen({ onSave }: Props) {
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<Outcome>('interested');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const pickPhoto = async () => {
    setPhotoError(null);
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPhotoError('Photo access was denied — you can still log the visit without a photo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.4,
        base64: true,
      });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      // Store a self-contained data URI so the photo survives app restarts
      // on every platform (a gallery uri would not work on web).
      setPhotoUri(
        asset.base64
          ? `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`
          : asset.uri,
      );
    } catch {
      setPhotoError('Could not add that photo — you can still log the visit.');
    }
  };

  const handleSave = () => {
    const trimmed = shopName.trim();
    if (!trimmed) {
      setNameError('Enter the shop name');
      return;
    }
    onSave({ shopName: trimmed, outcome, note: note.trim(), photoUri });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Log a visit</Text>
        <Text style={styles.subtitle}>
          Saved on this phone straight away — sync happens when there&apos;s signal.
        </Text>

        <Text style={styles.label}>Shop name *</Text>
        <TextInput
          style={[styles.input, nameError ? styles.inputError : null]}
          value={shopName}
          onChangeText={(t) => {
            setShopName(t);
            if (t.trim()) setNameError(null);
          }}
          placeholder="e.g. Sunrise Grocers"
          accessibilityLabel="Shop name"
          returnKeyType="done"
        />
        {nameError ? <Text style={styles.error}>{nameError}</Text> : null}

        <Text style={styles.label}>Outcome</Text>
        <View style={styles.chips}>
          {OUTCOMES.map((o) => (
            <Pressable
              key={o.value}
              onPress={() => setOutcome(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: outcome === o.value }}
              accessibilityLabel={o.label}
              style={[styles.chip, outcome === o.value && styles.chipSelected]}
            >
              <Text
                style={[
                  styles.chipText,
                  outcome === o.value && styles.chipTextSelected,
                ]}
              >
                {o.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Note</Text>
        <TextInput
          style={[styles.input, styles.noteInput]}
          value={note}
          onChangeText={setNote}
          placeholder="Anything worth remembering…"
          accessibilityLabel="Note"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.label}>Shop front photo (optional)</Text>
        {photoUri ? (
          <View>
            <Image source={{ uri: photoUri }} style={styles.preview} />
            <Pressable
              onPress={() => setPhotoUri(null)}
              style={styles.removeButton}
              accessibilityLabel="Remove photo"
            >
              <Text style={styles.removeButtonText}>Remove photo</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={pickPhoto}
            style={styles.photoButton}
            accessibilityLabel="Add a photo of the shop front"
          >
            <Text style={styles.photoButtonText}>Add photo of shop front</Text>
          </Pressable>
        )}
        {photoError ? <Text style={styles.error}>{photoError}</Text> : null}

        <Pressable
          onPress={handleSave}
          style={styles.saveButton}
          accessibilityLabel="Save visit"
        >
          <Text style={styles.saveButtonText}>Save visit</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    paddingBottom: theme.spacing.lg,
  },
  title: { fontSize: 26, fontWeight: '800', color: theme.colors.text },
  subtitle: { fontSize: 14, color: theme.colors.textMuted, marginBottom: theme.spacing.md },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  input: {
    minHeight: 52,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius,
    paddingHorizontal: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
  },
  inputError: { borderColor: theme.colors.danger },
  noteInput: { minHeight: 110, paddingTop: theme.spacing.md },
  error: { color: theme.colors.danger, fontSize: 13, marginTop: theme.spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chipSelected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  chipText: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  chipTextSelected: { color: theme.colors.primaryText },
  photoButton: {
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.colors.primary,
    borderRadius: theme.radius,
    backgroundColor: theme.colors.surface,
  },
  photoButtonText: { color: theme.colors.primary, fontWeight: '700', fontSize: 15 },
  preview: { width: '100%', height: 180, borderRadius: theme.radius, resizeMode: 'cover' },
  removeButton: { alignSelf: 'flex-start', marginTop: theme.spacing.sm, minHeight: 44, justifyContent: 'center' },
  removeButtonText: { color: theme.colors.danger, fontWeight: '600', fontSize: 14 },
  saveButton: {
    marginTop: theme.spacing.lg,
    minHeight: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.radius,
    backgroundColor: theme.colors.primary,
  },
  saveButtonText: { color: theme.colors.primaryText, fontWeight: '700', fontSize: 17 },
});
