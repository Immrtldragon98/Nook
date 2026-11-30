import React, { useEffect, useState } from "react";
import {
  ActivityIndicator, Modal, StyleSheet, Text, TouchableOpacity,
  useWindowDimensions, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type DiscoveryPlan = {
  id:number|string; emoji:string; category:string; title:string; area:string;
  time:string; host:string; spots:number; language:string; audience:string;
  safety:number; trustedOnly?:boolean; creatorId?:string;
};
type Props = {
  profile:{city:string;name:string}; visible:DiscoveryPlan[]; categories:string[];
  category:string; setCategory:(category:string)=>void; joined:(string|number)[];
  onSelect:(plan:DiscoveryPlan)=>void; onCreate:()=>void;
  loading:boolean; error:string; onRetry:()=>void;
};
const tones:Record<string,{ink:string;soft:string;accent:string}> = {
  Sports:{ink:"#145E4F",soft:"#E7F5EF",accent:"#C5E8D8"},
  "Women only":{ink:"#813B68",soft:"#FAEDF6",accent:"#F0CEE4"},
  "New in city":{ink:"#4450A0",soft:"#EEF0FF",accent:"#D7DDFF"},
  Trips:{ink:"#554A9B",soft:"#F0EDFC",accent:"#DDD4F7"},
  Food:{ink:"#805010",soft:"#FFF4DE",accent:"#F9DFA8"},
  "Dine out":{ink:"#805010",soft:"#FFF4DE",accent:"#F9DFA8"},
  Shopping:{ink:"#984D38",soft:"#FCEEE8",accent:"#F5D1C3"},
};

/** A bounded activity browser: the surrounding app owns safe areas and navigation. */
export function DiscoverScreen({profile,visible,categories,category,setCategory,joined,onSelect,onCreate,loading,error,onRetry}:Props) {
  const {height:windowHeight,fontScale} = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [bodyHeight,setBodyHeight] = useState(windowHeight-insets.top-insets.bottom-76);
  const [index,setIndex] = useState(0);
  const [filterOpen,setFilterOpen] = useState(false);
  const [filterPage,setFilterPage] = useState(0);
  const compact = bodyHeight<530 || fontScale>1.3;
  const tiny = bodyHeight<370;
  useEffect(()=>setIndex(0),[category]);
  useEffect(()=>setIndex((i)=>Math.min(i,Math.max(0,visible.length-1))),[visible.length]);
  const position = Math.min(index,Math.max(0,visible.length-1));
  const plan = visible[position];
  const tone = tones[plan?.category] ?? {ink:"#247064",soft:"#EAF3F0",accent:"#CDE5DC"};
  const requested = plan && joined.includes(plan.id);
  const full = plan && plan.spots<=0;
  const filterPages = Math.max(1,Math.ceil(categories.length/4));
  const page = Math.min(filterPage,filterPages-1);
  const filterChoices = categories.slice(page*4,page*4+4);
  function choose(value:string) { setIndex(0); setCategory(value); setFilterOpen(false); }
  function openFilters() { setFilterPage(Math.max(0,Math.floor(categories.indexOf(category)/4))); setFilterOpen(true); }
  return <View testID="discover-screen" style={[s.screen,compact&&s.compactScreen]} onLayout={(e)=>setBodyHeight(e.nativeEvent.layout.height)}>
    <View style={s.header}>
      <View style={s.headerCopy}>
        {!tiny && <Text numberOfLines={1} style={s.kicker}>SMALL PLANS. REAL COMPANY.</Text>}
        <Text accessibilityRole="header" numberOfLines={1} style={[s.heading,compact&&s.compactHeading]}>Discover</Text>
        {!tiny && <Text numberOfLines={1} style={s.city}>{profile.city} · Near you</Text>}
      </View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Refresh activities" disabled={loading} onPress={onRetry} style={s.iconButton}>
        {loading ? <ActivityIndicator color="#247064" /> : <Text maxFontSizeMultiplier={1.5} style={s.refresh}>↻</Text>}
      </TouchableOpacity>
    </View>
    <View style={s.filterRow}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Category: ${category}. Choose a category`} accessibilityState={{expanded:filterOpen}} onPress={openFilters} style={s.filterButton}>
        <Text numberOfLines={1} style={s.filterText}>{category === "All" ? "All activities" : category}  ▾</Text>
      </TouchableOpacity>
      <Text numberOfLines={1} accessibilityLiveRegion="polite" style={s.count}>{loading ? "Refreshing…" : `${visible.length} nearby`}</Text>
    </View>
    {!!error && !!plan && <TouchableOpacity accessibilityRole="button" onPress={onRetry} style={s.errorStrip}><Text numberOfLines={1} style={s.errorText}>Couldn’t refresh · Tap to retry</Text></TouchableOpacity>}
    <View style={s.stage}>
      {loading && !plan ? <View style={s.state}>
        <ActivityIndicator size="large" color="#247064" />
        <Text accessibilityLiveRegion="polite" style={s.stateTitle}>Finding nearby plans…</Text>
      </View> : !plan ? <View style={s.state}>
        {!tiny && <Text style={s.emptyIcon}>{error ? "↻" : "☀"}</Text>}
        <Text numberOfLines={2} accessibilityRole="header" style={s.stateTitle}>{error ? "Couldn’t load activities" : "Your next plan starts here"}</Text>
        {!tiny && <Text numberOfLines={2} style={s.stateCopy}>{error ? "Check your connection and try again." : category === "All" ? `Be the first to make a plan in ${profile.city}.` : `No ${category.toLowerCase()} activities yet. Try all activities.`}</Text>}
        <TouchableOpacity accessibilityRole="button" style={s.primary} onPress={error ? onRetry : category === "All" ? onCreate : ()=>choose("All")}>
          <Text numberOfLines={1} style={s.primaryText}>{error ? "Try again" : category === "All" ? "Create a plan" : "See all activities"}</Text>
        </TouchableOpacity>
      </View> : <View testID="discover-activity" style={[s.activity,{backgroundColor:tone.soft},compact&&s.compactActivity]}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${plan.title}. ${plan.time}. ${plan.area}. ${full ? "Full" : `${plan.spots} places available`}. Open activity details.`} onPress={()=>onSelect(plan)} style={s.cardContent}>
          {!compact && <View style={s.cardTop}>
            <View style={[s.emojiBox,{backgroundColor:tone.accent},compact&&s.compactEmojiBox]}><Text maxFontSizeMultiplier={1.3} style={s.emoji}>{plan.emoji}</Text></View>
            <Text numberOfLines={1} style={[s.badge,{color:tone.ink}]}>{requested ? "Requested" : full ? "Full" : plan.trustedOnly ? "Trusted only" : `${plan.spots} places left`}</Text>
          </View>}
          {!tiny && <Text numberOfLines={1} style={[s.category,{color:tone.ink}]}>{compact ? `${plan.category} · ${requested ? "Requested" : full ? "Full" : plan.trustedOnly ? "Trusted only" : `${plan.spots} places left`}` : plan.category}</Text>}
          <Text numberOfLines={tiny ? 1 : 2} style={[s.title,compact&&s.compactTitle]}>{plan.title}</Text>
          <View style={s.metadata}>
            <Text numberOfLines={1} style={s.time}>{plan.time}</Text>
            {!tiny && <Text numberOfLines={1} style={s.area}>⌖ {plan.area}</Text>}
            {!compact && <Text numberOfLines={1} style={s.language}>{plan.language}</Text>}
          </View>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={`View details for ${plan.title}`} onPress={()=>onSelect(plan)} style={[s.primary,{backgroundColor:tone.ink}]}>
          <Text numberOfLines={1} style={s.primaryText}>View plan  →</Text>
        </TouchableOpacity>
      </View>}
    </View>
    <View style={s.pager}>
      <TouchableOpacity testID="discover-previous" accessibilityRole="button" accessibilityLabel="Previous activity" disabled={position===0||!plan} onPress={()=>setIndex(position-1)} style={[s.pageButton,(position===0||!plan)&&s.disabled]}><Text maxFontSizeMultiplier={1.5} style={s.arrow}>‹</Text></TouchableOpacity>
      <View style={s.pageCopy}><Text numberOfLines={1} accessibilityLiveRegion="polite" style={s.pageNumber}>{plan ? `${position+1} / ${visible.length}` : "No activities"}</Text>{!tiny && <Text numberOfLines={1} style={s.pageHint}>Browse plans at your pace</Text>}</View>
      <TouchableOpacity testID="discover-next" accessibilityRole="button" accessibilityLabel="Next activity" disabled={!plan||position>=visible.length-1} onPress={()=>setIndex(position+1)} style={[s.pageButton,(!plan||position>=visible.length-1)&&s.disabled]}><Text maxFontSizeMultiplier={1.5} style={s.arrow}>›</Text></TouchableOpacity>
    </View>
    <Modal visible={filterOpen} transparent animationType="fade" onRequestClose={()=>setFilterOpen(false)}>
      <View style={[s.modalBackdrop,{paddingTop:insets.top+12,paddingBottom:insets.bottom+12}]}>
        <View accessibilityViewIsModal style={s.sheet}>
          <View style={s.sheetHeader}><Text accessibilityRole="header" style={s.sheetTitle}>Choose an activity</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel="Close category picker" onPress={()=>setFilterOpen(false)} style={s.iconButton}><Text maxFontSizeMultiplier={1.5} style={s.close}>×</Text></TouchableOpacity></View>
          <View style={s.choices}>{filterChoices.map((c)=><TouchableOpacity key={c} accessibilityRole="button" accessibilityState={{selected:c===category}} onPress={()=>choose(c)} style={[s.choice,c===category&&s.choiceSelected]}><Text numberOfLines={2} style={[s.choiceText,c===category&&s.choiceTextSelected]}>{c === "All" ? "All activities" : c}</Text></TouchableOpacity>)}</View>
          <View style={s.pager}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Previous categories" disabled={page===0} onPress={()=>setFilterPage(page-1)} style={[s.pageButton,page===0&&s.disabled]}><Text maxFontSizeMultiplier={1.5} style={s.arrow}>‹</Text></TouchableOpacity>
            <Text style={s.pageNumber}>{page+1} / {filterPages}</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="More categories" disabled={page>=filterPages-1} onPress={()=>setFilterPage(page+1)} style={[s.pageButton,page>=filterPages-1&&s.disabled]}><Text maxFontSizeMultiplier={1.5} style={s.arrow}>›</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  </View>;
}

