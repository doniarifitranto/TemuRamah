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
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import * as Speech from 'expo-speech';
import { COMMUNICATION_CARDS } from '@temuramah/shared';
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
} from './ui';
function FullCard({ message, onClose }) {
  useKeepAwake();
  const [replyMode, setReplyMode] = useState(false),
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
        borderColor: '#74818b',
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <Ionicons name={icon} size={20} color="#fff" />
      <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#111820' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={{ padding: 20, gap: 18, flex: 1 }}>
          <View style={s.between}>
            {control('Kembali', 'arrow-back', onClose)}
            <Text style={{ color: '#e3eaf0', fontSize: 12 }}>
              Kartu komunikasi
            </Text>
          </View>
          {replyMode && !showReply ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 20, paddingVertical: 25 }}
            >
              <Text
                style={{
                  color: '#fff',
                  fontSize: 26,
                  lineHeight: 34,
                  fontWeight: '700',
                }}
              >
                Balasan petugas
              </Text>
              <Text style={{ color: '#d5e0e9', fontSize: 17, lineHeight: 26 }}>
                Serahkan ponsel kepada petugas. Silakan ketik jawaban Anda di
                bawah.
              </Text>
              <TextInput
                accessibilityLabel="Ketik balasan petugas"
                multiline
                autoFocus
                value={reply}
                onChangeText={setReply}
                maxLength={500}
                placeholder="Tulis jawaban di sini…"
                placeholderTextColor="#b8c3cd"
                style={{
                  color: '#fff',
                  borderColor: '#74818b',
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
                    color: '#fff',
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
                  style={{ color: '#e0e7ed', fontSize: 13, lineHeight: 20 }}
                >
                  {notice}
                </Text>
              )}
              {control('Bacakan pesan', 'volume-high-outline', speak)}
              {showReply
                ? control('Hapus balasan', 'trash-outline', () => {
                    setReply('');
                    setShowReply(false);
                    setReplyMode(false);
                  })
                : control('Balasan petugas', 'create-outline', () =>
                    setReplyMode(true),
                  )}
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
  const c = useTheme();
  if (message)
    return <FullCard message={message} onClose={() => setMessage('')} />;
  return (
    <Screen>
      <Heading>Sampaikan dengan nyaman.</Heading>
      <Muted>
        Pilih pesan dan tunjukkan layar kepada petugas. Dapat digunakan tanpa
        akun dan tanpa koneksi.
      </Muted>
      <Panel style={{ backgroundColor: '#232a31', borderColor: '#232a31' }}>
        <Ionicons name="chatbubbles-outline" size={28} color="#f4cf69" />
        <Text
          style={{
            color: '#fff',
            fontSize: 24,
            lineHeight: 32,
            fontWeight: '600',
          }}
        >
          Tidak perlu berbicara untuk didengar.
        </Text>
        <Text style={{ color: '#d7e0e8', fontSize: 14, lineHeight: 22 }}>
          Petugas dapat membalas langsung melalui tulisan di ponsel Anda.
        </Text>
      </Panel>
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
          <Ionicons
            name={
              card.id === 'deaf'
                ? 'ear-outline'
                : card.id === 'toilet'
                  ? 'accessibility-outline'
                  : 'chatbox-outline'
            }
            size={23}
            color={c.ink}
          />
          <Body style={{ flex: 1, fontWeight: '600' }}>{card.title}</Body>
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
