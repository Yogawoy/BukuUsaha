import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../../lib/tokens';

export default function TransactionsTabShellScreen() {
  return <View style={styles.canvas} />;
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
    paddingBottom: 112,
  },
});
