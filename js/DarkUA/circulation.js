addLayer("mci", {
    name: "Circulation", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "Ci", // This appears on the layer's node. Default is the id with the first letter capitalized
    universe: "DA",
    row: 1,
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,

        circCurrent: new Decimal(0),
        circSpeed: new Decimal(1),
        circMax: new Decimal(5),

        concentrateLow: 40,
        concentrateHigh: 60,
        concentrateBuff: new Decimal(1),
        concentrateCap: new Decimal(50),
        concentrateMult: new Decimal(1),

        flow: new Decimal(0),
        flowGain: new Decimal(1),
        highestFlow: new Decimal(0),
        flowEffects: {
            0: new Decimal(1),
            1: new Decimal(1),
            2: new Decimal(1),
            3: new Decimal(0),
            4: new Decimal(0),
            5: new Decimal(0),
            6: new Decimal(0),
            7: new Decimal(0),
            8: new Decimal(0),
        },
        flowEffects2: {
            0: new Decimal(1),
            1: new Decimal(1),
            2: new Decimal(1),
            3: new Decimal(0),
            4: new Decimal(0),
            5: new Decimal(0),
            6: new Decimal(0),
            7: new Decimal(0),
            8: new Decimal(0),
        },
    }},
    automate() {
        let amt = player.mse.buyables["ci9"]
        if (amt.gte(1)) buyBuyable("mci", 11)
        if (amt.gte(2)) buyBuyable("mci", 12)
        if (amt.gte(3)) buyBuyable("mci", 13)
    },
    nodeStyle() {
        return {
            background: "radial-gradient(#a3f0a9, #9ae3a0, #89c98e)",
            backgroundOrigin: "border-box",
            borderColor: "#446346",
            color: "rgba(0,0,0,0.6)",
        };
    },
    tooltip: "Circulation",
    branches: [["mcu", "#4d1d1d"]],
    color: "#446346",
    update(delta) {
        let onepersec = new Decimal(1)

        // Flow Gain
        player.mci.flowGain = new Decimal(1)
        if (hasMilestone("mci", 15)) player.mci.flowGain = player.mci.flowGain.mul(player.mci.flowEffects[4])
        if (hasUpgrade("mcu", 17)) player.mci.flowGain = player.mci.flowGain.mul(upgradeEffect("mcu", 17))
        if (getBuyableAmount("mse", "gen3").gt(0)) player.mci.flowGain = player.mci.flowGain.mul(1.3)
        player.mci.flowGain = player.mci.flowGain.mul(buyableEffect("mse", "ci3"))
        player.mci.flowGain = player.mci.flowGain.mul(buyableEffect("mse", "ci6"))
        player.mci.flowGain = player.mci.flowGain.mul(buyableEffect("mdb", 26))
        player.mci.flowGain = player.mci.flowGain.mul(buyableEffect("mci", 13))
        if (player.mcu.mantraSelected[1] == 3) player.mci.flowGain = player.mci.flowGain.mul(player.mcu.mantraEffects[23])
        player.mci.flowGain = player.mci.flowGain.mul(buyableEffect("mcl", 22))
    
        // Concentrating
        player.mci.concentrateCap = new Decimal(30)
        if (hasUpgrade("mcu", 15)) player.mci.concentrateCap = player.mci.concentrateCap.add(10)
        if (player.mcu.mantraSelected[1] == 2) player.mci.concentrateCap = player.mci.concentrateCap.add(player.mcu.mantraEffects[22].sub(1))
        player.mci.concentrateCap = player.mci.concentrateCap.add(buyableEffect("mdb", 16).sub(1))
        player.mci.concentrateCap = player.mci.concentrateCap.add(buyableEffect("mcl", 23).sub(1))

        player.mci.concentrateMult = new Decimal(1)
        if (hasUpgrade("mcu", 15)) player.mci.concentrateMult = player.mci.concentrateMult.mul(2)
        player.mci.concentrateMult = player.mci.concentrateMult.mul(buyableEffect("mse", "ci2"))
        if (player.mcu.mantraSelected[1] == 3) player.mci.concentrateMult = player.mci.concentrateMult.div(2)

        let concentrateChange = player.mci.concentrateBuff.div(200).max(0.05).mul("-1")
        concentrateChange = concentrateChange.add(buyableEffect("mse", "ci4").sub(1).mul(player.mci.concentrateMult))

        concentrateChange = concentrateChange.mul(player.mcu.tickspeed)
        if (player.mci.concentrateBuff.gte(0)) player.mci.concentrateBuff = player.mci.concentrateBuff.add(concentrateChange.mul(delta)).max(0).min(player.mci.concentrateCap)

        // Circulation Speed
        player.mci.circSpeed = new Decimal(1)
        if (hasUpgrade("mcu", 14)) player.mci.circSpeed = player.mci.circSpeed.mul(upgradeEffect("mcu", 14))
        player.mci.circSpeed = player.mci.circSpeed.mul(buyableEffect("mci", 12))
        if (hasUpgrade("mcu", 33) || player.mcu.mantraSelected[1] == 1) player.mci.circSpeed = player.mci.circSpeed.mul(player.mcu.mantraEffects[21])
        if (getBuyableAmount("mse", "gen3").gt(0)) player.mci.circSpeed = player.mci.circSpeed.mul(1.3)
        player.mci.circSpeed = player.mci.circSpeed.mul(buyableEffect("mse", "ci1"))
        player.mci.circSpeed = player.mci.circSpeed.mul(buyableEffect("mdb", 25))
        player.mci.circSpeed = player.mci.circSpeed.mul(buyableEffect("mcl", 21))

        player.mci.circSpeed = player.mci.circSpeed.mul(player.mcu.tickspeed)
        if (hasUpgrade("mcu", 11)) player.mci.circCurrent = player.mci.circCurrent.add(Decimal.mul(player.mci.circSpeed, delta))

        // Circulation Trigger
        let circDiv = new Decimal(1)
        circDiv = circDiv.mul(buyableEffect("mse", "ci5"))
        circDiv = circDiv.mul(buyableEffect("mdb", 15))
        if (player.mcu.mantraSelected[1] == 3) circDiv = circDiv.mul(player.mcu.mantraEffects[23].pow(0.8))

        player.mci.circMax = new Decimal(5).add(player.mci.flow.div(10)).div(circDiv)
        if (player.mci.circCurrent.gte(player.mci.circMax)) {
            let mult = Decimal.affordArithmeticSeries(player.mci.circCurrent, Decimal.div(5, circDiv), Decimal.div(0.1, circDiv), player.mci.flow).floor().max(1)
            player.mci.circCurrent = player.mci.circCurrent.sub(Decimal.sumArithmeticSeries(mult, Decimal.div(5, circDiv), Decimal.div(0.1, circDiv), player.mci.flow)).max(0)
            player.mci.flow = player.mci.flow.add(player.mci.flowGain.mul(mult))
            if (player.mci.flow.gt(player.mci.highestFlow)) player.mci.highestFlow = player.mci.flow

            let gap = 20
            let start = (Math.random() * (90-gap)) + 5
            player.mci.concentrateLow = start
            player.mci.concentrateHigh = start + gap
        }

        // Flow Effects
        let effFlow = player.mci.flow.pow(player.mci.concentrateBuff.div(100).add(1))
        player.mci.flowEffects[0] = effFlow.pow(0.4).div(3).add(1) // Ki based on flow
        player.mci.flowEffects2[0] = effFlow.add(1).pow(1.1) // Extend grass softcap based on flow

        player.mci.flowEffects[1] = Decimal.pow(1.2, player.mci.milestones.length) // Ki based on milestones
        player.mci.flowEffects2[1] = Decimal.pow(1.3, player.mci.milestones.length) // D1 tickspeed based on milestones

        // 3rd milestones don't have regular effects

        player.mci.flowEffects[3] = player.mci.highestFlow.add(1).log(5).pow(0.7).mul(10).floor().div(10).add(1).pow(buyableEffect("mse", "mia5")) // Miasma cap based on highest flow
        player.mci.flowEffects2[3] = effFlow.add(1).log(2).div(5).add(1) // Prestige effect based on flow

        player.mci.flowEffects[4] = effFlow.div(25).pow(0.3).div(10).add(1) // Flow based on flow
        player.mci.flowEffects2[4] = effFlow.add(1).log(10).pow(0.7).div(100).min(0.3).add(1) // Dark grass softcap exponent based on flow
        
        player.mci.flowEffects[5] = effFlow.add(1).log(5).div(50).add(1) // Meridian req based on flow
        player.mci.flowEffects2[5] = Decimal.div(1, effFlow.add(1).log(10).pow(0.7).div(100).add(1)) // Universe reset req based on flow

        player.mci.flowEffects[6] = effFlow.div(625).pow(0.25).div(10).add(1) // Breath currencies based on flow
        player.mci.flowEffects2[6] = effFlow.add(1).pow(1.1) // Reduce rank layer requirements based on flow

        player.mci.flowEffects[7] = effFlow.div(15625).pow(0.15).div(4).add(1).pow(buyableEffect("mse", "cl2")) // Cleanse based on flow
        player.mci.flowEffects2[7] = effFlow.add(1).pow(1.2) // Boost fun points based on flow

        player.mci.flowEffects[8] = Decimal.pow(1.05, effFlow.add(1).log(5).sub(10).max(0)) // Source/Miasmic Energy based on flow
        player.mci.flowEffects2[8] = Decimal.pow(1.1, effFlow.add(1).log(5).sub(10).max(0)) // SMA/ES based on flow
    },
    clickables: {
        1: {
            title() {return "<h3>Concentrate to improve circulation</h3><br>You have " + formatSimple(player.mci.concentrateBuff) + "/" + formatSimple(player.mci.concentrateCap) + " Concentration<br>Boosts flow effectiveness by ^" + formatSimple(player.mci.concentrateBuff.div(100).add(1), 3) + "<br><small>(Click when bar is at highlighted area)</small>"},
            unlocked: true,
            canClick: true,
            onClick() {
                let currPercent = player.mci.circCurrent.div(player.mci.circMax).mul(100)
                if (currPercent.gte(player.mci.concentrateLow) && currPercent.lte(player.mci.concentrateHigh)) {
                    player.mci.concentrateBuff = player.mci.concentrateBuff.add(player.mci.concentrateMult.mul(2)).min(player.mci.concentrateCap)
                    player.mci.circCurrent = new Decimal(0)
                    player.mci.flow = player.mci.flow.add(player.mci.flowGain)
                    if (player.mci.flow.gt(player.mci.highestFlow)) player.mci.highestFlow = player.mci.flow

                    let gap = 20
                    let start = (Math.random() * (90-gap)) + 5
                    player.mci.concentrateLow = start
                    player.mci.concentrateHigh = start + gap
                } else {
                    player.mci.concentrateBuff = player.mci.concentrateBuff.sub(player.mci.concentrateMult.div(2)).max(0)
                }
            },
            style: {width: "600px", minHeight: "103px", paddingTop: "10px", background: "#253626", color: "white", lineHeight: "1", border: "3px solid #446346", borderRadius: "0", borderTopLeftRadius: "297px 97px", borderTopRightRadius: "297px 97px"},
        },
    },
    buyables: {
        11: {
            costBase() { return new Decimal(5) },
            costGrowth() { return new Decimal(1.5) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.mci.flow},
            pay(amt) { player.mci.flow = this.currency().sub(amt) },
            effect(x) {return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id))},
            unlocked() { return hasMilestone("mci", 13) },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Ki Flow"
            },
            display() {
                return "Multiply ki gain by x1.1<br>Currently: x" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Flow"
            },
            buy(mult) {
                if (mult != true && player.mse.buyables["ci9"].lt(1)) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.mse.buyables["ci9"].lt(1)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '229px', height: '150px', backgroundColor: '#253626', color: 'white'}
        },
        12: {
            costBase() { return new Decimal(10) },
            costGrowth() { return new Decimal(1.8) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.mci.flow},
            pay(amt) { player.mci.flow = this.currency().sub(amt) },
            effect(x) {return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id))},
            unlocked() { return hasMilestone("mci", 13) },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Circulating Flow"
            },
            display() {
                return "Multiplies circulation speed by x1.1<br>Currently: x" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Flow"
            },
            buy(mult) {
                if (mult != true && player.mse.buyables["ci9"].lt(2)) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.mse.buyables["ci9"].lt(2)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '230px', height: '150px', backgroundColor: '#253626', color: 'white'}
        },
        13: {
            costBase() { return new Decimal(15) },
            costGrowth() { return new Decimal(2) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.mci.flow},
            pay(amt) { player.mci.flow = this.currency().sub(amt) },
            effect(x) {return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id))},
            unlocked() { return hasMilestone("mci", 13) },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Flowing Flow"
            },
            display() {
                return "Multiplies flow gain by x1.1<br>Currently: x" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Flow"
            },
            buy(mult) {
                if (mult != true && player.mse.buyables["ci9"].lt(3)) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.mse.buyables["ci9"].lt(3)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '229px', height: '150px', backgroundColor: '#253626', color: 'white'}
        },

    },
    milestones: {
        11: {
            requirementDescription: "1 Flow",
            effectDescription() { return "Boost ki gain based on flow<br>Currently: x" + format(player.mci.flowEffects[0]) + "." },
            done() { return player.mci.flow.gte(1) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        12: {
            requirementDescription: "5 Flow",
            effectDescription() { return "Boost ki gain based on milestones<br>Currently: x" + format(player.mci.flowEffects[1]) + "." },
            done() { return player.mci.flow.gte(5) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        13: {
            requirementDescription: "25 Flow",
            effectDescription() { return "Unlock flow buyables." },
            done() { return player.mci.flow.gte(25) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        14: {
            requirementDescription: "125 Flow",
            effectDescription() { return "Boost miasma cap based on highest flow<br><small>[Ignores concentration]</small><br>Currently: +" + formatSimple(player.mci.flowEffects[3].sub(1)) + "." },
            done() { return player.mci.flow.gte(125) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        15: {
            requirementDescription: "625 Flow",
            effectDescription() { return "Boost flow gain based on flow<br>Currently: x" + format(player.mci.flowEffects[4]) + "." },
            done() { return player.mci.flow.gte(625) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        16: {
            requirementDescription: "3,125 Flow",
            effectDescription() { return "Reduce meridian requirement based on flow<br>Currently: /" + format(player.mci.flowEffects[5]) + "." },
            done() { return player.mci.flow.gte(3125) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        17: {
            requirementDescription: "15,625 Flow",
            effectDescription() { return "Boost breath currencies based on flow<br>Currently: x" + format(player.mci.flowEffects[6]) + "." },
            done() { return player.mci.flow.gte(15625) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        18: {
            requirementDescription: "390,625 Flow",
            effectDescription() { return "Boost cleanse based on flow<br>Currently: x" + format(player.mci.flowEffects[7]) + "." },
            done() { return player.mci.flow.gte(390625) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
            },
        },
        19: {
            requirementDescription: "48,828,125 Flow",
            effectDescription() { return "Boost source/miasmic energy based on flow<br>Currently: x" + format(player.mci.flowEffects[8]) + "." },
            done() { return player.mci.flow.gte(48828125) },
            style() {
                let look = {width: "275px", height: "50px", color: "white", fontSize: "13px", lineHeight: "1", border: "0", borderRadius: "0px"}
                if (hasMilestone("mci", this.id)) {look.backgroundColor = "#1a3b0f"} else {look.backgroundColor = "#361e1e"}
                return look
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
        ["blank", "25px"],
        ["style-column", [
            ["style-column", [
                ["style-column", [
                    ["style-column", [], () => {
                        let firstVal = (player.mci.concentrateLow / 100) * 122
                        let secondVal = (player.mci.concentrateHigh / 100) * 122
                        return {width: "610px", height: "105px", margin: "40px 40px 0 40px", borderTopLeftRadius: "302px 102px", borderTopRightRadius: "302px 102px",
                        background: "conic-gradient(from 299deg at 50% 290%, #1b271b " + firstVal + "deg, #89c98e " + firstVal + "deg, #89c98e " + secondVal + "deg, #1b271b " + secondVal + "deg)"
                    }}],
                ], () => {return {width: "690px", height: "145px", marginTop: "5px", borderTopLeftRadius: "342px 142px", borderTopRightRadius: "342px 142px",
                    background: player.mci.circCurrent.lt(player.mci.circMax) ?
                    "conic-gradient(from 299deg at 50% 238%, #2f4531 " + (player.mci.circCurrent.div(player.mci.circMax)).min(1).max(0) * 122 + "deg, #101811 0deg)" : "#2f4531"
                }}],
                ["style-column", [
                    ["style-column", [
                        ["raw-html", () => {return formatSimple(player.mci.circCurrent.div(player.mci.circMax).min(1).max(0).mul(100), 0) + "%"}, {color: "white", fontSize: "20px", fontFamily: "monospace"}],
                        ["raw-html", () => {return "[" + formatTime(player.mci.circCurrent) + "/" + formatTime(player.mci.circMax) + "]"}, {color: "#ccc", fontSize: "14px", fontFamily: "monospace"}]
                    ], {lineHeight: "1", height: "53px"}],
                    ["clip-hoverless-clickable", 1],
                ], {position: "absolute", left: "0", top: "0", width: "700px", height: "150px"}],
            ], () => {
                let firstVal = (player.mci.concentrateLow / 100) * 122
                let secondVal = (player.mci.concentrateHigh / 100) * 122
                return {position: "relative", width: "700px", height: "150px", borderBottom: "3px solid #446346", borderTopLeftRadius: "347px 147px", borderTopRightRadius: "347px 147px",
                background: "conic-gradient(from 299deg at 50% 233%, #1b271b " + firstVal + "deg, #89c98e " + firstVal + "deg, #89c98e " + secondVal + "deg, #1b271b " + secondVal + "deg)"
            }}],
            ["style-column", [
                ["raw-html", () => {return "You have <h3>" + formatSimple(player.mci.flow) + "</h3> flow <small>(+" + formatSimple(player.mci.flowGain) + ")</small>"}, {color: "white", fontSize: "24px", fontFamily: "monospace"}],
            ], {width: "700px", height: "47px", background: "#1b271b", borderBottom: "3px solid #446346"}],
            ["top-column", [
                ["style-row", [
                    ["titleless-milestone", 11],
                    ["style-column", [
                        ["raw-html", "1", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {return "Extend dark grass softcap based on flow<br>Currently: x" + format(player.mci.flowEffects2[0]) + "."}, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 11) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["style-row", [
                    ["titleless-milestone", 12],
                    ["style-column", [
                        ["raw-html", "5", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {return "Boost D1 tickspeed based on milestones<br>Currently: x" + format(player.mci.flowEffects2[1]) + "."}, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 12) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["style-row", [
                    ["titleless-milestone", 13],
                    ["style-column", [
                        ["raw-html", "25", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {return "Unlock 3 new dark grass buyables."}, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 13) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["style-row", [
                    ["titleless-milestone", 14],
                    ["style-column", [
                        ["raw-html", "125", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {return "Boost dark prestige effect based on flow<br>Currently: ^" + format(player.mci.flowEffects2[3]) + "."}, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 14) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["style-row", [
                    ["titleless-milestone", 15],
                    ["style-column", [
                        ["raw-html", "625", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {
                            if (player.mci.flowEffects2[4].gte(1.3)) return "Increase dark grass softcap exponent based on flow<br>Currently: +" + format(player.mci.flowEffects2[4].sub(1)) + ". <small style='color:red'>[HARDCAPPED]</small>"
                            return "Increase dark grass softcap exponent based on flow<br>Currently: +" + format(player.mci.flowEffects2[4].sub(1)) + "."
                        }, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 15) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["style-row", [
                    ["titleless-milestone", 16],
                    ["style-column", [
                        ["raw-html", "3,125", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {return "Reduce universe reset requirement based on flow<br>Currently: ^" + format(player.mci.flowEffects2[5], 3) + "."}, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 16) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["style-row", [
                    ["titleless-milestone", 17],
                    ["style-column", [
                        ["raw-html", "15,625", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {return "Reduce rank layer requirements based on flow<br>Currently: /" + format(player.mci.flowEffects2[6]) + "."}, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 17) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["style-row", [
                    ["titleless-milestone", 18],
                    ["style-column", [
                        ["raw-html", "390,625", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {return "Boost fun points based on flow<br>Currently: x" + format(player.mci.flowEffects2[7]) + "."}, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 18) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ], {borderBottom: "3px solid #446346"}],
                ["row", [
                    ["titleless-milestone", 19],
                    ["style-column", [
                        ["raw-html", "48,828,125", {color: "white", fontSize: "20px", fontFamily: "monospace"}],
                    ], {backgroundColor: "#253626", borderLeft: "3px solid #446346", borderRight: "3px solid #446346", borderRadius: "0px", width: "124px", height: "50px"}],
                    ["style-column", [
                        ["raw-html", () => {
                            if (player.pet.legPetTimers[0].active) return "Boost eclipse shards based on flow<br>Currently: x" + format(player.mci.flowEffects2[8]) + "."
                            return "Boost starmetal alloy based on flow<br>Currently: x" + format(player.mci.flowEffects2[8]) + "."
                        }, {color: "white", fontSize: "13px"}],
                    ], () => {
                        let look = {width: "275px", height: "50px", padding: "0 5px", lineHeight: "0.8"}
                        hasMilestone("mci", 19) ? look.background = "#1a3b0f" : look.background = "#361e1e"
                        return look
                    }],
                ]],
            ], {height: "473px", background: "#00000088"}],
            ["style-row", [
                ["dark-buyable", 11], ["dark-buyable", 12], ["dark-buyable", 13],
            ], () => {return hasMilestone("mci", 13) ? {borderTop: "3px solid #446346"} : {}}],
            ["style-column", [], {width: "700px", height: "22px", background: "#1b271b", borderTop: "3px solid #446346", borderRadius: "0 0 17px 17px"}],
        ], {width: "700px", border: "3px solid #446346", borderRadius: "20px", borderTopLeftRadius: "350px 150px", borderTopRightRadius: "350px 150px"}],
        ["blank", "25px"],
    ],
    layerShown() { return hasUpgrade("mcu", 11) },
    deactivated() { return !player.sma.inStarmetalChallenge},
});