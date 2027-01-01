import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import * as Speech from 'expo-speech';
import { COMMUNICATION_CARDS } from '@temuramah/shared';
import { usePinnedIdentity } from './identity';
import { PageHeader } from './page-header';
const cardIcons = {
  nonverbal: 'chatbubbles-outline',
  deaf: 'ear-outline',
  toilet: 'accessibility-outline',
  seat: 'person-outline',
  help: 'help-buoy-outline',
  price: 'pricetag-outline',
  reply: 'create-outline',
};
import {
  Screen,
  Heading,
  Body,
  Muted,
  Button,
  Panel,
  Input,
  Notice,
  s,
  useTheme,
  colors,
} from './ui';
function FullCard({ message, onClose }) {
  useKeepAwake();
  const [replyMode, setReplyMode] = useState(false),
    [staffReady, setStaffReady] = useState(false),
    [reply, setReply] = useState(''),
    [showReply, setShowReply] = useState(false),
    [notice, setNotice] = useState('');
  useEffect(
    () => () => {
      Speech.stop().catch(() => {});
    },
    [],
  );
  async function speak() {
    try {
      await Speech.stop();
      const voices = await Speech.getAvailableVoicesAsync();
      const voice = voices.find((item) =>
        item.language.toLowerCase().startsWith('id'),
      );
      if (!voice) {
        setNotice(
          'Suara bahasa Indonesia tidak tersedia. Pesan tetap dapat dibaca.',
        );
        return;
      }
      Speech.speak(showReply ? reply : message, {
        language: 'id-ID',
        voice: voice.identifier,
        onError: () =>
          setNotice('Suara tidak dapat diputar. Pesan tetap terlihat.'),
      });
      setNotice('Jika suara tidak terdengar, pesan tetap dapat dibaca.');
    } catch {
      setNotice('Suara tidak dapat diputar. Pesan tetap terlihat.');
    }
  }
  const control = (label, icon, onPress) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        minHeight: 52,
        padding: 14,
        borderWidth: 1,
        borderColor: colors.onDarkLine,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Ionicons name={icon} size={20} color={colors.surface} />
      <Text style={{ color: colors.surface, fontSize: 14, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.brandDeep }}>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={{ padding: 20, gap: 18, flex: 1 }}>
          <View style={s.between}>
            {control('Kembali', 'arrow-back', onClose)}
            <Text style={{ color: colors.onDarkMuted, fontSize: 12 }}>
              Kartu komunikasi
            </Text>
          </View>
          {replyMode && !staffReady && !showReply ? (
            <View style={{ flex: 1, justifyContent: 'center', gap: 22 }}>
              <Text style={{ color: colors.surface, fontSize: 30, lineHeight: 38, fontWeight: '700' }}>Serahkan ponsel kepada petugas</Text>
              <Text style={{ color: colors.onDarkMuted, fontSize: 18, lineHeight: 27 }}>Pesan pengunjung:</Text>
              <Text style={{ color: colors.surface, fontSize: 25, lineHeight: 35, fontWeight: '600' }}>{message}</Text>
              <Button onPress={() => setStaffReady(true)}>Petugas siap menjawab</Button>
            </View>
          ) : replyMode && !showReply ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 20, paddingVertical: 25 }}
            >
              <Text
                style={{
                  color: colors.surface,
                  fontSize: 26,
                  lineHeight: 34,
                  fontWeight: '700',
                }}
              >
                Balasan petugas
              </Text>
              <Text style={{ color: colors.onDarkMuted, fontSize: 17, lineHeight: 26 }}>Pesan pengunjung: {message}</Text>
              <Text style={{ color: colors.onDarkMuted, fontSize: 17, lineHeight: 26 }}>Ketik jawaban untuk pengunjung.</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {['Ya', 'Tidak', 'Ikuti saya', 'Tunggu sebentar', 'Di sebelah kiri'].map((value) => (
                  <Pressable key={value} accessibilityRole="button" onPress={() => setReply(value)} style={{ minHeight: 48, borderWidth: 1, borderColor: colors.onDarkLine, borderRadius: 24, paddingHorizontal: 16, justifyContent: 'center' }}>
                    <Text style={{ color: colors.surface, fontSize: 15 }}>{value}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                accessibilityLabel="Ketik balasan petugas"
                multiline
                autoCorrect={false}
                spellCheck={false}
                value={reply}
                onChangeText={setReply}
                maxLength={500}
                placeholder="Tulis jawaban di sini…"
                placeholderTextColor={colors.onDarkMuted}
                style={{
                  color: colors.surface,
                  borderColor: colors.onDarkLine,
                  borderWidth: 1,
                  padding: 18,
                  minHeight: 170,
                  borderRadius: 8,
                  fontSize: 24,
                  textAlignVertical: 'top',
                }}
              />
              <Button
                disabled={!reply.trim()}
                onPress={() => setShowReply(true)}
              >
                Tampilkan balasan
              </Button>
              {control('Kembali ke pesan', 'arrow-back', () =>
                setReplyMode(false),
              )}
            </ScrollView>
          ) : (
            <>
              <ScrollView
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: 'center',
                  paddingVertical: 35,
                }}
              >
                <Text
                  accessibilityLiveRegion="polite"
                  style={{
                    color: colors.surface,
                    fontSize: 36,
                    lineHeight: 48,
                    fontWeight: '600',
                    textAlign: 'left',
                  }}
                >
                  {showReply ? reply : message}
                </Text>
              </ScrollView>
              {!!notice && (
                <Text
                  accessibilityLiveRegion="polite"
                  style={{ color: colors.onDarkMuted, fontSize: 13, lineHeight: 20 }}
                >
                  {notice}
                </Text>
              )}
              {showReply && <Text style={{ color: colors.onDarkMuted, fontSize: 15 }}>Balasan petugas</Text>}
              {!showReply && control('Balasan petugas', 'create-outline', () => setReplyMode(true))}
              {control(showReply ? 'Bacakan balasan' : 'Bacakan pesan', 'volume-high-outline', speak)}
              {showReply
                ? control('Balas lagi', 'create-outline', () => {
                    setReply('');
                    setShowReply(false);
                    setStaffReady(true);
                  })
                : null}
              {showReply && control('Selesai', 'checkmark-outline', onClose)}
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export default function CommunicationScreen() {
  const [message, setMessage] = useState(''),
    [custom, setCustom] = useState('');
  const { pinned } = useLocalSearchParams();
  const identity = usePinnedIdentity();
  const c = useTheme();
  useEffect(() => {
    if (pinned === '1' && identity.ready && identity.pinned) setMessage(identity.pinned.message);
  }, [pinned, identity.ready, identity.pinnedId]);
  if (message)
    return <FullCard message={message} onClose={() => setMessage('')} />;
  return (
    <Screen top>
      <View style={[s.row, { minHeight: 48, gap: 12 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Kembali" onPress={() => router.back()} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="arrow-back" size={24} color={c.ink} />
        </Pressable>
      </View>
      <PageHeader title="Kartu komunikasi" />
      <Muted>
        Pilih pesan dan tunjukkan layar kepada petugas. Dapat digunakan tanpa
        akun dan tanpa koneksi.
      </Muted>
      <Button icon="expand-outline" onPress={() => setMessage(identity.pinned.message)}>Tampilkan kartu identitas saya</Button>
      <Heading small>Pesan cepat</Heading>
      {COMMUNICATION_CARDS.map((card) => (
        <Pressable
          key={card.id}
          accessibilityRole="button"
          accessibilityLabel={`Tampilkan pesan: ${card.message}`}
          onPress={() => setMessage(card.message)}
          style={{
            backgroundColor: c.surface,
            borderWidth: 1,
            borderColor: c.line,
            padding: 18,
            borderRadius: 8,
            minHeight: 62,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <Ionicons name={cardIcons[card.id] || 'chatbubbles-outline'} size={23} color={c.ink} />
          <Body style={{ flex: 1, fontWeight: '600' }}>{card.message}</Body>
          <Ionicons name="expand-outline" size={19} color={c.muted} />
        </Pressable>
      ))}
      <Heading small>Pesan Anda sendiri</Heading>
      <Input
        label="Ketik pesan"
        multiline
        maxLength={500}
        value={custom}
        onChangeText={setCustom}
        placeholder="Apa yang ingin Anda sampaikan?"
        style={{ minHeight: 120, textAlignVertical: 'top' }}
      />
      <Button
        icon="expand-outline"
        disabled={!custom.trim()}
        onPress={() => setMessage(custom.trim())}
      >
        Tampilkan layar besar
      </Button>
    </Screen>
  );
}
