import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import SkeletonBox from './SkeletonBox';
import { useTheme } from './ui';

const festivalCover = require('../assets/event-covers/community-festival.png');
const workshopCover = require('../assets/event-covers/craft-workshop.png');

export default function EventCover({ event, index = 0, height, fit = 'contain' }) {
  const c = useTheme();
  const [loaded, setLoaded] = useState(false);
  const [remoteFailed, setRemoteFailed] = useState(false);
  const sourceKey = `${event.id}:${event.imageUrl || ''}:${index}`;

  useEffect(() => {
    setLoaded(false);
    setRemoteFailed(false);
  }, [sourceKey]);

  const source = event.imageUrl && !remoteFailed
    ? { uri: event.imageUrl }
    : index % 2 ? workshopCover : festivalCover;

  return (
    <View style={{ width: '100%', height, overflow: 'hidden', backgroundColor: c.surface }}>
      <Image
        key={remoteFailed ? `${sourceKey}:fallback` : sourceKey}
        source={source}
        resizeMode={fit}
        accessible={false}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (event.imageUrl && !remoteFailed) {
            setRemoteFailed(true);
            setLoaded(false);
          } else {
            setLoaded(true);
          }
        }}
        style={[StyleSheet.absoluteFillObject, { width: '100%', height: '100%', opacity: loaded ? 1 : 0 }]}
      />
      {!loaded && <SkeletonBox style={StyleSheet.absoluteFillObject} />}
    </View>
  );
}
