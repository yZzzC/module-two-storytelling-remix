# Module Two: Data Stories: The Michelin Reality

**Original Data Story Remixed:** "Behind the Stars: Exploring Economic, Cultural, and Geographic Influences on Michelin Restaurants" by Thomas Pernet. 
**Data Source:** Michelin Guide Open Source Database by ngshiheng

## The Story Design Process
For this assignment, I remixed Thomas Pernet's data story on the Michelin Guide. Pernet argues the guide is shifting toward global inclusivity. I used the data to argue the opposite. My visualizations show the guide remains a regional cultural monopoly but achieves inclusivity through lower tier restaurant pricing rather than geographic expansion. 

I designed three visualizations to argue the guide is geographically and culturally biased, acting more as a regional tourism board than a global authority.

1.  **The Geographic Illusion (Map):** I plotted every awarded restaurant on a world map. This reveals a heavy concentration in Europe, East Asia, and major North American cities, showing the guide lacks true global coverage.
2.  **Cultural Monopoly (Bar Chart):** I created a bar chart counting cuisine types to build on the map. Broad fine-dining labels like "Modern Cuisine" and "Creative" dominate the guide. This highlights a bias toward high-end dining formats over authentic local food cultures.
3.  **The Economic Counterargument (Grouped Bar Chart):** To meet the Multiple Views requirement, I used the same dataset to argue a counterpoint. The guide is geographically biased, but price data shows it is not exclusively for the wealthy. The majority of the guide consists of Bib Gourmand and 1-Star restaurants with affordable price points (1 to 2 dollar signs).

## Underlying Design Decisions & Extra Credit
* **New Techniques:** Rendering over 6,000 SVG circles on a standard D3 map caused performance lag especially on my mac with RAM storage of 8GB. To fix this, I integrated Leaflet.js for high-performance map tiling and overlaid a D3 SVG pane. This allowed me to render thousands of custom interactive image icons without crashing the browser.
* **Effect on Reader Engagement:** Allowing users to pan and zoom across a global map shifts them from passive readers to active investigators. Zooming into a non-European country and finding empty space, that could be their hometown, makes the geographic bias a little personal rather than a stated fact.
* **View Coordination:** The map and the cuisine bar chart are linked. Hovering over a restaurant on the map highlights its cuisine category on the bar chart. I added a "Filter Chart by Map View" button. Clicking it calculates the map's bounding box and updates the D3 bar chart to show cuisine data only for restaurants currently visible on screen.
* **Multiple Views:** The third chart uses price data to argue a counterpoint against the idea that Michelin is strictly elitist. 
* **Design Choices:** I used a clean grayscale color palette for the UI to preserve a minimalist style. I reserved bright colors specifically for the Michelin awards to draw attention directly to the data.

## Reference
**Data Story Remixed** https://medium.com/@thomaspernet/behind-the-stars-exploring-economic-cultural-and-geographic-influences-on-michelin-restaurants-b6253d67b287 by Thomas Pernet. 
**Data Source:** https://github.com/ngshiheng/michelin-my-maps by ngshiheng. 
**AI Usage Citation:** Gemini 3.1 Pro was used to reteach me web development and support code organizing, identifiers naming, D3.js debugging, and Leaflet.js integration