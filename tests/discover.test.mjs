import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import React from 'react';
import {act,create} from 'react-test-renderer';
import ts from 'typescript';
const require=createRequire(import.meta.url);
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
let dimensions={width:390,height:844,fontScale:1};
const native={
  View:'View',Text:'Text',TouchableOpacity:'TouchableOpacity',ActivityIndicator:'ActivityIndicator',
  Modal:({visible,children,...props})=>visible?React.createElement('Modal',props,children):null,
  StyleSheet:{create:(styles)=>styles},useWindowDimensions:()=>dimensions,
};
const code=ts.transpileModule(readFileSync(new URL('../src/screens/DiscoverScreen.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React,esModuleInterop:true}}).outputText;
const module={exports:{}};
vm.runInThisContext(`(function(require,module,exports){${code}\n})`)((name)=>name==='react-native'?native:name==='react-native-safe-area-context'?{useSafeAreaInsets:()=>({top:24,bottom:24,left:0,right:0})}:require(name),module,module.exports);
const {DiscoverScreen}=module.exports;
const plans=[
  {id:'a',emoji:'A',category:'Sports',title:'Badminton after work',area:'HSR',time:'Tomorrow, 7 PM',host:'A',spots:2,language:'English',audience:'Open',safety:0},
  {id:'b',emoji:'B',category:'Food',title:'Dinner with neighbours',area:'Indiranagar',time:'Friday, 7 PM',host:'B',spots:0,language:'English',audience:'Open',safety:0},
];
let selected=null,created=false,retried=false,category='All';
let props={profile:{city:'Hyderabad',name:'Logan'},visible:plans,categories:['All','Sports','Food','Trips','Events','Shopping','Dine out','Women only','New in city'],category,
  setCategory:(v)=>{category=v;},joined:[],onSelect:(p)=>{selected=p.id;},onCreate:()=>{created=true;},loading:false,error:'',onRetry:()=>{retried=true;}};
let tree;
await act(()=>{tree=create(React.createElement(DiscoverScreen,props));});
const button=(label)=>tree.root.findAllByType('TouchableOpacity').find((b)=>b.props.accessibilityLabel===label);
const byId=(id)=>tree.root.findByProps({testID:id});
const texts=()=>tree.root.findAllByType('Text').map((t)=>t.props.children).flat().join(' ');
function noScroll(){assert.equal(tree.root.findAll((n)=>typeof n.type==='string'&&/ScrollView|FlatList/.test(n.type)).length,0);}
noScroll();
assert.equal(tree.root.findAllByProps({testID:'discover-activity'}).length,1);
assert.equal(byId('discover-previous').props.disabled,true);
await act(()=>{byId('discover-next').props.onPress();});
assert(texts().includes('Dinner with neighbours'));
assert(!texts().includes('Badminton after work'));
assert.equal(byId('discover-next').props.disabled,true);
await act(()=>{button('View details for Dinner with neighbours').props.onPress();});
assert.equal(selected,'b');
console.log('PASS Discover shows one activity, bounded paging, and opens the selected full activity details');
await act(()=>{button('Category: All. Choose a category').props.onPress();});
assert.equal(tree.root.findAllByType('Modal').length,1);
assert.equal(button('Previous categories').props.disabled,true);
await act(()=>{button('More categories').props.onPress();});
const women=tree.root.findAllByType('Text').find((t)=>t.props.children==='Women only');
await act(()=>{women.parent.props.onPress();});
assert.equal(category,'Women only');assert.equal(tree.root.findAllByType('Modal').length,0);
await act(()=>{tree.update(React.createElement(DiscoverScreen,{...props,category:'Food',visible:[plans[1]]}));});
assert.equal(byId('discover-previous').props.disabled,true);noScroll();
console.log('PASS paged category picker selects and closes without scrolling; filtered result paging resets');
await act(()=>{tree.update(React.createElement(DiscoverScreen,{...props,visible:[],loading:true}));});
assert.equal(tree.root.findAllByType('ActivityIndicator').length,2);
assert(!texts().includes('Your next plan starts here'));
await act(()=>{tree.update(React.createElement(DiscoverScreen,{...props,visible:[],error:'offline'}));});
assert(texts().includes('Couldn’t load activities'));
await act(()=>{tree.root.findAllByType('TouchableOpacity').find((b)=>b.findAllByType('Text').some((t)=>t.props.children==='Try again')).props.onPress();});
assert(retried);
await act(()=>{tree.update(React.createElement(DiscoverScreen,{...props,visible:[]}));});
await act(()=>{tree.root.findAllByType('TouchableOpacity').find((b)=>b.findAllByType('Text').some((t)=>t.props.children==='Create a plan')).props.onPress();});
assert(created);noScroll();
console.log('PASS loading is separate from empty/error states; retry and create actions work');
dimensions={width:320,height:568,fontScale:2};
await act(()=>{tree.update(React.createElement(DiscoverScreen,props));byId('discover-screen').props.onLayout({nativeEvent:{layout:{height:310}}});});
noScroll();assert.equal(tree.root.findAllByProps({testID:'discover-activity'}).length,1);
assert.equal(byId('discover-next').props.disabled,false);
assert.equal(button('View details for Badminton after work').props.accessibilityRole,'button');
await act(()=>{tree.update(React.createElement(DiscoverScreen,{...props,visible:[]}));});
assert.equal(byId('discover-next').props.disabled,true);
console.log('PASS compact and large-text mode keeps activity, navigation and empty-state controls in the bounded layout (native pixel fitting remains device-only)');
await act(()=>tree.unmount());
