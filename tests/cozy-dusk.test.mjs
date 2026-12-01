import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
const require = createRequire(import.meta.url);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const cache = new Map();
const rn = { View: 'View', Text: 'Text', TextInput: 'TextInput', Pressable: 'Pressable', ScrollView: 'ScrollView', ActivityIndicator: 'ActivityIndicator',
  KeyboardAvoidingView: 'KeyboardAvoidingView', Modal: ({ visible, children }) => visible ? children : null,
  FlatList: ({ data, renderItem, ListHeaderComponent, ListEmptyComponent }) => React.createElement('List', null, ListHeaderComponent, data.length ? data.map((item, index) => React.createElement(React.Fragment, { key: item.id }, renderItem({ item, index }))) : ListEmptyComponent),
  Platform: { OS: 'android' }, StyleSheet: { create: value => value, absoluteFill: {} }, AppState: { addEventListener: () => ({ remove() {} }) } };
function load(file) {
  file = path.resolve('src', file); if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} }; cache.set(file, module);
  const code = ts.transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`)(name => {
    if (name === 'react-native') return rn;
    if (name === 'react-native-safe-area-context') return { useSafeAreaInsets: () => ({ top: 0, bottom: 0 }), SafeAreaView: 'SafeAreaView' };
    if (name.endsWith('/notifications')) return { enablePlanNotifications: async () => true };
    if (name === 'expo-camera') return { CameraView: 'Camera', useCameraPermissions: () => [{ granted: false }, async () => ({ granted: false })] };
    if (name === 'lucide-react-native') return new Proxy({}, { get: (_, key) => key === '__esModule' ? true : () => React.createElement('Icon', { name: key }) });
    if (name.endsWith('QRCodeMatrix')) return { QRCodeMatrix: props => React.createElement('QR', props) };
    if (!name.startsWith('.')) return require(name);
    const target = path.resolve(path.dirname(file), name);
    return load([target + '.ts', target + '.tsx'].find(existsSync));
  }, module, module.exports);
  return module.exports;
}
const utils = load('utils/plans.ts');
const { previewRepository } = load('data/previewRepository.ts');
const { NookApp } = load('NookApp.tsx');
const { Button } = load('components/Button.tsx');
const { Chip } = load('components/Chip.tsx');
const { PlanCard } = load('components/PlanCard.tsx');
const { PlanDetailSheet } = load('components/PlanDetailSheet.tsx');
const { useQrPass } = load('hooks/useQrPass.ts');
let tree;
await act(async () => { tree = TestRenderer.create(React.createElement(NookApp, { repository: previewRepository, preview: true })); });
const press = async node => { await act(async () => { await node.props.onPress(); }); };
const button = label => tree.root.findAllByType(Button).find(n => n.props.label === label);
const chip = label => tree.root.findAllByType(Chip).find(n => n.props.label === label && n.props.onPress);
const tab = label => tree.root.findAllByType('Pressable').find(n => n.props.accessibilityRole === 'tab' && n.props.accessibilityLabel.startsWith(label));
assert.equal(tree.root.findAllByType(PlanCard).length, 5);
await press(tree.root.findByProps({ testID: 'create-plan-tab', accessibilityRole: 'button' }));
assert(button('Publish plan'));
assert.equal(tab('Discover').props.accessibilityState.selected, true, 'Create must overlay the current tab');
await press(tree.root.findByProps({ accessibilityLabel: 'Close Make a little room for a new friend', accessibilityRole: 'button' }));
await press(chip('Sports'));
assert.equal(tree.root.findAllByType(PlanCard).length, 1);
await press(button('Request'));
assert.equal(tree.root.findByType(PlanCard).props.plan.status, 'requested');
await press(tab('My Trips'));
assert.equal(tree.root.findAllByType(PlanCard).length, 4);
const badminton = tree.root.findAllByType(PlanCard).find(n => n.props.plan.id === 'preview-badminton');
await act(async () => { badminton.props.onOpen(); });
assert(button('Withdraw from plan'));
await press(button('Withdraw from plan'));
assert.equal(tree.root.findByType(PlanDetailSheet).props.plan.status, 'cancelled');
await press(tree.root.findByProps({ accessibilityLabel: 'Close Your next real plan', accessibilityRole: 'button' }));
await press(tab('Dine')); await press(chip('Dinner'));
assert.equal(tree.root.findAllByType(PlanCard).length, 1);
assert.equal(tree.root.findByType(PlanCard).props.plan.dineType, 'dinner');
await press(tree.root.findByProps({ testID: 'create-plan-tab', accessibilityRole: 'button' }));
const field = label => tree.root.findByProps({ accessibilityLabel: label });
await act(async () => { field('Title').props.onChangeText('A new language table'); field('When · date').props.onChangeText('2099-01-02'); field('Est. split').props.onChangeText('Free'); });
await press(button('Publish plan'));
assert.equal((await previewRepository.load()).plans[0].title, 'A new language table');
assert.equal((await previewRepository.load()).plans[0].occupied, 1);
await press(tab('Profile')); await press(button('Generate Fresh QR Token'));
assert(tree.root.findByType('QR').props.value.includes('preview-only'));
await act(async () => { tree.unmount(); });
console.log('PASS tab navigation, Create overlay, filters, request/withdraw, create and QR generation');

// Rerender an already-loaded accepted venue with pending state. Cached venue
// must disappear immediately, before asynchronous cleanup or the next RPC.
let venueCalls = 0; const sample = (await previewRepository.load()).plans.find(p => p.status === 'accepted');
const details = { plan: sample, getVenue: async () => { venueCalls++; return 'Private venue sentinel'; }, onClose() {}, onJoin: async () => {}, onWithdraw: async () => {}, onReport() {}, onBlock() {}, busy: false };
await act(async () => { tree = TestRenderer.create(React.createElement(PlanDetailSheet, details)); });
assert(JSON.stringify(tree.toJSON()).includes('Private venue sentinel'));
await act(async () => { tree.update(React.createElement(PlanDetailSheet, { ...details, plan: { ...sample, status: 'requested' } })); });
assert(!JSON.stringify(tree.toJSON()).includes('Private venue sentinel'));
assert.equal(venueCalls, 1);
await act(async () => { tree.unmount(); });

// A suspended app must derive expiry from wall time, rather than decrementing
// a counter that pauses in the background.
let hook; const realNow = Date.now; let clock = realNow(); Date.now = () => clock;
function Harness() { hook = useQrPass({ id: 'me', name: 'Me' }, async () => ({ token: 'token', ownerId: 'me', expiresAt: new Date(clock + 900000).toISOString() })); return null; }
await act(async () => { tree = TestRenderer.create(React.createElement(Harness)); await Promise.resolve(); });
await act(async () => { await hook.onGenerate(); });
assert.equal(hook.remaining, 900); assert(hook.payload);
clock += 901000;
await act(async () => { tree.update(React.createElement(Harness)); });
// now state refreshes on the next tick/foreground event.
await act(async () => { await new Promise(resolve => setTimeout(resolve, 1050)); });
assert.equal(hook.remaining, 0); assert.equal(hook.payload, null);
await act(async () => { tree.unmount(); }); Date.now = realNow;
assert.equal(utils.validLocalDateTime('2099-02-31', '18:30'), false);
assert.equal(utils.validLocalDateTime('2099-02-28', '18:30'), true);
assert.equal(utils.revealVenue('requested', 'secret'), null);
assert.equal(utils.validLocalDateTime('2099-02-31', '18:30'), false);
assert.equal(utils.validLocalDateTime('2099-02-28', '18:30'), true);
assert.equal(utils.validLocalDateTime('2099-02-28', '25:30'), false);
assert.equal(utils.availableSeats({ capacity: 3, occupied: 5 }), 0);
console.log('PASS cached venue never leaks after withdrawal; expired QR payload disappears');
for (const dir of ['components', 'screens', 'auth']) for (const file of readdirSync(`src/${dir}`)) if (file.endsWith('.tsx')) {
  assert(readFileSync(`src/${dir}/${file}`, 'utf8').split('\n').length < 200, `${file} must stay under 200 lines`);
}
console.log('PASS every UI component module is under 200 lines');
