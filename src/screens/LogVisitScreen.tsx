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
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { HERO_GRADIENT, OUTCOME_COLORS, theme } from '../theme';
import { OUTCOMES, type Outcome } from '../types';
import type { NewVisitInput } from '../useVisits';

interface Props {
  onSave: (input: NewVisitInput) => void;
}

const PLACEHOLDER = '#66719F';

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
        <Text style={styles.eyebrow}>NEW VISIT</Text>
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
          placeholderTextColor={PLACEHOLDER}
          accessibilityLabel="Shop name"
          returnKeyType="done"
        />
        {nameError ? <Text style={styles.error}>{nameError}</Text> : null}

        <Text style={styles.label}>Outcome</Text>
        <View style={styles.chips}>
          {OUTCOMES.map((o) => {
            const selected = outcome === o.value;
            const color = OUTCOME_COLORS[o.value];
            return (
              <Pressable
                key={o.value}
                onPress={() => setOutcome(o.value)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={o.label}
                style={[
                  styles.chip,
                  selected && { borderColor: color, borderWidth: 2, backgroundColor: `${color}26` },
                ]}
              >
                <View
                  style={[
                    styles.chipDot,
                    { backgroundColor: selected ? color : 'transparent', borderColor: color },
                  ]}
                />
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
            <Text style={styles.photoGlyph}>＋</Text>
            <Text style={styles.photoButtonText}>Add photo of shop front</Text>
          </Pressable>
        )}
        {photoError ? <Text style={styles.error}>{photoError}</Text> : null}

        <Pressable
          onPress={handleSave}
          style={styles.saveButton}
          accessibilityLabel="Save visit"
        >
          <LinearGradient
            colors={HERO_GRADIENT}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveGradient}
          >
            <Text style={styles.saveButtonText}>Save visit</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: theme.colors.background },
  container: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
    paddingBottom: theme.spacing.lg,
  },
  eyebrow: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 3,
  },
  title: { fontSize: 32, fontWeight: '900', color: theme.colors.text, marginTop: theme.spacing.xs },
  subtitle: { fontSize: 14, lineHeight: 20, color: theme.colors.textMuted, marginTop: theme.spacing.xs, marginBottom: theme.spacing.md },
  label: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: theme.colors.textSoft,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  input: {
    minHeight: 56,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    paddingHorizontal: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
  },
  inputError: { borderColor: theme.colors.danger },
  noteInput: { minHeight: 110, paddingTop: theme.spacing.md },
  error: { color: theme.colors.danger, fontSize: 13, fontWeight: '600', marginTop: theme.spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  chip: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chipDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  chipText: { fontSize: 14, fontWeight: '600', color: theme.colors.textMuted },
  chipTextSelected: { color: theme.colors.text, fontWeight: '800' },
  photoButton: {
    minHeight: 76,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.primary,
    borderRadius: 18,
    backgroundColor: 'rgba(99,102,241,0.12)',
  },
  photoGlyph: { color: theme.colors.primary, fontSize: 26, fontWeight: '700', lineHeight: 30 },
  photoButtonText: { color: theme.colors.primary, fontWeight: '800', fontSize: 15 },
  preview: { width: '100%', height: 200, borderRadius: 18, resizeMode: 'cover' },
  removeButton: { alignSelf: 'flex-start', marginTop: theme.spacing.sm, minHeight: 44, justifyContent: 'center' },
  removeButtonText: { color: theme.colors.danger, fontWeight: '700', fontSize: 14 },
  saveButton: {
    marginTop: theme.spacing.lg,
    borderRadius: 18,
    overflow: 'hidden',
  },
  saveGradient: { minHeight: 60, alignItems: 'center', justifyContent: 'center' },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 17,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
