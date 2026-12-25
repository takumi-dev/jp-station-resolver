# Contributing

Run npm ci, edit src, add a public API test, then run npm test and npm run demo. Include regenerated docs. Never submit personal coordinates, private listings or credentials.

Edit data/stations.json, then run python3 tool/stations.py. Each row is [id, name, lat, lng, operator/line pairs, prefecture, kana, roman, insidePolygon]. Check attribution and station counts for each change.

## Good first issue

Document verified operator alias fixtures. Include expected output and a short explanation. Keep the test offline and deterministic. The public API should remain compatible.
