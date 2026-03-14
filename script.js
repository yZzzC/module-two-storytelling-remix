// Global variables for charts
let allVisibleRestaurants;
let cuisineChart;
let xBarScale, yBarScale, gCuisineChart, barSvg;

// Margins for the bar charts
const marginBarChart = { top: 20, right: 30, bottom: 60, left: 180 };
const widthBarChart = 800 - marginBarChart.left - marginBarChart.right;
const heightBarChart = 300 - marginBarChart.top - marginBarChart.bottom;

// Define local icon paths
const starIcon = 'icons/michelin-star.png';
const bibGourmandIcon = 'icons/bib-gourmand.png';
const greenstarIcon = 'icons/green-star.png';

// Setup icon sizes and mappings
const categoryConfig = {
    "3 Stars": {iconUrl: starIcon, size: 28 }, 
    "2 Stars": {iconUrl: starIcon, size: 24 }, 
    "1 Star": {iconUrl: starIcon, size: 20 }, 
    "Bib Gourmand": {iconUrl: bibGourmandIcon, size: 20 }, 
    "Green Star": {iconUrl: greenstarIcon, size: 20 }
};

// Helper function to group the string awards into distinct categories
const getAwardCategory = (awardStr) => {
    if (awardStr.includes("3")) return "3 Stars";
    if (awardStr.includes("2")) return "2 Stars";
    if (awardStr.includes("1")) return "1 Star";
    if (awardStr.includes("Bib")) return "Bib Gourmand";
    if (awardStr.includes("Green")) return "Green Star";
    return null; // this filters out 'Selected'
};

// --- 1. Init Leaflet Map ---
const map = L.map('map').setView([39.8283, -98.5795], 4);

L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

// Add svg layer for D3 to draw on
L.svg().addTo(map);

const svg = d3.select("#map").select("svg");
const g = svg.select("g");
const tooltip = d3.select("#tooltip");

// --- 2. Init Legend ---
const legend = d3.select("#legend");
Object.keys(categoryConfig).forEach(key => {
    const item = legend.append("div").attr("class", "legend-item");
    const classSuffix = key.toLowerCase().replace(/ /g, "-");
    
    item.append("div")
        .attr("class", `legend-icon icon-${classSuffix}`)
        .style("background-image", `url(${categoryConfig[key].iconUrl})`);

    item.append("span").text(key);
});

// --- 3. Init Cuisine Bar Chart ---
d3.select("#cuisine-bar-chart").html("");

barSvg = d3.select("#cuisine-bar-chart")
    .append("svg")
    .attr("width", widthBarChart + marginBarChart.left + marginBarChart.right)
    .attr("height", heightBarChart + marginBarChart.top + marginBarChart.bottom);

gCuisineChart = barSvg.append("g")
    .attr("transform", `translate(${marginBarChart.left}, ${marginBarChart.top})`);

gCuisineChart.append("g")
    .attr("class", "x-axis")
    .attr("transform", `translate(0, ${heightBarChart})`);

gCuisineChart.append("g")
    .attr("class", "y-axis");

// add axis labels
gCuisineChart.append("text")
    .attr("class", "axis-label")
    .attr("x", widthBarChart / 2)
    .attr("y", heightBarChart + 45)
    .attr("text-anchor", "middle")
    .text("Number of Restaurants");

gCuisineChart.append("text")
    .attr("class", "axis-label")
    .attr("transform", "rotate(-90)")
    .attr("x", -heightBarChart / 2)
    .attr("y", -marginBarChart.left + 20)
    .attr("text-anchor", "middle")
    .text("Cuisine Type");

