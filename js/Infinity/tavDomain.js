const DOMAIN_TREE = [["tac", "tam"], ["tco", "tsi"], ["tma", "tal"], ["tex"], ["top", "tst"]]
const OPTIMIZATION_REQS = [new Decimal(1), new Decimal(10), new Decimal(100), new Decimal(1e4), new Decimal(1e6),
    new Decimal(1e8), new Decimal(1e10), new Decimal(1e12), new Decimal(1e15), new Decimal(1e18),
    new Decimal(1e20), new Decimal(1e30), new Decimal(1e40), new Decimal(1e50), new Decimal(1e60)]
addNode("tac", {
    color: "#5b629a",
    symbol: "Ac",
    universe: "U2",
    tooltip: "Accumulation",
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Accumulation"
    },
    layerShown() {return true},
    hotkeys: [
        {
            key: "a", 
            description: "Max Accumulators",
            onPress() {
                clickClickable("tad", 25)
            },
        }
	]
})
addNode("tam", {
    color: "#446b3f",
    nodeStyle: {marginTop: "10px"},
    symbol: "Am",
    universe: "U2",
    tooltip: "Amplification",
    branches: [["tac", "#2d314d"]],
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Amplification"
    },
    layerShown() {return true},
})
addNode("tco", {
    color: "#094242",
    symbol: "Co",
    universe: "U2",
    tooltip: "Compression",
    branches: [["tac", "#2d314d"]],
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Compression"
    },
    layerShown() {return hasUpgrade("tad", 125)},
    hotkeys: [
        {
            key: "k", 
            description: "Compress",
            onPress() {
                clickClickable("tad", 41)
            },
        }
	]
})
addNode("tsi", {
    color: "#88655B",
    nodeStyle: {marginTop: "10px"},
    symbol: "Si",
    universe: "U2",
    tooltip: "Simplification",
    branches: [["tco", "#2d314d"]],
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Simplification"
    },
    layerShown() {return player.tad.altInfinities.distorted.milestone.gte(3)},
})
addNode("tma", {
    color: "#6d228b",
    symbol: "Ma",
    universe: "U2",
    tooltip: "Magnification",
    branches: [["tco", "#2d314d"]],
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Magnification"
    },
    layerShown() {return player.tad.altInfinities.corrupted.milestone.gte(3)},
    hotkeys: [
        {
            key: "q", 
            description: "Magnify",
            onPress() {
                clickClickable(this.layer, 31)
            },
        }
	]
})
addNode("tal", {
    color: "#927da7",
    nodeStyle() {return player.tab != "hk" ? {marginTop: "10px"} : {}},
    symbol: "Al",
    universe: "U2",
    tooltip: "Alteration",
    branches: [["tsi", "#2d314d"]],
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Alteration"
    },
    layerShown() {return player.tad.altInfinities.infested.milestone.gte(3)},
    hotkeys: [
        {
            key: "z", 
            description: "Alter",
            onPress() {
                clickClickable("tad", 61)
            },
        }
	]
})
addNode("tst", {
    color: "#b9bcd5",
    nodeStyle: {marginTop: "10px"},
    symbol: "St",
    universe: "U2",
    tooltip: "Stabilization",
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Stabilization"
    },
    layerShown() {return player.ca.defeatedCante},
})
addNode("tex", {
    color: "#ffd5b3",
    symbol: "Ex",
    universe: "U2",
    tooltip: "Exponentiation",
    branches: [["tma", "#2d314d"]],
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Exponentiation"
    },
    layerShown() {return true},
    hotkeys: [
        {
            key: "e", 
            description: "Exponentiate",
            onPress() {
                clickClickable("tad", 41)
            },
        }
	]
})
addNode("top", {
    color: "#a75553",
    symbol: "Op",
    universe: "U2",
    tooltip: "Optimization",
    canClick: true,
    onClick() {
        player.subtabs["tad"]["Domain"] = "Optimization"
    },
    layerShown() {return hasMilestone("s", 11) || player.tad.altInfinities.disfigured.milestone.gte(3)},
})
addLayer("tad", {
    name: "Tav's Domain", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "TD", // This appears on the layer's node. Default is the id with the first letter capitalized
    universe: "U2",
    innerNodes: [["tac", "tam"], ["tco", "tsi"], ["tma", "tal"], ["tex"], ["top", "tst"]],
    row: 1,
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,

        // MATTER
        matter: new Decimal(1),
        matterBase: new Decimal(0),
        matterGain: new Decimal(0),
        domainCap: new Decimal(1e5),
        highestCap: new Decimal(1e5),
        domainIncrease: new Decimal(10),
        sinceCollapse: new Decimal(0),
        matterSoftcap: new Decimal(1),
        autoExpand: 10,

        // ACCUMULATION - ACCUMULATORS
        accumulationCost: new Decimal(1),
        accumulationScale: new Decimal(1.1),
        accumulationMult: new Decimal(0.04),
        accumulationCap: new Decimal(50),
        accumulationMax: false,

        // AMPLIFICATION - AMPLIFIERS
        amplificationBoost: new Decimal(1),
        amplificationBase: new Decimal(0.1),
        amplificationRaise: new Decimal(1),

        // COMPRESSION - COMPRESSORS
        compression: new Decimal(0),
        compressionTotal: new Decimal(0),
        compressionReq: new Decimal(1e6),
        compressionGain: new Decimal(0),
        compressionKept: new Decimal(0),
        compressionMult: new Decimal(1),
        compressorCapAdd: new Decimal(0),
        compressionMax: false,

        // SIMPLIFICATION - SIMPLIFIERS
        simplification: new Decimal(0),
        simplificationEffect: new Decimal(1),
        simplifiers: {
            0: {
                amount: new Decimal(0),
                current: new Decimal(0),
                next: new Decimal(5),
                level: new Decimal(0),
                effect: new Decimal(0),
            },
            1: {
                amount: new Decimal(0),
                current: new Decimal(0),
                next: new Decimal(10),
                level: new Decimal(0),
                effect: new Decimal(1),
            },
            2: {
                amount: new Decimal(0),
                current: new Decimal(0),
                next: new Decimal(20),
                level: new Decimal(0),
                effect: new Decimal(1),
            },
            3: {
                amount: new Decimal(0),
                current: new Decimal(0),
                next: new Decimal(30),
                level: new Decimal(0),
                effect: new Decimal(1),
            },
        },

        // MAGNIFICATION
        magnification: new Decimal(0),
        magnificationReq: new Decimal(1e16),
        magnificationGain: new Decimal(0),

        // ALTERATIONS
        alteration: new Decimal(0),
        alterationGain: new Decimal(0),
        alterationEffect: new Decimal(1),

        // STABILIZATION
        stabilizationMax: false,

        // EXPONENTIATION
        exponentiate: new Decimal(0),
        exponentiateTotal: new Decimal(0),
        exponentiateReq: new Decimal(64),
        exponentiateGain: new Decimal(0),
        exponentiateEffect: new Decimal(1),

        // OPTIMIZATION
        optimization: new Decimal(0),
        optimizationReq: new Decimal(1),
        autoAccumulator: new Decimal(0),
        autoAmplifier: new Decimal(0),
        autoSimplifier: new Decimal(0),

        // SPECIALIZATION - SPECIALIZATIONS

        // INFINITUM
        infinitum: new Decimal(0),
        infinitumGain: new Decimal(1),
        infinitumResets: new Decimal(0),
        infinitumEffect: new Decimal(1),
        infinitumEffect2: new Decimal(1),

        // ALTERNATE INFINITIES
        altSelection: "none",
        altInfinities: {
            broken: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(100),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
            shattered: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(100),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
            fragmented: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(100),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
            corrupted: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(50),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
            disfigured: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(50),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
            distorted: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(50),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
            infected: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(1e10),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
            infested: {
                amount: new Decimal(0),
                highest: new Decimal(0),
                cost: new Decimal(1e10),
                gain: new Decimal(0),
                effect1: new Decimal(1),
                effect2: new Decimal(1),
                milestone: new Decimal(0),
            },
        },

        breakNIP: false,
        hiveExpand: false,
    }},
    automate() {
        if (player.tad.clickables[1010]) {
            player.tad.compressionMax = true
            if (player.tad.clickables[1011]) buyBuyable("tad", 101)
            if (player.tad.clickables[1012]) buyBuyable("tad", 102)
            if (player.tad.clickables[1013]) buyBuyable("tad", 103)
            if (player.tad.clickables[1014]) buyBuyable("tad", 105)
            if (player.tad.clickables[1015]) buyBuyable("tad", 106)
            if (player.tad.clickables[1016]) buyBuyable("tad", 104)
        }
        if (player.tad.clickables[1020]) {
            if (player.tad.autoExpand >= 1e25 && layers.tad.clickables[8].canClick()) clickClickable("tad", 8)
            else if (player.tad.autoExpand >= 1e5 && layers.tad.clickables[7].canClick()) clickClickable("tad", 7)
            else clickClickable("tad", 6)
        }
    },
    nodeStyle() {
        return {
            background: "linear-gradient(150deg, #b2d8d8 -25%, #094242 100%)",
            backgroundOrigin: "border-box",
            borderColor: "#b2d8d8",
            color: "#b2d8d8",
        }
    },
    tooltip: "Tav's Domain",
    color: "#5b629a",
    branches: ["ta", "ip", "om"],
    update(delta) {
        delta = Decimal.div(delta, player.uni["U2"].tickspeed)
        let onepersec = new Decimal(1)

        // DOMAIN CAP FIXER ON SINGULARITY
        if (!hasUpgrade("tad", 115) && player.tad.domainCap.gt(1e5)) player.tad.domainCap = new Decimal(1e5)

        // MATTER MODIFIERS
        player.tad.matterBase = new Decimal(0)
        for (let i = 11; i < 46; ) {
            if (player.tad.buyables[i].gt(0)) player.tad.matterBase = player.tad.matterBase.add(buyableEffect("tad", i))
            if (i % 10 == 5) {i = i+6} else {i++}
        }

        player.tad.matterGain = player.tad.matterBase
        if (hasAchievement("achievements", 216)) player.tad.matterGain = player.tad.matterGain.mul(1.25)
        if (hasAchievement("achievements", 217)) player.tad.matterGain = player.tad.matterGain.mul(1.25)
        if (hasAchievement("achievements", 219)) player.tad.matterGain = player.tad.matterGain.mul(1.5)
        if (hasAchievement("achievements", 220)) player.tad.matterGain = player.tad.matterGain.mul(1.5)
        if (hasAchievement("achievements", 221)) player.tad.matterGain = player.tad.matterGain.mul(1.5)
        player.tad.matterGain = player.tad.matterGain.mul(player.tad.amplificationBoost)
        if (hasUpgrade("tad", 111)) player.tad.matterGain = player.tad.matterGain.mul(2)
        for (let i = 1; i < 6; i++) {
            let val = i > 4 ? i+1 : i
            if (hasUpgrade("tad", 103+(val*10))) {
                if (hasUpgrade("tad", 153)) player.tad.matterGain = player.tad.matterGain.mul(Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount("tad", 10+i), player.tad.accumulationMult, player.tad.accumulationMult.div(10), 0), 1))
                else player.tad.matterGain = player.tad.matterGain.mul(getBuyableAmount("tad", 10+i).mul(player.tad.accumulationMult).add(1))
            }
        }
        if (hasUpgrade("tad", 121)) player.tad.matterGain = player.tad.matterGain.mul(player.tad.infinitumEffect)
        player.tad.matterGain = player.tad.matterGain.mul(buyableEffect("tad", 101))
        if (player.tad.altInfinities.broken.milestone.gte(1)) player.tad.matterGain = player.tad.matterGain.mul(player.tad.altInfinities.broken.effect1)
        player.tad.matterGain = player.tad.matterGain.mul(buyableEffect("p", 17))
        player.tad.matterGain = player.tad.matterGain.mul(buyableEffect("tad", 201))
        player.tad.matterGain = player.tad.matterGain.mul(levelableEffect("pet", 209)[1])
        if (hasMilestone("tad", 1)) player.tad.matterGain = player.tad.matterGain.mul(player.tad.magnification.pow(1.5).add(1))

        player.tad.matterGain = player.tad.matterGain.pow(levelableEffect("pet", 2101)[2])
        player.tad.matterGain = player.tad.matterGain.pow(player.tad.exponentiateEffect)
        player.tad.matterSoftcap = Decimal.div(1, player.tad.matterGain.div(1.79e308).add(1).log(1.79e308).add(1))

        if (player.tad.matterGain.gt(1.79e308)) player.tad.matterGain = player.tad.matterGain.div(1.79e308).pow(player.tad.matterSoftcap).mul(1.79e308)


        // MATTER PER SECOND
        if (player.tad.matter.gte(player.tad.domainCap)) player.tad.matterGain = new Decimal(0)
        if (player.tad.matter.lt(player.tad.domainCap)) player.tad.matter = player.tad.matter.add(player.tad.matterGain.mul(delta)).min(player.tad.domainCap)

        // ACCUMULATION PURCHASE CAP
        player.tad.accumulationCap = new Decimal(50)
        if (hasUpgrade("tad", 1)) player.tad.accumulationCap = player.tad.accumulationCap.add(50)

        // ACCUMULATION COST MODIFIERS
        player.tad.accumulationCost = new Decimal(1)
        if (hasUpgrade("tad", 112)) player.tad.accumulationCost = player.tad.accumulationCost.mul(1.5)
        if (hasUpgrade("tad", 124)) player.tad.accumulationCost = player.tad.accumulationCost.mul(1.25)
        player.tad.accumulationCost = player.tad.accumulationCost.mul(buyableEffect("tad", 102))
        if (player.tad.altInfinities.shattered.milestone.gte(1)) player.tad.accumulationCost = player.tad.accumulationCost.mul(player.tad.altInfinities.shattered.effect1)
        if (hasMilestone("tad", 2)) player.tad.accumulationCost = player.tad.accumulationCost.mul(player.tad.magnification.mul(2).max(1).log(2).div(10).add(1))

        // ACCUMULATION SCALE MODIFIERS
        player.tad.accumulationScale = new Decimal(0.1)
        if (hasUpgrade("tad", 114)) player.tad.accumulationScale = player.tad.accumulationScale.mul(1.5)
        player.tad.accumulationScale = player.tad.accumulationScale.mul(buyableEffect("tad", 103))
        player.tad.accumulationScale = player.tad.accumulationScale.mul(buyableEffect("tad", 501))

        // ACCUMULATION SCALE FINALE
        player.tad.accumulationScale = player.tad.accumulationScale.add(1)

        // ACCUMULATION 2ND EFFECT MULT
        player.tad.accumulationMult = new Decimal(0.04)
        if (hasMilestone("tad", 3)) player.tad.accumulationMult = player.tad.accumulationMult.mul(player.tad.magnification.max(3).sub(3).div(10).add(1).pow(2))

        // AMPLIFICATION
        player.tad.amplificationBoost = new Decimal(1)
        for (let i = 301; i < 307; i++) {
            player.tad.amplificationBoost = player.tad.amplificationBoost.add(buyableEffect("tad", i).sub(1))
        }

        player.tad.amplificationBase = new Decimal(0.1)
        if (hasUpgrade("tad", 116)) player.tad.amplificationBase = player.tad.amplificationBase.mul(1.5)
        player.tad.amplificationBase = player.tad.amplificationBase.mul(buyableEffect("tad", 105))
        if (hasUpgrade("tad", 136)) player.tad.amplificationBase = player.tad.amplificationBase.mul(upgradeEffect("tad", 136))
        if (player.tad.altInfinities.corrupted.milestone.gte(1)) player.tad.amplificationBase = player.tad.amplificationBase.mul(player.tad.altInfinities.corrupted.effect1)
        if (hasUpgrade("tad", 146)) player.tad.amplificationBase = player.tad.amplificationBase.mul(upgradeEffect("tad", 146))
        player.tad.amplificationBase = player.tad.amplificationBase.mul(buyableEffect("tad", 202))
        player.tad.amplificationBase = player.tad.amplificationBase.mul(buyableEffect("tad", 502))
        if (hasUpgrade("tad", 162)) player.tad.amplificationBase = player.tad.amplificationBase.mul(upgradeEffect("tad", 162))

        if (hasUpgrade("tad", 126)) player.tad.amplificationBase = player.tad.amplificationBase.add(upgradeEffect("tad", 126).sub(1))
        
        player.tad.amplificationRaise = new Decimal(1)
        if (hasUpgrade("tad", 144))  player.tad.amplificationRaise =  player.tad.amplificationRaise.mul(1.1)
        if (hasMilestone("tad", 7)) player.tad.amplificationRaise = player.tad.amplificationRaise.mul(player.tad.magnification.max(64).sub(63).pow(0.5).div(50).add(1))
        player.tad.amplificationRaise = player.tad.amplificationRaise.mul(buyableEffect("tad", 307))
        player.tad.amplificationRaise = player.tad.amplificationRaise.mul(buyableEffect("tad", 308))
        player.tad.amplificationRaise = player.tad.amplificationRaise.mul(buyableEffect("tad", 309))
        if (hasUpgrade("tad", 2)) player.tad.amplificationRaise = player.tad.amplificationRaise.mul(player.tad.exponentiateEffect)

        // COMPRESSION MODIFIERS
        let compressionDiv = new Decimal(1)
        if (hasUpgrade("tad", 132)) compressionDiv = compressionDiv.mul(upgradeEffect("tad", 132))
        if (player.tad.altInfinities.fragmented.milestone.gte(1)) compressionDiv = compressionDiv.mul(player.tad.altInfinities.fragmented.effect1)
        if (hasMilestone("tad", 4)) compressionDiv = compressionDiv.mul(player.tad.magnification.max(7).sub(7).pow(1.7).add(1))
        compressionDiv = compressionDiv.mul(player.tad.simplificationEffect)
        compressionDiv = compressionDiv.mul(buyableEffect("tad", 203))

        player.tad.compressionReq = Decimal.pow(10, player.tad.compressionTotal).mul(1e6).div(Decimal.pow(10, player.tad.compressionKept)).div(compressionDiv)
        player.tad.compressionGain = player.tad.matter.add(1).div(1e6).mul(compressionDiv).mul(Decimal.pow(10, player.tad.compressionKept)).ln().div(new Decimal(10).ln()).add(1).sub(player.tad.compressionTotal).floor()
        if (player.tad.compressionGain.lt(1)) player.tad.compressionGain = new Decimal(0)
        if (player.tad.clickables[1003]) {
            player.tad.compression = player.tad.compression.add(player.tad.compressionGain)
            player.tad.compressionTotal = player.tad.compressionTotal.add(player.tad.compressionGain)
        }

        player.tad.compressionKept = new Decimal(0)
        if (hasUpgrade("tad", 131)) player.tad.compressionKept = player.tad.compressionKept.add(1)
        if (hasUpgrade("tad", 154)) player.tad.compressionKept = player.tad.compressionKept.add(1)

        player.tad.compressionMult = new Decimal(1)
        player.tad.compressionMult = player.tad.compressionMult.mul(buyableEffect("tad", 106))
        if (player.tad.altInfinities.disfigured.milestone.gte(1)) player.tad.compressionMult = player.tad.compressionMult.mul(player.tad.altInfinities.disfigured.effect1)
        if (hasMilestone("tad", 5)) player.tad.compressionMult = player.tad.compressionMult.mul(player.tad.magnification.max(15).sub(14).log(2).div(5).add(1))
        player.tad.compressionMult = player.tad.compressionMult.mul(buyableEffect("tad", 503))

        player.tad.compressorCapAdd = new Decimal(0)
        if (hasMilestone("tad", 6)) player.tad.compressorCapAdd = player.tad.compressorCapAdd.add(player.tad.magnification.max(32).sub(31).pow(0.5).floor())
        if (hasUpgrade("tad", 3)) player.tad.compressorCapAdd = player.tad.compressorCapAdd.add(10)

        // SIMPLIFICATION MODIFIERS
        for (let i = 0; i < 4; i++) {
            let base = new Decimal(5)
            if (i > 0) base = Decimal.mul(i, 10)
            player.tad.simplifiers[i].level = player.tad.simplifiers[i].amount.mul(21).mul(Decimal.div(21, 20).ln()).div(20).div(base).lambertw().div(Decimal.div(21, 20).ln()).floor()
            let pastReq = Decimal.pow(1.05, player.tad.simplifiers[i].level.sub(1)).mul(base).mul(player.tad.simplifiers[i].level).max(0)
            let currReq = Decimal.pow(1.05, player.tad.simplifiers[i].level).mul(base).mul(player.tad.simplifiers[i].level.add(1))

            let divisor = buyableEffect("tad", 401+i)
            if (i == 0) if (player.tad.altInfinities.infested.milestone.gte(1)) divisor = divisor.mul(player.tad.altInfinities.infested.effect1)
            if (hasUpgrade("tad", 166) || i == 0) divisor = divisor.mul(player.tad.alterationEffect)
            if (hasUpgrade("tad", 156)) divisor = divisor.mul(upgradeEffect("tad", 156))
            divisor = divisor.mul(buyableEffect("tad", 504))
            divisor = divisor.mul(buyableEffect("om", 17))
            if (i < 3) divisor = divisor.mul(player.tad.simplifiers[i+1].effect)
            player.tad.simplifiers[i].current = player.tad.simplifiers[i].amount.sub(pastReq).div(divisor)
            player.tad.simplifiers[i].next = currReq.sub(pastReq).div(divisor)
            if (i == 0) {player.tad.simplifiers[i].effect = player.tad.simplifiers[i].level
            } else if (hasUpgrade("tad", 164)) {player.tad.simplifiers[i].effect =  Decimal.pow(1.15, player.tad.simplifiers[i].level)
            } else {player.tad.simplifiers[i].effect =  Decimal.pow(1.1, player.tad.simplifiers[i].level)}
            if (getBuyableAmount("tad", 401+i).gt(0)) player.tad.simplifiers[i].amount = player.tad.simplifiers[i].amount.add(Decimal.mul(delta, divisor))
        }

        player.tad.simplification = player.tad.simplifiers[0].effect
        player.tad.simplificationEffect = hasUpgrade("tad", 4) ? Decimal.pow(10, player.tad.simplification.pow(0.6)) : Decimal.pow(10, player.tad.simplification.pow(0.5))

        // MAGNIFICATION MODIFIERS
        let magnificationDiv = new Decimal(1)
        if (player.tad.altInfinities.infected.milestone.gte(1)) magnificationDiv = magnificationDiv.mul(player.tad.altInfinities.infected.effect1)

        let magnificationScale = new Decimal(1e4)
        magnificationScale = magnificationScale.div(buyableEffect("tad", 505))
        if (hasUpgrade("tad", 5)) magnificationScale = magnificationScale.div(2)

        player.tad.magnificationReq = Decimal.pow(magnificationScale, player.tad.magnification).mul(1e16).div(magnificationDiv)
        player.tad.magnificationGain = player.tad.matter.add(1).div(1e16).mul(magnificationDiv).ln().div(new Decimal(magnificationScale).ln()).add(1).sub(player.tad.magnification).floor()
        if (player.tad.magnificationGain.lt(1)) player.tad.magnificationGain = new Decimal(0)

        if (player.tad.clickables[1005]) player.tad.magnification = player.tad.magnification.add(player.tad.magnificationGain)

        // ALTERATION MODIFIERS
        if (player.tad.simplification.lt(1000)) player.tad.alterationGain = Decimal.pow(1.01, player.tad.simplification.max(250).sub(250))
        else player.tad.alterationGain = Decimal.pow(1.01, player.tad.simplification.pow(0.7).add(874.1))
        player.tad.alterationGain = player.tad.alterationGain.mul(buyableEffect("tad", 506))
        if (hasUpgrade("tad", 6)) player.tad.alterationGain = player.tad.alterationGain.mul(upgradeEffect("tad", 6))

        player.tad.alterationEffect = player.tad.alteration.pow(0.3).div(10).add(1)

        // EXPONENTIATION CONTENT
        player.tad.exponentiateGain = player.tad.magnification.sub(64).div(16).floor().sub(player.tad.exponentiateTotal).max(0)
        player.tad.exponentiateReq = player.tad.exponentiateTotal.mul(16).add(64)

        let amt = player.tad.exponentiateTotal.gt(10) ? player.tad.exponentiateTotal.sub(10).pow(0.5).add(10) : player.tad.exponentiateTotal
        player.tad.exponentiateEffect = amt.div(100).add(1)

        // OPTIMIZATION CONTENT
        player.tad.optimizationReq = OPTIMIZATION_REQS[player.tad.optimization] ?? new Decimal("1ee308")
        if (player.tad.clickables[1008] && player.tad.infinitum.gte(player.tad.optimizationReq)) {
            player.tad.optimization = player.tad.optimization.add(1)
            player.tad.optimizationReq = OPTIMIZATION_REQS[player.tad.optimization] ?? new Decimal("1ee308")
        }
        
        if (player.tad.clickables[1001]) player.tad.autoAccumulator = player.tad.autoAccumulator.add(delta)
        if (player.tad.autoAccumulator.gte(Decimal.div(5, buyableEffect("tad", 1001)))) {clickClickable("tad", 25);player.tad.autoAccumulator = new Decimal(0)}
        if (player.tad.clickables[1004]) player.tad.autoAmplifier = player.tad.autoAmplifier.add(delta)
        if (player.tad.autoAmplifier.gte(Decimal.div(5, buyableEffect("tad", 1002)))) {
            for (let i = 301; i < 310; i++) {
                buyMaxExBuyable("tad", i)
            }
            player.tad.autoAmplifier = new Decimal(0)
        }
        if (player.tad.clickables[1007]) player.tad.autoSimplifier = player.tad.autoSimplifier.add(delta)
        if (player.tad.autoSimplifier.gte(Decimal.div(5, buyableEffect("tad", 1007)))) {
            for (let i = 401; i < 405; i++) {
                buyMaxExBuyable("tad", i)
            }
            player.tad.autoSimplifier = new Decimal(0)
        }

        // COLLAPSE CODE
        if (player.tad.matter.gte(player.tad.domainCap) && player.tad.clickables[1002]) {
            if (!hasAchievement("achievements", 216) && player.tad.domainCap.gte(1e6)) completeAchievement("achievements", 216)
            if (!hasAchievement("achievements", 217) && player.tad.domainCap.gte(1e7)) completeAchievement("achievements", 217)
            if (!hasAchievement("achievements", 214)) completeAchievement("achievements", 214)
            player.tad.matter = new Decimal(0)
            player.tad.matterGain = new Decimal(0)
            player.tad.infinitum = player.tad.infinitum.add(player.tad.infinitumGain)
            player.tad.infinitumResets = player.tad.infinitumResets.add(1)
            player.tad.sinceCollapse = new Decimal(0)
            if (player.tad.domainCap.gte(player.tad.highestCap)) player.tad.highestCap = player.tad.domainCap

            layers.tad.domainReset(10)
        }
        player.tad.sinceCollapse = player.tad.sinceCollapse.add(delta)
        
        player.tad.domainIncrease = new Decimal(10)
        if (hasUpgrade("car", 21)) player.tad.domainIncrease = player.tad.domainIncrease.pow(5)
        if (player.alephsChamber.milestone[25] > 0) player.tad.domainIncrease = player.tad.domainIncrease.pow(5)

        // INFINITUM MODIFIERS
        player.tad.infinitumGain = Decimal.pow(2, player.tad.domainCap.div(99999).log(10))
        player.tad.infinitumGain = player.tad.infinitumGain.mul(buyableEffect("tad", 104))
        if (hasAchievement("achievements", 222)) player.tad.infinitumGain = player.tad.infinitumGain.mul(1.5)
        if (player.tad.altInfinities.fragmented.milestone.gte(2)) player.tad.infinitumGain = player.tad.infinitumGain.mul(player.tad.altInfinities.fragmented.effect2)
        player.tad.infinitumGain = player.tad.infinitumGain.mul(buyableEffect("om", 12))
        player.tad.infinitumGain = player.tad.infinitumGain.mul(buyableEffect("p", 18))
        player.tad.infinitumGain = player.tad.infinitumGain.mul(levelableEffect("pet", 1101)[1])
        player.tad.infinitumGain = player.tad.infinitumGain.mul(buyableEffect("tad", 212))
        if (player.alephsChamber.milestone[25] > 0) player.tad.infinitumGain = player.tad.infinitumGain.mul(100)

        // FLOOR INFINTUM GAIN
        player.tad.infinitumGain = player.tad.infinitumGain.floor()

        // INFINITUM EFFECTS
        player.tad.infinitumEffect = player.tad.infinitum.add(1).pow(0.3).add(0.5)
        player.tad.infinitumEffect2 = player.tad.infinitum.add(1).pow(0.1)

        // ALTERNATE INFINITIES COST
        if (player.in.infinities.div(10).lt(player.tad.infinitum)) {
            player.tad.altInfinities.broken.cost = player.in.infinities.div(10).max(10)
            player.tad.altInfinities.shattered.cost = player.in.infinities.div(10).max(10)
            player.tad.altInfinities.fragmented.cost = player.in.infinities.div(10).max(10)
        } else {
            player.tad.altInfinities.broken.cost = player.tad.infinitum.max(1)
            player.tad.altInfinities.shattered.cost = player.tad.infinitum.max(1)
            player.tad.altInfinities.fragmented.cost = player.tad.infinitum.max(1)
        }

        if (player.tad.altInfinities.shattered.amount.lt(player.tad.altInfinities.fragmented.amount)) {
            player.tad.altInfinities.corrupted.cost = player.tad.altInfinities.shattered.amount.div(10).max(5)
        } else {
            player.tad.altInfinities.corrupted.cost = player.tad.altInfinities.fragmented.amount.div(10).max(5)
        }
        if (player.tad.altInfinities.fragmented.amount.lt(player.tad.altInfinities.broken.amount)) {
            player.tad.altInfinities.disfigured.cost = player.tad.altInfinities.fragmented.amount.div(10).max(5)
        } else {
            player.tad.altInfinities.disfigured.cost = player.tad.altInfinities.broken.amount.div(10).max(5)
        }
        if (player.tad.altInfinities.broken.amount.lt(player.tad.altInfinities.shattered.amount)) {
            player.tad.altInfinities.distorted.cost = player.tad.altInfinities.broken.amount.div(10).max(5)
        } else {
            player.tad.altInfinities.distorted.cost = player.tad.altInfinities.shattered.amount.div(10).max(5)
        }
        
        if (player.tad.altInfinities.corrupted.amount.lt(player.tad.altInfinities.disfigured.amount) && player.tad.altInfinities.corrupted.amount.lt(player.tad.altInfinities.distorted.amount)) {
            player.tad.altInfinities.infected.cost = player.tad.altInfinities.corrupted.amount.div(10).max(1e9)
            player.tad.altInfinities.infested.cost = player.tad.altInfinities.corrupted.amount.div(10).max(1e9)
        } else if (player.tad.altInfinities.disfigured.amount.lt(player.tad.altInfinities.distorted.amount) && player.tad.altInfinities.disfigured.amount.lt(player.tad.altInfinities.corrupted.amount)) {
            player.tad.altInfinities.infected.cost = player.tad.altInfinities.disfigured.amount.div(10).max(1e9)
            player.tad.altInfinities.infested.cost = player.tad.altInfinities.disfigured.amount.div(10).max(1e9)
        } else {
            player.tad.altInfinities.infected.cost = player.tad.altInfinities.distorted.amount.div(10).max(1e9)
            player.tad.altInfinities.infested.cost = player.tad.altInfinities.distorted.amount.div(10).max(1e9)
        }

        // ALTERNATE INFINITIES GAIN
        let t1Mult = new Decimal(1)
        if (player.tad.altInfinities.broken.milestone.gte(2)) t1Mult = t1Mult.mul(player.tad.altInfinities.broken.effect2)
        t1Mult = t1Mult.mul(buyableEffect("om", 13))
        t1Mult = t1Mult.mul(levelableEffect("pet", 208)[2])
        t1Mult = t1Mult.mul(levelableEffect("pet", 1101)[2])
        if (player.ca.defeatedCante) t1Mult = t1Mult.mul(2)
        if (hasUpgrade("tad", 145)) t1Mult = t1Mult.mul(1.2)
        if (player.tad.altInfinities.infested.milestone.gte(2)) t1Mult = t1Mult.mul(player.tad.altInfinities.infested.effect2)
        t1Mult = t1Mult.mul(buyableEffect("tad", 213))
        if (hasUpgrade("tad", 165)) t1Mult = t1Mult.mul(2)
        

        player.tad.altInfinities.broken.gain = player.tad.altInfinities.broken.cost.div(100).mul(t1Mult)
        player.tad.altInfinities.shattered.gain = player.tad.altInfinities.shattered.cost.div(100).mul(t1Mult)
        player.tad.altInfinities.fragmented.gain = player.tad.altInfinities.fragmented.cost.div(100).mul(t1Mult)

        let t2Mult = new Decimal(1)
        t2Mult = t2Mult.mul(levelableEffect("pet", 1101)[2])
        if (player.ca.defeatedCante) t2Mult = t2Mult.mul(1.5)
        if (hasUpgrade("tad", 145)) t2Mult = t2Mult.mul(1.2)
        if (player.tad.altInfinities.distorted.milestone.gte(1)) t2Mult = t2Mult.mul(player.tad.altInfinities.distorted.effect1)
        if (player.tad.altInfinities.infested.milestone.gte(2)) t2Mult = t2Mult.mul(player.tad.altInfinities.infested.effect2)
        if (hasUpgrade("tad", 165)) t2Mult = t2Mult.mul(2)

        player.tad.altInfinities.corrupted.gain = player.tad.altInfinities.corrupted.cost.div(50).mul(t2Mult)
        player.tad.altInfinities.disfigured.gain = player.tad.altInfinities.disfigured.cost.div(50).mul(t2Mult)
        player.tad.altInfinities.distorted.gain = player.tad.altInfinities.distorted.cost.div(50).mul(t2Mult)

        let t3Mult = new Decimal(1)
        t3Mult = t3Mult.mul(levelableEffect("pet", 1101)[2])
        if (hasUpgrade("tad", 145)) t3Mult = t3Mult.mul(1.2)
        if (player.tad.altInfinities.infested.milestone.gte(2)) t3Mult = t3Mult.mul(player.tad.altInfinities.infested.effect2)
        if (hasUpgrade("tad", 155)) t3Mult = t3Mult.mul(1.5)
        if (hasUpgrade("tad", 165)) t3Mult = t3Mult.mul(2)

        if (player.tad.altInfinities.infected.cost.gte(1e10)) {
            player.tad.altInfinities.infected.gain = player.tad.altInfinities.infected.cost.div(1e10).pow(0.7).mul(t3Mult)
            player.tad.altInfinities.infested.gain = player.tad.altInfinities.infested.cost.div(1e10).pow(0.7).mul(t3Mult)
        } else {
            player.tad.altInfinities.infected.gain = player.tad.altInfinities.infected.cost.div(1e10).mul(t3Mult)
            player.tad.altInfinities.infested.gain = player.tad.altInfinities.infested.cost.div(1e10).mul(t3Mult)
        }

        // ALTERNATE INFINITIES SELECTION
        switch (player.tad.altSelection) {
            case "none":
                break;
            case "broken": case "shattered": case "fragmented":
                if (player.in.infinities.gte(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta)) && player.tad.infinitum.gte(player.tad.altInfinities[player.tad.altSelection].cost.div(10).mul(delta))) {
                    player.in.infinities = player.in.infinities.sub(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta)).max(0)
                    player.tad.infinitum = player.tad.infinitum.sub(player.tad.altInfinities[player.tad.altSelection].cost.div(10).mul(delta)).max(0)
                    if (player.in.infinities.lt(1)) player.in.infinities = new Decimal(0)
                    if (player.tad.infinitum.lt(0.1)) player.tad.infinitum = new Decimal(0)
                    player.tad.altInfinities[player.tad.altSelection].amount = player.tad.altInfinities[player.tad.altSelection].amount.add(player.tad.altInfinities[player.tad.altSelection].gain.mul(delta))
                }
                break;
            case "corrupted":
                if (player.tad.altInfinities.shattered.amount.gte(player.tad.altInfinities.corrupted.cost.mul(delta)) && player.tad.altInfinities.fragmented.amount.gte(player.tad.altInfinities.corrupted.cost.mul(delta))) {
                    player.tad.altInfinities.shattered.amount = player.tad.altInfinities.shattered.amount.sub(player.tad.altInfinities.corrupted.cost.mul(delta)).max(0)
                    player.tad.altInfinities.fragmented.amount = player.tad.altInfinities.fragmented.amount.sub(player.tad.altInfinities.corrupted.cost.mul(delta)).max(0)
                    if (player.tad.altInfinities.shattered.amount.lt(0.5)) player.tad.altInfinities.shattered.amount = new Decimal(0)
                    if (player.tad.altInfinities.fragmented.amount.lt(0.5)) player.tad.altInfinities.fragmented.amount = new Decimal(0)
                    player.tad.altInfinities.corrupted.amount = player.tad.altInfinities.corrupted.amount.add(player.tad.altInfinities.corrupted.gain.mul(delta))
                }
                break;
            case "disfigured":
                if (player.tad.altInfinities.fragmented.amount.gte(player.tad.altInfinities.disfigured.cost.mul(delta)) && player.tad.altInfinities.broken.amount.gte(player.tad.altInfinities.disfigured.cost.mul(delta))) {
                    player.tad.altInfinities.fragmented.amount = player.tad.altInfinities.fragmented.amount.sub(player.tad.altInfinities.disfigured.cost.mul(delta)).max(0)
                    player.tad.altInfinities.broken.amount = player.tad.altInfinities.broken.amount.sub(player.tad.altInfinities.disfigured.cost.mul(delta)).max(0)
                    if (player.tad.altInfinities.fragmented.amount.lt(0.5)) player.tad.altInfinities.fragmented.amount = new Decimal(0)
                    if (player.tad.altInfinities.broken.amount.lt(0.5)) player.tad.altInfinities.broken.amount = new Decimal(0)
                    player.tad.altInfinities.disfigured.amount = player.tad.altInfinities.disfigured.amount.add(player.tad.altInfinities.disfigured.gain.mul(delta))
                }
                break;
            case "distorted":
                if (player.tad.altInfinities.broken.amount.gte(player.tad.altInfinities.distorted.cost.mul(delta)) && player.tad.altInfinities.shattered.amount.gte(player.tad.altInfinities.distorted.cost.mul(delta))) {
                    player.tad.altInfinities.broken.amount = player.tad.altInfinities.broken.amount.sub(player.tad.altInfinities.distorted.cost.mul(delta)).max(0)
                    player.tad.altInfinities.shattered.amount = player.tad.altInfinities.shattered.amount.sub(player.tad.altInfinities.distorted.cost.mul(delta)).max(0)
                    if (player.tad.altInfinities.broken.amount.lt(0.5)) player.tad.altInfinities.broken.amount = new Decimal(0)
                    if (player.tad.altInfinities.shattered.amount.lt(0.5)) player.tad.altInfinities.shattered.amount = new Decimal(0)
                    player.tad.altInfinities.distorted.amount = player.tad.altInfinities.distorted.amount.add(player.tad.altInfinities.distorted.gain.mul(delta))
                }
                break;
            case "infected": case "infested":
                if (player.tad.altInfinities.corrupted.amount.gte(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta)) && player.tad.altInfinities.disfigured.amount.gte(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta)) && player.tad.altInfinities.distorted.amount.gte(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta))) {
                    player.tad.altInfinities.corrupted.amount = player.tad.altInfinities.corrupted.amount.sub(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta)).max(0)
                    player.tad.altInfinities.disfigured.amount = player.tad.altInfinities.disfigured.amount.sub(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta)).max(0)
                    player.tad.altInfinities.distorted.amount = player.tad.altInfinities.distorted.amount.sub(player.tad.altInfinities[player.tad.altSelection].cost.mul(delta)).max(0)
                    if (player.tad.altInfinities.corrupted.amount.lt(1e8)) player.tad.altInfinities.corrupted.amount = new Decimal(0)
                    if (player.tad.altInfinities.disfigured.amount.lt(1e8)) player.tad.altInfinities.disfigured.amount = new Decimal(0)
                    if (player.tad.altInfinities.distorted.amount.lt(1e8)) player.tad.altInfinities.distorted.amount = new Decimal(0)
                    player.tad.altInfinities[player.tad.altSelection].amount = player.tad.altInfinities[player.tad.altSelection].amount.add(player.tad.altInfinities[player.tad.altSelection].gain.mul(delta))
                    if (!hasAchievement("achievements", 915) && player.tad.altInfinities[player.tad.altSelection].amount.gte(1)) completeAchievement("achievements", 915)
                }
                break;
        }

        // ALTERNATE INFINITIES AUTOMATION
        let t1Auto = buyableEffect("tad", 1003).add(buyableEffect("tad", 1004)).sub(2)
        if (t1Auto.gt(0)) {
            player.tad.altInfinities["broken"].amount = player.tad.altInfinities["broken"].amount.add(player.tad.altInfinities["broken"].gain.mul(t1Auto).mul(delta))
            player.tad.altInfinities["shattered"].amount = player.tad.altInfinities["shattered"].amount.add(player.tad.altInfinities["shattered"].gain.mul(t1Auto).mul(delta))
            player.tad.altInfinities["fragmented"].amount = player.tad.altInfinities["fragmented"].amount.add(player.tad.altInfinities["fragmented"].gain.mul(t1Auto).mul(delta))
        }
        
        let t2Auto = buyableEffect("tad", 1005).add(buyableEffect("tad", 1006)).sub(2)
        if (t2Auto.gt(0)) {
            player.tad.altInfinities["corrupted"].amount = player.tad.altInfinities["corrupted"].amount.add(player.tad.altInfinities["corrupted"].gain.mul(t2Auto).mul(delta))
            player.tad.altInfinities["disfigured"].amount = player.tad.altInfinities["disfigured"].amount.add(player.tad.altInfinities["disfigured"].gain.mul(t2Auto).mul(delta))
            player.tad.altInfinities["distorted"].amount = player.tad.altInfinities["distorted"].amount.add(player.tad.altInfinities["distorted"].gain.mul(t2Auto).mul(delta))
        }

        // ALTERNATE INFINITIES EFFECTS
        let amt1 = player.tad.altInfinities.broken.amount
        let amt2 = player.tad.altInfinities.shattered.amount
        let amt3 = player.tad.altInfinities.fragmented.amount
        let amt4 = player.tad.altInfinities.corrupted.amount
        let amt5 = player.tad.altInfinities.disfigured.amount
        let amt6 = player.tad.altInfinities.distorted.amount
        let amt7 = player.tad.altInfinities.infected.amount
        let amt8 = player.tad.altInfinities.infested.amount
        if (hasUpgrade("tad", 142)) {
            amt1 = player.tad.altInfinities.broken.highest
            amt2 = player.tad.altInfinities.shattered.highest
            amt3 = player.tad.altInfinities.fragmented.highest
            amt4 = player.tad.altInfinities.corrupted.highest
            amt5 = player.tad.altInfinities.disfigured.highest
            amt6 = player.tad.altInfinities.distorted.highest
            amt7 = player.tad.altInfinities.infected.highest
            amt8 = player.tad.altInfinities.infested.highest
        }
        player.tad.altInfinities.broken.effect1 = amt1.pow(0.3).add(1)
        player.tad.altInfinities.broken.effect2 = amt1.add(1).log(10).div(4).add(1)

        player.tad.altInfinities.shattered.effect1 = amt2.max(0.1).mul(10).log(10).div(10).add(1)
        player.tad.altInfinities.shattered.effect2 = amt2.div(2).pow(0.2).max(1)

        player.tad.altInfinities.fragmented.effect1 = amt3.pow(0.3).add(1)
        player.tad.altInfinities.fragmented.effect2 = amt3.div(2).pow(0.2).max(1)

        player.tad.altInfinities.corrupted.effect1 = amt4.pow(0.2).div(2).add(1)
        player.tad.altInfinities.corrupted.effect2 = amt4.pow(0.5).add(1)
        if (player.tad.altInfinities.infected.milestone.gte(3)) player.tad.altInfinities.corrupted.effect2 = player.tad.altInfinities.corrupted.effect2.pow(5)

        player.tad.altInfinities.disfigured.effect1 = amt5.max(0.1).mul(10).log(10).pow(0.5).div(10).add(1)
        player.tad.altInfinities.disfigured.effect2 = amt5.add(1).log(10).div(2).add(1)
        if (player.tad.altInfinities.infected.milestone.gte(3)) player.tad.altInfinities.disfigured.effect2 = new Decimal(1e20).pow(player.tad.altInfinities.disfigured.effect2)

        player.tad.altInfinities.distorted.effect1 = amt6.add(1).log(10).div(5).add(1)
        player.tad.altInfinities.distorted.effect2 = amt6.add(1).log(10).div(2).add(1)
        if (player.tad.altInfinities.infected.milestone.gte(3)) player.tad.altInfinities.distorted.effect2 = new Decimal(1e10).pow(player.tad.altInfinities.distorted.effect2)

        player.tad.altInfinities.infected.effect1 = amt7.pow(0.7).add(1)
        player.tad.altInfinities.infected.effect2 = amt7.add(1).log(10).add(1).pow(0.75).sub(1).div(20).add(1).pow(0.75)

        player.tad.altInfinities.infested.effect1 = amt8.pow(0.5).add(1)
        if (player.tad.altInfinities.infested.effect1.gt(100)) player.tad.altInfinities.infested.effect1 = player.tad.altInfinities.infested.effect1.div(100).pow(0.2).mul(100)
        player.tad.altInfinities.infested.effect2 = amt8.add(1).log(10).div(10).add(1)

        // HIGHEST ALTERNATE INFINITIES AND MILESTONES
        for (let i in player.tad.altInfinities) {
            if (!hasUpgrade("tad", 142)) {
                player.tad.altInfinities[i].milestone = player.tad.altInfinities[i].amount.max(0.1).mul(10).log(10).floor().min(3)
            } else {
                player.tad.altInfinities[i].milestone = player.tad.altInfinities[i].highest.max(0.1).mul(10).log(10).floor().min(3)
            }
            if (player.tad.altInfinities[i].amount.gt(player.tad.altInfinities[i].highest)) player.tad.altInfinities[i].highest = player.tad.altInfinities[i].amount
        }

        // CHECK FOR ACHIEVEMENTS
        if (!hasAchievement("achievements", 215) && hasUpgrade("tad", 115)) completeAchievement("achievements", 215)
        if (!hasAchievement("achievements", 220) && hasUpgrade("tad", 133)) completeAchievement("achievements", 220)
        if (!hasAchievement("achievements", 222) && player.tad.infinitum.gte(100)) completeAchievement("achievements", 222)
    },
    clickables: {
        2: {
            title: "<h2>DOMAIN COLLAPSE",
            canClick: true,
            unlocked() {return player.tad.matter.gte(player.tad.domainCap)},
            onClick() {
                if (!hasAchievement("achievements", 216) && player.tad.domainCap.gte(1e6)) completeAchievement("achievements", 216)
                if (!hasAchievement("achievements", 217) && player.tad.domainCap.gte(1e7)) completeAchievement("achievements", 217)
                if (!hasAchievement("achievements", 214)) completeAchievement("achievements", 214)
                player.tad.infinitum = player.tad.infinitum.add(player.tad.infinitumGain)
                player.tad.infinitumResets = player.tad.infinitumResets.add(1)
                player.tad.sinceCollapse = new Decimal(0)
                if (player.tad.domainCap.gte(player.tad.highestCap)) player.tad.highestCap = player.tad.domainCap
                player.subtabs["tad"]["Domain"] = "Accumulation"
                player.subtabs["tad"]["Tabs"] = "Infinitum"

                layers.tad.domainReset(10)
            },
            style: {width: "300px", minHeight: "60px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"},
        },
        3: {
            title: "/10",
            canClick() {return player.tad.domainCap.div(10).gte(1e5)},
            unlocked: true,
            tooltip() {return !this.canClick() ? "Cap can't go below 1e5" : ""},
            onClick() {
                player.tad.domainCap = player.tad.domainCap.div(10).floor()
                layers.tad.domainReset(10)
            },
            style() {
                let look = {width: "60px", minHeight: "50px", textShadow: "1px 1px 0 black, -1px 1px 0 black, -1px -1px 0 black, 1px -1px 0 black", borderWidth: "0", borderRadius: "0"}
                this.canClick() ? look.color = "white" : look.color = "gray"
                this.canClick() ? look.backgroundColor = "#7F2626" : look.backgroundColor = "#190707"
                return look
            },
        },
        4: {
            title: "/1e5",
            canClick() {return player.tad.domainCap.div(1e5).gte(1e5)},
            unlocked: true,
            tooltip() {return !this.canClick() ? "Cap can't go below 1e5" : ""},
            onClick() {
                player.tad.domainCap = player.tad.domainCap.div(1e5).floor()
                layers.tad.domainReset(10)
            },
            style() {
                let look = {width: "60px", minHeight: "50px", textShadow: "1px 1px 0 black, -1px 1px 0 black, -1px -1px 0 black, 1px -1px 0 black", borderWidth: "0", borderRadius: "0"}
                this.canClick() ? look.color = "white" : look.color = "gray"
                this.canClick() ? look.backgroundColor = "#7F2626" : look.backgroundColor = "#190707"
                return look
            },
        },
        5: {
            title: "/1e25",
            canClick() {return player.tad.domainCap.div(1e25).gte(1e5)},
            unlocked: true,
            tooltip() {return !this.canClick() ? "Cap can't go below 1e5" : ""},
            onClick() {
                player.tad.domainCap = player.tad.domainCap.div(1e25).floor()
                layers.tad.domainReset(10)
            },
            style() {
                let look = {width: "60px", minHeight: "50px", textShadow: "1px 1px 0 black, -1px 1px 0 black, -1px -1px 0 black, 1px -1px 0 black", borderWidth: "0", borderRadius: "0"}
                this.canClick() ? look.color = "white" : look.color = "gray"
                this.canClick() ? look.backgroundColor = "#7F2626" : look.backgroundColor = "#190707"
                return look
            },
        },
        6: {
            title: "x10",
            canClick() {return player.tad.highestCap.mul(player.tad.domainIncrease).gte(player.tad.domainCap.mul(10))},
            unlocked: true,
            tooltip() {
                if (this.canClick()) return ""
                return "Need to beat " + formatWhole(player.tad.highestCap.mul(player.tad.domainIncrease)) + " cap first!"
            },
            onClick() {
                player.tad.domainCap = player.tad.domainCap.mul(10).floor()
                layers.tad.domainReset(10)
            },
            style() {
                let look = {width: "60px", minHeight: "50px", textShadow: "1px 1px 0 black, -1px 1px 0 black, -1px -1px 0 black, 1px -1px 0 black", borderWidth: "0", borderRadius: "0"}
                this.canClick() ? look.color = "white" : look.color = "gray"
                this.canClick() ? look.backgroundColor = "#267F26" : look.backgroundColor = "#071907"
                return look
            },
        },
        7: {
            title: "x1e5",
            canClick() {return player.tad.highestCap.mul(player.tad.domainIncrease).gte(player.tad.domainCap.mul(1e5))},
            unlocked: true,
            tooltip() {
                if (this.canClick()) return ""
                return "Need to beat " + formatWhole(player.tad.highestCap.mul(player.tad.domainIncrease.mul(1e4))) + " cap first!"
            },
            onClick() {
                player.tad.domainCap = player.tad.domainCap.mul(1e5).floor()
                layers.tad.domainReset(10)
            },
            style() {
                let look = {width: "60px", minHeight: "50px", textShadow: "1px 1px 0 black, -1px 1px 0 black, -1px -1px 0 black, 1px -1px 0 black", borderWidth: "0", borderRadius: "0"}
                this.canClick() ? look.color = "white" : look.color = "gray"
                this.canClick() ? look.backgroundColor = "#267F26" : look.backgroundColor = "#071907"
                return look
            },
        },
        8: {
            title: "x1e25",
            canClick() {return player.tad.highestCap.mul(player.tad.domainIncrease).gte(player.tad.domainCap.mul(1e25))},
            unlocked: true,
            tooltip() {
                if (this.canClick()) return ""
                return "Need to beat " + formatWhole(player.tad.highestCap.mul(player.tad.domainIncrease.mul(1e24))) + " cap first!"
            },
            onClick() {
                player.tad.domainCap = player.tad.domainCap.mul(1e25).floor()
                layers.tad.domainReset(10)
            },
            style() {
                let look = {width: "60px", minHeight: "50px", textShadow: "1px 1px 0 black, -1px 1px 0 black, -1px -1px 0 black, 1px -1px 0 black", borderWidth: "0", borderRadius: "0"}
                this.canClick() ? look.color = "white" : look.color = "gray"
                this.canClick() ? look.backgroundColor = "#267F26" : look.backgroundColor = "#071907"
                return look
            },
        },
        9: {
            title: "Reset cap<br>to 1e5",
            canClick() {return player.tad.domainCap.gt(1e5)},
            unlocked: true,
            onClick() {
                player.tad.domainCap = new Decimal(1e5)
                layers.tad.domainReset(10)
            },
            style() {
                let look = {width: "122px", minHeight: "50px", textShadow: "1px 1px 0 black, -1px 1px 0 black, -1px -1px 0 black, 1px -1px 0 black", borderWidth: "0", borderRadius: "0"}
                this.canClick() ? look.color = "white" : look.color = "gray"
                this.canClick() ? look.backgroundColor = "#484a7d" : look.backgroundColor = "#0e0e19"
                return look
            },
        },
        11: {
            title() {
                return "<h2>Compress, but reset matter and accumulation.</h2><br><h3>Req: " + format(player.tad.compressionReq) + " Matter</h3>"
            },
            canClick() { return player.tad.compressionGain.gte(1)},
            unlocked: true,
            onClick() {
                if (!hasAchievement("achievements", 219)) completeAchievement("achievements", 219)
                player.tad.compression = player.tad.compression.add(player.tad.compressionGain)
                player.tad.compressionTotal = player.tad.compressionTotal.add(player.tad.compressionGain)
                // RESET
                layers.tad.domainReset(2)
            },
            style() {
                let look = {width: "400px", minHeight: "100px", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px"}
                if (this.canClick()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        12: {
            title() { return "Respec your compressors<br><small style='font-size:11px'>(Does a compress reset)</small>"},
            canClick() { return player.tad.compressionTotal.gt(player.tad.compression)},
            unlocked: true,
            onClick() {
                if (confirm("Are you sure you want to reset pre-compression content??")) {
                    player.tad.compression = player.tad.compressionTotal
                    for (let i = 101; i < 107; i++) {
                        player.tad.buyables[i] = new Decimal(0)
                    }

                    // RESET
                    layers.tad.domainReset(2)
                }
            },
            style() {
                let look = {width: "250px", minHeight: "40px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px"}
                if (this.canClick()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        21: {
            title: "Buy Max On",
            canClick() {return !player.tad.accumulationMax},
            unlocked: true,
            onClick() {
                player.tad.accumulationMax = true
            },
            style: {width: "80px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "10px 0 0 10px"},
        },
        22: {
            title: "Buy Max Off",
            canClick() {return player.tad.accumulationMax},
            unlocked: true,
            onClick() {
                player.tad.accumulationMax = false
            },
            style: {width: "80px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "0"}
        },
        23: {
            title: "Buy Max On",
            canClick() {return !player.tad.compressionMax},
            unlocked: true,
            onClick() {
                player.tad.compressionMax = true
            },
            style() {
                let look = {width: "80px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "10px 0 0 10px"}
                if (this.canClick()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        24: {
            title: "Buy Max Off",
            canClick() {return player.tad.compressionMax},
            unlocked: true,
            onClick() {
                player.tad.compressionMax = false
            },
            style() {
                let look = {width: "80px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "0 10px 10px 0"}
                if (this.canClick()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        25: {
            title() { return "Max All" },
            canClick() { return true },
            unlocked() { return true },
            onClick() {
                player.tad.accumulationMax = true
                buyBuyable("tad", 45)
                buyBuyable("tad", 35)
                buyBuyable("tad", 25)
                buyBuyable("tad", 15)
                buyBuyable("tad", 44)
                buyBuyable("tad", 43)
                buyBuyable("tad", 42)
                buyBuyable("tad", 41)
                buyBuyable("tad", 34)
                buyBuyable("tad", 24)
                buyBuyable("tad", 14)
                buyBuyable("tad", 33)
                buyBuyable("tad", 32)
                buyBuyable("tad", 31)
                buyBuyable("tad", 23)
                buyBuyable("tad", 13)
                buyBuyable("tad", 22)
                buyBuyable("tad", 21)
                buyBuyable("tad", 12)
                buyBuyable("tad", 11)
            },
            style: { width: "80px", minHeight: '50px', border: "3px solid rgba(0,0,0,0.3)", borderRadius: '0px 10px 10px 0px' }
        },
        26: {
            title: "Buy Max On",
            canClick() {return !player.tad.stabilizationMax},
            unlocked: true,
            onClick() {
                player.tad.stabilizationMax = true
            },
            style() {
                let look = {width: "80px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "10px 0 0 10px"}
                if (this.canClick()) {look.color = "black";look.background = "#b9bcd5"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        27: {
            title: "Buy Max Off",
            canClick() {return player.tad.stabilizationMax},
            unlocked: true,
            onClick() {
                player.tad.stabilizationMax = false
            },
            style() {
                let look = {width: "80px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "0 10px 10px 0"}
                if (this.canClick()) {look.color = "black";look.background = "#b9bcd5"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        31: {
            title() {
                return "<h2>Magnify, but reset previous Domain content.</h2><br><h3>Req: " + format(player.tad.magnificationReq) + " Matter</h3>"
            },
            canClick() { return player.tad.magnificationGain.gte(1)},
            unlocked: true,
            onClick() {
                player.tad.magnification = player.tad.magnification.add(player.tad.magnificationGain)
                // RESET
                layers.tad.domainReset(3)
            },
            style() {
                let look = {width: "400px", minHeight: "100px", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "15px"}
                if (this.canClick()) {look.background = "#6d228b"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        41: {
            title() {
                return "<h2>Exponentiate, but reset previous Domain content.</h2><br><h3>Req: " + formatWhole(player.tad.exponentiateReq) + " Magnifications</h3>"
            },
            canClick() { return player.tad.exponentiateGain.gte(1)},
            unlocked: true,
            onClick() {
                player.tad.exponentiate = player.tad.exponentiate.add(player.tad.exponentiateGain)
                player.tad.exponentiateTotal = player.tad.exponentiateTotal.add(player.tad.exponentiateGain)
                // RESET
                layers.tad.domainReset(4)
            },
            style() {
                let look = {width: "400px", minHeight: "100px", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "15px"}
                if (this.canClick()) {look.background = "#ffd5b3"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        42: {
            title() { return "Respec your exponentiates<br><small style='font-size:11px'>(Does a exponentiation reset)</small>"},
            canClick() { return player.tad.exponentiateTotal.gt(player.tad.exponentiate)},
            unlocked: true,
            onClick() {
                if (confirm("Are you sure you want to reset pre-exponentiation content??")) {
                    player.tad.exponentiate = player.tad.exponentiateTotal
                    for (let i = 0; i < player.tad.upgrades.length; i++) {
                        if (+player.tad.upgrades[i] < 100) {
                            player.tad.upgrades.splice(i, 1);
                            i--;
                        }
                    }

                    // RESET
                    layers.tad.domainReset(4)
                }
            },
            style() {
                let look = {width: "250px", minHeight: "40px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px"}
                if (this.canClick()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        51: {
            title() {
                if (player.tad.optimization.gte(15)) return "<h2>Optimize, unlocking a new automation.</h2><br><h3>MAXED</h3>"
                return "<h2>Optimize, unlocking a new automation.</h2><br><h3>Cost: " + format(player.tad.optimizationReq) + " Infinitum</h3>"
            },
            canClick() { return player.tad.optimization.lt(15) && player.tad.infinitum.gte(player.tad.optimizationReq)},
            unlocked: true,
            onClick() {
                player.tad.optimization = player.tad.optimization.add(1)
                player.tad.infinitum = player.tad.infinitum.sub(player.tad.optimizationReq)
            },
            style() {
                let look = {width: "400px", minHeight: "100px", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "15px"}
                if (player.tad.optimization.gte(15)) {look.background = "#77bf5f"} else if (this.canClick()) {look.background = "#a75553"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        61: {
            title() {
                return "<h2>Alter, but reset previous Domain content.</h2><br><h3>Req: 250 Simplifications</h3>"
            },
            canClick() { return player.tad.simplification.gte(250)},
            unlocked: true,
            onClick() {
                player.tad.alteration = player.tad.alteration.add(player.tad.alterationGain)
                // RESET
                layers.tad.domainReset(3)
            },
            style() {
                let look = {width: "400px", minHeight: "100px", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "15px"}
                if (this.canClick()) {look.background = "#927da7"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        101: {
            title() {
                if (player.tad.altSelection == "broken") return "Stop converting " + formatSimple(player.tad.altInfinities.broken.cost, 1) + " infinities and " + formatSimple(player.tad.altInfinities.broken.cost.div(10), 1) + " infinitums into " + formatSimple(player.tad.altInfinities.broken.gain, 1) + " broken infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.broken.cost, 1) + " infinities and " + formatSimple(player.tad.altInfinities.broken.cost.div(10), 1) + " infinitums into " + formatSimple(player.tad.altInfinities.broken.gain, 1) + " broken infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "broken") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "broken"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "broken") {look.background = "#444808";look.color = "#ccc"} else {look.background = "#7a820e";look.color = "black"}
                return look
            },
        },
        102: {
            title() {
                if (player.tad.altSelection == "shattered") return "Stop converting " + formatSimple(player.tad.altInfinities.shattered.cost, 1) + " infinities and " + formatSimple(player.tad.altInfinities.shattered.cost.div(10), 1) + " infinitums into " + formatSimple(player.tad.altInfinities.shattered.gain, 1) + " shattered infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.shattered.cost, 1) + " infinities and " + formatSimple(player.tad.altInfinities.shattered.cost.div(10), 1) + " infinitums into " + formatSimple(player.tad.altInfinities.shattered.gain, 1) + " shattered infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "shattered") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "shattered"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "shattered") {look.background = "#395009";look.color = "#ccc"} else {look.background = "#679010";look.color = "black"}
                return look
            },
        },
        103: {
            title() {
                if (player.tad.altSelection == "fragmented") return "Stop converting " + formatSimple(player.tad.altInfinities.fragmented.cost, 1) + " infinities and " + formatSimple(player.tad.altInfinities.fragmented.cost.div(10), 1) + " infinitums into " + formatSimple(player.tad.altInfinities.fragmented.gain, 1) + " fragmented infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.fragmented.cost, 1) + " infinities and " + formatSimple(player.tad.altInfinities.fragmented.cost.div(10), 1) + " infinitums into " + formatSimple(player.tad.altInfinities.fragmented.gain, 1) + " fragmented infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "fragmented") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "fragmented"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "fragmented") {look.background = "#204511";look.color = "#ccc"} else {look.background = "#397d1e";look.color = "black"}
                return look
            },
        },
        104: {
            title() {
                if (player.tad.altSelection == "corrupted") return "Stop converting " + formatSimple(player.tad.altInfinities.corrupted.cost, 1) + " shattered and fragmented infinities into " + formatSimple(player.tad.altInfinities.corrupted.gain, 1) + " corrupted infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.corrupted.cost, 1) + " shattered and fragmented infinities into " + formatSimple(player.tad.altInfinities.corrupted.gain, 1) + " corrupted infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "corrupted") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "corrupted"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "corrupted") {look.background = "#480844";look.color = "#ccc"} else {look.background = "#820e7a";look.color = "black"}
                return look
            },
        },
        105: {
            title() {
                if (player.tad.altSelection == "disfigured") return "Stop converting " + formatSimple(player.tad.altInfinities.disfigured.cost, 1) + " fragmented and broken infinities into " + formatSimple(player.tad.altInfinities.disfigured.gain, 1) + " disfigured infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.disfigured.cost, 1) + " fragmented and broken infinities into " + formatSimple(player.tad.altInfinities.disfigured.gain, 1) + " disfigured infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "disfigured") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "disfigured"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "disfigured") {look.background = "#500939";look.color = "#ccc"} else {look.background = "#901067";look.color = "black"}
                return look
            },
        },
        106: {
            title() {
                if (player.tad.altSelection == "distorted") return "Stop converting " + formatSimple(player.tad.altInfinities.distorted.cost, 1) + " broken and shattered infinities into " + formatSimple(player.tad.altInfinities.distorted.gain, 1) + " distorted infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.distorted.cost, 1) + " broken and shattered infinities into " + formatSimple(player.tad.altInfinities.distorted.gain, 1) + " distorted infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "distorted") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "distorted"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "distorted") {look.background = "#451120";look.color = "#ccc"} else {look.background = "#7d1e39";look.color = "black"}
                return look
            },
        },
        107: {
            title() {
                if (player.tad.altSelection == "infected") return "Stop converting " + formatSimple(player.tad.altInfinities.infected.cost, 1) + " corrupted, disfigured, and distorted infinities into " + formatSimple(player.tad.altInfinities.infected.gain, 1) + " infected infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.infected.cost, 1) + " corrupted, disfigured, and distorted infinities into " + formatSimple(player.tad.altInfinities.infected.gain, 1) + " infected infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "infected") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "infected"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "infected") {look.background = "#084448";look.color = "#ccc"} else {look.background = "#0e7a82";look.color = "black"}
                return look
            },
        },
        108: {
            title() {
                if (player.tad.altSelection == "infested") return "Stop converting " + formatSimple(player.tad.altInfinities.infested.cost, 1) + " corrupted, disfigured, and distorted infinities into " + formatSimple(player.tad.altInfinities.infested.gain, 1) + " infested infinities."
                return "Convert " + formatSimple(player.tad.altInfinities.infested.cost, 1) + " corrupted, disfigured, and distorted infinities into " + formatSimple(player.tad.altInfinities.infested.gain, 1) + " infested infinities."
            },
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.altSelection == "infested") {
                    player.tad.altSelection = "none"
                } else {
                    player.tad.altSelection = "infested"
                }
                if (!hasAchievement("achievements", 221)) completeAchievement("achievements", 221)
            },
            style() {
                let look = {width: "240px", minHeight: "70px", fontSize: "9px", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.altSelection == "infested") {look.background = "#1c294b";look.color = "#ccc"} else {look.background = "#324a87";look.color = "black"}
                return look
            },
        },
        201: {
            title: "KILL TAV AND BREAK INFINITY<br>Req: 250 of each T1 Alt-Infinity",
            canClick() {
                return !player.in.unlockedBreak && player.tad.altInfinities.broken.amount.gte(250) && player.tad.altInfinities.shattered.amount.gte(250) && player.tad.altInfinities.fragmented.amount.gte(250)
            },
            unlocked: true,
            onClick() {
                if (!hasAchievement("achievements", 224)) completeAchievement("achievements", 224)
                player.in.unlockedBreak = true
                player.tab = "po"
                player.subtabs["po"]["stuff"] = "Otherworldly Features"
            },
            style() {
                let look = {width: "300px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.in.unlockedBreak) {look.background = "#77bf5f";look.cursor = "default"}
                return look
            },
        },
        202: {
            title: "UNLEARN LIMITS AND BREAK NEGATIVE INFINITY<br>Req: 250 of each T2 Alt-Infinity",
            canClick() {
                return !player.tad.breakNIP && player.tad.altInfinities.corrupted.amount.gte(250) && player.tad.altInfinities.disfigured.amount.gte(250) && player.tad.altInfinities.distorted.amount.gte(250)
            },
            unlocked: true,
            onClick() {
                player.tad.breakNIP = true
                player.tab = "ta"
                player.subtabs["ta"]["stuff"] = "RESET"
            },
            style() {
                let look = {width: "375px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.breakNIP) {look.background = "#77bf5f";look.cursor = "default"}
                return look
            },
        },
        203: {
            title: "EXPAND YOUR HIVE'S LIMITS<br>Req: 5,000 of each T3 Alt-Infinity",
            canClick() {
                return !player.tad.hiveExpand && player.tad.altInfinities.infected.amount.gte(5000) && player.tad.altInfinities.infested.amount.gte(5000)
            },
            unlocked: true,
            onClick() {
                if (!hasAchievement("achievements", 916)) completeAchievement("achievements", 916)
                player.tad.hiveExpand = true
            },
            style() {
                let look = {width: "300px", minHeight: "50px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px"}
                if (player.tad.hiveExpand) {look.background = "#77bf5f";look.cursor = "default"}
                return look
            },
        },
        1001: {
            title() {return player.tad.clickables[1001] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1001]) {
                    player.tad.clickables[1001] = false
                } else {
                    player.tad.clickables[1001] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1001]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1002: {
            title() {return player.tad.clickables[1002] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1002]) {
                    player.tad.clickables[1002] = false
                } else {
                    player.tad.clickables[1002] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0 0 16px 16px"}
                if (player.tad.clickables[1002]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1003: {
            title() {return player.tad.clickables[1003] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1003]) {
                    player.tad.clickables[1003] = false
                } else {
                    player.tad.clickables[1003] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0 0 16px 16px"}
                if (player.tad.clickables[1003]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1004: {
            title() {return player.tad.clickables[1004] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1004]) {
                    player.tad.clickables[1004] = false
                } else {
                    player.tad.clickables[1004] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1004]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1005: {
            title() {return player.tad.clickables[1005] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1005]) {
                    player.tad.clickables[1005] = false
                } else {
                    player.tad.clickables[1005] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1005]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1006: {
            title() {return player.tad.clickables[1006] ? "Disable Mag. Popups<br><small>[ON]</small>" : "Disable Mag. Popups<br><small>[OFF]</small>"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1006]) {
                    player.tad.clickables[1006] = false
                } else {
                    player.tad.clickables[1006] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", lineHeight: "0.9", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0 0 16px 16px"}
                if (player.tad.clickables[1006]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1007: {
            title() {return player.tad.clickables[1007] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1007]) {
                    player.tad.clickables[1007] = false
                } else {
                    player.tad.clickables[1007] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1007]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1008: {
            title() {return player.tad.clickables[1008] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1008]) {
                    player.tad.clickables[1008] = false
                } else {
                    player.tad.clickables[1008] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0 0 16px 16px"}
                if (player.tad.clickables[1008]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1009: {
            title() {return player.tad.clickables[1009] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1009]) {
                    player.tad.clickables[1009] = false
                } else {
                    player.tad.clickables[1009] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0 0 16px 16px"}
                if (player.tad.clickables[1009]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1010: {
            title() {return player.tad.clickables[1010] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1010]) {
                    player.tad.clickables[1010] = false
                } else {
                    player.tad.clickables[1010] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1010]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1011: {
            title() {return player.tad.clickables[1011] ? "Ma:C<br><small>[ON]</small>" : "Ma:C<br><small>[OFF]</small>"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1011]) {
                    player.tad.clickables[1011] = false
                } else {
                    player.tad.clickables[1011] = true
                }
            },
            style() {
                let look = {width: "83px", minHeight: "40px", color: "rgba(0,0,0,0.8)", lineHeight: "1", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1011]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1012: {
            title() {return player.tad.clickables[1012] ? "AC:C<br><small>[ON]</small>" : "AC:C<br><small>[OFF]</small>"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1012]) {
                    player.tad.clickables[1012] = false
                } else {
                    player.tad.clickables[1012] = true
                }
            },
            style() {
                let look = {width: "84px", minHeight: "40px", color: "rgba(0,0,0,0.8)", lineHeight: "1", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1012]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1013: {
            title() {return player.tad.clickables[1013] ? "AE:C<br><small>[ON]</small>" : "AE:C<br><small>[OFF]</small>"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1013]) {
                    player.tad.clickables[1013] = false
                } else {
                    player.tad.clickables[1013] = true
                }
            },
            style() {
                let look = {width: "83px", minHeight: "40px", color: "rgba(0,0,0,0.8)", lineHeight: "1", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1013]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1014: {
            title() {return player.tad.clickables[1014] ? "AB:C<br><small>[ON]</small>" : "AB:C<br><small>[OFF]</small>"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1014]) {
                    player.tad.clickables[1014] = false
                } else {
                    player.tad.clickables[1014] = true
                }
            },
            style() {
                let look = {width: "83px", minHeight: "40px", color: "rgba(0,0,0,0.8)", lineHeight: "1", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1014]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1015: {
            title() {return player.tad.clickables[1015] ? "Co:C<br><small>[ON]</small>" : "Co:C<br><small>[OFF]</small>"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1015]) {
                    player.tad.clickables[1015] = false
                } else {
                    player.tad.clickables[1015] = true
                }
            },
            style() {
                let look = {width: "84px", minHeight: "40px", color: "rgba(0,0,0,0.8)", lineHeight: "1", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1015]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1016: {
            title() {return player.tad.clickables[1016] ? "In:C<br><small>[ON]</small>" : "In:C<br><small>[OFF]</small>"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1016]) {
                    player.tad.clickables[1016] = false
                } else {
                    player.tad.clickables[1016] = true
                }
            },
            style() {
                let look = {width: "83px", minHeight: "40px", color: "rgba(0,0,0,0.8)", lineHeight: "1", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1016]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1020: {
            title() {return player.tad.clickables[1020] ? "[ON]" : "[OFF]"},
            canClick: true,
            unlocked: true,
            onClick() {
                if (player.tad.clickables[1020]) {
                    player.tad.clickables[1020] = false
                } else {
                    player.tad.clickables[1020] = true
                }
            },
            style() {
                let look = {width: "250px", minHeight: "37px", color: "rgba(0,0,0,0.8)", fontSize: "14px", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0px"}
                if (player.tad.clickables[1020]) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1021: {
            title: "x10",
            canClick() {return player.tad.autoExpand != 10},
            unlocked: true,
            onClick() {
                player.tad.autoExpand = 10
            },
            style() {
                let look = {width: "83px", minHeight: "37px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0 0 0 16px"}
                if (this.canClick()) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1022: {
            title: "x1e5",
            canClick() {return player.tad.autoExpand != 1e5},
            unlocked: true,
            onClick() {
                player.tad.autoExpand = 1e5
            },
            style() {
                let look = {width: "84px", minHeight: "37px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0"}
                if (this.canClick()) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
        1023: {
            title: "x1e25",
            canClick() {return player.tad.autoExpand != 1e25},
            unlocked: true,
            onClick() {
                player.tad.autoExpand = 1e25
            },
            style() {
                let look = {width: "83px", minHeight: "37px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.2)", borderRadius: "0 0 16px 0"}
                if (this.canClick()) {look.backgroundColor = "#964c4a"} else {look.backgroundColor = "#743b3a"}
                return look
            },
        },
    },
    upgrades: {
        1: {
            title: "Exponentiate (1:1)",
            unlocked: true,
            description: "Increase accumulator caps by +50<br><small>[Costs scale exponentially past 50]</small>",
            cost: new Decimal(1),
            currencyLocation() {return player.tad},
            currencyDisplayName: "Exponentiation",
            currencyInternalName: "exponentiate",
            style() {
                let look = {width: "130px", minHeight: "120px", lineHeight: "1", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#ffd5b3"
                return look
            },
        },
        2: {
            title: "Exponentiate (1:2)",
            unlocked: true,
            description: "Exponentiation effect now effects amplifiers",
            cost: new Decimal(1),
            currencyLocation() {return player.tad},
            currencyDisplayName: "Exponentiation",
            currencyInternalName: "exponentiate",
            style() {
                let look = {width: "130px", minHeight: "120px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#ffd5b3"
                return look
            },
        },
        3: {
            title: "Exponentiate (1:3)",
            unlocked: true,
            description: "Increase compressor cap by +10",
            cost: new Decimal(1),
            currencyLocation() {return player.tad},
            currencyDisplayName: "Exponentiation",
            currencyInternalName: "exponentiate",
            style() {
                let look = {width: "130px", minHeight: "120px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#ffd5b3"
                return look
            },
        },
        4: {
            title: "Exponentiate (1:4)",
            unlocked: true,
            description: "Slightly improve simplification effect",
            cost: new Decimal(1),
            currencyLocation() {return player.tad},
            currencyDisplayName: "Exponentiation",
            currencyInternalName: "exponentiate",
            style() {
                let look = {width: "130px", minHeight: "120px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#ffd5b3"
                return look
            },
        },
        5: {
            title: "Exponentiate (1:5)",
            unlocked: true,
            description: "Halve magnification scaling",
            cost: new Decimal(1),
            currencyLocation() {return player.tad},
            currencyDisplayName: "Exponentiation",
            currencyInternalName: "exponentiate",
            style() {
                let look = {width: "130px", minHeight: "120px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#ffd5b3"
                return look
            },
        },
        6: {
            title: "Exponentiate (1:6)",
            unlocked: true,
            description: "Boost alterations based on total exponentiations",
            cost: new Decimal(1),
            currencyLocation() {return player.tad},
            currencyDisplayName: "Exponentiation",
            currencyInternalName: "exponentiate",
            effect() {return player.tad.exponentiateTotal.add(1)},
            effectDisplay() { return "x" + formatSimple(upgradeEffect(this.layer, this.id)) }, // Add formatting to the effect
            style() {
                let look = {width: "130px", minHeight: "120px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#ffd5b3"
                return look
            },
        },
        111: {
            title: "Infinitum (1:1)",
            unlocked: true,
            description() {return "Double matter gain."},
            cost: new Decimal(1),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "120px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        112: {
            title: "Infinitum (1:2)",
            unlocked: true,
            description() {return "Decrease accumulator cost scaling by 33%."},
            cost: new Decimal(1),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        113: {
            title: "Infinitum (1:4)",
            unlocked: true,
            description() {return "Unlock 2nd effect for Accumulator (1:1)."},
            cost: new Decimal(2),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        114: {
            title: "Infinitum (1:5)",
            unlocked: true,
            description() {return "Increase accumulator effect scaling by 50%."},
            cost: new Decimal(2),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        115: {
            title: "Infinitum (1:6)",
            unlocked: true,
            description() {return "Unlock Domain Expander."},
            cost: new Decimal(4),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        116: {
            title: "Infinitum (1:3)",
            unlocked: true,
            description() {return "Increase amplifier base by +50%."},
            cost: new Decimal(1),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        121: {
            title: "Infinitum (2:1)",
            unlocked() {return hasUpgrade("tad", 115)},
            description() {return "Unlock an infinitum effect that boosts matter gain."},
            cost: new Decimal(4),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        122: {
            title: "Infinitum (2:2)",
            unlocked() {return hasUpgrade("tad", 115)},
            description() {return "Unlock another column of accumulators."},
            cost: new Decimal(4),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        123: {
            title: "Infinitum (2:4)",
            unlocked() {return hasUpgrade("tad", 115)},
            description() {return "Unlock 2nd effect for Accumulator (1:2)."},
            cost: new Decimal(8),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        124: {
            title: "Infinitum (2:5)",
            unlocked() {return hasUpgrade("tad", 115)},
            description() {return "Decrease accumulator cost scaling by 20%."},
            cost: new Decimal(8),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        125: {
            title: "Infinitum (2:6)",
            unlocked() {return hasUpgrade("tad", 115)},
            description() {return "Unlock Compression Layer."},
            cost: new Decimal(16),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        126: {
            title: "Infinitum (2:3)",
            unlocked() {return hasUpgrade("tad", 115)},
            description() {return "Total amplifiers increase amplifier base after multipliers."},
            cost: new Decimal(4),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            effect() {
                let total = new Decimal(0)
                for (let i = 301; i < 307; i++) {
                    total = total.add(player.tad.buyables[i])
                }
                return total.pow(0.7).div(50).add(1)
            },
            effectDisplay() { return "+" + format(upgradeEffect(this.layer, this.id).sub(1)) }, // Add formatting to the effect
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        131: {
            title: "Infinitum (3:1)",
            unlocked() {return hasUpgrade("tad", 125)},
            description() {return "Start with one compression."},
            onPurchase() {
                player.tad.compression = player.tad.compression.add(1);
                player.tad.compressionTotal = player.tad.compressionTotal.add(1);
            },
            cost: new Decimal(16),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        132: {
            title: "Infinitum (3:2)",
            unlocked() {return hasUpgrade("tad", 125)},
            description() {return "Total accumulators decrease compression cost."},
            cost: new Decimal(16),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            effect() {
                let total = new Decimal(0)
                for (let i = 11; i < 45; ) {
                    total = total.add(player.tad.buyables[i])
                    if (i % 10 == 4) {i = i+7} else {i++}
                }
                return total.div(50).add(1).pow(1.5)
            },
            effectDisplay() { return "/" + format(upgradeEffect(this.layer, this.id)) }, // Add formatting to the effect
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        133: {
            title: "Infinitum (3:4)",
            unlocked() {return hasUpgrade("tad", 125)},
            description() {return "Unlock 2nd effect for Accumulator (1:3)."},
            cost: new Decimal(32),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        134: {
            title: "Infinitum (3:5)",
            unlocked() {return hasUpgrade("tad", 125)},
            description() {return "Unlock another row of accumulators."},
            cost: new Decimal(32),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        135: {
            title: "Infinitum (3:6)",
            unlocked() {return hasUpgrade("tad", 125)},
            description() {return "Unlock alternative infinities."},
            cost: new Decimal(64),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        136: {
            title: "Infinitum (3:3)",
            unlocked() {return hasUpgrade("tad", 125)},
            description() {return "Total compressions increase amplifier base."},
            cost: new Decimal(16),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            effect() {
                return player.tad.compressionTotal.pow(0.7).div(10).add(1)
            },
            effectDisplay() { return "x" + formatSimple(upgradeEffect(this.layer, this.id), 2) }, // Add formatting to the effect
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        141: {
            title: "Infinitum (4:1)",
            unlocked() {return hasUpgrade("bi", 16) && hasUpgrade("tad", 135)},
            description() {return "Unlock another column of accumulators."},
            cost: new Decimal(1000),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        142: {
            title: "Infinitum (4:2)",
            unlocked() {return hasUpgrade("bi", 16) && hasUpgrade("tad", 135)},
            description() {return "Make alternate infinity effects based on highest amount."},
            cost: new Decimal(2500),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        143: {
            title: "Infinitum (4:4)",
            unlocked() {return hasUpgrade("bi", 16) && hasUpgrade("tad", 135)},
            description() {return "Unlock 2nd effect for Accumulator (1:4)."},
            cost: new Decimal(20000),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        144: {
            title: "Infinitum (4:5)",
            unlocked() {return hasUpgrade("bi", 16) && hasUpgrade("tad", 135)},
            description() {return "Raise amplifier effects by ^1.1."},
            cost: new Decimal(50000),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        145: {
            title: "Infinitum (4:6)",
            unlocked() {return hasUpgrade("bi", 16) && hasUpgrade("tad", 135)},
            description() {return "Increase all alt-infinity gain by 20%."},
            cost: new Decimal(100000),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        146: {
            title: "Infinitum (4:3)",
            unlocked() {return hasUpgrade("bi", 16) && hasUpgrade("tad", 135)},
            description() {return "Time since domain collapse boosts amplifier base."},
            cost: new Decimal(7500),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            effect() {
                return player.tad.sinceCollapse.add(1).log(3).div(10).add(1)
            },
            effectDisplay() { return "x" + formatSimple(upgradeEffect(this.layer, this.id), 2) }, // Add formatting to the effect
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        151: {
            title: "Infinitum (5:1)",
            unlocked() {return player.al.cocoonLevel >= 5 && hasUpgrade("tad", 145)},
            description() {return "Unlock another row of accumulators."},
            cost: new Decimal(1e10),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        152: {
            title: "Infinitum (5:2)",
            unlocked() {return player.al.cocoonLevel >= 5 && hasUpgrade("tad", 145)},
            description() {return "Unlock an infinitum effect that boosts infinity gain."},
            cost: new Decimal(2e11),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        153: {
            title: "Infinitum (5:4)",
            unlocked() {return player.al.cocoonLevel >= 5 && hasUpgrade("tad", 145)},
            description() {return "Improve accumulator second effect formula."},
            cost: new Decimal(4e13),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        154: {
            title: "Infinitum (5:5)",
            unlocked() {return player.al.cocoonLevel >= 5 && hasUpgrade("tad", 145)},
            description() {return "Start with another compression."},
            onPurchase() {
                player.tad.compression = player.tad.compression.add(1);
                player.tad.compressionTotal = player.tad.compressionTotal.add(1);
            },
            cost: new Decimal(5e14),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        155: {
            title: "Infinitum (5:6)",
            unlocked() {return player.al.cocoonLevel >= 5 && hasUpgrade("tad", 145)},
            description() {return "Increase T3 Alt-Infinity gain by 50%."},
            cost: new Decimal(6e15),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        156: {
            title: "Infinitum (5:3)",
            unlocked() {return player.al.cocoonLevel >= 5 && hasUpgrade("tad", 145)},
            description() {return "Reduce simplifier cooldowns based on magnifications."},
            cost: new Decimal(3e12),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            effect() {
                return player.tad.magnification.div(100).add(1)
            },
            effectDisplay() { return "/" + formatSimple(upgradeEffect(this.layer, this.id), 2) }, // Add formatting to the effect
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        161: {
            title: "Infinitum (6:1)",
            unlocked() {return player.n.buyables[75].gte(1) && hasUpgrade("tad", 155)},
            description() {return "Unlock another row of accumulators."},
            cost: new Decimal(1e50),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        162: {
            title: "Infinitum (6:2)",
            unlocked() {return player.n.buyables[75].gte(2) && hasUpgrade("tad", 155)},
            description() {return "Total amplifiers boost amplifier base."},
            cost: new Decimal(1e60),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            effect() {
                let amt = new Decimal(0)
                for (let i = 301; i < 307; i++) {
                    amt = amt.add(player.tad.buyables[i])
                }
                return Decimal.pow(1.01, amt)
            },
            effectDisplay() { return "x" + formatSimple(upgradeEffect(this.layer, this.id)) }, // Add formatting to the effect
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        163: {
            title: "Infinitum (6:4)",
            unlocked() {return player.n.buyables[75].gte(4) && hasUpgrade("tad", 155)},
            description() {return "Unlock 2nd effect for Accumulator (1:5)."},
            cost: new Decimal(1e80),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        164: {
            title: "Infinitum (6:5)",
            unlocked() {return player.n.buyables[75].gte(5) && hasUpgrade("tad", 155)},
            description() {return "Improve effect formula for simplifiers past the 1st."},
            cost: new Decimal(1e90),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        165: {
            title: "Infinitum (6:6)",
            unlocked() {return player.n.buyables[75].gte(6) && hasUpgrade("tad", 155)},
            description() {return "Double all alt-infinity gain."},
            cost: new Decimal(1e100),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
        166: {
            title: "Infinitum (6:3)",
            unlocked() {return player.n.buyables[75].gte(3) && hasUpgrade("tad", 155)},
            description() {return "Alteration's effect now reduces all simplifier cooldowns."},
            cost: new Decimal(1e70),
            currencyLocation() { return player.tad },
            currencyDisplayName: "Infinitum",
            currencyInternalName: "infinitum",
            style() {
                let look = {width: "130px", minHeight: "110px", color: "rgba(0,0,0,0.8)", border: "3px solid rgba(0,0,0,0.5)", borderRadius: "15px", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.background = "#77bf5f" : !canAffordUpgrade(this.layer, this.id) ? look.background = "#bf8f8f" : look.background = "#9194FA"
                return look
            },
        },
    },
    buyables: {
        11: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(3).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked: true,
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (hasUpgrade("tad", 113)) {
                    let eff2 = getBuyableAmount(this.layer, this.id).mul(player.tad.accumulationMult).add(1)
                    if (hasUpgrade("tad", 153)) eff2 = Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), player.tad.accumulationMult, player.tad.accumulationMult.div(10), 0), 1)
                    return "<h3>Accumulator [1:1]\n\
                        (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                        Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                        Multiplies matter gain by x" + formatSimple(eff2, 2) + ".\n\
                        Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
                }
                return "<h3>Accumulator [1:1]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        12: {
            costBase() { return new Decimal(15) },
            costGrowth() { return new Decimal(4).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(4).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked: true,
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (hasUpgrade("tad", 123)) {
                    let eff2 = getBuyableAmount(this.layer, this.id).mul(player.tad.accumulationMult).add(1)
                    if (hasUpgrade("tad", 153)) eff2 = Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), player.tad.accumulationMult, player.tad.accumulationMult.div(10), 0), 1)
                    return "<h3>Accumulator [1:2]\n\
                        (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                        Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                        Multiplies matter gain by x" + formatSimple(eff2, 2) + ".\n\
                        Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
                }
                return "<h3>Accumulator [1:2]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        13: {
            costBase() { return new Decimal(150000) },
            costGrowth() { return new Decimal(7).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(400).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 122)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                
                if (hasUpgrade("tad", 133)) {
                    let eff2 = getBuyableAmount(this.layer, this.id).mul(player.tad.accumulationMult).add(1)
                    if (hasUpgrade("tad", 153)) eff2 = Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), player.tad.accumulationMult, player.tad.accumulationMult.div(10), 0), 1)
                    return "<h3>Accumulator [1:3]\n\
                        (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                        Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                        Multiplies matter gain by x" + formatSimple(eff2, 2) + ".\n\
                        Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
                }
                return "<h3>Accumulator [1:3]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        14: {
            costBase() { return new Decimal(1e13)},
            costGrowth() { return new Decimal(16).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1.6e6).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 141)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (hasUpgrade("tad", 143)) {
                    let eff2 = getBuyableAmount(this.layer, this.id).mul(player.tad.accumulationMult).add(1)
                    if (hasUpgrade("tad", 153)) eff2 = Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), player.tad.accumulationMult, player.tad.accumulationMult.div(10), 0), 1)
                    return "<h3>Accumulator [1:4]\n\
                        (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                        Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                        Multiplies matter gain by x" + formatSimple(eff2, 2) + ".\n\
                        Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
                }
                return "<h3>Accumulator [1:4]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        15: {
            costBase() { return new Decimal(1e100) },
            costGrowth() { return new Decimal(1e10).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e30).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 161)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (hasUpgrade("tad", 163)) {
                    let eff2 = getBuyableAmount(this.layer, this.id).mul(player.tad.accumulationMult).add(1)
                    if (hasUpgrade("tad", 153)) eff2 = Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), player.tad.accumulationMult, player.tad.accumulationMult.div(10), 0), 1)
                    return "<h3>Accumulator [1:5]\n\
                        (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                        Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                        Multiplies matter gain by x" + formatSimple(eff2, 2) + ".\n\
                        Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
                }
                return "<h3>Accumulator [1:5]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        21: {
            costBase() { return new Decimal(500) },
            costGrowth() { return new Decimal(5).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(20).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked: true,
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [2:1]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        22: {
            costBase() { return new Decimal(8000) },
            costGrowth() { return new Decimal(6).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(80).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked: true,
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [2:2]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        23: {
            costBase() { return new Decimal(4000000) },
            costGrowth() { return new Decimal(8).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(2000).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 122)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [2:3]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        24: {
            costBase() { return new Decimal(1e15) },
            costGrowth() { return new Decimal(18).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e7).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 141)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [2:4]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        25: {
            costBase() { return new Decimal(1e150) },
            costGrowth() { return new Decimal(1e15).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e35).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 161)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [2:5]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        31: {
            costBase() { return new Decimal(1e8) },
            costGrowth() { return new Decimal(10).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(12000).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 134)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [3:1]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        32: {
            costBase() { return new Decimal(4e9) },
            costGrowth() { return new Decimal(12).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(60000).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 134)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [3:2]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        33: {
            costBase() { return new Decimal(2e11) },
            costGrowth() { return new Decimal(14).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(400000).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 134)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [3:3]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        34: {
            costBase() { return new Decimal(1e18) },
            costGrowth() { return new Decimal(20).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(5e7).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 141)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [3:4]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        35: {
            costBase() { return new Decimal(1e200) },
            costGrowth() { return new Decimal(1e20).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e40).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 161)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [3:5]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        41: {
            costBase() { return new Decimal(1e25) },
            costGrowth() { return new Decimal(50).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e10).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 151)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [4:1]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        42: {
            costBase() { return new Decimal(1e30) },
            costGrowth() { return new Decimal(150).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e12).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 151)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [4:2]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        43: {
            costBase() { return new Decimal(1e35) },
            costGrowth() { return new Decimal(500).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e14).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 151)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [4:3]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        44: {
            costBase() { return new Decimal(1e40) },
            costGrowth() { return new Decimal(2000).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e16).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 151)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [4:4]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        45: {
            costBase() { return new Decimal(1e300) },
            costGrowth() { return new Decimal(1e25).div(player.tad.accumulationCost).max(1.6) },
            purchaseLimit() {return player.tad.accumulationCap},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).mul(1e45).mul(Decimal.pow(player.tad.accumulationScale, getBuyableAmount(this.layer, this.id)))
            },
            unlocked() {return hasUpgrade("tad", 161)},
            cost(x) {
                let amt = x || getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                return this.costGrowth().pow(amt).mul(this.costBase())
            },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Accumulator [4:5]\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")</h3>\n\
                    Increases base matter gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect, 1) + ".\n\
                    Cost: " + formatSimple(tmp[this.layer].buyables[this.id].cost, 1) + " Matter"
            },
            buy() {
                let amt = getBuyableAmount(this.layer, this.id)
                if (amt.gt(50)) amt = amt.sub(50).pow(2).add(50)
                if (!player.tad.accumulationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(amt).mul(this.costBase())
                    if (player.tad.optimization.lt(3)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id)), purmax = max
                    let relativeLimit = this.purchaseLimit()
                    if (relativeLimit.gt(50)) relativeLimit = relativeLimit.sub(50).pow(2).add(50)
                    let cost = Decimal.sumGeometricSeries(max.min(relativeLimit.sub(amt)), this.costBase(), this.costGrowth(), amt)
                    if (player.tad.optimization.lt(3)) this.pay(cost)

                    if (purmax.add(getBuyableAmount(this.layer, this.id)).gt(50)) purmax = purmax.add(getBuyableAmount(this.layer, this.id)).sub(50).pow(0.5).add(50).sub(getBuyableAmount(this.layer, this.id)).add(1)
                    if (purmax.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) purmax = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id))
                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(purmax.floor()))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "2px"}
                getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit()) ? look.background = "#77bf5f" : this.canAfford() ? look.backgroundColor = "#5b629a" : look.backgroundColor = "#bf8f8f"
                return look
            },
        },
        101: {
            purchaseLimit() { return new Decimal(10).add(player.tad.compressorCapAdd) },
            currency() { return player.tad.compression},
            pay(amt) { player.tad.compression = this.currency().sub(amt) },
            effect(x) {
                let base = new Decimal(2).mul(player.tad.compressionMult)
                return Decimal.pow(base, getBuyableAmount(this.layer, this.id))
            },
            unlocked: true,
            cost(x) { return (x || getBuyableAmount(this.layer, this.id)).add(1) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Matter Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Matter Gain<br>\n\
                    Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
            },
            buy() {
                if (!player.tad.compressionMax) {
                    let buyonecost = getBuyableAmount(this.layer, this.id).add(1)
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordArithmeticSeries(this.currency(), new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumArithmeticSeries(max, new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "200px", height: "80px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.color = "black";look.background = "#77bf5f"} else if (this.canAfford()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        102: {
            purchaseLimit() { return new Decimal(10).add(player.tad.compressorCapAdd) },
            currency() { return player.tad.compression},
            pay(amt) { player.tad.compression = this.currency().sub(amt) },
            effect(x) {
                let eff = Decimal.pow(new Decimal(0.1).mul(player.tad.compressionMult).add(1), getBuyableAmount(this.layer, this.id))
                return eff.gt(100) ? eff.div(100).pow(0.5).mul(100) : eff
            },
            unlocked: true,
            cost(x) { return (x || getBuyableAmount(this.layer, this.id)).add(1) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (tmp[this.layer].buyables[this.id].effect.gte(100)) {
                    return "<h3>Accumu-Cost Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                        /" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Accumulator Cost Scaling\n\
                        <small style='color:red'>[SOFTCAPPED]</small><br>\n\
                        Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
                }
                return "<h3>Accumu-Cost Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    /" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Accumulator Cost Scaling<br>\n\
                    Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
            },
            buy() {
                if (!player.tad.compressionMax) {
                    let buyonecost = getBuyableAmount(this.layer, this.id).add(1)
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordArithmeticSeries(this.currency(), new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumArithmeticSeries(max, new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "200px", height: "80px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.color = "black";look.background = "#77bf5f"} else if (this.canAfford()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        103: {
            purchaseLimit() { return new Decimal(10).add(player.tad.compressorCapAdd) },
            currency() { return player.tad.compression},
            pay(amt) { player.tad.compression = this.currency().sub(amt) },
            effect(x) {
                let eff = Decimal.pow(new Decimal(0.05).mul(player.tad.compressionMult).add(1), getBuyableAmount(this.layer, this.id))
                return eff.gt(10) ? eff.div(10).pow(0.5).mul(10) : eff
            },
            unlocked: true,
            cost(x) { return (x || getBuyableAmount(this.layer, this.id)).add(1) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (tmp[this.layer].buyables[this.id].effect.gte(10)) {
                    return "<h3>Accumu-Effect Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                        x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Accumulator Effect Scaling\n\
                        <small style='color:red'>[SOFTCAPPED]</small><br>\n\
                        Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
                }
                return "<h3>Accumu-Effect Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Accumulator Effect Scaling<br>\n\
                    Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
            },
            buy() {
                if (!player.tad.compressionMax) {
                    let buyonecost = getBuyableAmount(this.layer, this.id).add(1)
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordArithmeticSeries(this.currency(), new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumArithmeticSeries(max, new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "200px", height: "80px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.color = "black";look.background = "#77bf5f"} else if (this.canAfford()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        104: {
            purchaseLimit() { return new Decimal(10).add(player.tad.compressorCapAdd) },
            currency() { return player.tad.compression},
            pay(amt) { player.tad.compression = this.currency().sub(amt) },
            effect(x) {
                let eff = Decimal.pow(new Decimal(0.2).mul(player.tad.compressionMult).add(1), getBuyableAmount(this.layer, this.id))
                return eff.gt(1000) ? eff.div(1000).pow(0.5).mul(1000) : eff
            },
            unlocked: true,
            cost(x) { return (x || getBuyableAmount(this.layer, this.id)).add(1) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (tmp[this.layer].buyables[this.id].effect.gte(1000)) {
                    return "<h3>Infinitum Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Infinitum Gain\n\
                        <small style='color:red'>[SOFTCAPPED]</small><br>\n\
                        Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
                }

                return "<h3>Infinitum Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Infinitum Gain<br>\n\
                    Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
            },
            buy() {
                if (!player.tad.compressionMax) {
                    let buyonecost = getBuyableAmount(this.layer, this.id).add(1)
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordArithmeticSeries(this.currency(), new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumArithmeticSeries(max, new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "200px", height: "80px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.color = "black";look.background = "#77bf5f"} else if (this.canAfford()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        105: {
            purchaseLimit() { return new Decimal(10).add(player.tad.compressorCapAdd) },
            currency() { return player.tad.compression},
            pay(amt) { player.tad.compression = this.currency().sub(amt) },
            effect(x) {
                let base = new Decimal(0.5).mul(player.tad.compressionMult).add(1)
                return Decimal.pow(base, getBuyableAmount(this.layer, this.id))
            },
            unlocked: true,
            cost(x) { return (x || getBuyableAmount(this.layer, this.id)).add(1) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Ampli-Base Compressor</h3><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Amplifier Base<br>\n\
                    Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
            },
            buy() {
                if (!player.tad.compressionMax) {
                    let buyonecost = getBuyableAmount(this.layer, this.id).add(1)
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordArithmeticSeries(this.currency(), new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumArithmeticSeries(max, new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "200px", height: "80px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.color = "black";look.background = "#77bf5f"} else if (this.canAfford()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        106: {
            purchaseLimit() { return new Decimal(10).add(player.tad.compressorCapAdd) },
            currency() { return player.tad.compression},
            pay(amt) { player.tad.compression = this.currency().sub(amt) },
            effect(x) {
                return getBuyableAmount(this.layer, this.id).div(20).add(1)
            },
            unlocked: true,
            cost(x) { return (x || getBuyableAmount(this.layer, this.id)).add(1) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Compressor Compressor</h3><br><small>[UNEFFECTED BY COMPRESSOR BUFFS]</small><br>(" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + " Compressor Effectiveness<br>\n\
                    Cost: " + formatWhole(tmp[this.layer].buyables[this.id].cost) + " Compression"
            },
            buy() {
                if (!player.tad.compressionMax) {
                    let buyonecost = getBuyableAmount(this.layer, this.id).add(1)
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordArithmeticSeries(this.currency(), new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumArithmeticSeries(max, new Decimal(1), new Decimal(1), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "200px", height: "80px", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.color = "black";look.background = "#77bf5f"} else if (this.canAfford()) {look.color = "white";look.background = "#094242"} else {look.color = "black";look.background = "#bf8f8f"}
                return look
            },
        },
        201: {
            costBase() { return new Decimal(1e10).pow(Decimal.pow(2, getBuyableAmount("tad", 221))) },
            costGrowth() { return new Decimal(1e10).pow(Decimal.pow(2, getBuyableAmount("tad", 221))) },
            purchaseLimit() { return new Decimal(10).mul(buyableEffect("tad", 221)) },
            currency() { return player.in.infinityPoints},
            pay(amt) {player.in.infinityPoints = this.currency().sub(amt)},
            effect(x) { return Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), 0.1, 0.01, 0), 1) },
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Stabilization [1:1]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")\n\
                    Increases matter gain by x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\ \n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " IP"
            },
            buy() {
                if (!player.tad.stabilizationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        202: {
            costBase() { return new Decimal(1e10).pow(Decimal.pow(2, getBuyableAmount("tad", 222))) },
            costGrowth() { return new Decimal(1e10).pow(Decimal.pow(2, getBuyableAmount("tad", 222))) },
            purchaseLimit() { return new Decimal(10).mul(buyableEffect("tad", 222)) },
            currency() { return player.ta.negativeInfinityPoints},
            pay(amt) {player.ta.negativeInfinityPoints = this.currency().sub(amt)},
            effect(x) { return Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), 0.1, 0.01, 0), 1) },
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Stabilization [1:2]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")\n\
                    Increases amplifier base by x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\ \n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " NIP"
            },
            buy() {
                if (!player.tad.stabilizationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        203: {
            costBase() { return new Decimal(10).pow(Decimal.pow(2, getBuyableAmount("tad", 223))) },
            costGrowth() { return new Decimal(10).pow(Decimal.pow(2, getBuyableAmount("tad", 223))) },
            purchaseLimit() { return new Decimal(10).mul(buyableEffect("tad", 223)) },
            currency() { return player.s.singularityPoints},
            pay(amt) {player.s.singularityPoints = this.currency().sub(amt)},
            effect(x) { return Decimal.add(Decimal.sumArithmeticSeries(getBuyableAmount(this.layer, this.id), 0.1, 0.01, 0), 1) },
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Stabilization [1:3]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")\n\
                    Reduces compression cost by /" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\ \n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " SP"
            },
            buy() {
                if (!player.tad.stabilizationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        211: {
            costBase() { return new Decimal(1e20).pow(Decimal.pow(2, getBuyableAmount("tad", 221))) },
            costGrowth() { return new Decimal(1e20).pow(Decimal.pow(2, getBuyableAmount("tad", 221))) },
            purchaseLimit() { return new Decimal(5).mul(buyableEffect("tad", 221)) },
            currency() { return player.in.infinityPoints},
            pay(amt) {player.in.infinityPoints = this.currency().sub(amt)},
            effect(x) { return getBuyableAmount(this.layer, this.id).div(10).add(1) },
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Stabilization [2:1]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")\n\
                    Multiplies infinity gain by x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + ".\n\ \n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " IP"
            },
            buy() {
                if (!player.tad.stabilizationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        212: {
            costBase() { return new Decimal(1e20).pow(Decimal.pow(2, getBuyableAmount("tad", 222))) },
            costGrowth() { return new Decimal(1e20).pow(Decimal.pow(2, getBuyableAmount("tad", 222))) },
            purchaseLimit() { return new Decimal(5).mul(buyableEffect("tad", 222)) },
            currency() { return player.ta.negativeInfinityPoints},
            pay(amt) {player.ta.negativeInfinityPoints = this.currency().sub(amt)},
            effect(x) { return getBuyableAmount(this.layer, this.id).div(10).add(1) },
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Stabilization [2:2]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")\n\
                    Multiplies infinitum gain by x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + ".\n\ \n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " NIP"
            },
            buy() {
                if (!player.tad.stabilizationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        213: {
            costBase() { return new Decimal(100).pow(Decimal.pow(2, getBuyableAmount("tad", 223))) },
            costGrowth() { return new Decimal(100).pow(Decimal.pow(2, getBuyableAmount("tad", 223))) },
            purchaseLimit() { return new Decimal(5).mul(buyableEffect("tad", 223)) },
            currency() { return player.s.singularityPoints},
            pay(amt) {player.s.singularityPoints = this.currency().sub(amt)},
            effect(x) { return getBuyableAmount(this.layer, this.id).div(20).add(1) },
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "<h3>Stabilization [2:3]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].buyables[this.id].purchaseLimit) + ")\n\
                    Multiplies T1 Alt-Infinity gain by x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\ \n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " SP"
            },
            buy() {
                if (!player.tad.stabilizationMax) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style() {
                let look = {width: "150px", height: "100px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        221: {
            purchaseLimit() { return new Decimal(10) },
            effect(x) { return getBuyableAmount(this.layer, this.id).add(1) },
            unlocked() { return true },
            canAfford() { return getBuyableAmount("tad", 201).gte(new Decimal(10).mul(getBuyableAmount(this.layer, this.id).add(1))) && getBuyableAmount("tad", 211).gte(new Decimal(5).mul(getBuyableAmount(this.layer, this.id).add(1))) },
            display() {
                return "<h3>Stabilization [3:1]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    Multiplies first column caps by x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + ", but raises cost scaling by ^" + formatSimple(Decimal.pow(2, getBuyableAmount(this.layer, this.id))) + ".\n\ \n\
                    Requires<hr style='border:1px solid black;margin:1px'>" + formatWhole(new Decimal(10).mul(getBuyableAmount(this.layer, this.id).add(1))) + " Stabilization [1:1]<br>" + formatWhole(new Decimal(5).mul(getBuyableAmount(this.layer, this.id).add(1))) + " Stabilization [2:1]"
            },
            buy() {
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            style() {
                let look = {width: "150px", height: "120px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        222: {
            purchaseLimit() { return new Decimal(10) },
            effect(x) { return getBuyableAmount(this.layer, this.id).add(1) },
            unlocked() { return true },
            canAfford() { return getBuyableAmount("tad", 202).gte(new Decimal(10).mul(getBuyableAmount(this.layer, this.id).add(1))) && getBuyableAmount("tad", 212).gte(new Decimal(5).mul(getBuyableAmount(this.layer, this.id).add(1))) },
            display() {
                return "<h3>Stabilization [3:2]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    Multiplies second column caps by x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + ", but raises cost scaling by ^" + formatSimple(Decimal.pow(2, getBuyableAmount(this.layer, this.id))) + ".\n\ \n\
                    Requires<hr style='border:1px solid black;margin:1px'>" + formatWhole(new Decimal(10).mul(getBuyableAmount(this.layer, this.id).add(1))) + " Stabilization [1:2]<br>" + formatWhole(new Decimal(5).mul(getBuyableAmount(this.layer, this.id).add(1))) + " Stabilization [2:2]"
            },
            buy() {
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            style() {
                let look = {width: "150px", height: "120px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        223: {
            purchaseLimit() { return new Decimal(10) },
            effect(x) { return getBuyableAmount(this.layer, this.id).add(1) },
            unlocked() { return true },
            canAfford() { return getBuyableAmount("tad", 203).gte(new Decimal(10).mul(getBuyableAmount(this.layer, this.id).add(1))) && getBuyableAmount("tad", 213).gte(new Decimal(5).mul(getBuyableAmount(this.layer, this.id).add(1))) },
            display() {
                return "<h3>Stabilization [3:3]</h3>\n\
                    (" + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(this.purchaseLimit()) + ")\n\
                    Multiplies third column caps by x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + ", but raises cost scaling by ^" + formatSimple(Decimal.pow(2, getBuyableAmount(this.layer, this.id))) + ".\n\ \n\
                    Requires<hr style='border:1px solid black;margin:1px'>" + formatWhole(new Decimal(10).mul(getBuyableAmount(this.layer, this.id).add(1))) + " Stabilization [1:3]<br>" + formatWhole(new Decimal(5).mul(getBuyableAmount(this.layer, this.id).add(1))) + " Stabilization [2:3]"
            },
            buy() {
                setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
            },
            style() {
                let look = {width: "150px", height: "120px", color: "black", border: "3px solid rgba(0,0,0,0.3)", borderRadius: "15px", margin: "3px"}
                if (getBuyableAmount(this.layer, this.id).gte(this.purchaseLimit())) {look.background = "#77bf5f"} else if (this.canAfford()) {look.background = "#b9bcd5"} else {look.background = "#bf8f8f"}
                return look
            },
        },
        301: {
            costBase() { return new Decimal(10) },
            costGrowth() { return new Decimal(10) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).mul(player.tad.amplificationBase).add(1).pow(player.tad.amplificationRaise)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Amplifier 1"
            },
            display() {
                return "which adds +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1), 2) + " to amplification boost.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "white", backgroundColor: '#446b3f', margin: "2px"}
        },
        302: {
            costBase() { return new Decimal(1e4) },
            costGrowth() { return new Decimal(100) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).mul(player.tad.amplificationBase.mul(1.5)).add(1).pow(player.tad.amplificationRaise)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Amplifier 2"
            },
            display() {
                return "which adds +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1), 2) + " to amplification boost.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "white", backgroundColor: '#446b3f', margin: "2px"}
        },
        303: {
            costBase() { return new Decimal(1e9) },
            costGrowth() { return new Decimal(1000) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).mul(player.tad.amplificationBase.mul(2)).add(1).pow(player.tad.amplificationRaise)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Amplifier 3"
            },
            display() {
                return "which adds +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1), 2) + " to amplification boost.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "white", backgroundColor: '#446b3f', margin: "2px"}
        },
        304: {
            costBase() { return new Decimal(1e16) },
            costGrowth() { return new Decimal(10000) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).mul(player.tad.amplificationBase.mul(2.5)).add(1).pow(player.tad.amplificationRaise)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Amplifier 4"
            },
            display() {
                return "which adds +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1), 2) + " to amplification boost.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "white", backgroundColor: '#446b3f', margin: "2px"}
        },
        305: {
            costBase() { return new Decimal(1e25) },
            costGrowth() { return new Decimal(100000) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).mul(player.tad.amplificationBase.mul(3)).add(1).pow(player.tad.amplificationRaise)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Amplifier 5"
            },
            display() {
                return "which adds +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1), 2) + " to amplification boost.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "white", backgroundColor: '#446b3f', margin: "2px"}
        },
        306: {
            costBase() { return new Decimal(1e36) },
            costGrowth() { return new Decimal(1000000) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).mul(player.tad.amplificationBase.mul(3.5)).add(1).pow(player.tad.amplificationRaise)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Amplifier 6"
            },
            display() {
                return "which adds +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1), 2) + " to amplification boost.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "white", backgroundColor: '#446b3f', margin: "2px"}
        },
        307: {
            costBase() { return new Decimal(1e49) },
            costGrowth() { return new Decimal(1e7) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).div(100).add(1)},
            unlocked() { return hasUpgrade("depth1", 103) },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Super Amplifier 1"
            },
            display() {
                return "which raises amplifier effects by ^" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#8fba89', margin: "2px"}
        },
        308: {
            costBase() { return new Decimal(1e64) },
            costGrowth() { return new Decimal(1e8) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).div(100).add(1)},
            unlocked() { return hasUpgrade("depth1", 103) },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Super Amplifier 2"
            },
            display() {
                return "which raises amplifier effects by ^" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#8fba89', margin: "2px"}
        },
        309: {
            costBase() { return new Decimal(1e81) },
            costGrowth() { return new Decimal(1e9) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).div(100).add(1)},
            unlocked() { return hasUpgrade("depth1", 103) },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Super Amplifier 3"
            },
            display() {
                return "which raises amplifier effects by ^" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(7)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(7)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#8fba89', margin: "2px"}
        },
        401: {
            costBase() { return new Decimal(1e20) },
            costGrowth() { return new Decimal(10) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) { return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id).sub(1)).max(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (getBuyableAmount(this.layer, this.id).lte(0)) {
                    return "Unlock 1st Simplifier.\n\
                        Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
                }
                return "Divide cooldown by /" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(14)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(14)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '120px', color: "rgba(0,0,0,0.8)", backgroundColor: "#88655B", fontSize: "12px", boxSizing: "border-box"},
        },
        402: {
            costBase() { return new Decimal(1e50) },
            costGrowth() { return new Decimal(100) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) { return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id).sub(1)).max(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (getBuyableAmount(this.layer, this.id).lte(0)) {
                    return "Unlock 2nd Simplifier.\n\
                        Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
                }
                return "Divide cooldown by /" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(14)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(14)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '120px', color: "rgba(0,0,0,0.8)", backgroundColor: "#88655B", fontSize: "12px", boxSizing: "border-box"},
        },
        403: {
            costBase() { return new Decimal(1e250) },
            costGrowth() { return new Decimal(1e4) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) { return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id).sub(1)).max(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (getBuyableAmount(this.layer, this.id).lte(0)) {
                    return "Unlock 3rd Simplifier.\n\
                        Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
                }
                return "Divide cooldown by /" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(14)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(14)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '120px', color: "rgba(0,0,0,0.8)", backgroundColor: "#88655B", fontSize: "12px", boxSizing: "border-box"},
        },
        404: {
            costBase() { return new Decimal("1e1500")},
            costGrowth() { return new Decimal(1e8)},
            purchaseLimit() { return new Decimal(250)},
            currency() { return player.tad.matter},
            pay(amt) { player.tad.matter = this.currency().sub(amt) },
            effect(x) { return Decimal.pow(1.1, getBuyableAmount(this.layer, this.id).sub(1)).max(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                if (getBuyableAmount(this.layer, this.id).lte(0)) {
                    return "Unlock 4th Simplifier.\n\
                        Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
                }
                return "Divide cooldown by /" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Matter"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    if (player.tad.optimization.lt(14)) this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (player.tad.optimization.lt(14)) this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '120px', color: "rgba(0,0,0,0.8)", backgroundColor: "#88655B", fontSize: "12px", boxSizing: "border-box"},
        },
        501: {
            costBase() { return new Decimal(1) },
            costGrowth() { return new Decimal(2) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.alteration},
            pay(amt) { player.tad.alteration = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).div(20).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Accumulator Alterator"
            },
            display() {
                return "which multiplies accumulator effect scaling by x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Alteration"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#927da7', margin: "2px"}
        },
        502: {
            costBase() { return new Decimal(3) },
            costGrowth() { return new Decimal(3) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.alteration},
            pay(amt) { player.tad.alteration = this.currency().sub(amt) },
            effect(x) {return Decimal.pow(1.5, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Amplifier Alterator"
            },
            display() {
                return "which multiplies amplifier base by x" + formatSimple(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Alteration"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#927da7', margin: "2px"}
        },
        503: {
            costBase() { return new Decimal(16) },
            costGrowth() { return new Decimal(4) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.alteration},
            pay(amt) { player.tad.alteration = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).div(100).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Compressor Alterator"
            },
            display() {
                return "which multiplies compressor effectiveness by x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Alteration"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#927da7', margin: "2px"}
        },
        504: {
            costBase() { return new Decimal(125) },
            costGrowth() { return new Decimal(5) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.alteration},
            pay(amt) { player.tad.alteration = this.currency().sub(amt) },
            effect(x) {return Decimal.pow(1.05, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Simplifier Alterator"
            },
            display() {
                return "which divides simplifier cooldowns by /" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Alteration"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#927da7', margin: "2px"}
        },
        505: {
            costBase() { return new Decimal(1296) },
            costGrowth() { return new Decimal(6) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.alteration},
            pay(amt) { player.tad.alteration = this.currency().sub(amt) },
            effect(x) {return getBuyableAmount(this.layer, this.id).div(10).add(1)},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Magnification Alterator"
            },
            display() {
                return "which divides magnification cost scaling by /" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Alteration"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#927da7', margin: "2px"}
        },
        506: {
            costBase() { return new Decimal(16807) },
            costGrowth() { return new Decimal(7) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.alteration},
            pay(amt) { player.tad.alteration = this.currency().sub(amt) },
            effect(x) {return Decimal.pow(1.5, getBuyableAmount(this.layer, this.id))},
            unlocked() { return true },
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            title() {
                return "Alteration Alterator"
            },
            display() {
                return "which multiplies alteration gain by x" + formatSimple(tmp[this.layer].buyables[this.id].effect, 2) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Alteration"
            },
            buy(mult) {
                if (mult != true) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '200px', height: '150px', color: "black", backgroundColor: '#927da7', margin: "2px"}
        },
        1001: {
            costBase() { return new Decimal(2) },
            costGrowth() { return new Decimal(2) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.tad.infinitum},
            pay(amt) { player.tad.infinitum = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(10).add(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "Divide cooldown by /" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Infinitum"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '120px', color: "rgba(0,0,0,0.8)", backgroundColor: "#964c4a", fontSize: "12px", boxSizing: "border-box"},
        },
        1002: {
            costBase() { return new Decimal(1e6) },
            costGrowth() { return new Decimal(3) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.tad.infinitum},
            pay(amt) { player.tad.infinitum = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(10).add(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "Divide cooldown by /" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Infinitum"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '120px', color: "rgba(0,0,0,0.8)", backgroundColor: "#964c4a", fontSize: "12px", boxSizing: "border-box"},
        },
        1003: {
            costBase() { return new Decimal(1e8) },
            costGrowth() { return new Decimal(10) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.infinitum},
            pay(amt) { player.tad.infinitum = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(200).add(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "Increase T1-I gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1).mul(100)) + "%/s.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Infinitum"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '105px', color: "rgba(0,0,0,0.8)", backgroundColor: "#964c4a", fontSize: "12px", boxSizing: "border-box"},
        },
        1004: {
            costBase() { return new Decimal(1e8) },
            costGrowth() { return new Decimal(10) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.in.infinities},
            pay(amt) { player.in.infinities = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(200).add(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "Increase T1-I gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1).mul(100)) + "%/s.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Infinities"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '105px', color: "rgba(0,0,0,0.8)", backgroundColor: "#964c4a", fontSize: "12px", boxSizing: "border-box"},
        },
        1005: {
            costBase() { return new Decimal(1e20) },
            costGrowth() { return new Decimal(100) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.tad.infinitum},
            pay(amt) { player.tad.infinitum = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(200).add(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "Increase T2-I gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1).mul(100)) + "%/s.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Infinitum"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '105px', color: "rgba(0,0,0,0.8)", backgroundColor: "#964c4a", fontSize: "12px", boxSizing: "border-box"},
        },
        1006: {
            costBase() { return new Decimal(1e20) },
            costGrowth() { return new Decimal(100) },
            purchaseLimit() { return new Decimal(100) },
            currency() { return player.in.infinities},
            pay(amt) { player.in.infinities = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(200).add(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "Increase T2-I gain by +" + formatSimple(tmp[this.layer].buyables[this.id].effect.sub(1).mul(100)) + "%/s.\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Infinities"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '105px', color: "rgba(0,0,0,0.8)", backgroundColor: "#964c4a", fontSize: "12px", boxSizing: "border-box"},
        },
        1007: {
            costBase() { return new Decimal(1e30) },
            costGrowth() { return new Decimal(5) },
            purchaseLimit() { return new Decimal(250) },
            currency() { return player.tad.infinitum},
            pay(amt) { player.tad.infinitum = this.currency().sub(amt) },
            effect(x) { return getBuyableAmount(this.layer, this.id).div(10).add(1) },
            unlocked: true,
            cost(x) { return this.costGrowth().pow(x || getBuyableAmount(this.layer, this.id)).mul(this.costBase()) },
            canAfford() { return this.currency().gte(this.cost()) },
            display() {
                return "Divide cooldown by /" + format(tmp[this.layer].buyables[this.id].effect) + ".\n\
                    Cost: " + format(tmp[this.layer].buyables[this.id].cost) + " Infinitum"
            },
            buy(mult) {
                if (!mult) {
                    let buyonecost = new Decimal(this.costGrowth()).pow(getBuyableAmount(this.layer, this.id)).mul(this.costBase())
                    this.pay(buyonecost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
                } else {
                    let max = Decimal.affordGeometricSeries(this.currency(), this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    if (max.gt(this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)))) { max = this.purchaseLimit().sub(getBuyableAmount(this.layer, this.id)) }
                    let cost = Decimal.sumGeometricSeries(max, this.costBase(), this.costGrowth(), getBuyableAmount(this.layer, this.id))
                    this.pay(cost)

                    setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(max))
                }
            },
            style: { width: '250px', height: '120px', color: "rgba(0,0,0,0.8)", backgroundColor: "#964c4a", fontSize: "12px", boxSizing: "border-box"},
        },
    },
    bars: {
        autoAccumulator: {
            unlocked: true,
            direction: RIGHT,
            width: 250,
            height: 42,
            progress() {
                return player.tad.autoAccumulator.div(Decimal.div(5, buyableEffect("tad", 1001)))
            },
            baseStyle: {backgroundColor: "#321918"},
            fillStyle: {backgroundColor: "#854442"},
            borderStyle: {border: "0px solid #532a29", borderBottom: "4px solid #532a29", borderRadius: "0"},
            textStyle: {color: "rgba(255,255,255,0.8)", fontSize: "16px", fontFamily: "monospace"},
            display() {
                return formatTime(player.tad.autoAccumulator) + "/" + formatTime(Decimal.div(5, buyableEffect("tad", 1001)))
            },
        },
        autoAmplifier: {
            unlocked: true,
            direction: RIGHT,
            width: 250,
            height: 42,
            progress() {
                return player.tad.autoAmplifier.div(Decimal.div(5, buyableEffect("tad", 1002)))
            },
            baseStyle: {backgroundColor: "#321918"},
            fillStyle: {backgroundColor: "#854442"},
            borderStyle: {border: "0px solid #532a29", borderBottom: "4px solid #532a29", borderRadius: "0"},
            textStyle: {color: "rgba(255,255,255,0.8)", fontSize: "16px", fontFamily: "monospace"},
            display() {
                return formatTime(player.tad.autoAmplifier) + "/" + formatTime(Decimal.div(5, buyableEffect("tad", 1002)))
            },
        },
        autoSimplifier: {
            unlocked: true,
            direction: RIGHT,
            width: 250,
            height: 42,
            progress() {
                return player.tad.autoSimplifier.div(Decimal.div(5, buyableEffect("tad", 1007)))
            },
            baseStyle: {backgroundColor: "#321918"},
            fillStyle: {backgroundColor: "#854442"},
            borderStyle: {border: "0px solid #532a29", borderBottom: "4px solid #532a29", borderRadius: "0"},
            textStyle: {color: "rgba(255,255,255,0.8)", fontSize: "16px", fontFamily: "monospace"},
            display() {
                return formatTime(player.tad.autoSimplifier) + "/" + formatTime(Decimal.div(5, buyableEffect("tad", 1007)))
            },
        },
        simplifier1: {
            unlocked() {return getBuyableAmount("tad", 401).gt(0)},
            direction: RIGHT,
            width: 250,
            height: 40,
            progress() {
                return player.tad.simplifiers[0].current.div(player.tad.simplifiers[0].next)
            },
            baseStyle: {backgroundColor: "#281e1b"},
            fillStyle: {backgroundColor: "#6c5048"},
            borderStyle: {border: "0px solid #44322d", borderBottom: "3px solid #44322d", borderRadius: "0"},
            textStyle: {color: "rgba(255,255,255,0.8)", fontSize: "16px", fontFamily: "monospace"},
            display() {
                return formatTime(player.tad.simplifiers[0].current) + "/" + formatTime(player.tad.simplifiers[0].next)
            },
        },
        simplifier2: {
            unlocked() {return getBuyableAmount("tad", 402).gt(0)},
            direction: RIGHT,
            width: 250,
            height: 40,
            progress() {
                return player.tad.simplifiers[1].current.div(player.tad.simplifiers[1].next)
            },
            baseStyle: {backgroundColor: "#281e1b"},
            fillStyle: {backgroundColor: "#6c5048"},
            borderStyle: {border: "0px solid #44322d", borderBottom: "3px solid #44322d", borderRadius: "0"},
            textStyle: {color: "rgba(255,255,255,0.8)", fontSize: "16px", fontFamily: "monospace"},
            display() {
                return formatTime(player.tad.simplifiers[1].current) + "/" + formatTime(player.tad.simplifiers[1].next)
            },
        },
        simplifier3: {
            unlocked() {return getBuyableAmount("tad", 403).gt(0)},
            direction: RIGHT,
            width: 250,
            height: 40,
            progress() {
                return player.tad.simplifiers[2].current.div(player.tad.simplifiers[2].next)
            },
            baseStyle: {backgroundColor: "#281e1b"},
            fillStyle: {backgroundColor: "#6c5048"},
            borderStyle: {border: "0px solid #44322d", borderBottom: "3px solid #44322d", borderRadius: "0"},
            textStyle: {color: "rgba(255,255,255,0.8)", fontSize: "16px", fontFamily: "monospace"},
            display() {
                return formatTime(player.tad.simplifiers[2].current) + "/" + formatTime(player.tad.simplifiers[2].next)
            },
        },
        simplifier4: {
            unlocked() {return getBuyableAmount("tad", 404).gt(0)},
            direction: RIGHT,
            width: 250,
            height: 40,
            progress() {
                return player.tad.simplifiers[3].current.div(player.tad.simplifiers[3].next)
            },
            baseStyle: {backgroundColor: "#281e1b"},
            fillStyle: {backgroundColor: "#6c5048"},
            borderStyle: {border: "0px solid #44322d", borderBottom: "3px solid #44322d", borderRadius: "0"},
            textStyle: {color: "rgba(255,255,255,0.8)", fontSize: "16px", fontFamily: "monospace"},
            display() {
                return formatTime(player.tad.simplifiers[3].current) + "/" + formatTime(player.tad.simplifiers[3].next)
            },
        },
    },
    milestones: {
        1: {
            requirementDescription: "<h3>1 Magnification",
            effectDescription() { return "Multiply matter gain.<br>Currently: x" + formatSimple(player.tad.magnification.pow(1.5).add(1)) },
            done() { return player.tad.magnification.gte(1) },
            unlocked: true,
            disablePopup() {return player.tad.clickables[1006]},
            color: "#6d228b",
            style: {width: "350px", height: "70px", color: "rgba(0,0,0,0.5)", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "10px", margin: "-2.5px"},
        },
        2: {
            requirementDescription: "<h3>2 Magnification",
            effectDescription() { return "Divide accumulator cost-scaling.<br>Currently: /" + formatSimple(player.tad.magnification.mul(2).max(1).log(2).div(10).add(1)) },
            done() { return player.tad.magnification.gte(2) },
            unlocked: true,
            disablePopup() {return player.tad.clickables[1006]},
            color: "#6d228b",
            style: {width: "350px", height: "70px", color: "rgba(0,0,0,0.5)", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "10px", margin: "-2.5px"},
        },
        3: {
            requirementDescription: "<h3>4 Magnification",
            effectDescription() { return "Multiply accumulator 2nd-effect base.<br>Currently: x" + formatSimple(player.tad.magnification.max(3).sub(3).div(10).add(1).pow(2)) },
            done() { return player.tad.magnification.gte(4) },
            unlocked: true,
            disablePopup() {return player.tad.clickables[1006]},
            color: "#6d228b",
            style: {width: "350px", height: "70px", color: "rgba(0,0,0,0.5)", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "10px", margin: "-2.5px"},
        },
        4: {
            requirementDescription: "<h3>8 Magnification",
            effectDescription() { return "Divide compression cost.<br>Currently: /" + formatSimple(player.tad.magnification.max(7).sub(7).pow(1.7).add(1)) },
            done() { return player.tad.magnification.gte(8) },
            unlocked: true,
            disablePopup() {return player.tad.clickables[1006]},
            color: "#6d228b",
            style: {width: "350px", height: "70px", color: "rgba(0,0,0,0.5)", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "10px", margin: "-2.5px"},
        },
        5: {
            requirementDescription: "<h3>16 Magnification",
            effectDescription() { return "Multiply compressor effect base.<br>Currently: x" + formatSimple(player.tad.magnification.max(15).sub(14).log(2).div(5).add(1)) },
            done() { return player.tad.magnification.gte(16) },
            unlocked: true,
            disablePopup() {return player.tad.clickables[1006]},
            color: "#6d228b",
            style: {width: "350px", height: "70px", color: "rgba(0,0,0,0.5)", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "10px", margin: "-2.5px"},
        },
        6: {
            requirementDescription: "<h3>32 Magnification",
            effectDescription() { return "Increase compressor cap.<br>Currently: +" + formatSimple(player.tad.magnification.max(32).sub(31).pow(0.5).floor()) },
            done() { return player.tad.magnification.gte(32) },
            unlocked: true,
            disablePopup() {return player.tad.clickables[1006]},
            color: "#6d228b",
            style: {width: "350px", height: "70px", color: "rgba(0,0,0,0.5)", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "10px", margin: "-2.5px"},
        },
        7: {
            requirementDescription: "<h3>64 Magnification",
            effectDescription() { return "Raise amplifier effects.<br>Currently: ^" + formatSimple(player.tad.magnification.max(64).sub(63).pow(0.5).div(50).add(1), 3) },
            done() { return player.tad.magnification.gte(64) },
            unlocked: true,
            disablePopup() {return player.tad.clickables[1006]},
            color: "#6d228b",
            style: {width: "350px", height: "70px", color: "rgba(0,0,0,0.5)", border: "5px solid rgba(0,0,0,0.5)", borderRadius: "10px", margin: "-2.5px"},
        },
    },
    domainReset(tier = 0) {
        // MATTER
        if (tier > 0) {
            player.tad.matter = new Decimal(1)
            player.tad.matterGain = new Decimal(0)
        }

        // ACCUMULATORS
        if (tier > 1) {
            for (let i = 11; i < 46; ) {
                player.tad.buyables[i] = new Decimal(0)
                if (i % 10 == 5) {i = i+6} else {i++}
            }
        }

        // AMPLIFIERS
        player.tad.amplificationBoost = new Decimal(1)
        if (tier > 1) {
            for (let i = 301; i < 310; i++) {
                player.tad.buyables[i] = new Decimal(0)
            }
        }

        // COMPRESSIONS
        if (tier > 2) {
            player.tad.compression = player.tad.compressionKept
            player.tad.compressionTotal = player.tad.compressionKept
            player.tad.compressionGain = new Decimal(0)

            for (let i = 101; i < 107; i++) {
                player.tad.buyables[i] = new Decimal(0)
            }
        }

        // SIMPLIFICATIONS
        if (tier > 2) {
            player.tad.simplification = new Decimal(0)
            player.tad.simplificationEffect = new Decimal(1)
            for (let i = 0; i < 4; i ++) {
                player.tad.simplifiers[i].amount = new Decimal(0)
                player.tad.simplifiers[i].current = new Decimal(0)
                player.tad.simplifiers[i].next = new Decimal(30)
                player.tad.simplifiers[i].level = new Decimal(0)
                player.tad.simplifiers[i].effect = i == 0 ? new Decimal(0) : new Decimal(1)
            }

            for (let i = 401; i < 405; i++) {
                player.tad.buyables[i] = new Decimal(0)
            }
        }

        // MAGNIFICATIONS
        if (tier > 3) {
            player.tad.magnification = new Decimal(0)
            player.tad.magnificationGain = new Decimal(0)
            if (player.tad.clickables[1009]) {
                for (let i = 0; i < player.tad.milestones.length; i++) {
                    if (+player.tad.milestones[i] < 10) {
                        player.tad.milestones.splice(i, 1);
                        i--;
                    }
                }
            }
        }

        // ALTERATIONS
        if (tier > 3) {
            player.tad.alteration = new Decimal(0)
            player.tad.alterationGain = new Decimal(0)

            for (let i = 501; i < 507; i++) {
                player.tad.buyables[i] = new Decimal(0)
            }
        }

        // EXPONENTIATIONS
        if (tier > 4) {
            player.tad.exponentiate = new Decimal(0)
            player.tad.exponentiateTotal = new Decimal(0)
            player.tad.exponentiateGain = new Decimal(0)
            for (let i = 0; i < player.tad.upgrades.length; i++) {
                if (+player.tad.upgrades[i] < 100) {
                    player.tad.upgrades.splice(i, 1);
                    i--;
                }
            }
        }
    },
    microtabs: {
        Tabs: {
            "Domain": {
                buttonStyle() { return { color: "black", borderColor: "#7c9797", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["blank", "10px"],
                    ["style-column", [
                        ["row-tree", DOMAIN_TREE],
                    ], {width: "500px", height: "200px", background: "rgba(0,0,0,0.1)", border: "3px solid #7c9797", borderRadius: "20px"}],
                    ["blank", "25px"],
                    ["buttonless-microtabs", "Domain", { 'border-width': '0px' }],
                ]
            },
            "Infinitum": {
                buttonStyle() { return { color: "black", borderColor: "#9194FA", borderRadius: "5px" }},
                unlocked() { return player.tad.infinitumResets.gt(0) || hasMilestone("s", 15) },
                content: [
                    ["blank", "15px"],
                    ["row", [
                        ["raw-html", () => {return "You have " + formatSimple(player.tad.infinitum, 1) + " infinitum"}, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
                        ["raw-html", () => {return player.tad.infinitumGain.gt(1) ? "(+" + formatWhole(player.tad.infinitumGain) + ")" : ""}, {color: "black", fontSize: "20px", fontFamily: "monospace", marginLeft: "10px"}],
                    ]],
                    ["raw-html", () => {return hasUpgrade("tad", 121) ? "Boosts matter gain by x" + formatSimple(player.tad.infinitumEffect) : ""}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                    ["raw-html", () => {return hasUpgrade("tad", 152) ? "Boosts infinity gain by x" + formatSimple(player.tad.infinitumEffect2) : ""}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                    ["blank", "10px"],
                    ["row", [["upgrade", 111], ["upgrade", 112], ["upgrade", 116], ["upgrade", 113], ["upgrade", 114], ["upgrade", 115]]],
                    ["row", [["upgrade", 121], ["upgrade", 122], ["upgrade", 126], ["upgrade", 123], ["upgrade", 124], ["upgrade", 125]]],
                    ["row", [["upgrade", 131], ["upgrade", 132], ["upgrade", 136], ["upgrade", 133], ["upgrade", 134], ["upgrade", 135]]],
                    ["row", [["upgrade", 141], ["upgrade", 142], ["upgrade", 146], ["upgrade", 143], ["upgrade", 144], ["upgrade", 145]]],
                    ["row", [["upgrade", 151], ["upgrade", 152], ["upgrade", 156], ["upgrade", 153], ["upgrade", 154], ["upgrade", 155]]],
                    ["row", [["upgrade", 161], ["upgrade", 162], ["upgrade", 166], ["upgrade", 163], ["upgrade", 164], ["upgrade", 165]]],
                    ["blank", "25px"],
                    ["style-column", [
                        ["style-column", [
                            ["raw-html", "Domain Expander", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                            ["raw-html", () => {return "Current matter cap: " + formatWhole(player.tad.domainCap)}, {color: "white", fontSize: "20px", fontFamily: "monospace"}],
                        ], {width: "500px", height: "60px", background: "#2b2c4b", border: "3px solid black", borderRadius: "15px 15px 0 0", marginBottom: "-3px"}],
                        ["left-row", [
                            ["clickable", 3],
                            ["style-row", [], {width: "3px", height: "50px", background: "black"}],
                            ["clickable", 4],
                            ["style-row", [], {width: "3px", height: "50px", background: "black"}],
                            ["clickable", 5],
                            ["style-row", [], {width: "3px", height: "50px", background: "black"}],
                            ["clickable", 9],
                            ["style-row", [], {width: "3px", height: "50px", background: "black"}],
                            ["clickable", 6],
                            ["style-row", [], {width: "3px", height: "50px", background: "black"}],
                            ["clickable", 7],
                            ["style-row", [], {width: "3px", height: "50px", background: "black"}],
                            ["clickable", 8],
                        ], {width: "500px", height: "50px", background: "#484a7d", border: "3px solid black"}],
                        ["style-column", [
                            ["raw-html", "Domain is reset on cap change.", {color: "white", fontSize: "20px", fontFamily: "monospace"}],
                        ], {width: "500px", height: "40px", background: "#2b2c4b", border: "3px solid black", borderRadius: "0 0 15px 15px", marginTop: "-3px"}],
                    ], () => {return hasUpgrade("tad", 115) ? {}: {display: "none !important"}}],
                ]
            },
            "Alternative Infinities": {
                buttonStyle() { return { color: "black", borderColor: "#3b90fd", borderRadius: "5px" }},
                unlocked() { return hasUpgrade("tad", 135) },
                content: [
                    ["blank", "10px"],
                    ["raw-html", () => {return "You have " + formatSimple(player.in.infinities, 1) + " infinities"}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                    ["raw-html", () => {return "You have " + formatSimple(player.tad.infinitum, 1) + " infinitum"}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                    ["blank", "7px"],
                    ["style-row", [
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.broken.amount) + "<br>Broken Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.broken.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.broken.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #515709"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.broken.effect1, 2) + " Matter."}, true, "black", () => {return player.tad.altInfinities.broken.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #515709"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.broken.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #515709"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.broken.effect2, 2) + " T1 Alt-Infinities."}, true, "black", () => {return player.tad.altInfinities.broken.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #515709"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.broken.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #515709"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "<small>Auto-activate the first 4 rocket fuel abilities.</small>"}, true, "black", () => {return player.tad.altInfinities.broken.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#6c740c", borderTop: "3px solid #515709", borderBottom: "3px solid #515709"}],
                            ["style-column", [
                                ["clickable", 101],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#889110", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.shattered.amount) + "<br>Shattered Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.shattered.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.shattered.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #45600a"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "/" + formatSimple(player.tad.altInfinities.shattered.effect1, 2) + " Accumulator Cost Scaling."}, true, "black", () => {return player.tad.altInfinities.shattered.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #45600a"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.shattered.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #45600a"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.shattered.effect2, 2) + " Infinities."}, true, "black", () => {return player.tad.altInfinities.shattered.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #45600a"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.shattered.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #45600a"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "<small>Auto-buy dice buyables.</small>"}, true, "black", () => {return player.tad.altInfinities.shattered.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#5c800e", borderTop: "3px solid #45600a", borderBottom: "3px solid #45600a"}],
                            ["style-column", [
                                ["clickable", 102],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#73A112", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.fragmented.amount) + "<br>Fragmented Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.fragmented.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.fragmented.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #265314"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "/" + formatSimple(player.tad.altInfinities.fragmented.effect1, 2) + " Compression Cost."}, true, "black", () => {return player.tad.altInfinities.fragmented.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #265314"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.fragmented.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #265314"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.fragmented.effect2, 2) + " Infinitum."}, true, "black", () => {return player.tad.altInfinities.fragmented.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #265314"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.fragmented.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #265314"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "<small>Produce +100% infinities<br>per second.</small>"}, true, "black", () => {return player.tad.altInfinities.fragmented.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#336f1b", borderTop: "3px solid #265314", borderBottom: "3px solid #265314"}],
                            ["style-column", [
                                ["clickable", 103],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#408b22", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                    ], {width: "800px", height: "290px", background: "#094242", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "20px"}],
                    ["style-row", [], {width: "15px", height: "15px", background: "#052727"}],
                    ["style-row", [["clickable", 201]], {width: "310px", height: "60px", background: "#094242", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "20px"}],
                    ["style-row", [], () => {return hasUpgrade("bi", 16) ? {width: "15px", height: "15px", background: "#052727"} : {display: "none !important"}}],
                    ["style-row", [
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.corrupted.amount) + "<br>Corrupted Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.corrupted.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.corrupted.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #570951"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.corrupted.effect1, 2) + " Amplifier Base."}, true, "black", () => {return player.tad.altInfinities.corrupted.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #570951"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.corrupted.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #570951"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.corrupted.effect2, 2) + " All OTF Mastery Points."}, true, "black", () => {return player.tad.altInfinities.corrupted.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #570951"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.corrupted.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #570951"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "Unlock Magnification Layer."}, true, "black", () => {return player.tad.altInfinities.corrupted.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#740c6c", borderTop: "3px solid #570951", borderBottom: "3px solid #570951"}],
                            ["style-column", [
                                ["clickable", 104],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#911088", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.disfigured.amount) + "<br>Disfigured Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.disfigured.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.disfigured.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #600a45"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.disfigured.effect1, 2) + " Compressor Effect Base."}, true, "black", () => {return player.tad.altInfinities.disfigured.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #600a45"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.disfigured.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #600a45"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.disfigured.effect2, 2) + " Infinity Points."}, true, "black", () => {return player.tad.altInfinities.disfigured.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #600a45"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.disfigured.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #600a45"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "Unlock Optimization Layer."}, true, "black", () => {return player.tad.altInfinities.disfigured.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#800e5c", borderTop: "3px solid #600a45", borderBottom: "3px solid #600a45"}],
                            ["style-column", [
                                ["clickable", 105],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#A11273", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.distorted.amount) + "<br>Distorted Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.distorted.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.distorted.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #531426"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.distorted.effect1, 2) + " T2 Alt-Infinities."}, true, "black", () => {return player.tad.altInfinities.distorted.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #531426"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.distorted.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #531426"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.distorted.effect2, 2) + " Negative Infinity Points."}, true, "black", () => {return player.tad.altInfinities.distorted.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #531426"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.distorted.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #531426"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "Unlock Simplification Layer"}, true, "black", () => {return player.tad.altInfinities.distorted.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#6f1b33", borderTop: "3px solid #531426", borderBottom: "3px solid #531426"}],
                            ["style-column", [
                                ["clickable", 106],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#8B2240", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                    ], () => {return hasUpgrade("bi", 16) ? {width: "800px", height: "290px", background: "#094242", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "20px"} : {display: "none !important"}}],
                    ["style-row", [], () => {return hasUpgrade("bi", 16) ? {width: "15px", height: "15px", background: "#052727"} : {display: "none !important"}}],
                    ["style-row", [["clickable", 202]], () => {return hasUpgrade("bi", 16) ? {width: "385px", height: "60px", background: "#094242", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "20px"} : {display: "none !important"}}],
                    ["style-row", [], () => {return player.al.cocoonLevel >= 5 ? {width: "15px", height: "15px", background: "#052727"} : {display: "none !important"}}],
                    ["style-row", [
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.infected.amount) + "<br>Infected Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.infected.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.infected.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #095157"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "/" + formatSimple(player.tad.altInfinities.infected.effect1, 2) + " Magnification Req."}, true, "black", () => {return player.tad.altInfinities.infected.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px", lineHeight: "1"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #095157"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.infected.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #095157"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "^" + format(player.tad.altInfinities.infected.effect2, 3) + " Infinities."}, true, "black", () => {return player.tad.altInfinities.infected.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #095157"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.infected.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #095157"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "<small>Massively improve T2 Alt-Infinity 2nd Effects.</small>"}, true, "black", () => {return player.tad.altInfinities.infected.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#0c6c74", borderTop: "3px solid #095157", borderBottom: "3px solid #095157"}],
                            ["style-column", [
                                ["clickable", 107],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#108891", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                        ["style-column", [
                            ["style-column", [
                                ["raw-html", () => {return "You have " + formatSimple(player.tad.altInfinities.infested.amount) + "<br>Infested Infinities"}, {color: "rgba(0,0,0,0.8)", fontSize: "16px", fontFamily: "monospace"}],
                                ["raw-html", () => {return hasUpgrade("tad", 142) ? "(Highest: " + formatSimple(player.tad.altInfinities.infested.highest) + ")" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "12px", fontFamily: "monospace"}],
                            ], {width: "250px", height: "60px", borderRadius: "10px 10px 0 0"}],
                            ["style-column", [
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "1"}, true, "black", () => {return player.tad.altInfinities.infested.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #21315a"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "/" + formatSimple(player.tad.altInfinities.infested.effect1, 2) + " 1st Simplifier Cooldown."}, true, "black", () => {return player.tad.altInfinities.infested.milestone.gte(1)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #21315a"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "10"}, true, "black", () => {return player.tad.altInfinities.infested.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #21315a"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "x" + formatSimple(player.tad.altInfinities.infested.effect2, 2) + " All Alt-Infinities."}, true, "black", () => {return player.tad.altInfinities.infested.milestone.gte(2)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px", borderBottom: "3px solid #21315a"}],
                                ["style-row", [
                                    ["style-row", [
                                        ["color-text", [() => {return "100"}, true, "black", () => {return player.tad.altInfinities.infested.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "40px", height: "40px", borderRight: "3px solid #21315a"}],
                                    ["style-row", [
                                        ["color-text", [() => {return "Unlock Alteration Layer"}, true, "black", () => {return player.tad.altInfinities.infested.milestone.gte(3)}, "rgba(0,0,0,0.5)"]],
                                    ], {width: "207px", height: "40px"}],
                                ], {width: "250px", height: "40px"}],
                            ], {width: "250px", height: "126px", background: "#2c4278", borderTop: "3px solid #21315a", borderBottom: "3px solid #21315a"}],
                            ["style-column", [
                                ["clickable", 108],
                            ], {width: "250px", height: "80px"}],
                        ], {width: "250px", height: "272px", background: "#385396", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "15px", margin: "3px"}],
                    ], () => {return player.al.cocoonLevel >= 5 ? {width: "535px", height: "290px", background: "#094242", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "20px"} : {display: "none !important"}}],
                    ["style-row", [], () => {return player.al.cocoonLevel >= 5 ? {width: "15px", height: "15px", background: "#052727"} : {display: "none !important"}}],
                    ["style-row", [["clickable", 203]], () => {return player.al.cocoonLevel >= 5 ? {width: "310px", height: "60px", background: "#094242", border: "5px solid rgba(0,0,0,0.4)", borderRadius: "20px"} : {display: "none !important"}}],
                ]
            },
            "Perks": {
                buttonStyle() { return { color: "black", borderColor: "#008080", borderRadius: "5px" } },
                unlocked() { return player.in.unlockedBreak },
                content: [
                    ["blank", "25px"],
                    ["style-column", [
                        ["raw-html", "Perks for defeating Tav", {color: "rgba(0,0,0,0.7)", fontSize: "24px", fontFamily: "monospace"}],
                    ], {width: "800px", border: "3px solid #008080", backgroundImage: "linear-gradient(45deg, #31aeb0 0%, #b2d8d8 100%)", borderBottom: "5px", paddingTop: "5px", paddingBottom: "5px", borderRadius: "15px 15px 0px 0px"}],
                    ["style-column", [
                        ["raw-html", "<u>Unlocks</u>", {color: "rgba(0,0,0,0.7)", fontSize: "20px", fontFamily: "monospace"}],
                        ["raw-html", "Break Infinity OTF.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "Break Infinity layer.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "New checkback evolutions.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "New infinity milestones.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "A new origin upgrade.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "<u>Buffs</u>", {color: "rgba(0,0,0,0.7)", fontSize: "20px", fontFamily: "monospace"}],
                        ["raw-html", () => {return "x1.5 Dice Points, Rocket Fuel, and " + player.h.stageName[0] + " Points."}, {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "x1.25 Infinities, IP, and NIP.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "x1.2 Checkback XP.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "/1.1 Crate Button Cooldowns.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                        ["raw-html", "+0.1 Evolution Shard Chance.", {color: "rgba(0,0,0,0.7)", fontSize: "18px", fontFamily: "monospace"}],
                    ], {width: "800px", border: "3px solid #008080", backgroundImage: "linear-gradient(45deg, #31aeb0 0%, #b2d8d8 100%)", paddingTop: "5px", paddingBottom: "5px", borderRadius: "0px 0px 15px 15px"}]
                ]
            },
        },
        Domain: {
            "Accumulation": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["row", [["clickable", 21], ["clickable", 22], ["clickable", 25]]],
                    ["blank", "10px"],
                    ["row", [["buyable", 11], ["buyable", 12], ["buyable", 13], ["buyable", 14], ["buyable", 15]]],
                    ["row", [["buyable", 21], ["buyable", 22], ["buyable", 23], ["buyable", 24], ["buyable", 25]]],
                    ["row", [["buyable", 31], ["buyable", 32], ["buyable", 33], ["buyable", 34], ["buyable", 35]]],
                    ["row", [["buyable", 41], ["buyable", 42], ["buyable", 43], ["buyable", 44], ["buyable", 45]]],
                ]
            },
            "Amplification": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["style-column", [
                        ["raw-html", () => {return "Amplification boosts matter by x" + formatSimple(player.tad.amplificationBoost, 2)}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                    ], {width: "600px", height: "50px", background: "#b0ccad", border: "3px solid #446b3f", borderRadius: "20px"}],
                    ["blank", "15px"],
                    ["row", [["rounded-ex-buyable", 301], ["rounded-ex-buyable", 302], ["rounded-ex-buyable", 303]]],
                    ["row", [["rounded-ex-buyable", 304], ["rounded-ex-buyable", 305], ["rounded-ex-buyable", 306]]],
                    ["style-row", [
                        ["rounded-ex-buyable", 307], ["rounded-ex-buyable", 308], ["rounded-ex-buyable", 309]
                    ], () => {return hasUpgrade("depth1", 103) ? {marginTop: "10px"} : {display: "none !important"}}],
                ]
            },
            "Compression": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["row", [
                        ["raw-html", () => {return player.tad.compression.neq(1) ? "You are at <h3>" + formatWhole(player.tad.compression) + "</h3> compressions." : "You are at <h3>" + formatWhole(player.tad.compression) + "</h3> compression." }, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
                        ["raw-html", () => {return "(+" + formatWhole(player.tad.compressionGain) + ")"}, () => {
                            let look = {color: "black", fontSize: "24px", fontFamily: "monospace", marginLeft: "10px"}
                            player.tad.compressionGain.gt(0) ? look.color = "black" : look.color = "#666"
                            return look
                        }],
                    ]],
                    ["blank", "10px"],
                    ["clickable", 11],
                    ["blank", "10px"],
                    ["row", [["clickable", 23], ["clickable", 24]]],
                    ["blank", "10px"],
                    ["clickable", 12],
                    ["blank", "10px"],
                    ["row", [["buyable", 101], ["buyable", 102], ["buyable", 103]]],
                    ["row", [["buyable", 105], ["buyable", 106], ["buyable", 104]]],
                ]
            },
            "Simplification": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["raw-html", () => {return player.tad.simplification.neq(1) ? "You have <h3>" + formatWhole(player.tad.simplification) + "</h3> simplifications." : "You have <h3>" + formatWhole(player.tad.simplification) + "</h3> simplification." }, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
                    ["raw-html", () => {return "Your simplifications reduce compression requirement by /" + formatWhole(player.tad.simplificationEffect)}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                    ["blank", "20px"],
                    ["style-row", [
                        ["top-column", [
                            ["style-column", [
                                ["raw-html", () => {return getBuyableAmount("tad", 401).gt(0) ? "<h3>1st Simplifier</h3><hr style='border:1px solid #44322d'>Gives +" + formatSimple(player.tad.simplifiers[0].effect) + " Simplifications" : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "14px", fontFamily: "monospace"}],
                            ], () => {return getBuyableAmount("tad", 401).gt(0) ? {width: "250px", height: "60px", lineHeight: "1", borderBottom: "4px solid #44322d"} : {width: "250px", height: "20px", borderBottom: "4px solid #44322d"}}],
                            ["bar", "simplifier1"],
                            ["ex-buyable", 401],
                            ["style-row", [], {width: "250px", height: "20px", borderTop: "3px solid #44322d"}],
                        ], {width: "250px", background: "#88655B", border: "4px solid #44322d", borderRadius: "20px", margin: "5px"}],
                        ["top-column", [
                            ["style-column", [
                                ["raw-html", () => {return getBuyableAmount("tad", 402).gt(0) ? "<h3>2nd Simplifier</h3><hr style='border:1px solid #44322d'>Reduces 1st Simplifier cooldown by /" + formatSimple(player.tad.simplifiers[1].effect) : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "14px", fontFamily: "monospace"}],
                            ], () => {return getBuyableAmount("tad", 402).gt(0) ? {width: "250px", height: "60px", lineHeight: "1", borderBottom: "4px solid #44322d"} : {width: "250px", height: "20px", borderBottom: "4px solid #44322d"}}],
                            ["bar", "simplifier2"],
                            ["ex-buyable", 402],
                            ["style-row", [], {width: "250px", height: "20px", borderTop: "3px solid #44322d"}],
                        ], {width: "250px", background: "#88655B", border: "4px solid #44322d", borderRadius: "20px", margin: "5px"}],
                        ["top-column", [
                            ["style-column", [
                                ["raw-html", () => {return getBuyableAmount("tad", 403).gt(0) ? "<h3>3rd Simplifier</h3><hr style='border:1px solid #44322d'>Reduces 2nd Simplifier cooldown by /" + formatSimple(player.tad.simplifiers[2].effect) : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "14px", fontFamily: "monospace"}],
                            ], () => {return getBuyableAmount("tad", 403).gt(0) ? {width: "250px", height: "60px", lineHeight: "1", borderBottom: "4px solid #44322d"} : {width: "250px", height: "20px", borderBottom: "4px solid #44322d"}}],
                            ["bar", "simplifier3"],
                            ["ex-buyable", 403],
                            ["style-row", [], {width: "250px", height: "20px", borderTop: "3px solid #44322d"}],
                        ], {width: "250px", background: "#88655B", border: "4px solid #44322d", borderRadius: "20px", margin: "5px"}],
                        ["top-column", [
                            ["style-column", [
                                ["raw-html", () => {return getBuyableAmount("tad", 404).gt(0) ? "<h3>4th Simplifier</h3><hr style='border:1px solid #44322d'>Reduces 3rd Simplifier cooldown by /" + formatSimple(player.tad.simplifiers[3].effect) : ""}, {color: "rgba(0,0,0,0.8)", fontSize: "14px", fontFamily: "monospace"}],
                            ], () => {return getBuyableAmount("tad", 404).gt(0) ? {width: "250px", height: "60px", lineHeight: "1", borderBottom: "4px solid #44322d"} : {width: "250px", height: "20px", borderBottom: "4px solid #44322d"}}],
                            ["bar", "simplifier4"],
                            ["ex-buyable", 404],
                            ["style-row", [], {width: "250px", height: "20px", borderTop: "3px solid #44322d"}],
                        ], {width: "250px", background: "#88655B", border: "4px solid #44322d", borderRadius: "20px", margin: "5px"}],
                    ], {maxWidth: "550px"}],
                ]
            },
            "Magnification": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["row", [
                        ["raw-html", () => {return player.tad.magnification.neq(1) ? "You are at <h3>" + formatWhole(player.tad.magnification) + "</h3> magnifications." : "You are at <h3>" + formatWhole(player.tad.magnification) + "</h3> magnification." }, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
                        ["raw-html", () => {return "(+" + formatWhole(player.tad.magnificationGain) + ")"}, () => {
                            let look = {color: "black", fontSize: "24px", fontFamily: "monospace", marginLeft: "10px"}
                            player.tad.magnificationGain.gt(0) ? look.color = "black" : look.color = "#666"
                            return look
                        }],
                    ]],
                    ["blank", "10px"],
                    ["clickable", 31],
                    ["blank", "25px"],
                    ["milestone", 1],
                    ["milestone", 2],
                    ["milestone", 3],
                    ["milestone", 4],
                    ["milestone", 5],
                    ["milestone", 6],
                    ["milestone", 7],
                ]
            },
            "Alteration": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["row", [
                        ["raw-html", () => {return player.tad.alteration.neq(1) ? "You have <h3>" + formatSimple(player.tad.alteration) + "</h3> alterations." : "You have <h3>" + formatSimple(player.tad.alteration) + "</h3> alteration." }, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
                        ["raw-html", () => {return "(+" + formatSimple(player.tad.alterationGain) + ")"}, () => {
                            let look = {color: "black", fontSize: "24px", fontFamily: "monospace", marginLeft: "10px"}
                            player.tad.simplification.gte(250) ? look.color = "black" : look.color = "#666"
                            return look
                        }],
                        ["raw-html", () => {return player.tad.simplification.gte(1000) ? "<span style='margin-left:10px'>[SOFTCAPPED]</span>" : ""}, {color: "red", fontSize: "20px", fontFamily: "monospace"}],
                    ]],
                    ["raw-html", () => {return hasUpgrade("tad", 166) ? "Reduces simplifier cooldowns by /" + formatSimple(player.tad.alterationEffect, 2) + "." : "Reduces 1st simplifier cooldown by /" + formatSimple(player.tad.alterationEffect, 2) + "."}, {fontSize: "20px", color: "black", fontFamily: "monospace"}],
                    ["blank", "10px"],
                    ["clickable", 61],
                    ["blank", "10px"],
                    ["style-row", [
                        ["rounded-ex-buyable", 501], ["rounded-ex-buyable", 502], ["rounded-ex-buyable", 503],
                        ["rounded-ex-buyable", 504], ["rounded-ex-buyable", 505], ["rounded-ex-buyable", 506],
                    ], {maxWidth: "700px"}],
                ],
            },
            "Exponentiation": {
                buttonStyle() {return {color: "black", borderRadius: "5px"}},
                unlocked() {return true},
                content: [
                    ["row", [
                        ["raw-html", () => {return player.tad.magnification.neq(1) ? "You are at <h3>" + formatWhole(player.tad.exponentiate) + "</h3> exponentiations." : "You are at <h3>" + formatWhole(player.tad.exponentiate) + "</h3> exponentiation." }, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
                        ["raw-html", () => {return "(+" + formatWhole(player.tad.exponentiateGain) + ")"}, () => {
                            let look = {color: "black", fontSize: "24px", fontFamily: "monospace", marginLeft: "10px"}
                            player.tad.exponentiateGain.gt(0) ? look.color = "black" : look.color = "#666"
                            return look
                        }],
                    ]],
                    ["raw-html", () => {return "Total exponentiations boost matter by ^" + formatSimple(player.tad.exponentiateEffect, 3)}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                    ["blank", "10px"],
                    ["clickable", 41],
                    ["blank", "10px"],
                    ["clickable", 42],
                    ["blank", "10px"],
                    ["row", [
                        ["upgrade", 1], ["upgrade", 2], ["upgrade", 3], ["upgrade", 4], ["upgrade", 5], ["upgrade", 6],
                    ]],
                ],
            },
            "Stabilization": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true },
                content: [
                    ["raw-html", () => { return "You have <h3>" + formatWhole(player.in.infinityPoints) + "</h3> infinity points." }, {color: "black", fontSize: "16px", fontFamily: "monospace"}],
                    ["raw-html", () => { return "You have <h3>" + formatWhole(player.ta.negativeInfinityPoints) + "</h3> negative infinity points." }, {color: "black", fontSize: "16px", fontFamily: "monospace"}],
                    ["raw-html", () => { return "You have <h3>" + formatWhole(player.s.singularityPoints) + "</h3> singularity points."}, {color: "black", fontSize: "16px", fontFamily: "monospace"}],
                    ["blank", "25px"],
                    ["row", [["clickable", 26], ["clickable", 27]]],
                    ["blank", "10px"],
                    ["row", [["buyable", 201], ["buyable", 202], ["buyable", 203]]],
                    ["row", [["buyable", 211], ["buyable", 212], ["buyable", 213]]],
                    ["row", [["buyable", 221], ["buyable", 222], ["buyable", 223]]],
                    ["blank", "25px"],
                    ["raw-html", "Stabilization content is kept on all resets", {color: "black", fontSize: "20px", fontFamily: "monospace"}],
                ]
            },
            "Optimization": {
                buttonStyle() { return { color: "black", borderRadius: "5px" }},
                unlocked() { return true }, //a75553
                content: [
                    ["raw-html", () => {return "You have " + formatSimple(player.tad.infinitum, 1) + " infinitum"}, {color: "black", fontSize: "16px", fontFamily: "monospace"}],
                    ["raw-html", () => {return player.tad.optimization.neq(1) ? "You are at <h3>" + formatWhole(player.tad.optimization) + "</h3> optimizations." : "You are at <h3>" + formatWhole(player.tad.optimization) + "</h3> optimization." }, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
                    ["blank", "10px"],
                    ["clickable", 51],
                    ["blank", "25px"],
                    ["top-column", [
                        ["row", [
                            ["style-column", [
                                ["style-column", [
                                    ["raw-html", "Accumulator Autobuyer", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], {width: "250px", height: "40px", borderBottom: "4px solid #532a29"}],
                                ["bar", "autoAccumulator"],
                                ["clickable", 1001],
                                ["style-row", [], {width: "250px", height: "3px", background: "#532a29"}],
                                ["ex-buyable", 1001],
                            ], () => {return player.tad.optimization.gte(1) ? {width: "250px", height: "250px", background: "#a75553", border: "4px solid #532a29"} : {display: "none !important"}}],
                            ["top-column", [
                                ["style-column", [
                                    ["style-column", [
                                        ["raw-html", "Automatically<br>Domain Collapse", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                    ], {width: "250px", height: "46px", borderBottom: "4px solid #532a29"}],
                                    ["clickable", 1002],
                                ], () => {return player.tad.optimization.gte(2) ? {width: "250px", height: "87px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                                ["blank", "6px"],
                                ["style-column", [
                                    ["raw-html", "Accumulators no longer spend matter", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], () => {return player.tad.optimization.gte(3) ? {width: "250px", height: "48px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                                ["blank", "6px"],
                                ["style-column", [
                                    ["style-column", [
                                        ["raw-html", "Automatically<br>Gain Compressions", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                    ], {width: "250px", height: "46px", borderBottom: "4px solid #532a29"}],
                                    ["clickable", 1003],
                                ], () => {return player.tad.optimization.gte(4) ? {width: "250px", height: "87px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                            ], () => {return player.tad.optimization.gte(2) ? {height: "258px"} : {}}],
                            ["style-column", [
                                ["style-column", [
                                    ["raw-html", "Amplifier Autobuyer", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], {width: "250px", height: "40px", borderBottom: "4px solid #532a29"}],
                                ["bar", "autoAmplifier"],
                                ["clickable", 1004],
                                ["style-row", [], {width: "250px", height: "3px", background: "#532a29"}],
                                ["ex-buyable", 1002],
                            ], () => {return player.tad.optimization.gte(5) ? {width: "250px", height: "250px", background: "#a75553", border: "4px solid #532a29", marginLeft: "10px"} : {display: "none !important"}}],
                        ]],
                        ["style-row", [
                            ["style-column", [
                                ["style-column", [
                                    ["raw-html", "T1 Infinity Automation", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], {width: "250px", height: "33px", borderBottom: "4px solid #532a29"}],
                                ["ex-buyable", 1003],
                                ["style-row", [], {width: "250px", height: "3px", background: "#532a29"}],
                                ["ex-buyable", 1004],
                            ], () => {return player.tad.optimization.gte(6) ? {width: "250px", height: "250px", background: "#a75553", border: "4px solid #532a29"} : {display: "none !important"}}],
                            ["top-column", [
                                ["style-column", [
                                    ["raw-html", "Amplifiers no longer spend matter", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], () => {return player.tad.optimization.gte(7) ? {width: "250px", height: "50px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                                ["blank", "6px"],
                                ["top-column", [
                                    ["style-column", [
                                        ["raw-html", "Automatically<br>Buy Compressors", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                    ], {width: "250px", height: "46px", borderBottom: "4px solid #532a29"}],
                                    ["clickable", 1010],
                                    ["style-row", [
                                        ["clickable", 1011], ["clickable", 1012], ["clickable", 1013],
                                        ["clickable", 1014], ["clickable", 1015], ["clickable", 1016],
                                    ], {width: "250px", height: "80px", borderTop: "4px solid #532a29", borderBottom: "4px solid #532a29"}]
                                ], () => {return player.tad.optimization.gte(8) ? {width: "250px", height: "186px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                            ], () => {return player.tad.optimization.gte(7) ? {height: "258px"} : {}}],
                            ["top-column", [
                                ["style-column", [
                                    ["style-column", [
                                        ["raw-html", "Automatically Magnify", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                    ], {width: "250px", height: "36px", borderBottom: "4px solid #532a29"}],
                                    ["clickable", 1005],
                                    ["style-row", [], {width: "250px", height: "4px", background: "#532a29"}],
                                    ["clickable", 1006],
                                ], () => {return player.tad.optimization.gte(9) ? {width: "250px", height: "118px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                                ["blank", "6px"],
                                ["style-column", [
                                    ["style-column", [
                                        ["raw-html", "Automatically<br>Expand Domain", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                    ], {width: "250px", height: "36px", lineHeight: "1", borderBottom: "4px solid #532a29"}],
                                    ["clickable", 1020],
                                    ["style-row", [
                                        ["clickable", 1021], ["clickable", 1022], ["clickable", 1023],
                                    ], {width: "250px", height: "37px", borderTop: "4px solid #532a29"}],
                                ], () => {return player.tad.optimization.gte(10) ? {width: "250px", height: "118px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                            ], () => {return player.tad.optimization.gte(9) ? {height: "258px"} : {}}],
                        ], () => {return player.tad.optimization.gte(6) ? {marginTop: "10px"} : {}}],
                        ["style-row", [
                            ["style-column", [
                                ["style-column", [
                                    ["raw-html", "T2 Infinity Automation", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], {width: "250px", height: "33px", borderBottom: "4px solid #532a29"}],
                                ["ex-buyable", 1005],
                                ["style-row", [], {width: "250px", height: "3px", background: "#532a29"}],
                                ["ex-buyable", 1006],
                            ], () => {return player.tad.optimization.gte(11) ? {width: "250px", height: "250px", background: "#a75553", border: "4px solid #532a29"} : {display: "none !important"}}],
                            ["style-column", [
                                ["style-column", [
                                    ["raw-html", "Simplifier Autobuyer", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], {width: "250px", height: "40px", borderBottom: "4px solid #532a29"}],
                                ["bar", "autoSimplifier"],
                                ["clickable", 1007],
                                ["style-row", [], {width: "250px", height: "3px", background: "#532a29"}],
                                ["ex-buyable", 1007],
                            ], () => {return player.tad.optimization.gte(12) ? {width: "250px", height: "250px", background: "#a75553", border: "4px solid #532a29", marginLeft: "10px"} : {display: "none !important"}}],
                            ["top-column", [
                                ["style-column", [
                                    ["style-column", [
                                        ["raw-html", "Automatically<br>Optimize", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                    ], {width: "250px", height: "46px", borderBottom: "4px solid #532a29"}],
                                    ["clickable", 1008],
                                ], () => {return player.tad.optimization.gte(13) ? {width: "250px", height: "87px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                                ["blank", "6px"],
                                ["style-column", [
                                    ["raw-html", "Simplifiers no longer spend matter", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                ], () => {return player.tad.optimization.gte(14) ? {width: "250px", height: "48px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                                ["blank", "6px"],
                                ["style-column", [
                                    ["style-column", [
                                        ["raw-html", "Keep magnification<br>milestones on resets", {color: "rgba(0,0,0,0.8)", fontSize: "18px", fontFamily: "monospace"}],
                                    ], {width: "250px", height: "46px", borderBottom: "4px solid #532a29"}],
                                    ["clickable", 1009],
                                ], () => {return player.tad.optimization.gte(15) ? {width: "250px", height: "87px", background: "#a75553", border: "4px solid #532a29", borderRadius: "20px", marginLeft: "10px"} : {display: "none !important"}}],
                            ], () => {return player.tad.optimization.gte(13) ? {height: "258px"} : {}}],
                        ], () => {return player.tad.optimization.gte(11) ? {marginTop: "10px"} : {}}],
                    ], {background: "#c18886", border: "3px solid #532a29", borderRadius: "20px", padding: "10px"}],
                    // Constant T3 infinity gain
                ]
            },
        },
    },
    tabFormat: [
        ["tooltip-row", [
            ["raw-html", () => {return "You have " + formatSimple(player.tad.matter) + " matter"}, {color: "black", fontSize: "24px", fontFamily: "monospace"}],
            ["raw-html", () => {return "(+" + formatSimple(player.tad.matterGain) + "/s)"}, () => {
                look = {color: "black", fontSize: "20px", fontFamily: "monospace", marginLeft: "10px"}
                player.tad.matterGain.gt(0) ? look.color = "black" : look.color = "#666"
                return look
            }],
            ["raw-html", () => {return "<div class='bottomTooltip'>Base Gain<hr><small>(+" + formatSimple(player.tad.matterBase) + "/s)</small></div>"}],
        ]],
        ["raw-html", () => {return player.tad.matterGain.gte(1.79e308) ? "Matter Limiter: Gain past 1.79e308 is raised by ^" + formatSimple(player.tad.matterSoftcap, 3) : ""}, {color: "red", fontSize: "20px", fontFamily: "monospace"}],
        ["tooltip-row", [
            ["raw-html", () => {return player.tad.matter.gte(player.tad.domainCap) ? "Domain limit reached." : "Domain collapses at " + formatWhole(player.tad.domainCap) + " matter."}, {color: "black", fontSize: "20px", fontFamily: "monospace"}],
            ["raw-html", () => {return player.tad.matterGain.gt(0) ? "<div class='bottomTooltip'>Time till collapse<hr><small>" + formatTime(player.tad.domainCap.sub(player.tad.matter).div(player.tad.matterGain)) + "</small></div>" : "<div class='bottomTooltip'>Time till collapse<hr><small>∞y ∞d ∞h ∞m ∞s</small></div>"}],
        ]],
        ["blank", "10px"],
        ["clickable", 2],
        ["microtabs", "Tabs", { 'border-width': '0px' }],
        ["blank", "25px"],
    ],
    layerShown() { return hasUpgrade("ta", 21) || hasMilestone("s", 19)},
    hotkeys: [
        {
            key: "[", 
            description: "Decrease Matter Cap",
            unlocked() {
                hasUpgrade(this.layer,15)
            },
            onPress() {
                clickClickable(this.layer, 3)
            },
        },
        {
            key: "]", 
            description: "Increase Matter Cap",
            unlocked() {
                hasUpgrade(this.layer,15)
            },
            onPress() {
                clickClickable(this.layer, 6)
            },
        }
	]
})
