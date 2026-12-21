addLayer("mwa", {
    name: "Wasteland", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "Wa", // This appears on the layer's node. Default is the id with the first letter capitalized
    universe: "DA",
    row: 1,
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
    }},
    automate() {},
    nodeStyle() {
        return {
            background: "radial-gradient(#490F06, #210300)",
            backgroundOrigin: "border-box",
            borderColor: "#6C241A",
            color: "#E59184",
        };
    },
    tooltip: "Wasteland",
    branches: [["mse", "#4d1d1d"]],
    color: "#6C241A",
    update(delta) {
        let onepersec = new Decimal(1)
    },
    tabFormat: [
        ["layer-proxy", ["mse", [
            ["row", [
                ["style-column", [
                    ["raw-html", () => {return layers.mse.effects()}, {color: "white", fontSize: "18px", fontFamily: "monospace"}],
                ], {width: "300px", height: "40px", lineHeight: "0.8", background: "#1b2a29", border: "3px solid #283f3e", borderRightWidth: "2px", borderRadius: "20px 0 0 20px"}],
                ["clickable", 11],
                ["bar", "miasmaBar"],
            ]],
        ]]],
        ["blank", "25px"],
    ],
    layerShown() { return player.mse.buyables["mse", "gen7"].gt(0) },
    deactivated() { return !player.sma.inStarmetalChallenge},
});