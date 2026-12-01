import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import qrcode from 'qrcode-generator';
import { colors } from './theme/cozyDusk';
export function QRCodeMatrix({ value, size = 190 }: { value: string; size?: number }) {
  const matrix = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    const modules: string[] = [];
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) modules.push(`M${col + 4} ${row + 4}h1v1h-1z`);
      }
    }
    return { extent: count + 8, path: modules.join('') };
  }, [value]);
  return (
    <View style={{ padding: 8, backgroundColor: colors.qrLight, borderRadius: 12 }}>
      <Svg width={size} height={size} viewBox={`0 0 ${matrix.extent} ${matrix.extent}`} accessibilityLabel="Temporary Nook connection QR code">
        <Rect width={matrix.extent} height={matrix.extent} fill={colors.qrLight} />
        <Path d={matrix.path} fill={colors.qrDark} />
      </Svg>
    </View>
  );
}
