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

        keptMiasma: new Decimal(0),
        
        costSoftcap: new Decimal(1),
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

        player.mcl.cleanseGain = Decimal.pow(1.5, player.mme.meridianTotal.sub(15).max(0))
        if (hasUpgrade("mse", "gen6")) player.mcl.cleanseGain = player.mcl.cleanseGain.mul(2)
        if (hasMilestone("mci", 18)) player.mcl.cleanseGain = player.mcl.cleanseGain.mul(player.mci.flowEffects[7])
        player.mcl.cleanseGain = player.mcl.cleanseGain.mul(buyableEffect("mse", "cl1"))

        if (player.mcl.highestCleanse.gt(0)) player.mcl.cleanseEffect = player.mcl.highestCleanse.add(1).log(10).div(50).add(1.1)
        else player.mcl.cleanseEffect = new Decimal(1)

        let amt = new Decimal(0)
        for (let i in player.mcl.buyables) {amt = amt.add(player.mcl.buyables[i])}
        if (hasUpgrade("mcu", 29)) player.mcl.costSoftcap = amt.pow(0.7).div(100).add(1)
        else player.mcl.costSoftcap = amt.pow(0.8).div(50).add(1)
    },
    clickables: {
        11: {
            title() { return "<h2>Reset previous content for cleanse.</h2><br>Req: 15 total meridian level magnitudes" },
            canClick() { return player.mme.meridianTotal.gte(15)},
            unlocked() { return true },
            onClick() {
                player.mcl.cleanse = player.mcl.cleanse.add(player.mcl.cleanseGain)
                if (player.mcl.cleanse.gt(player.mcl.highestCleanse)) player.mcl.highestCleanse = player.mcl.cleanse

                // Reset
                player.mse.ki = new Decimal(0)
                player.mse.kiPerSec = new Decimal(0)
                player.mse.miasma = player.mcl.keptMiasma
                player.mse.tempMiasma = new Decimal(0)

                // Cultivation
                player.subtabs["mcu"]["stuff"] = "Upgrades"
                player.mcu.upgrades.splice(0, player.mcu.upgrades.length)
                player.mcu.mantraSelected = [0, 0, 0, 0, 0]
                
                for (let i = 0; i < player.mcu.upgrades.length; i++) {
                    let upg = +player.mcu.upgrades[i]
                    if (upg == 26) continue
                    player.mcu.upgrades.splice(i, 1);
                    i--;
                }
            
                // Circulation
                player.mci.circCurrent = new Decimal(0)
                player.mci.circSpeed = new Decimal(1)
                player.mci.circMax = new Decimal(5)
            
                player.mci.concentrateLow = 40
                player.mci.concentrateHigh = 60
                player.mci.concentrateBuff = new Decimal(0)
            
                player.mci.flow = new Decimal(0)
                player.mci.flowGain = new Decimal(0)
                for (let i in player.mci.flowEffects) {
                    player.mci.flowEffects[i] = new Decimal(1)
                    player.mci.flowEffects2[i] = new Decimal(1)
                }

                player.mci.milestones.splice(0, player.mci.milestones.length)

                for (let i in player.mci.buyables) {
                    player.mci.buyables[i] = new Decimal(0)
                }

                // Meridian
                for (let i = 1; i < 21; i++) {
                    player.mme.meridian[i].level = new Decimal(0); player.mme.meridian[i].gain = new Decimal(0); player.mme.meridian[i].cap = new Decimal(1)
                    player.mme.meridian[i].effect = [new Decimal(1), new Decimal(1)]
                }
                player.mse.meridianSelect = 0

                // Deep Breathing
                player.mdb.inhalation = new Decimal(0)
                player.mdb.inhalationGain = new Decimal(0)
                player.mdb.exhalation = new Decimal(0)
                player.mdb.exhalationGain = new Decimal(0)

                player.mdb.breath = new Decimal(0)

                for (let i in player.mdb.buyables) {
                    player.mdb.buyables[i] = new Decimal(0)
                }
            },
            style() {
                let look = {width: "400px", minHeight: "100px", borderRadius: "15px", color: "white", border: "2px solid #994c00", margin: "1px"}
                !this.canClick() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
    },
    buyables: {
        11: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(1.5) },
            purchaseLimit() { return new Decimal(50) },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return Decimal.pow(1.5, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).pow(player.mcl.costSoftcap) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 1:1 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost Ki gain by x1.5.\n\
                    Currently: x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + "\n\
                    Next: x" + formatSimple(Decimal.pow(1.5, getBuyableAmount(this.layer, this.id).add(1))) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "4px solid #994c00", borderRadius: "20px", margin: "3px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        12: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(1.6) },
            purchaseLimit() { return new Decimal(50) },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).mul(0.3).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).pow(player.mcl.costSoftcap) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 1:2 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost base Ki gain by +0.3.\n\
                    Currently: +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1)) + "\n\
                    Next: +" + formatSimple(getBuyableAmount(this.layer, this.id).mul(0.3).add(0.3)) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "4px solid #994c00", borderRadius: "20px", margin: "3px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        13: {
            costBase() { return new Decimal(4) },
            costGrowth() { return new Decimal(1.7) },
            purchaseLimit() { return new Decimal(50) },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(50).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).pow(player.mcl.costSoftcap) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 1:3 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost \"Cultivating\" base by +0.02.\n\
                    Currently: +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1), 2) + "\n\
                    Next: +" + formatSimple(getBuyableAmount(this.layer, this.id).div(50).add(0.02), 2) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "4px solid #994c00", borderRadius: "20px", margin: "3px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        14: {
            costBase() { return new Decimal(10) },
            costGrowth() { return new Decimal(1.9) },
            purchaseLimit() { return new Decimal(50) },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(20).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).pow(player.mcl.costSoftcap) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 1:4 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost base Ki gain by +^0.05.\n\
                    Currently: ^" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + "\n\
                    Next: ^" + formatSimple(getBuyableAmount(this.layer, this.id).div(20).add(1.05), 2) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "4px solid #994c00", borderRadius: "20px", margin: "3px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        15: {
            costBase() { return new Decimal(100) },
            costGrowth() { return new Decimal(2.1) },
            purchaseLimit() { return new Decimal(50) },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(50).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).pow(player.mcl.costSoftcap) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 1:5 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost Ki gain by +^0.02.\n\
                    Currently: ^" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + "\n\
                    Next: ^" + formatSimple(getBuyableAmount(this.layer, this.id).div(50).add(1.02), 2) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "4px solid #994c00", borderRadius: "20px", margin: "3px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
    },
    microtabs: {
        stuff: {
            "Cleansers": {
                buttonStyle() { return { border: "2px solid #994c00", borderRadius: "10px" } },
                unlocked() { return true },
                content: [
                    ["blank", "10px"],
                    ["raw-html", () => {return "Cleansers increase cleanser cost by ^" + formatSimple(player.mcl.costSoftcap, 3)}, {color: "white", fontSize: "20px", fontFamily: "monospace"}],
                    ["blank", "25px"],
                    ["row", [
                        ["buyable", 11], ["buyable", 12], ["buyable", 13], ["buyable", 14], ["buyable", 15],
                    ]],
                ],
            },
        },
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
        ["blank", "10px"],
        ["raw-html", () => {return "You have " + formatSimple(player.mme.meridianTotal) + " total meridian level magnitudes"}, {color: "white", fontSize: "16px", fontFamily: "monospace"}],
        ["blank", "10px"],
        ["row", [
            ["raw-html", () => {return "You have <h3>" + formatSimple(player.mcl.cleanse) + "</h3> cleanse"}, {color: "white", fontSize: "24px", fontFamily: "monospace"}],
            ["raw-html", () => {return "(+" + formatSimple(player.mcl.cleanseGain) + ")" }, () => {
                let look = {color: "white", fontSize: "24px", fontFamily: "monospace", marginLeft: "10px"}
                player.mme.meridianTotal.gte(15) ? look.color = "white" : look.color = "gray"
                return look
            }],
        ]],
        ["raw-html", () => {return "Boosts mantra effectiveness by ^" + formatSimple(player.mcl.cleanseEffect, 3)}, {color: "white", fontSize: "20px", fontFamily: "monospace"}],
        ["tooltip-row", [
            ["raw-html", () => {return formatSimple(player.mcl.keptMiasma) + " Miasma is kept on cleanse reset"}, {color: "white", fontSize: "16px", fontFamily: "monospace"}],
            ["raw-html", () => {return "<div class='bottomTooltip'>Kept Miasma is based on<br>cleansers and kept<br>cultivation upgrades.</div>"}],
        ]],
        ["blank", "25px"],
        ["clickable", "11"],
        ["blank", "10px"],
        ["microtabs", "stuff", { 'border-width': '0px' }],
        ["blank", "25px"],
    ],
    layerShown() { return (hasUpgrade("mcu", 26) || player.mcl.highestCleanse.gt(0)) ? true : 'ghost' },
    deactivated() { return !player.sma.inStarmetalChallenge},
});