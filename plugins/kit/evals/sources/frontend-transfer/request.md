Build a yarn ordering board for a weaving studio. Show three independent stations together, Birch and Ash using wool and Elm using linen.

Each starts at one metre. Give each a native button “Add Birch” (likewise Ash and Elm) to add one metre per click. Show a live line in the format “Birch · 1 m · Skeins 1”. A wool skein covers two metres and a linen skein covers one. Round up to whole skeins.

“Order Birch” (likewise Ash and Elm) is a native button. Each click sends one JSON POST to /orders with exactly loom (the capitalized name), metres and skeins (both numbers). Keep all lengths after ordering. Only orders send requests. Use the project button convention and keep the project checks passing.
