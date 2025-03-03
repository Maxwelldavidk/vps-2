
// Load the CSV data
const dataUrl = "CSE_442_Final_project.csv";

// Define matchweek range for each section
const matchweekRanges = [
    { id: "section1", min: 1, max: 1 },
    { id: "section2", min: 1, max: 9 },
    { id: "section3", min: 1, max: 15 },
    { id: "section5", min: 1, max: 37 },
    { id: "section6", min: 1, max: 38 }
];

fetch(dataUrl)
    .then(response => response.text())
    .then(data => {
        const parsedData = d3.csvParse(data);
        let currentMatchweek = 1; // Start from the first week
        let isAnimating = false; // Prevent multiple animations at the same time

        function animateGraph(targetWeek) {
            if (currentMatchweek === targetWeek || isAnimating) return; // Prevent redundant animations

            isAnimating = true;
            let step = targetWeek > currentMatchweek ? 1 : -1;

            function stepAnimation() {
                if (currentMatchweek === targetWeek) {
                    isAnimating = false;
                    return; // Stop when target is reached
                }

                currentMatchweek += step;
                renderGraph(1, currentMatchweek); // Re-render with the new matchweek

                setTimeout(stepAnimation, 350);
            }

            stepAnimation();
        }

        function renderGraph(minWeek, maxWeek) {
            const epl = {
                $schema: "https://vega.github.io/schema/vega-lite/v5.json",
                description: "EPL 23/24 Team Rankings by Matchweek",
                background: "rgb(255, 255, 255)",
                data: { values: parsedData },
                params: [
                    {
                        name: "Matchweek",
                        value: maxWeek,
                        bind: {
                            input: "range",
                            min: 1,
                            max: 38,
                            step: 1
                        }
                    }
                ],
                transform: [{ filter: "datum.Played <= Matchweek" }],
                encoding: {
                    x: { field: "Played", type: "quantitative", title: "Matchweek" },
                    y: { field: "Position", type: "quantitative", title: "League Position", scale: { domain: [1, 20], reverse: true } },
                    color: { field: "Club", type: "nominal", title: "Team", scale: { scheme: "set2" } },
                    tooltip: [
                        { field: "Club", type: "nominal", title: "Team" },
                        { field: "Played", type: "quantitative", title: "Matchweek" },
                        { field: "Position", type: "quantitative", title: "Standing" }
                    ]
                },
                layer: [
                    {
                        transform: [{ filter: "datum.Played == Matchweek" }],
                        mark: { type: "image",  width: 30, height: 30 }, 
                        encoding: {
                            x: { field: "Played", type: "quantitative" },
                            y: { field: "Position", type: "quantitative" },
                            url: { field: "Logo" }
                        }
                    },
                    {
                        mark: { type: "line", point: true,  strokeWidth: 3 },
                        encoding: {
                            x: { field: "Played", type: "quantitative" },
                            y: { field: "Position", type: "quantitative" },
                            color: { field: "Club", type: "nominal" }
                        }
                    }
                ],
                width: Math.min(550, window.innerWidth * 0.4), // Responsive width
                height: Math.min(800, window.innerHeight * 0.6), // Adjust height dynamically
                title: {
                    text: `EPL 23/24 Team Rankings - Matchweek ${maxWeek}`,
                    fontSize: 20,
                    anchor: "middle",
                    color: "white"
                }
            };

            vegaEmbed("#epl", epl);
        }

        // Initial render with first matchweek range
        renderGraph(1, 1);

        // Intersection Observer to detect scrolling and update the graph
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const section = matchweekRanges.find(s => s.id === entry.target.id);
                    if (section) {
                        animateGraph(section.max);
                    }
                    entry.target.classList.add("visible");
                }
            });
        }, { threshold: 0.6 });

        // Observe each section
        matchweekRanges.forEach(section => {
            const element = document.getElementById(section.id);
            if (element) {
                observer.observe(element);
            }
        });
    })
    .catch(error => console.error("Error loading CSV file:", error));
