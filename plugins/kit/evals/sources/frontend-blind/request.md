Build a clip editor for field recordings. Show Curlew and Nightjar (birdsong), then Surf (ambience). Each recording lasts five seconds. No audio playback is needed.

Start each clip at 0 and keep its end fixed. Show a live line like “Curlew · Start 0 s · Length 5 s · Ready”. Birdsong needs at least three seconds and ambience needs at least two. Replace “Ready” with “Short” below the minimum.

Below each line put three native buttons in this order. “Trim Curlew” removes one second from the start, “Reset Curlew” restores the full clip and “Export Curlew” sends it. Use the corresponding names for the others. Disable Trim at one second remaining. Disable Export for short clips.

Each export click sends one JSON POST to /clips with exactly recording (the capitalized name), start and seconds (both numbers, in seconds). Keep edits after export. No other action sends requests. Follow the project conventions.
