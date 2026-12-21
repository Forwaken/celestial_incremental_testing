addLayer("mcl", {
    name: "<span style='text-shadow:0 0 20px #cc6600'>Cleansing</span>", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "<span style='text-shadow:0 0 20px #cc6600'>Cl</span>", // This appears on the layer's node. Default is the id with the first letter capitalized
    universe: "DA",
    row: 1,
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,

        cleanse: new Decimal(0),
        cleanseGain: new Decimal(0),
        highestCleanse: new Decimal(0),
        totalCleanse: new Decimal(0),
        cleanseEffect: new Decimal(0),

        keptMiasma: new Decimal(0),
        
        cleanserAmt: new Decimal(0),
        cleanserCap: new Decimal(5),
        costSoftcap: new Decimal(1),
        costSoftcap2: new Decimal(1),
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

        player.mcl.cleanseGain = Decimal.pow(1.5, player.mme.meridianTotal.sub(15).pow(0.9).max(0))
        if (hasUpgrade("mse", "gen6")) player.mcl.cleanseGain = player.mcl.cleanseGain.mul(2)
        if (hasMilestone("mci", 18)) player.mcl.cleanseGain = player.mcl.cleanseGain.mul(player.mci.flowEffects[7])
        player.mcl.cleanseGain = player.mcl.cleanseGain.mul(buyableEffect("mse", "cl1"))
        if (hasUpgrade("mcu", 32)) player.mcl.cleanseGain = player.mcl.cleanseGain.mul(upgradeEffect("mcu", 32))
        player.mcl.cleanseGain = player.mcl.cleanseGain.mul(buyableEffect("mcl", 51))
    
        player.mcl.cleanseGain = player.mcl.cleanseGain.pow(buyableEffect("mcl", 53))
        player.mcl.cleanseGain = player.mcl.cleanseGain.pow(buyableEffect("mse", "cl3"))

        player.mcl.cleanseEffect = player.mcl.highestCleanse.gt(0) ? player.mcl.highestCleanse.add(1).log(10).div(20).add(1.1) : new Decimal(1)

        player.mcl.cleanserCap = new Decimal(5).add(buyableEffect("mse", "cl5").sub(1))

        player.mcl.cleanserAmt = new Decimal(0)
        for (let i in player.mcl.buyables) {player.mcl.cleanserAmt = player.mcl.cleanserAmt.add(player.mcl.buyables[i])}
        player.mcl.cleanserAmt = player.mcl.cleanserAmt.sub(buyableEffect("mcl", 52).sub(1)).sub(buyableEffect("mse", "cl4").sub(1)).max(0)
        layers.mcl.updateSoftcap(player.mcl.cleanserAmt)
    },
    resetCheck() {
        player.mse.ki = new Decimal(0)
        player.mse.kiPerSec = new Decimal(0)
        player.mse.miasma = player.mcl.keptMiasma
        player.mse.tempMiasma = new Decimal(0)

        // Cultivation
        player.subtabs["mcu"]["stuff"] = "Upgrades"
        player.mcu.mantraSelected = [0, 0, 0, 0, 0]
                
        for (let i = 0; i < player.mcu.upgrades.length; i++) {
            let upg = +player.mcu.upgrades[i]
            if (upg == 26 || upg == 28 || upg == 29 || upg == 33 || upg == 34) continue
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
    updateSoftcap(amt) {
        if (hasUpgrade("mcu", 29)) player.mcl.costSoftcap = Decimal.pow(1.4, amt)
        else player.mcl.costSoftcap = Decimal.pow(1.5, amt)
        player.mcl.costSoftcap2 = amt.pow(0.7).div(100).add(1)
    },
    clickables: {
        11: {
            title() { return "<h2>Reset previous content for cleanse.</h2><br>Req: 15 total meridian level magnitudes" },
            canClick() { return player.mme.meridianTotal.gte(15)},
            unlocked() { return true },
            onClick() {
                player.mcl.cleanse = player.mcl.cleanse.add(player.mcl.cleanseGain)
                player.mcl.totalCleanse = player.mcl.totalCleanse.add(player.mcl.cleanseGain)
                if (player.mcl.cleanse.gt(player.mcl.highestCleanse)) player.mcl.highestCleanse = player.mcl.cleanse

                layers.mcl.resetCheck()
            },
            style() {
                let look = {width: "400px", minHeight: "100px", borderRadius: "15px", color: "white", border: "3px solid #994c00", margin: "1px"}
                !this.canClick() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        12: {
            title() { return "Respec cleansers<br><small style='font-size:13px'>(Does a cleanse reset)</small>"},
            canClick() {
                let amt = new Decimal(0)
                for (let i in player.mcl.buyables) {amt = amt.add(player.mcl.buyables[i])}
                return amt.gt(0)
            },
            unlocked: true,
            onClick() {
                if (confirm("Are you sure you want to do a cleanse reset?")) {
                    if (player.mme.meridianTotal.gte(15)) {
                        player.mcl.cleanse = player.mcl.cleanse.add(player.mcl.cleanseGain)
                        player.mcl.totalCleanse = player.mcl.totalCleanse.add(player.mcl.cleanseGain)
                        if (player.mcl.cleanse.gt(player.mcl.highestCleanse)) player.mcl.highestCleanse = player.mcl.cleanse
                    }

                    for (let i in player.mcl.buyables) {player.mcl.buyables[i] = new Decimal(0)}
                    player.mcl.keptMiasma = new Decimal(0)
                    if (hasUpgrade("mse", 26)) player.mcl.keptMiasma = player.mcl.keptMiasma.add(7)
                    if (hasUpgrade("mse", 28)) player.mcl.keptMiasma = player.mcl.keptMiasma.add(8)
                    if (hasUpgrade("mse", 29)) player.mcl.keptMiasma = player.mcl.keptMiasma.add(9)
                    if (hasUpgrade("mse", 33)) player.mcl.keptMiasma = player.mcl.keptMiasma.add(10)
                    if (hasUpgrade("mse", 34)) player.mcl.keptMiasma = player.mcl.keptMiasma.add(10)
                    player.mcl.cleanse = player.mcl.totalCleanse

                    layers.mcl.resetCheck()
                }
            },
            style() {
                let look = {width: "200px", minHeight: "50px", color: "white", fontSize: "12px", lineHeight: "0.9", border: "3px solid #994c00", borderRadius: "20px"}
                !this.canClick() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look

                return look
            },
        },
    },
    buyables: {
        11: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(2) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.5, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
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
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #436968", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        12: {
            costBase() { return new Decimal(10) },
            costGrowth() { return new Decimal(3) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(20).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 1:2 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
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
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #436968", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        13: {
            costBase() { return new Decimal(250) },
            costGrowth() { return new Decimal(5) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(50).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 1:3 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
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
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #436968", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        21: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(2) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.4, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 2:1 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost circulation speed by x1.4.\n\
                    Currently: x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + "\n\
                    Next: x" + formatSimple(Decimal.pow(1.4, getBuyableAmount(this.layer, this.id).add(1))) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #446346", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        22: {
            costBase() { return new Decimal(10) },
            costGrowth() { return new Decimal(3) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.2, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 2:2 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost flow gain by x1.2.\n\
                    Currently: x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + "\n\
                    Next: x" + formatSimple(Decimal.pow(1.2, getBuyableAmount(this.layer, this.id).add(1))) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #446346", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        23: {
            costBase() { return new Decimal(250) },
            costGrowth() { return new Decimal(5) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return getBuyableAmount(this.layer, this.id).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 2:3 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increase concentration cap by +1.\n\
                    Currently: +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1)) + "\n\
                    Next: +" + formatSimple(getBuyableAmount(this.layer, this.id).add(1)) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #446346", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        31: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(2) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 3:1 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Reduce meridian requirements by /1.1.\n\
                    Currently: /" + formatSimple(tmp[this.layer].buyables[this.id].effect) + "\n\
                    Next: /" + formatSimple(Decimal.pow(1.1, getBuyableAmount(this.layer, this.id).add(1))) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #4c2c5e", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        32: {
            costBase() { return new Decimal(10) },
            costGrowth() { return new Decimal(3) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.05, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 3:2 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Reduce meridian penalties by /1.05.\n\
                    Currently: /" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + "\n\
                    Next: /" + formatSimple(Decimal.pow(1.05, getBuyableAmount(this.layer, this.id).add(1)), 2) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #4c2c5e", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        33: {
            costBase() { return new Decimal(250) },
            costGrowth() { return new Decimal(5) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.02, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 3:3 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost effective total meridian level magnitudes by x1.02.\n\
                    Currently: x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + "\n\
                    Next: x" + formatSimple(Decimal.pow(1.02, getBuyableAmount(this.layer, this.id).add(1)), 2) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #4c2c5e", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        41: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(2) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.3, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 4:1 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost breath currency gain by x1.3.\n\
                    Currently: x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + "\n\
                    Next: x" + formatSimple(Decimal.pow(1.3, getBuyableAmount(this.layer, this.id).add(1))) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #555566", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        42: {
            costBase() { return new Decimal(10) },
            costGrowth() { return new Decimal(3) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.05, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 4:2 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Reduce breath currency decay by /1.05.\n\
                    Currently: /" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + "\n\
                    Next: /" + formatSimple(Decimal.pow(1.05, getBuyableAmount(this.layer, this.id).add(1)), 2) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #555566", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        43: {
            costBase() { return new Decimal(250) },
            costGrowth() { return new Decimal(5) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(100).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 4:3 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost breath currency gain by +^0.01.\n\
                    Currently: ^" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + "\n\
                    Next: ^" + formatSimple(getBuyableAmount(this.layer, this.id).div(100).add(1.01), 2) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #555566", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        51: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(3) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return Decimal.pow(1.5, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 5:1 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost cleanse gain by x1.5.\n\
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
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #512800", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        52: {
            costBase() { return new Decimal(25) },
            costGrowth() { return new Decimal(5) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt); },
            effect(x) { return getBuyableAmount(this.layer, this.id).mul(2).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 5:2 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Decrease effective cleanser amount by -2.\n\
                    Currently: -" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1)) + "\n\
                    Next: -" + formatSimple(getBuyableAmount(this.layer, this.id).add(1).mul(2)) + "\n\ \n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost) + " Cleanse\n\
                    Penalty: +0.1 Miasma"
            },
            buy() {
                this.pay(this.cost())
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                player.mse.miasma = player.mse.miasma.add(0.1)
                player.mcl.keptMiasma = player.mcl.keptMiasma.add(0.1)
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #512800", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.backgroundColor = "#1a3b0f" : !this.canAfford() ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        53: {
            costBase() { return new Decimal(1000) },
            costGrowth() { return new Decimal(10) },
            purchaseLimit() { return player.mcl.cleanserCap },
            currency() { return player.mcl.cleanse},
            pay(amt) { player.mcl.cleanse = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(50).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()).mul(player.mcl.costSoftcap).pow(player.mcl.costSoftcap2) },
            canAfford() { return this.currency().gte(this.cost())},
            display() {
                return "<h3>Cleanser 5:3 (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Boost cleanse gain by +^0.02.\n\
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
                layers.mcl.updateSoftcap(player.mcl.cleanserAmt.add(1))
            },
            style() {
                let look = {width: "140px", height: "140px", color: "white", border: "3px solid #512800", outline: "3px solid #994c00", borderRadius: "20px", margin: "5px"}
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
                    ["raw-html", () => {return "Cleansers increase cleanser cost by x" + formatSimple(player.mcl.costSoftcap) + " and ^" + formatSimple(player.mcl.costSoftcap2, 3)}, {color: "white", fontSize: "20px", fontFamily: "monospace"}],
                    ["blank", "10px"],
                    ["clickable", 12],
                    ["blank", "10px"],
                    ["row", [
                        ["column", [["buyable", 11], ["buyable", 12], ["buyable", 13]]],
                        ["column", [["buyable", 21], ["buyable", 22], ["buyable", 23]]],
                        ["column", [["buyable", 31], ["buyable", 32], ["buyable", 33]]],
                        ["column", [["buyable", 41], ["buyable", 42], ["buyable", 43]]],
                        ["column", [["buyable", 51], ["buyable", 52], ["buyable", 53]]],
                    ], {maxWidth: "800px"}],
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
        ["raw-html", () => {return "Highest cleanse boosts mantra effectiveness by ^" + formatSimple(player.mcl.cleanseEffect, 3)}, {color: "white", fontSize: "20px", fontFamily: "monospace"}],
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