# ParkSense Baku
Unzip the archive. Open the ParkSense folder containing package.json in VS Code. Use Node.js 18 or newer. No dependencies or keys are required.

Run npm run dev in the integrated terminal and visit http://127.0.0.1:3000 in Chrome. Keep the terminal open. Stop with Ctrl+C. For a busy port run PORT=3100 npm run dev and use port 3100. Run npm test to check the model and API.

## Classroom demo
Choose 28 Mall at 18:00. Compare light and heavy traffic. Hold traffic constant and switch to a festival. Rerun multiple times to show sampling variation. The map and hourly bars show analytic estimates. The ring reports Monte Carlo frequency.

## Model
All capacities and demand values are synthetic. The overview is a schematic. The Google Maps tab and directions use online destination searches, not verified parking entrances or live sensor feeds.

For capacity C, draw normal demand with mean C times a scenario coefficient and standard deviation 0.12 C. Round to the nearest integer and clamp negative demand to zero. Free spaces equal max(0,C-demand). Success means at least one vacancy. Its conditional probability given the scenario is 1 minus the probability of a full lot. The analytic calculation uses the normal CDF at C minus 0.5 to account for rounding. Trials are independent. At 10,000 trials the standard error is at most 0.5 percentage points. This measures sampling noise only, not real-world accuracy.

## Local HTTP API
GET /api/locations returns arrays of name, schematic x and y percentages, capacity and baseline demand ratio.
POST /api/forecast accepts JSON such as
{"i":0,"h":18,"day":0,"traffic":1,"weather":0,"eventType":0}

Use zero-based dropdown indices and hours 0–23. The response includes probability, expectedSpaces, hourly and location probabilities, trial counts, bins and convergence trace. Change the assumptions in model.js and restart the server.
