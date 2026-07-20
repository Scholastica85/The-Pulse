# 05-tinker.md

## Scenario A: Network Throttled to Slow 3G

**Prediction:** The app will load as usual, and the user won't notice any network downtime. Even when clicking "Refresh," the creator cards will display stale cached data instantly while running the fetch silently in the background before rendering the updates.

**Reality** Just as predicted, there was nothing unsual. Everything work perfectly well as predicted. 


## Scenario B: Network Completely Offline

**Prediction:** The app will continue to run smoothly. It may take a little time, but the user still won't notice the network downtime.

**Reality** oops! My prediction was wrong. The app didn't load at all. The browser throws an error message: ERR_INTERNET_DISCONNECTED.