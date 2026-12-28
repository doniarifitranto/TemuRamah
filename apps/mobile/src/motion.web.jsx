import React from 'react';
import { Pressable, View } from 'react-native';

export function Reveal({ children, style }) {
  return <View style={style}>{children}</View>;
}

export function Touch(props) {
  return <Pressable {...props} />;
}
