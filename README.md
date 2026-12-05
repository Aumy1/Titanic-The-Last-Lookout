# Titanic · The Last Lookout

A single-player, first-person WebGL adventure set aboard a fictionalized Titanic. You play an ordinary passenger. When Eleanor spots ice beyond the promenade rail, you have three minutes to bring a confirmed bearing to the bridge.

## Play

Download and extract the repository, open **index.html** in a browser with WebGL enabled, and select **Begin the voyage**. The game runs offline.

Carry sightings through the saloon and promenade, decode the wireless report, take the helm and pull the engine-order telegraph. An early warning limits the damage and buys the steward more time. Follow his lantern through B-Deck, knock on cabin doors and wake three passengers before the passage closes. At the boats, decide who takes the last seat. The epilogue recalls your warning, the passengers who reached muster, and your decision.

The Grand Staircase has optional signal-bell and luggage-balancing activities. **Revisit a chapter** opens the standalone chapters and collision preview.

| Control | Action |
| --- | --- |
| WASD or on-screen arrows | Walk |
| Drag or use left/right arrow keys | Look around |
| Shift | Sprint |
| E or the interaction button | Talk, knock, unlock or use an object |
| Hold E | Pull the telegraph lever |
| M or Tab | Pause and open the deck map and quest log |

## Development

Run `python3 build.py` to rebuild the standalone HTML from the JavaScript modules, page template and packed Grand Staircase mesh. To run the headless gameplay checks, use `for f in test-*.cjs; do node "$f" || exit 1; done` from this directory. Python 3 and Node.js are only required for development.

The published edition uses a procedural exterior in `exterior.js`. The interior, characters, iceberg, ocean, and effects are rendered in WebGL. The project was developed with AI assistance. The story and alternate outcomes are fictional.
