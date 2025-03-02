// Load the CSV data
const dataUrl = "~/public/CSE_442_Final_project.csv";

// Fetch the data and embed the Vega-Lite visualizations
fetch(dataUrl)
    .then(response => response.text())
    .then(data => {
        const parsedData = d3.csvParse(data);
        const epl = {
            $schema: "https://vega.github.io/schema/vega-lite/v5.json",
            description: "EPL 23/24 Team Rankings by Matchweek",
            data: {values:parsedData                                  
            },
            params: [
                {
                    name: "Matchweek",
                    value: 4,
                    bind: {
                    input: "range",
                    min: 4,
                    max: 38,
                    step: 1
                    }
                }
                ],
                transform: [
                {filter: "datum.Played <= Matchweek"}
                ],
                encoding: {
                    x: {
                        field: "Played",
                        type: "quantitative",
                        title: "Matchweek",
                        scale: {
                            domainMin: 1
                        },
                        axis: {
                            format: "d"
                        }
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
                        scale: {
                            scheme: "category20"  // Use a qualitative color scheme
                        }
                    },
                tooltip: [
                    {field: "Club", type: "nominal"},
                    {field: "Played", type: "quantitative"},
                    {field: "Position", type: "quantitative"}
                ]
                },
                layer: [
                {
                    transform: [
                    {filter: "datum.Played == Matchweek"}
                    ],
                    mark: {
                    type: "image",
                    width: 30,
                    height: 30
                    },
                    encoding: {
                    x: { field: "Played", type: "quantitative",},
                    y: {field: "Position", type: "quantitative"},
                    url: {field: "Logo"}
                    }
                },
                {
                    mark: {
                    type: "line",
                    point: true
                    },
                    encoding: {
                    x: {field: "Played", type: "quantitative"},
                    y: {field: "Position", type: "quantitative"},
                    color: {field: "Club", type: "nominal"}
                    }
                }
                ],
                width: 800,
                height: 600,
                title: "EPL 23/24 Team Rankings by Matchweek"
            };
            
                                    
        
            
            // Embed the visualizations
            vegaEmbed("#epl", epl);
           // vegaEmbed("#salary-wages", salaryWagesSpec);
        })
        .catch(error => console.error("Error loading CSV file:", error));
    
    