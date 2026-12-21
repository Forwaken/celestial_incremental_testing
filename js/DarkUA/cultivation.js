addLayer("mcu", {
    name: "Cultivation", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "Cu", // This appears on the layer's node. Default is the id with the first letter capitalized
    universe: "DA",
    row: 1,
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,

        tickspeed: new Decimal(1),

        mantraSelected: [0, 0, 0, 0, 0],
        mantraEffects: {
            11: new Decimal(1),
            12: new Decimal(1),
            13: new Decimal(0),
            21: new Decimal(1),
            22: new Decimal(1),
            23: new Decimal(1),
            31: new Decimal(1),
            32: new Decimal(1),
            33: new Decimal(1),
            41: new Decimal(1),
            42: new Decimal(1),
            43: new Decimal(1),
        },
    }},
    automate() {
        for (let i = 11; i < buyableEffect("mse", "auto1").toNumber(); i++) {
            buyUpgrade("mcu", i)
        }
    },
    nodeStyle() {
        return {
            background: "radial-gradient(#eead0e, #cd950c, #b8860b)",
            backgroundOrigin: "border-box",
            borderColor: "#735307",
            color: "rgba(0,0,0,0.6)",
        };
    },
    tooltip: "Cultivation",
    branches: [],
    color: "#735307",
    update(delta) {
        let onepersec = new Decimal(1)

        player.mcu.tickspeed = new Decimal(1)
        if (player.mcu.mantraSelected[0] == 2) player.mcu.tickspeed = player.mcu.tickspeed.mul(player.mcu.mantraEffects[12])

        let mantraPower = new Decimal(1)
        mantraPower = mantraPower.mul(player.mcl.cleanseEffect)

        player.mcu.mantraEffects[11] = player.mse.ki.add(1).log(10).add(1).pow(mantraPower)
        player.mcu.mantraEffects[12] = player.mse.ki.add(1).log(10).pow(0.5).div(4).add(1).pow(mantraPower)
        player.mcu.mantraEffects[13] = player.mme.meridianTotal.pow(0.7).div(2).add(1).pow(mantraPower).sub(1)
        player.mcu.mantraEffects[21] = player.mci.flow.add(1).log(5).div(3).add(1).pow(mantraPower)
        player.mcu.mantraEffects[22] = player.mci.flow.add(1).log(5).add(1).pow(mantraPower)
        player.mcu.mantraEffects[23] = player.mci.flow.add(1).log(5).div(4).add(1).pow(mantraPower)
        player.mcu.mantraEffects[31] = player.mme.meridianTotal.pow(0.7).div(20).add(1).pow(mantraPower)
        player.mcu.mantraEffects[32] = player.mme.meridianTotal.pow(0.7).div(15).add(1).pow(mantraPower)
        player.mcu.mantraEffects[33] = player.mme.meridianTotal.pow(0.8).div(2).add(1).pow(mantraPower)
        player.mcu.mantraEffects[41] = player.mdb.inhalation.mul(player.mdb.exhalation).add(1).log(5).div(10).add(1).pow(mantraPower)
        player.mcu.mantraEffects[42] = player.mdb.inhalation.mul(player.mdb.exhalation).add(1).log(10).div(100).add(1).pow(mantraPower)
        player.mcu.mantraEffects[43] = player.mse.ki.add(1).log(5).add(1).pow(mantraPower)
    },
    clickables: {
        11: {
            title() { return "<h3>Mantra 1:1</h3><hr style='width:200px;border:1px solid white'>Boost Ki based on Ki<br>Currently: x" + formatSimple(player.mcu.mantraEffects[11]) },
            canClick() { return !hasUpgrade("mcu", 33) && player.mcu.mantraSelected[0] != 1},
            unlocked() { return true },
            onClick() {
                player.mcu.mantraSelected[0] = 1
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        12: {
            title() { return "<h3>Mantra 1:2</h3><hr style='width:200px;border:1px solid white'>Boost Dα Tickspeed based on Ki<br>Currently: x" + formatSimple(player.mcu.mantraEffects[12]) },
            canClick() { return player.mcu.mantraSelected[0] != 2},
            unlocked() { return true },
            onClick() {
                player.mcu.mantraSelected[0] = 2
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        13: {
            title() { return "<h3>Mantra 1:3</h3><hr style='width:200px;border:1px solid white'>Boost base Ki based on total meridian level magnitudes<br>Currently: +" + formatSimple(player.mcu.mantraEffects[13], 2) },
            canClick() { return player.mcu.mantraSelected[0] != 3},
            unlocked() { return hasUpgrade("mcu", 28) },
            onClick() {
                player.mcu.mantraSelected[0] = 3
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        21: {
            title() { return "<h3>Mantra 2:1</h3><hr style='width:200px;border:1px solid white'>Boost Circulation Speed based on Flow<br>Currently: x" + formatSimple(player.mcu.mantraEffects[21]) },
            canClick() { return !hasUpgrade("mcu", 33) && player.mcu.mantraSelected[1] != 1},
            unlocked() { return true },
            onClick() {
                player.mcu.mantraSelected[1] = 1
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        22: {
            title() { return "<h3>Mantra 2:2</h3><hr style='width:200px;border:1px solid white'>Boost Concentration cap based on Flow<br>Currently: +" + formatSimple(player.mcu.mantraEffects[22].sub(1)) },
            canClick() { return player.mcu.mantraSelected[1] != 2},
            unlocked() { return true },
            onClick() {
                player.mcu.mantraSelected[1] = 2
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        23: {
            title() { return "<h3>Mantra 2:3</h3><hr style='width:200px;border:1px solid white'><small>Boost Flow and Reduce Circ. Req. based on Flow, but half Concentration gain</small><br>Currently: x" + formatSimple(player.mcu.mantraEffects[23]) + ", /" + formatSimple(player.mcu.mantraEffects[23].pow(0.8)) },
            canClick() { return player.mcu.mantraSelected[1] != 3},
            unlocked() { return hasUpgrade("mcu", 28) },
            onClick() {
                player.mcu.mantraSelected[1] = 3
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        31: {
            title() { return "<h3>Mantra 3:1</h3><hr style='width:200px;border:1px solid white'>Reduce meridian req's based on total meridian level magnitudes<br>Currently: /" + formatSimple(player.mcu.mantraEffects[31], 2) },
            canClick() { return !hasUpgrade("mcu", 33) && player.mcu.mantraSelected[2] != 1},
            unlocked() { return hasUpgrade("mcu", 18) },
            onClick() {
                player.mcu.mantraSelected[2] = 1
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        32: {
            title() { return "<h3>Mantra 3:2</h3><hr style='width:200px;border:1px solid white'>Reduce miasma cap penalty based on total meridian level magnitudes<br>Currently: /" + formatSimple(player.mcu.mantraEffects[32], 2) },
            tooltip: "Miasma rounds to the nearest tenth",
            canClick() { return player.mcu.mantraSelected[2] != 2},
            unlocked() { return hasUpgrade("mcu", 18) },
            onClick() {
                player.mcu.mantraSelected[2] = 2
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        33: {
            title() { return "<h3>Mantra 3:3</h3><hr style='width:200px;border:1px solid white'>Reduce meridian ki req's based on total meridian level magnitudes<br>Currently: /" + formatSimple(player.mcu.mantraEffects[33]) },
            canClick() { return player.mcu.mantraSelected[2] != 3},
            unlocked() { return hasUpgrade("mcu", 18) && hasUpgrade("mcu", 28) },
            onClick() {
                player.mcu.mantraSelected[2] = 3
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        41: {
            title() { return "<h3>Mantra 4:1</h3><hr style='width:200px;border:1px solid white'>Boost breath currencies based on breath currencies<br>Currently: x" + formatSimple(player.mcu.mantraEffects[41], 2) },
            canClick() { return !hasUpgrade("mcu", 33) && player.mcu.mantraSelected[3] != 1},
            unlocked() { return hasUpgrade("mcu", 23) },
            onClick() {
                if (player.mcu.mantraSelected[3] == 3) {player.mdb.inhalation = new Decimal(0); player.mdb.exhalation = new Decimal(0)}
                player.mcu.mantraSelected[3] = 1
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        42: {
            title() { return "<h3>Mantra 4:2</h3><hr style='width:200px;border:1px solid white'>Reduce deep breathing decay based on breath currencies<br>Currently: -" + formatSimple(player.mcu.mantraEffects[42].sub(1).mul(100)) + "%" },
            canClick() { return player.mcu.mantraSelected[3] != 2},
            unlocked() { return hasUpgrade("mcu", 23) },
            onClick() {
                if (player.mcu.mantraSelected[3] == 3) {player.mdb.inhalation = new Decimal(0); player.mdb.exhalation = new Decimal(0)}
                player.mcu.mantraSelected[3] = 2
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
        43: {
            title() { return "<h3>Mantra 4:3</h3><hr style='width:200px;border:1px solid white'>Lock breath currencies at x" + formatSimple(player.mcu.mantraEffects[43]) + " currency gain<br>[Based on Ki]" },
            tooltip: "Unselecting Mantra 4:3 resets breath currencies",
            canClick() { return player.mcu.mantraSelected[3] != 3},
            unlocked() { return hasUpgrade("mcu", 23) && hasUpgrade("mcu", 28) },
            onClick() {
                let mantraMult = player.mcu.mantraSelected[3] == 1 ? player.mcu.mantraEffects[41] : 1
                if (player.mdb.inhalation.lt(player.mdb.inhalationGain.mul(player.mcu.mantraEffects[43]).div(mantraMult)) && player.mdb.exhalation.lt(player.mdb.exhalationGain.mul(player.mcu.mantraEffects[43]).div(mantraMult))) {
                    player.mcu.mantraSelected[3] = 3
                } else if (confirm("A breath currency is above the lock rate. Are you sure you want to lock breath currencies?")) {
                    player.mcu.mantraSelected[3] = 3
                }
            },
            style() {
                let look = {width: "225px", minHeight: "120px", borderRadius: "15px", color: "white", border: "3px solid #735307", margin: "5px"}
                !this.canClick() ? look.backgroundColor =  "#433004" : look.backgroundColor = "black"
                return look
            },
        },
    },
    upgrades: {
        11: {
            fullDisplay() {
                return "<h3>Circulating</h3><br>" +
                    "Unlocks Circulation<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +0.5 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(0.5);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        12: {
            fullDisplay() {
                return "<h3>Cultivating</h3><br>" +
                    "Boost ki gain by x" + formatSimple(buyableEffect("mse", "ki3").add(0.2), 2) + " per cultivation upgrade<br>" +
                    "Currently: x" + formatSimple(upgradeEffect(this.layer, this.id), 2) + "<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +0.5 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(10),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(0.5);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            effect() {return Decimal.pow(buyableEffect("mse", "ki3").add(0.2), player.mcu.upgrades.length)},
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        13: {
            fullDisplay() {
                return "<h3>Mantras</h3><br>" +
                    "Unlocks Mantras<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +1 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(50),
            onPurchase() {
                player.mse.miasma = player.mse.miasma.add(1)
                layers.mse.resetCheck()
                if (getBuyableAmount("mse", "auto2").gt(0)) {
                    player.mcu.mantraSelected[0] = 1
                    player.mcu.mantraSelected[1] = 1
                }
            },
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        14: {
            fullDisplay() {
                return "<h3>Concentrated Gains</h3><br>" +
                    "Boost circulation speed based on concentration<br>" + 
                    "Currently: x" + formatSimple(upgradeEffect(this.layer, this.id), 2) + "<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +1 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(200),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(1);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            effect() {return player.mci.concentrateBuff.div(30).mul(buyableEffect("mse", "ci7")).add(1)},
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        15: {
            fullDisplay() {
                return "<h3>Better Concentration</h3><br>" +
                    "Increase concentration cap by +10 and double concentration gain<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +2 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1000),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(2);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        16: {
            fullDisplay() {
                return "<h3>Meridians</h3><br>" +
                    "Unlocks Meridians<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +2 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(2500),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(2);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        17: {
            fullDisplay() {
                return "<h3>Flowing Pathways</h3><br>" +
                    "Increase flow gain based on total meridian level magnitudes<br>" +
                    "Currently: x" + formatSimple(upgradeEffect(this.layer, this.id), 2) + "<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +3 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(10000),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(3);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            effect() {return player.mme.meridianTotal.div(5).mul(buyableEffect("mse", "ci8")).add(1.5)},
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        18: {
            fullDisplay() {
                return "<h3>Meridian Mantras</h3><br>" +
                    "Unlock meridian mantras<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +3 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(100000),
            onPurchase() {
                player.mse.miasma = player.mse.miasma.add(3);layers.mse.resetCheck()
                if (getBuyableAmount("mse", "auto2").gt(0)) {
                    if (hasUpgrade("mcu", 33)) player.mcu.mantraSelected[2] = 2
                    else player.mcu.mantraSelected[2] = 1
                }
            },
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        19: {
            fullDisplay() {
                return "<h3>Improved Meridians</h3><br>" +
                    "Increase base meridian cap by +1<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +4 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e6),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(4);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        20: {
            fullDisplay() {
                return "<h3>Hot Veins</h3><br>" +
                    "Unlock meridian yang vessels<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +4 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e7),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(4);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        21: {
            fullDisplay() {
                return "<h3>Deep Breaths</h3><br>" +
                    "Unlock Deep Breathing<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +5 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e8),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(5);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        22: {
            fullDisplay() {
                return "<h3>Expanded Entryways</h3><br>" +
                    "Reduce meridian ki level requirements by /10<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +5 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e10),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(5);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        23: {
            fullDisplay() {
                return "<h3>Breathing Mantras</h3><br>" +
                    "Unlock deep breathing mantras<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +6 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e12),
            onPurchase() {
                player.mse.miasma = player.mse.miasma.add(6);layers.mse.resetCheck()
                if (getBuyableAmount("mse", "auto2").gt(0)) {
                    if (hasUpgrade("mcu", 33)) player.mcu.mantraSelected[3] = 2
                    else player.mcu.mantraSelected[3] = 1
                }
            },
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        24: {
            fullDisplay() {
                return "<h3>Deeper Breathing</h3><br>" +
                    "Reduce deep breathing decay by -10%<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +6 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e14),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(6);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        25: {
            fullDisplay() {
                return "<h3>Adequate Meridians</h3><br>" +
                    "Unlock a new meridian point<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +7 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e16),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(7);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        26: {
            fullDisplay() {
                return "<h3>Cleansing</h3><br>" +
                    "Unlock Cleansing<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +7 Miasma<br><small>[KEPT ON CLEANSING]</small>"
            },
            unlocked() { return true },
            cost: new Decimal(1e18),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(7);layers.mse.resetCheck();player.mcl.keptMiasma = player.mcl.keptMiasma.add(7)},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        27: {
            fullDisplay() {
                return "<h3>Harder Hara</h3><br>" +
                    "Boost Ki by +^1.005 per hara level<br>" +
                    "Currently: ^" + formatSimple(upgradeEffect(this.layer, this.id), 3) + "<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +8 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e21),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(8);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            effect() {return player.mme.meridian[0].level.div(200).add(1)},
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        28: {
            fullDisplay() {
                return "<h3>More Mantras</h3><br>" +
                    "Unlock a 3rd mantra for each type<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +8 Miasma<br><small>[KEPT ON CLEANSING]</small>"
            },
            unlocked() { return true },
            cost: new Decimal(1e24),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(8);layers.mse.resetCheck();player.mcl.keptMiasma = player.mcl.keptMiasma.add(8)},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        29: {
            fullDisplay() {
                return "<h3>Cleaner Cleansers</h3><br>" +
                    "Reduce the base of the cleaner cost scaling multiplier<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +9 Miasma<br><small>[KEPT ON CLEANSING]</small>"
            },
            unlocked() { return true },
            cost: new Decimal(1e27),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(9);layers.mse.resetCheck();player.mcl.keptMiasma = player.mcl.keptMiasma.add(9)},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        30: {
            fullDisplay() {
                return "<h3>Plentiful Points</h3><br>" +
                    "Unlock two new meridian points<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +9 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e30),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(9);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        31: {
            fullDisplay() {
                return "<h3>Breathing Techniques</h3><br>" +
                    "Unlock new deep breath buyables<br>[NOT IMPLEMENTED]<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +10 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e35),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(10);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        32: {
            fullDisplay() {
                return "<h3>Paradoxical Cleansing</h3><br>" +
                    "Increase cleanse gain based on miasma past 100<br>" +
                    "Currently: x" + formatSimple(upgradeEffect(this.layer, this.id), 2) + "<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +10 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e40),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(10);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            effect() {return player.mse.miasma.sub(100).max(0).div(50).add(1)},
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        33: {
            fullDisplay() {
                return "<h3>Multi-Mantra</h3><br>" +
                    "Always keep the first mantra in a set active<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +10 Miasma<br><small>[KEPT ON CLEANSING]</small>"
            },
            unlocked() { return true },
            cost: new Decimal(1e45),
            onPurchase() {
                player.mse.miasma = player.mse.miasma.add(10);layers.mse.resetCheck();player.mcl.keptMiasma = player.mcl.keptMiasma.add(10)
                for (let i = 0; i < player.mcu.mantraSelected.length; i++) {
                    if (player.mcu.mantraSelected[i] == 1) {
                        if (getBuyableAmount("mse", "auto2").gt(0)) player.mcu.mantraSelected[i] = 2
                        else player.mcu.mantraSelected[i] = 0
                    }
                }
            },
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        34: {
            fullDisplay() {
                return "<h3>Source Generation</h3><br>" +
                    "Generate +0.1%/s source/miasmic energy<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +10 Miasma<br><small>[KEPT ON CLEANSING]</small>"
            },
            unlocked() { return true },
            cost: new Decimal(1e50),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(10);layers.mse.resetCheck();player.mcl.keptMiasma = player.mcl.keptMiasma.add(10)},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
        35: {
            fullDisplay() {
                return "<h3>Opened Veins</h3><br>" +
                    "Unlock 2 more meridian vessels<br>[NOT IMPLEMENTED]<br><br>" +
                    "Cost: " + formatShortWhole(tmp[this.layer].upgrades[this.id].cost) + " Ki<br>" +
                    "Penalty: +10 Miasma"
            },
            unlocked() { return true },
            cost: new Decimal(1e55),
            onPurchase() {player.mse.miasma = player.mse.miasma.add(10);layers.mse.resetCheck()},
            currencyLocation() { return player.mse },
            currencyInternalName: "ki",
            style() {
                let look = {width: "130px", borderRadius: "15px", color: "white", border: "2px solid #735307", margin: "2px"}
                hasUpgrade(this.layer, this.id) ? look.backgroundColor = "#1a3b0f" : !canAffordUpgrade(this.layer, this.id) ? look.backgroundColor =  "#361e1e" : look.backgroundColor = "black"
                return look
            }
        },
    },
    microtabs: {
        stuff: {
            "Upgrades": {
                buttonStyle() { return { background: "#b8860b22", border: "2px solid #735307", borderRadius: "10px" } },
                unlocked() { return true },
                content: [
                    ["blank", "10px"],
                    ["style-column", [
                        ["raw-html", "Upgrades", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], {width: "680px", height: "40px", background: "#b8860b44", border: "3px solid #735307", borderRadius: "15px 15px 0 0", marginBottom: "-3px"}],
                    ["style-column", [
                        ["blank", "5px"],
                        ["style-row", [
                            ["upgrade", 11], ["upgrade", 12], ["upgrade", 13], ["upgrade", 14], ["upgrade", 15],
                            ["upgrade", 16], ["upgrade", 17], ["upgrade", 18], ["upgrade", 19], ["upgrade", 20],
                            ["upgrade", 21], ["upgrade", 22], ["upgrade", 23], ["upgrade", 24], ["upgrade", 25],
                            ["upgrade", 26], ["upgrade", 27], ["upgrade", 28], ["upgrade", 29], ["upgrade", 30],
                            ["upgrade", 31], ["upgrade", 32], ["upgrade", 33], ["upgrade", 34], ["upgrade", 35],
                        ], {maxWidth: "680px"}],
                        ["blank", "5px"],
                    ], {width: "680px", background: "#b8860b22", border: "3px solid #735307"}],
                    ["style-column", [], {width: "680px", height: "20px", background: "#b8860b44", border: "3px solid #735307", borderRadius: "0 0 15px 15px", marginTop: "-3px"}],
                ],
            },
            "Mantras": {
                buttonStyle() { return { background: "#b8860b22", border: "2px solid #735307", borderRadius: "10px" } },
                unlocked() { return hasUpgrade("mcu", 13) },
                content: [
                    ["blank", "10px"],
                    ["style-column", [
                        ["raw-html", "Mantras", {color: "white", fontSize: "24px", fontFamily: "monospace"}],
                    ], () =>{
                        let look = {width: "755px", height: "40px", background: "#b8860b44", border: "3px solid #735307", borderRadius: "15px 15px 0 0", marginBottom: "-3px"}
                        if (!hasUpgrade("mcu", 28)) look.width = "535px"
                        return look
                    }],
                    ["style-column", [
                        ["blank", "5px"],
                        ["style-row", [["clickable", 11], ["clickable", 12], ["clickable", 13]], () => {return hasUpgrade("mcu", 28) ? {width: "755px"} : {width: "535px"}}],
                        ["style-row", [["clickable", 21], ["clickable", 22], ["clickable", 23]], {borderTop: "3px solid #503a04"}],
                        ["style-row", [["clickable", 31], ["clickable", 32], ["clickable", 33]], () => {return hasUpgrade("mcu", 18) ? {borderTop: "3px solid #503a04"} : {display: "none !important"}}],
                        ["style-row", [["clickable", 41], ["clickable", 42], ["clickable", 43]], () => {return hasUpgrade("mcu", 23) ? {borderTop: "3px solid #503a04"} : {display: "none !important"}}],
                        ["blank", "5px"],
                    ], () => {
                        let look = {width: "755px", background: "#b8860b11", border: "3px solid #735307"}
                        if (!hasUpgrade("mcu", 28)) look.width = "535px"
                        return look
                    }],
                    ["style-column", [
                        ["raw-html", "You can activate one mantra from each row", {color: "white", fontSize: "16px", fontFamily: "monospace"}],
                        ["raw-html", "Swapping mantras does not reset anything", {color: "white", fontSize: "16px", fontFamily: "monospace"}],
                    ], () => {
                        let look = {width: "755px", height: "40px", background: "#b8860b44", border: "3px solid #735307", borderRadius: "0 0 15px 15px", marginTop: "-3px"}
                        if (!hasUpgrade("mcu", 28)) look.width = "535px"
                        return look
                    }],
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
        ["microtabs", "stuff", { 'border-width': '0px' }],
        ["blank", "25px"],
    ],
    layerShown() { return player.sma.inStarmetalChallenge },
    deactivated() { return !player.sma.inStarmetalChallenge},
});