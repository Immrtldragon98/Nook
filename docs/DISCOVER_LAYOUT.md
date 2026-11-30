# Discover: bounded activity browser

Discover occupies the space above bottom navigation. The main screen and category picker have no ScrollView or scrolling list. A single activity card shows category, title, start time, approximate area and availability; Previous/Next buttons browse results. View plan opens the existing full activity details.

The category picker shows four choices per page. Its arrows expose every category without a scrolling chip strip. Choosing a category resets activity paging. Loading, failure with retry, and no-results with a create/reset action are separate states. Refresh failures retain previous results with an explicit retry message. A city change clears the previous city's results, and request revisions discard stale responses.

Compact layouts remove decorative content before essential activity information. The component measures its available height and accounts for font scale; full text remains available in activity details and accessibility labels. Root safe areas and bottom navigation are owned by the app shell. This change is scoped to Discover; full details and other tabs may still scroll.

Validation: strict TypeScript, interaction/structure tests using mocked React Native primitives, the existing mobile/database regressions, and Android/iOS bundle exports. The renderer tests verify paging, category selection, detail callbacks, loading/error actions and absence of scroll containers. They do not provide native pixel measurements or physical-device evidence. Check small Android/iPhone screens and large text before public release.
