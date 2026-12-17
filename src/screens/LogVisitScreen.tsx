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
  useWindowDimensions,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { DESKTOP_MIN_WIDTH, theme } from '../theme';
import { OUTCOMES, type Outcome } from '../types';
import type { NewVisitInput } from '../useVisits';

interface Props {
  onSave: (input: NewVisitInput) => void;
}

const PLACEHOLDER = '#94A3B8';

export function LogVisitScreen({ onSave }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_MIN_WIDTH;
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
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.container, isDesktop && styles.containerDesktop]}
      >
        <View style={styles.panel}>
          <Text style={styles.title}>Log a visit</Text>
          <Text style={styles.subtitle}>
            Saved on this device straight away — sync happens when a
            connection is available.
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
            placeholderTextColor={PLACEHOLDER}
            accessibilityLabel="Shop name"
            returnKeyType="done"
          />
          {nameError ? <Text style={styles.error}>{nameError}</Text> : null}

          <Text style={styles.label}>Outcome</Text>
          <View style={styles.chips}>
            {OUTCOMES.map((o) => {
              const selected = outcome === o.value;
              return (
                <Pressable
                  key={o.value}
                  onPress={() => setOutcome(o.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={o.label}
                  style={[
                    styles.chip,
                    { flexBasis: isDesktop ? '31%' : '47%' },
                    selected && styles.chipSelected,
                  ]}
                >
                  <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected ? <View style={styles.radioDot} /> : null}
                  </View>
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {o.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Note</Text>
          <TextInput
            style={[styles.input, styles.noteInput]}
            value={note}
            onChangeText={setNote}
            placeholder="Anything worth remembering…"
            placeholderTextColor={PLACEHOLDER}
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
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { flex: 1, backgroundColor: theme.colors.background },
  container: { padding: theme.spacing.md, paddingBottom: theme.spacing.lg },
  containerDesktop: { padding: 28, alignItems: 'center' },
  panel: {
    width: '100%',
    maxWidth: 780,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius,
    padding: theme.spacing.lg,
  },
  title: { fontSize: 24, fontWeight: '700', color: theme.colors.text },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textMuted,
    marginTop: 4,
    marginBottom: theme.spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSoft,
    marginTop: theme.spacing.md,
    marginBottom: 6,
  },
  input: {
    minHeight: 44,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 15,
    color: theme.colors.text,
  },
  inputError: { borderColor: theme.colors.danger },
  noteInput: { minHeight: 104, paddingTop: 10 },
  error: { color: theme.colors.danger, fontSize: 13, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  chip: {
    flexGrow: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chipSelected: { borderColor: theme.colors.primary, backgroundColor: '#EFF4FA' },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: theme.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: theme.colors.primary },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.primary },
  chipText: { fontSize: 14, fontWeight: '500', color: theme.colors.textSoft },
  chipTextSelected: { fontWeight: '700', color: theme.colors.text },
  photoButton: {
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.colors.borderStrong,
    borderRadius: 6,
    backgroundColor: theme.colors.surfaceAlt,
  },
  photoButtonText: { color: theme.colors.primary, fontWeight: '600', fontSize: 14 },
  preview: { width: '100%', height: 220, borderRadius: 6, resizeMode: 'cover' },
  removeButton: { alignSelf: 'flex-start', marginTop: theme.spacing.sm, minHeight: 44, justifyContent: 'center' },
  removeButtonText: { color: theme.colors.danger, fontWeight: '600', fontSize: 14 },
  saveButton: {
    marginTop: theme.spacing.lg,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
  saveButtonText: { color: theme.colors.primaryText, fontWeight: '700', fontSize: 15 },
});
