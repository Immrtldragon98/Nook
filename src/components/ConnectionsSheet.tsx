import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { Connection, NookRepository } from '../data/repository';
import { ui } from '../theme/styles';
import { Sheet } from './Sheet';
import { Button } from './Button';
export function ConnectionsSheet({ repository, onClose }: { repository: NookRepository; onClose: () => void }) {
  const [items, setItems] = useState<Connection[]>([]),
    [scanning, setScanning] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  const [permission, requestPermission] = useCameraPermissions();
  const scanLock = useRef(false);
  useEffect(() => {
    let active = true;
    repository
      .connections()
      .then((x) => {
        if (active) setItems(x);
      })
      .catch((e) => {
        if (active) setMessage(e.message);
      });
    return () => {
      active = false;
    };
  }, [repository]);
  async function scan(payload: string) {
    if (scanLock.current) return;
    scanLock.current = true;
    setScanning(false);
    setBusy(true);
    try {
      await repository.scan(payload);
      setItems(await repository.connections());
      setMessage('Connection request sent. They can accept it in Connections.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not scan this pass.');
    } finally {
      scanLock.current = false;
      setBusy(false);
    }
  }
  return (
    <Sheet visible title="Meet first. Connect after." onClose={onClose}>
      <Text style={ui.body}>Scan someone’s fresh Nook pass when you meet. Both people choose whether to connect.</Text>
      <Button
        label="Scan QR pass"
        icon="ScanLine"
        disabled={busy}
        onPress={async () => {
          try {
            const result = permission?.granted ? permission : await requestPermission();
            if (result.granted) {
              setMessage('');
              setScanning(true);
            } else setMessage('Allow camera access in your phone settings to scan a pass.');
          } catch {
            setMessage('Camera unavailable. Try on your phone.');
          }
        }}
      />
      {scanning && (
        <>
          <CameraView
            style={{ height: 260, borderRadius: 16 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              void scan(data);
            }}
          />
          <Button label="Cancel scan" tone="quiet" onPress={() => setScanning(false)} />
        </>
      )}
      {!items.length && <Text style={ui.body}>Your connections will appear here.</Text>}
      {items.map((item) => (
        <View key={item.requesterId + item.name} style={ui.card}>
          <Text style={ui.title}>{item.name}</Text>
          <Text style={ui.caption}>{item.status}</Text>
          {item.incoming && item.status === 'pending' && (
            <View style={ui.wrap}>
              {(['accepted', 'blocked'] as const).map((status) => (
                <Button
                  key={status}
                  label={status === 'accepted' ? 'Accept connection' : 'Decline'}
                  tone={status === 'accepted' ? 'primary' : 'quiet'}
                  disabled={busy}
                  onPress={async () => {
                    setBusy(true);
                    try {
                      await repository.reply(item.requesterId, status);
                      setItems(await repository.connections());
                    } catch (e) {
                      setMessage(e instanceof Error ? e.message : 'Could not reply.');
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              ))}
            </View>
          )}
        </View>
      ))}
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={ui.body}>
          {message}
        </Text>
      )}
    </Sheet>
  );
}