// --- 4. Load Data and Draw ---
d3.csv("data/michelin_my_maps.csv").then(michelinData => {
    // console.log("raw data loaded", michelinData.length);
    
    // Clean data: make sure coordinates exist and it has a valid award
    const validData = michelinData.filter(d => {
        if (!d.Longitude || !d.Latitude || !d.Award) return false;
        const cat = getAwardCategory(d.Award);
        return cat !== null;
    });

    validData.forEach(d => {
        d.LatLng = new L.LatLng(+d.Latitude, +d.Longitude);
        d.category = getAwardCategory(d.Award);
    });

    allVisibleRestaurants = validData; 

    // --- 5. Draw D3 Map Icons ---
    const icons = g.selectAll("image.restaurant-icon")
        .data(validData)
        .enter()
        .append("image")
        .attr("class", d => {
            const classSuffix = d.category.toLowerCase().replace(/ /g, "-");
            return `leaflet-interactive restaurant-icon icon-${classSuffix}`; 
        })
        .attr("href", d => categoryConfig[d.category].iconUrl)
        .attr("width", d => categoryConfig[d.category].size)
        .attr("height", d => categoryConfig[d.category].size)
        .attr("x", d => -categoryConfig[d.category].size / 2)
        .attr("y", d => -categoryConfig[d.category].size / 2)
        .on("mouseover", (event, d) => {
            highlightBar(d.Cuisine); // trigger chart update
            
            tooltip.transition().duration(100).style("opacity", 1);
            tooltip.html(`
                <strong>${d.Name}</strong>
                <span>Award: ${d.Award}</span>
                <span>Cuisine: ${d.Cuisine || 'N/A'}</span>
                <span>Location: ${d.Location || 'N/A'}</span>
                <span>Price: ${d.Price || 'N/A'}</span>
            `)
            .style("left", (event.pageX + 15) + "px")
            .style("top", (event.pageY - 20) + "px");
        })
        .on("mouseout", () => {
            clearHighlightBar();
            tooltip.transition().duration(300).style("opacity", 0);
        });

    // Sync D3 positions when Leaflet map moves
    function updateMap() {
        icons.attr("transform", d => {
            const layerPoint = map.latLngToLayerPoint(d.LatLng);
            return `translate(${layerPoint.x}, ${layerPoint.y})`;
        });
    }

    map.on("viewreset zoom move", updateMap);
    updateMap(); 

    // --- 6. Coordinated View Logic ---
    const getVisibleRestaurantsInMapBounds = () => {
        const bounds = map.getBounds();
        return allVisibleRestaurants.filter(r => bounds.contains(r.LatLng));
    }

    d3.select("#filter-view-btn").on("click", () => {
        const currentVisible = getVisibleRestaurantsInMapBounds();
        console.log(`Filtering chart to ${currentVisible.length} restaurants`);
        updateCuisineChart(currentVisible);
    });

    // Draw initial charts
    const initialVisible = getVisibleRestaurantsInMapBounds();
    updateCuisineChart(initialVisible);
    drawPriceChart(validData);

}).catch(error => {
    console.error("Error loading michelin data:", error);
});


// --- 7. Bar Chart Update Functions ---
function highlightBar(cuisineType) {
    if(!cuisineType) return;
    d3.selectAll(".bar")
        .classed("highlighted", d => d.cuisine === cuisineType);
}

function clearHighlightBar() {
    d3.selectAll(".bar").classed("highlighted", false);
}

