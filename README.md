# Company search

Finds a company by name, old name or company number in a list of 600 made-up companies, even when the spelling is off.

Plain HTML, CSS and JavaScript. No build step, no server code, no dependencies.

## Run it

    npm start     # http://localhost:5173 (needs Python)
    npm test      # needs Node 22 or later

## How it fits together

| File | Job |
| --- | --- |
| `data/companies.csv` | The company list, unchanged |
| `js/data.js` | Loads and checks the CSV |
| `js/search.js` | The search engine. Knows nothing about the page |
| `js/app.js` | Draws the page and keeps the search in the URL |
| `tests/search.test.js` | Tests against the real list |

## How a search works

1. **Read**: split the text into words. Spot company numbers, states, statuses and years.
2. **Match**: compare each word with the words used in the list: exact, then start of a word, then small slips or a similar sound.
3. **Score**: rank companies on their current and old names. "Private", "Limited" and "India" count for little.
4. **Explain**: report whether the match was exact, a spelling guess, partial or nothing, so the page can say so.

## Known limits

- The whole list is downloaded and searched in the browser. That suits 600 companies; the full national register would need a search server.
- The sound rules and spelling limits were tuned on this list.
- Only English letters are supported.
