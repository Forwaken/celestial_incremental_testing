addLayer("mcl", {
    name: "<span style='text-shadow:0 0 20px #cc6600'>Cleansing</span>", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "<span style='text-shadow:0 0 20px #cc6600'>CL</span>", // This appears on the layer's node. Default is the id with the first letter capitalized
    universe: "DA",
    row: 1,
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,

        cleanse: new Decimal(0),
        cleanseGain: new Decimal(0),
        highestCleanse: new Decimal(0),
        cleanseEffect: new Decimal(0),
    }},
    automate() {},
    nodeStyle() {
        return {
            background: "radial-gradient(#331900, #190c00)",
            backgroundOrigin: "border-box",
            borderColor: "#994c00",
            color: "#cc6600",
        };
    },
    tooltip: "Cleansing",
    branches: [["mme", "#4d1d1d"]],
    color: "#994c00",
    update(delta) {
        let onepersec = new Decimal(1)

        player.mcl.cleanseGain = Decimal.pow(1.2, player.mme.meridianTotal.sub(10).max(0)).sub(1)
        if (hasMilestone("mci", 18)) player.mcl.cleanseGain = player.mcl.cleanseGain.mul(player.mci.flowEffects[7])

        player.mcl.cleanseEffect = player.mcl.highestCleanse.add(1).log(10)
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
        ["row", [
            ["raw-html", () => {return "You have <h3>" + formatSimple(player.mcl.cleanse) + "</h3> cleanse"}, {color: "white", fontSize: "24px", fontFamily: "monospace"}],
            ["raw-html", () => {return "(+" + formatSimple(player.mcl.cleanseGain) + ")" }, () => {
                let look = {color: "white", fontSize: "24px", fontFamily: "monospace", marginLeft: "10px"}
                player.mcl.cleanseGain.gte(0) ? look.color = "white" : look.color = "gray"
                return look
            }],
        ]],
        ["raw-html", () => {return "Boosts miasma cap by +" + formatSimple(player.mcl.cleanseEffect)}, {color: "white", fontSize: "20px", fontFamily: "monospace"}],
        ["blank", "25px"],
    ],
    layerShown() { return hasUpgrade("mcu", 26) ? true : 'ghost' },
    deactivated() { return !player.sma.inStarmetalChallenge},
});