function updateCuisineChart(dataToDraw) {
    // count up cuisines using d3.rollup
    const cuisineCounts = d3.rollup(
        dataToDraw,
        v => v.length,
        d => d.Cuisine || 'N/A'
    );

    // sort and grab top 15
    const chartData = Array.from(cuisineCounts, ([cuisine, count]) => ({ cuisine, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 15);

    gCuisineChart.selectAll(".bar").remove();

    xBarScale = d3.scaleLinear()
        .domain([0, d3.max(chartData, d => d.count) || 1])
        .range([0, widthBarChart]);

    yBarScale = d3.scaleBand()
        .domain(chartData.map(d => d.cuisine))
        .range([0, heightBarChart])
        .padding(0.1);

    gCuisineChart.selectAll(".bar")
        .data(chartData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("y", d => yBarScale(d.cuisine))
        .attr("height", yBarScale.bandwidth())
        .attr("x", 0)
        .attr("width", d => xBarScale(d.count))
        .on("mouseover", (event, d) => {
             highlightBar(d.cuisine); 
             d3.select(event.currentTarget).append("title").text(`${d.cuisine}: ${d.count}`);
        })
        .on("mouseout", clearHighlightBar);

    gCuisineChart.select(".x-axis")
        .transition().duration(400) 
        .call(d3.axisBottom(xBarScale).ticks(5));

    gCuisineChart.select(".y-axis")
        .transition().duration(400) 
        .call(d3.axisLeft(yBarScale).tickSize(0).tickPadding(10));
}

// --- 8. Multiple Views: Price Counterargument Chart ---
function drawPriceChart(data) {
    // only keep rows that actually have a price string
    const priceData = data.filter(d => d.Price && d.Price.length > 0);
    const categories = ["3 Stars", "2 Stars", "1 Star", "Bib Gourmand"];
    
    // bucket into affordable vs expensive
    const summary = categories.map(cat => {
        const group = priceData.filter(d => d.category === cat);
        const affordable = group.filter(d => d.Price.length <= 2).length;
        const expensive = group.filter(d => d.Price.length >= 3).length;
        return { category: cat, Affordable: affordable, Expensive: expensive };
    });

    const margin = {top: 20, right: 160, bottom: 40, left: 60};
    const width = 800 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const svgPrice = d3.select("#price-bar-chart").html("")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x0 = d3.scaleBand().domain(categories).rangeRound([0, width]).paddingInner(0.2);
    const x1 = d3.scaleBand().domain(["Affordable", "Expensive"]).rangeRound([0, x0.bandwidth()]).padding(0.05);
    const y = d3.scaleLinear().domain([0, d3.max(summary, d => Math.max(d.Affordable, d.Expensive))]).nice().rangeRound([height, 0]);
    const color = d3.scaleOrdinal().domain(["Affordable", "Expensive"]).range(["#27ae60", "#cf1b1b"]);

    svgPrice.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x0))
        .selectAll("text")
        .style("font-size", "12px");

    svgPrice.append("g")
        .call(d3.axisLeft(y));

    svgPrice.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", -45)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#666")
        .text("Number of Restaurants");

    const catGroup = svgPrice.selectAll(".category")
        .data(summary)
        .enter().append("g")
        .attr("transform", d => `translate(${x0(d.category)},0)`);

    catGroup.selectAll("rect")
        .data(d => ["Affordable", "Expensive"].map(k => ({key: k, value: d[k]})))
        .enter().append("rect")
        .attr("x", d => x1(d.key))
        .attr("y", d => y(d.value))
        .attr("width", x1.bandwidth())
        .attr("height", d => height - y(d.value))
        .attr("fill", d => color(d.key))
        .on("mouseover", function(event, d) {
            d3.select(this).style("opacity", 0.8);
            d3.select(this.parentNode).append("text")
                .attr("class", "val-label")
                .attr("x", x1(d.key) + x1.bandwidth() / 2)
                .attr("y", y(d.value) - 5)
                .attr("text-anchor", "middle")
                .style("font-size", "11px")
                .text(d.value);
        })
        .on("mouseout", function() {
            d3.select(this).style("opacity", 1);
            d3.selectAll(".val-label").remove();
        });
        
    const priceLegend = svgPrice.append("g")
        .attr("transform", `translate(${width + 10}, 0)`);
        
    ["Affordable (1-2$)", "Expensive (3+$)"].forEach((text, i) => {
        priceLegend.append("rect")
            .attr("y", i * 25)
            .attr("width", 15)
            .attr("height", 15)
            .attr("fill", i === 0 ? "#27ae60" : "#cf1b1b");
        priceLegend.append("text")
            .attr("x", 25)
            .attr("y", i * 25 + 12)
            .style("font-size", "12px")
            .style("fill", "#444")
            .text(text);
    });
}