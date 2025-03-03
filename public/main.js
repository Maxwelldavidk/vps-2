// Load the CSV data
const dataUrl = "CSE_442_Final_project.csv";

// Fetch the data and embed the Vega-Lite visualizations
fetch(dataUrl)
    .then(response => response.text())
    .then(data => {
        const parsedData = d3.csvParse(data);

        // Vega-Lite visualization specification
        const epl = {
            $schema: "https://vega.github.io/schema/vega-lite/v5.json",
            description: "EPL 23/24 Team Rankings by Matchweek",
            data: { values: parsedData },
            params: [
                {
                    name: "Matchweek",
                    value: 4, // Start at Matchweek 4
                    bind: {
                        input: "range",
                        min: 4,
                        max: 38,
                        step: 1
                    }
                }
            ],
            transform: [{ filter: "datum.Played <= Matchweek" }],
            encoding: {
                x: {
                    field: "Played",
                    type: "quantitative",
                    title: "Matchweek",
                    scale: { domainMin: 1 },
                    axis: { format: "d" }
                },
                y: {
                    field: "Position",
                    type: "quantitative",
                    title: "Standing",
                    scale: { domain: [1, 20], reverse: true },
                    axis: { tickMinStep: 1, format: "d" }
                },
                color: {
                    field: "Club",
                    type: "nominal",
                    title: "Team",
                    scale: { scheme: "category20" }
                },
                tooltip: [
                    { field: "Club", type: "nominal" },
                    { field: "Played", type: "quantitative" },
                    { field: "Position", type: "quantitative" }
                ]
            },
            layer: [
                {
                    transform: [{ filter: "datum.Played == Matchweek" }],
                    mark: { type: "image", width: 30, height: 30 },
                    encoding: {
                        x: { field: "Played", type: "quantitative" },
                        y: { field: "Position", type: "quantitative" },
                        url: { field: "Logo" }
                    }
                },
                {
                    mark: { type: "line", point: true },
                    encoding: {
                        x: { field: "Played", type: "quantitative" },
                        y: { field: "Position", type: "quantitative" },
                        color: { field: "Club", type: "nominal" }
                    }
                }
            ],
            width: 800,
            height: 600,
            title: "EPL 23/24 Team Rankings by Matchweek"
        };

        // Embed the visualization
        vegaEmbed("#epl", epl).then(result => {
            let currentWeek = 4; // Start at matchweek 4
            let maxWeek = 38;    // Maximum matchweek
            let speed = 1500;    // Animation speed (1.5 seconds per step)
            let interval = null; // Store interval for play/pause

            function autoPlay() {
                if (currentWeek < maxWeek) {
                    currentWeek++;
                } else {
                    currentWeek = 4; // Restart from week 4 (loop effect)
                }
                result.view.signal("Matchweek", currentWeek).run();
            }

            // Function to start animation
            function startAnimation() {
                if (!interval) { // Prevent multiple intervals
                    interval = setInterval(autoPlay, speed);
                }
            }

            // Function to stop animation
            function stopAnimation() {
                clearInterval(interval);
                interval = null;
            }

            // Add event listeners to Play/Pause buttons
            document.getElementById("playButton").addEventListener("click", startAnimation);
            document.getElementById("pauseButton").addEventListener("click", stopAnimation);

            // OPTIONAL: Stop animation when user interacts with the slider
            document.querySelector('input[type="range"]').addEventListener("input", stopAnimation);
        });

    })
    .catch(error => console.error("Error loading CSV file:", error));


    
    