const s = StyleSheet.create({
  screen:{flex:1,minHeight:0,paddingHorizontal:20,paddingTop:14,paddingBottom:8,gap:12},
  compactScreen:{paddingHorizontal:16,paddingTop:8,gap:8},
  header:{flexDirection:"row",alignItems:"center",gap:12},headerCopy:{flex:1,minWidth:0},
  kicker:{fontSize:10,fontWeight:"800",letterSpacing:1.1,color:"#67736D"},
  heading:{fontSize:32,fontWeight:"900",color:"#17211F",letterSpacing:-.8},compactHeading:{fontSize:26},
  city:{fontSize:13,color:"#5E6C65",marginTop:2},
  iconButton:{minWidth:44,minHeight:44,alignItems:"center",justifyContent:"center",borderRadius:16,backgroundColor:"#FFF"},refresh:{fontSize:26,color:"#247064"},
  filterRow:{flexDirection:"row",alignItems:"center",gap:12},
  filterButton:{minHeight:44,maxWidth:"75%",justifyContent:"center",paddingHorizontal:16,borderRadius:24,backgroundColor:"#E3EBE6",flexShrink:1},filterText:{fontSize:14,fontWeight:"800",color:"#24584B"},
  count:{flex:1,textAlign:"right",fontSize:12,color:"#5E6C65"},
  stage:{flex:1,minHeight:0},
  activity:{flex:1,minHeight:0,borderRadius:28,padding:24,borderWidth:1,borderColor:"#DFE7E1"},compactActivity:{padding:16,borderRadius:24},
  cardContent:{flex:1,minHeight:0,justifyContent:"center",overflow:"hidden"},
  cardTop:{flexDirection:"row",alignItems:"center",gap:12,marginBottom:16},
  emojiBox:{width:64,height:64,borderRadius:22,alignItems:"center",justifyContent:"center"},compactEmojiBox:{width:44,height:44,borderRadius:16},emoji:{fontSize:28},
  badge:{flex:1,textAlign:"right",fontSize:12,fontWeight:"800"},
  category:{fontSize:12,fontWeight:"800",marginBottom:8},title:{fontSize:30,fontWeight:"900",color:"#17211F",letterSpacing:-.6,flexShrink:1},compactTitle:{fontSize:23},
  metadata:{marginTop:14,gap:6,flexShrink:1},time:{fontSize:15,fontWeight:"700",color:"#304B40"},area:{fontSize:14,color:"#52665C"},language:{fontSize:13,color:"#52665C"},
  primary:{minHeight:48,borderRadius:16,paddingHorizontal:14,paddingVertical:12,backgroundColor:"#247064",alignItems:"center",justifyContent:"center",marginTop:12},primaryText:{fontSize:15,fontWeight:"800",color:"#FFF"},
  pager:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:12},pageButton:{width:48,minHeight:48,alignItems:"center",justifyContent:"center",borderRadius:16,backgroundColor:"#FFF",borderWidth:1,borderColor:"#DCE3DE"},arrow:{fontSize:29,color:"#24584B"},disabled:{opacity:.35},
  pageCopy:{flex:1,alignItems:"center"},pageNumber:{fontSize:14,fontWeight:"800",color:"#294C3D"},pageHint:{fontSize:11,color:"#67736D",marginTop:2},
  state:{flex:1,minHeight:0,alignItems:"center",justifyContent:"center",paddingHorizontal:16},stateTitle:{fontSize:20,fontWeight:"800",color:"#17211F",textAlign:"center",marginTop:12},stateCopy:{fontSize:14,color:"#5E6C65",textAlign:"center",marginTop:8},emptyIcon:{fontSize:36,color:"#247064"},
  errorStrip:{paddingVertical:4},errorText:{fontSize:12,color:"#9B4135"},
  modalBackdrop:{flex:1,justifyContent:"center",backgroundColor:"rgba(16,37,28,.45)",paddingHorizontal:16},sheet:{width:"100%",maxWidth:520,alignSelf:"center",padding:16,borderRadius:24,backgroundColor:"#F8FAF7",gap:12},
  sheetHeader:{flexDirection:"row",alignItems:"center",gap:8},sheetTitle:{flex:1,fontSize:18,fontWeight:"800",color:"#17211F"},close:{fontSize:25,color:"#24584B"},
  choices:{flexDirection:"row",flexWrap:"wrap",gap:8},choice:{width:"48%",flexGrow:1,minHeight:56,borderRadius:16,padding:12,backgroundColor:"#E8EEE9",justifyContent:"center"},choiceSelected:{backgroundColor:"#247064"},choiceText:{fontSize:14,fontWeight:"700",color:"#294C3D"},choiceTextSelected:{color:"#FFF"},
});
