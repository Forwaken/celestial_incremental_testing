//bulletHell(700, 500, 12, 500, 275)
//bulletHellBlue({"bulletRain": {bulletPerSec: 8, bulletRadius: 12, enemySpeed: 4}}, {width:800, height:600, duration:15, gravity:0.2, jumpStrength:-12})
function bulletHellOld(actions, values = {}, exitAction = () => {}) {
    let info = {}
    info.width = values.width || 700
    info.height = values.height || 500
    info.duration = values.duration || 12
    info.actions = actions
    info.values = values
    info.exitAction = exitAction
    for (let i in info.actions) {
        if (BHB[i]?.codeFunc) info.actions[i].codeFunc = BHB[i].codeFunc
        if (BHB[i]?.moveFunc) info.actions[i].moveFunc = BHB[i].moveFunc
        info.actions[i].lastTime = false
        info.actions[i]._acc = 0
        info.actions[i]._timer = 0
    }
    info.centerX = values.centerX || window.innerWidth / 2
    info.centerY = values.centerY || window.innerHeight / 2
    info.timed = values.timed || false
    info.endTime = Date.now() + info.duration * 1000
    info.start = values.start || "center"
    info.cellSize = values.cellSize || false
    info.goalType = values.goal || false
    info.goalSize = values.goalSize || 50
    info.subArena = values.subArena || false
    info.subWidth = values.subWidth || 400
    info.subHeight = values.subHeight || 300
    info.subSpeed = values.subSpeed || 3.5
    info.subMove = values.subMove || "bounce"
    info.moveWithSub = values.moveWithSub ?? true
    info.blindness = values.blindness || false  // radius of visibility around player; false = disabled
    info.active = true;
    if (info.values.saveContent) {
        let storedInfo = localStorage.getItem('bhDuration')
        if (storedInfo) {
            storedInfo = JSON.parse(storedInfo)
            if (storedInfo.px) {
                info.px = storedInfo.px
                info.py = storedInfo.py
            }
        }
        if (!info.px) info.values.saveContent = false
    }
    info.tab = values.tab || "bh"

    // Check if tabbed in, if not just deal a bunch of damage
    if (info.tab == "bh" && ((options && options.bulletHellOff) || (player && player.tab && player.tab != "bh"))) {
        if (player.bh.celestialite.health.lte(0)) return
        let amt = 0
        for (let i = 0; i < 3; i++) {if (player.bh.characters[i].id != "none" && Decimal.gt(player.bh.characters[i].health, 0)) amt++}
        bhAttack(Decimal.mul(player.bh.celestialite.damage, info.duration/3), 3, 0, "allPlayer")
        return
    }

    // Reset immortality frames at start
    window.lastDamageTime = Date.now();
    info.full = options.fullscreen

    // Store state in localStorage so it persists across reloads
    info.startTime = Date.now();
    localStorage.setItem('bhState', JSON.stringify(info));

    // If already active, clear previous overlay and timer
    const bhState = info;
    bhState.active = true;
    
    const old = document.getElementById("bh-overlay")
    if (old) old.remove()

    if (player.subtabs["bh"]["stuff"] != "bullet") {
        if (player.bh.celestialite.health.lte(0)) return
        player.subtabs["bh"]["stuff"] = "bullet";
        options.fullscreen = true
    }

    // Create a fullscreen overlay
    const overlay = document.createElement("div");
    overlay.id = "bh-overlay";
    overlay.style.position = "fixed";
    overlay.style.left = "0";
    overlay.style.top = "0";
    overlay.style.width = "100vw";
    overlay.style.height = "100vh";
    overlay.style.background = "rgba(0,0,0,0.1)";
    overlay.style.zIndex = "99999";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";

    // Canvas for the boss (always full screen)
    const bossCanvas = document.createElement("canvas");
    bossCanvas.width = window.innerWidth;
    bossCanvas.height = window.innerHeight;
    bossCanvas.style.position = "fixed";
    bossCanvas.style.left = "0";
    bossCanvas.style.top = "0";
    bossCanvas.style.pointerEvents = "none";
    bossCanvas.style.zIndex = "100002";
    overlay.appendChild(bossCanvas);

    // Create the minigame canvas
    const gameCanvas = document.createElement("canvas");
    gameCanvas.width = info.width;
    gameCanvas.height = info.height;
    if (!info.values.transparent) {
        gameCanvas.style.background = "#111";
    } else {
        gameCanvas.style.background = "rgba(0,0,0,0)";
    }
    if (gameCanvas.width != window.innerWidth && gameCanvas.height != window.innerHeight) {
        gameCanvas.style.border = "2px solid #fff";
        gameCanvas.style.borderRadius = "16px";
    }
    if (!options.performanceMode) gameCanvas.style.boxShadow = "0 0 32px #000";
    gameCanvas.style.position = "absolute";
    gameCanvas.style.left = `calc(50vw - ${info.width / 2}px)`;
    gameCanvas.style.top = `calc(50vh - ${info.height / 2}px)`;
    gameCanvas.style.zIndex = "100001";
    overlay.appendChild(gameCanvas);

    document.body.appendChild(overlay);
    info.bossCtx = bossCanvas.getContext('2d');
    info.ctx = gameCanvas.getContext('2d');

    // Persistent offscreen canvases to eliminate per-frame allocations during blindness
    if (info.blindness) {
        info.blindnessOffscreen = document.createElement("canvas");
        info.blindnessOffscreen.width = bossCanvas.width;
        info.blindnessOffscreen.height = bossCanvas.height;
        info.blindnessOffCtx = info.blindnessOffscreen.getContext("2d");

        info.blindnessDark = document.createElement("canvas");
        info.blindnessDark.width = bossCanvas.width;
        info.blindnessDark.height = bossCanvas.height;
        info.blindnessDarkCtx = info.blindnessDark.getContext("2d");
    }

    // Sub-Arena position state (top-left of small arena inside border)
    if (info.subArena) {
        if (info.subMove == "bounce") {
            info.subx = Math.random() * (info.width - info.subWidth);
            info.suby = Math.random() * (info.height - info.subHeight);
        } else if (info.subMove == "right") {
            info.subx = 0;
            info.suby = (info.height - info.subHeight) / 2;
        } else if (info.subMove == "bottom") {
            info.subx = (info.width - info.subWidth) / 2;
            info.suby = 0;
        } else {
            info.subx = (info.width - info.subWidth) / 2;
            info.suby = (info.height - info.subHeight) / 2;
        }
        let subAngle = 0
        if (info.subMove == "bounce") {
            subAngle = Math.random() * 2 * Math.PI;
        } else if (info.subMove == "right") {
            subAngle = 0
        } else if (info.subMove == "bottom") {
            subAngle = Math.PI / 2
        }
        info.subvx = Math.cos(subAngle) * info.subSpeed;
        info.subvy = Math.sin(subAngle) * info.subSpeed;
    }

    if (info.cellSize) {
        // Maze generation (recursive backtracker)
        info.cols = Math.floor(info.width / info.cellSize);
        info.rows = Math.floor(info.height / info.cellSize);
        info.maze = [];
        for (let y = 0; y < info.rows; y++) {
            info.maze[y] = [];
            for (let x = 0; x < info.cols; x++) {
                info.maze[y][x] = { x, y, visited: false, walls: [true, true, true, true] }; // top, right, bottom, left
            }
        }
        info.shuffle = (arr) => {
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        }
        info.carve = (x, y) => {
            info.maze[y][x].visited = true;
            const dirs = info.shuffle([[0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3]]); // [dx, dy, wall]
            for (const [dx, dy, wall] of dirs) {
                const nx = x + dx, ny = y + dy;
                if (ny >= 0 && ny < info.rows && nx >= 0 && nx < info.cols && !info.maze[ny][nx].visited) {
                    info.maze[y][x].walls[wall] = false;
                    info.maze[ny][nx].walls[(wall + 2) % 4] = false;
                    info.carve(nx, ny);
                }
            }
        }
        info.carve(0, 0);
    }

    // Player Code (Red Diamond)
    if (info.values.saveContent) {
        // Already assigned earlier
    } else if (info.start == "cell") {
        info.px = info.cellSize / 2
        info.py = info.cellSize / 2;
    } else {
        let playerX = 0
        let playerY = 0
        if (info.subArena) {
            playerX = info.subWidth / 2
            playerY = info.subHeight / 2
        } else {
            playerX = info.width / 2
            playerY = info.height / 2
        }
        if (info.start == "left") playerX = 50
        info.px = playerX
        info.py = playerY
    }
    // Blue-mode (platformer) settings
    info.blueMode = info.values.blueMode || false;
    if (info.blueMode) {
        info.gravity = info.values.gravity ?? 0.6;
        info.jumpStrength = info.values.jumpStrength ?? -12;
        info.vx = 0;
        info.vy = 0;
        info.onGround = true;
    }
    // Green-mode (shield/locked) settings
    info.greenMode = info.values.greenMode || false;
    if (info.greenMode) {
        // shieldDir: 0=E 1=SE 2=S 3=SW 4=W 5=NW 6=N 7=NE
        info.shieldDir    = 6; // start pointing North
        info.shieldRadius = 18 + 14; // pr + gap
        info.shieldArc    = Math.PI * 0.35;
        // Lock player to center
        info.px = info.subArena ? info.subWidth / 2 : info.width / 2;
        info.py = info.subArena ? info.subHeight / 2 : info.height / 2;
    }
    info.pr = 18;
    info.speed = values.speed ?? values.playerSpeed ?? 5.5;
    info.pos = {x: info.px, y: info.py};
    info.keys = {up: false, down: false, left: false, right: false};
info.floatingTexts = [];

    // Hook bhAttack during the bullet hell session
    const originalBhAttack = (typeof window !== "undefined" && typeof window.bhAttack === "function") 
        ? window.bhAttack 
        : (typeof bhAttack === "function" ? bhAttack : null);

window.bhAttack = function(damage, index = 3, slot = 0, target = "randomPlayer", str = "", method = "none", attr = false) {
        // Snapshot health and shield stacks using numeric slot indices (0, 1, 2)
        const chars = player?.bh?.characters;
        const charSnapshots = [0, 1, 2].map(i => {
            const c = chars ? chars[i] : null;
            return {
                hp: c && c.health ? new Decimal(c.health) : new Decimal(0),
                shield: c && c.shield ? new Decimal(c.shield) : new Decimal(0),
                id: c?.id || "none"
            };
        });

        // Execute original Black Heart attack logic
        if (originalBhAttack) {
            originalBhAttack(damage, index, slot, target, str, method, attr);
        }

        if (!info.active || !info.floatingTexts || !player?.bh?.characters) return;

        const events = [];

        for (let i = 0; i < 3; i++) {
            const char = player.bh.characters[i];
            if (!char || char.id === "none") continue;

            const snap = charSnapshots[i];
            const currentHp = char.health ? new Decimal(char.health) : new Decimal(0);
            const currentShield = char.shield ? new Decimal(char.shield) : new Decimal(0);

            // Fetch display name and theme color from BHP
            const charDef = (typeof BHP !== "undefined" && BHP[char.id]) ? BHP[char.id] : null;
            const charName = charDef 
                ? (typeof run === "function" ? run(charDef.name, charDef) : charDef.name) 
                : char.id;
            const charColor = charDef?.color || "#ffffff";

            // 1. Shield absorbed the hit
            if (snap.shield.gt(currentShield)) {
                events.push({
                    text: `⛊ BLOCKED (${charName})`,
                    color: "#60a5fa"
                });
            }
            // 2. Damage dealt through defense
            else if (snap.hp.gt(currentHp)) {
                const lost = snap.hp.sub(currentHp);
                const formattedDmg = typeof format === "function" 
                    ? format(lost) 
                    : (typeof formatSimple === "function" ? formatSimple(lost) : lost.toFixed(0));

                events.push({
                    text: `-${formattedDmg} (${charName})`,
                    color: charColor
                });
            }
            // 3. Negative attribute absorbed into heal
            else if (currentHp.gt(snap.hp)) {
                const healed = currentHp.sub(snap.hp);
                const formattedHeal = typeof format === "function" ? format(healed) : healed.toFixed(0);
                events.push({
                    text: `+${formattedHeal} (${charName})`,
                    color: "#4ade80"
                });
            }
        }

        // Spawn floating text rows stacked above the player
        if (events.length > 0) {
            const drawX = (info.subArena && info.moveWithSub) ? info.subx + info.px : info.px;
            const drawY = (info.subArena && info.moveWithSub) ? info.suby + info.py : info.py;

            events.forEach((evt, idx) => {
                info.floatingTexts.push({
                    text: evt.text,
                    color: evt.color,
                    x: drawX,
                    y: drawY - info.pr - 14 - (idx * 16),
                    life: 55,
                    maxLife: 55
                });
            });
        }
    };
    if (info.goalType) {
        if (info.goalType == "cell") {
            info.goal = {x: info.cols - 1, y: info.rows - 1, d: info.cellSize}
            info.goalRadius = info.cellSize / 2 - 6;
        } else if (info.goalType == "right") {
            info.goal = {x: info.width - (info.goalSize*2), y: info.height / 2, d: info.goalSize}
            info.goalRadius = info.goalSize / 2 - 6;
        }
    }

    // Black box position in global coordinates
    info.boxLeft = gameCanvas.getBoundingClientRect().left;
    info.boxTop = gameCanvas.getBoundingClientRect().top;

    // Bullets
    info.bullets = [];
 
    // Bullet Code
    for (let i in info.actions) {
        if (info.actions[i].codeFunc && (!info.actions[i].duration || Date.now() < info.startTime + (info.actions[i].duration*1000))) info = info.actions[i].codeFunc(info, i)
    }

    function updatePos(e, touch = false) {
        if (touch) e = e.touches[0]
        // Always track mouse position; in blueMode Y is used to set gravity/jump, but not direct vertical movement
        info.pos.x = e.clientX - info.boxLeft
        info.pos.y = e.clientY - info.boxTop
    }

    function updateKeys(e, isDown) {
        if (["ArrowUp", "w", "W"].includes(e.key)) info.keys.up = isDown;
        if (["ArrowDown", "s", "S"].includes(e.key)) info.keys.down = isDown;
        if (["ArrowLeft", "a", "A"].includes(e.key)) info.keys.left = isDown;
        if (["ArrowRight", "d", "D"].includes(e.key)) info.keys.right = isDown;
        // Green-mode: derive shield direction from held keys
        if (info.greenMode && isDown) {
            const u = info.keys.up, d = info.keys.down, l = info.keys.left, r = info.keys.right;
            if      ( u && !d && !l && !r) info.shieldDir = 6; // N
            else if ( u && !d &&  r && !l) info.shieldDir = 7; // NE
            else if (!u && !d &&  r && !l) info.shieldDir = 0; // E
            else if (!u &&  d &&  r && !l) info.shieldDir = 1; // SE
            else if (!u &&  d && !l && !r) info.shieldDir = 2; // S
            else if (!u &&  d &&  l && !r) info.shieldDir = 3; // SW
            else if (!u && !d &&  l && !r) info.shieldDir = 4; // W
            else if ( u && !d &&  l && !r) info.shieldDir = 5; // NW
        }
    }
    
    // Function to spawn a bullet that goes towards the player
    info.shootAtPlayer = (bx, by, id, speed = 5) => {
        // Calculate direction from boss to player (relative to the box)
        let playerGlobalX = info.boxLeft + info.px;
        let playerGlobalY = info.boxTop + info.py;
        if (info.subArena && info.moveWithSub) {
            playerGlobalX += info.subx
            playerGlobalY += info.suby
        }
        const dx = playerGlobalX - bx;
        const dy = playerGlobalY - by;
        const dist = Math.hypot(dx, dy);
        const bulletRadius = info.actions[id]?.bulletRadius ?? 10
        if (dist === 0) return;
        info.bullets.push({
            x: bx,
            y: by,
            vx: (dx / dist) * speed,
            vy: (dy / dist) * speed,
            r: bulletRadius,
            draw(b, bossCtx) {
                bossCtx.beginPath();
                bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                bossCtx.fillStyle = "#fff";
                bossCtx.fill();
            },
        });
    }

    // Fire radial burst at coordinates
    info.fireRadialBurst = (bx, by, id) => {
        const count = info.actions[id]?.bulletsPerBurst || 12;
        const speed = info.actions[id]?.bulletSpeed || 5;
        for (let i = 0; i < count; i++) {
            const angle = (2 * Math.PI * i) / count;
            info.bullets.push({
                x: bx,
                y: by,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                r: 12,
                draw(b, bossCtx) {
                    bossCtx.beginPath();
                    bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                    bossCtx.fillStyle = "#fff";
                    bossCtx.fill();
                },
            });
        }
    }

    info.fireDiceSpikeRadialBurst = (bx, by, id) => {
        const count = info.actions[id]?.bulletsPerBurst || 12;
        const speed = info.actions[id]?.bulletSpeed || 5;
        for (let i = 0; i < count; i++) {
            const angle = (2 * Math.PI * i) / count;
            info.bullets.push({
                x: bx,
                y: by,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                r: 30,
                // triangular spike that points along velocity
                color: Math.random() < 0.5 ? '#000' : '#fff',
                draw(b, bossCtx) {
                    const angle = Math.atan2(b.vy, b.vx);
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(angle);
                    // triangle
                    bossCtx.beginPath();
                    bossCtx.moveTo(b.r, 0);
                    bossCtx.lineTo(-b.r * 0.6, b.r * 0.7);
                    bossCtx.lineTo(-b.r * 0.6, -b.r * 0.7);
                    bossCtx.closePath();
                    bossCtx.fillStyle = b.color;
                    bossCtx.fill();
                    bossCtx.lineWidth = 2;
                    bossCtx.strokeStyle = (b.color === '#000') ? '#fff' : '#000';
                    bossCtx.stroke();
                    bossCtx.restore();
                }
            });
        }
    }

    // Shoot spread at coordinates
    info.shootSpreadAtPlayer = (bx, by, id) => {
        let dx = info.px - bx + info.boxLeft;
        let dy = info.py - by + info.boxTop;
        let baseAngle = Math.atan2(dy, dx);
        const count = info.actions[id]?.spreadCount || 7;
        const spreadAngle = info.actions[id]?.spreadAngle || (Math.PI / 3);
        const speed = info.actions[id]?.bulletSpeed || 6;
        for (let i = 0; i < count; i++) {
            let angle = baseAngle + (i - (count - 1) / 2) * (spreadAngle / Math.max(1, count - 1));
            let vx = Math.cos(angle) * speed;
            let vy = Math.sin(angle) * speed;
            info.bullets.push({
                x: bx,
                y: by,
                r: 12,
                vx: vx,
                vy: vy,
                draw(b, bossCtx) {
                    bossCtx.beginPath();
                    bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                    bossCtx.fillStyle = "#fff";
                    bossCtx.fill();
                }
            });
        }
    }

    // Shoot spiral from coordinates
    info.spawnSpiralProjectile = (bx, by, br, id) => {
        // Alternate between bullet and knife
        let isKnife = info.actions[id].spiralKnives && (!info.actions[id].spiralBullets || (Math.floor(info.actions[id].spiralAngle/(Math.PI*2)) % 2 === 0));
        let angle = info.actions[id].spiralAngle;
        let speed = info.actions[id].bulletSpeed || 5;
        let x = bx + Math.cos(angle) * br;
        let y = by + Math.sin(angle) * br;
        if (isKnife) {
            let bname = "knife"
            if (info.actions[id].knifeLength >= 100 || info.actions[id].knifeWidth >= 25) bname = "bigKnife"
            info.bullets.push({
                name: bname,
                x: x,
                y: y,
                r: info.actions[id].knifeLength || 64,
                width: info.actions[id].knifeWidth || 16,
                angle: angle,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                draw(b, bossCtx) {
                    // Draw path line (red, thin)
                    bossCtx.save();
                    bossCtx.strokeStyle = '#f22';
                    bossCtx.lineWidth = 2;
                    bossCtx.beginPath();
                    bossCtx.moveTo(b.x, b.y);
                    // Draw line in the direction of the knife, long enough to cross the arena
                    let farX = b.x + Math.cos(b.angle) * (info.width + info.height);
                    let farY = b.y + Math.sin(b.angle) * (info.width + info.height);
                    bossCtx.lineTo(farX, farY);
                    bossCtx.stroke();
                    bossCtx.restore();
                    // Draw knife
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(b.angle);
                    bossCtx.beginPath();
                    bossCtx.moveTo(-b.r / 2, -b.width / 2);
                    bossCtx.lineTo(b.r / 2, 0);
                    bossCtx.lineTo(-b.r / 2, b.width / 2);
                    bossCtx.closePath();
                    bossCtx.fillStyle = '#ccc';
                    if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                    if (!options.performanceMode) bossCtx.shadowBlur = 6;
                    bossCtx.fill();
                    bossCtx.restore();
                },
            })
        } else {
            info.bullets.push({
                x: x,
                y: y,
                r: 12,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                draw(b, bossCtx) {
                    bossCtx.beginPath();
                    bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                    bossCtx.fillStyle = "#fff";
                    bossCtx.fill();
                },
            })
        }
    }

    // Spawn knife
    info.spawnKnife = (id) => {
        // Pick a random edge and a random point on that edge
        const edge = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
        let bx, by, angle;
        const kLen = info.actions[id].knifeLength || 64;
        const kWid = info.actions[id].knifeWidth || 16;
        const kSpd = info.actions[id].enemySpeed || 6;
        if (edge === 0) { // top
            bx = Math.random() * info.width;
            by = -kLen;
            angle = Math.random() * Math.PI + Math.PI / 2; // downwards, but can be angled
        } else if (edge === 1) { // right
            bx = info.width + kLen;
            by = Math.random() * info.height;
            angle = Math.random() * Math.PI + Math.PI; // leftwards
        } else if (edge === 2) { // bottom
            bx = Math.random() * info.width;
            by = info.height + kLen;
            angle = Math.random() * Math.PI - Math.PI / 2; // upwards
        } else { // left
            bx = -kLen;
            by = Math.random() * info.height;
            angle = Math.random() * Math.PI; // rightwards
        }
        // Optionally, bias angle toward player
        if (Math.random() < 0.7) {
            let dx = info.px - bx;
            let dy = info.py - by;
            if (info.subArena && info.moveWithSub) {
                dx += info.subx
                dy += info.suby
            }
            angle = Math.atan2(dy, dx);
        }
        // Store initial spawn for path line
        let bname = (kLen >= 100 || kWid >= 25) ? "bigKnife" : "knife"
        info.bullets.push({
            name: bname,
            boxRender: true, // RENDER IN BOX
            x: bx,
            y: by,
            angle: angle,
            r: kLen,
            width: kWid,
            vx: Math.cos(angle) * kSpd,
            vy: Math.sin(angle) * kSpd,
            draw(b, bossCtx) {
                // Draw path line (red, thin)
                bossCtx.save();
                bossCtx.strokeStyle = '#f22';
                bossCtx.lineWidth = 2;
                bossCtx.beginPath();
                bossCtx.moveTo(b.x, b.y);
                // Draw line in the direction of the knife, long enough to cross the arena
                let farX = b.x + Math.cos(b.angle) * (info.width + info.height);
                let farY = b.y + Math.sin(b.angle) * (info.width + info.height);
                bossCtx.lineTo(farX, farY);
                bossCtx.stroke();
                bossCtx.restore();
                // Draw knife
                bossCtx.save();
                bossCtx.translate(b.x, b.y);
                bossCtx.rotate(b.angle);
                bossCtx.beginPath();
                bossCtx.moveTo(-b.r / 2, -b.width / 2);
                bossCtx.lineTo(b.r / 2, 0);
                bossCtx.lineTo(-b.r / 2, b.width / 2);
                bossCtx.closePath();
                bossCtx.fillStyle = '#ccc';
                if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                if (!options.performanceMode) bossCtx.shadowBlur = 6;
                bossCtx.fill();
                bossCtx.restore();
            }
        })
    }

    info.spawnDarkKnife = (id) => {
        // Pick a random edge and a random point on that edge
        const edge = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
        let bx, by, angle;
        const kLen = info.actions[id].knifeLength || 64;
        const kWid = info.actions[id].knifeWidth || 16;
        const kSpd = info.actions[id].enemySpeed || 6;
        if (edge === 0) { // top
            bx = Math.random() * info.width;
            by = -kLen;
            angle = Math.random() * Math.PI + Math.PI / 2; // downwards, but can be angled
        } else if (edge === 1) { // right
            bx = info.width + kLen;
            by = Math.random() * info.height;
            angle = Math.random() * Math.PI + Math.PI; // leftwards
        } else if (edge === 2) { // bottom
            bx = Math.random() * info.width;
            by = info.height + kLen;
            angle = Math.random() * Math.PI - Math.PI / 2; // upwards
        } else { // left
            bx = -kLen;
            by = Math.random() * info.height;
            angle = Math.random() * Math.PI; // rightwards
        }
        // Optionally, bias angle toward player
        let dx = info.px - bx;
        let dy = info.py - by;
        if (info.subArena && info.moveWithSub) {
            dx += info.subx
            dy += info.suby
        }
        angle = Math.atan2(dy, dx);
        // Store initial spawn for path line
        let bname = (kLen >= 100 || kWid >= 25) ? "bigKnife" : "knife"
        info.bullets.push({
            name: bname,
            boxRender: true, // RENDER IN BOX
            x: bx,
            y: by,
            angle: angle,
            r: kLen,
            width: kWid,
            vx: Math.cos(angle) * kSpd,
            vy: Math.sin(angle) * kSpd,
            draw(b, bossCtx) {
                // Draw path line (red, thin)
                bossCtx.save();
                bossCtx.strokeStyle = 'rgba(136, 136, 255, 0.1)';
                bossCtx.lineWidth = 16;
                bossCtx.beginPath();
                bossCtx.moveTo(b.x, b.y);
                // Draw line in the direction of the knife, long enough to cross the arena
                let farX = b.x + Math.cos(b.angle) * (info.width + info.height);
                let farY = b.y + Math.sin(b.angle) * (info.width + info.height);
                bossCtx.lineTo(farX, farY);
                if (!options.performanceMode) bossCtx.shadowColor = '#88f';
                if (!options.performanceMode) bossCtx.shadowBlur = 16;
                bossCtx.stroke();
                bossCtx.restore();
                // Draw knife
                bossCtx.save();
                bossCtx.translate(b.x, b.y);
                bossCtx.rotate(b.angle);
                bossCtx.beginPath();
                bossCtx.moveTo(-b.r / 2, -b.width / 2);
                bossCtx.lineTo(b.r / 2, 0);
                bossCtx.lineTo(-b.r / 2, b.width / 2);
                bossCtx.closePath();
                bossCtx.fillStyle = '#88f';
                if (!options.performanceMode) bossCtx.shadowColor = '#88f';
                if (!options.performanceMode) bossCtx.shadowBlur = 16;
                bossCtx.fill();
                bossCtx.restore();
            }
        })
    }

    // Fire aimed knife burst
    info.fireKnifeBurst = (id) => {
        // Knives are thrown from far outside the arena, all aimed at the current player position
        let centerX = info.px;
        let centerY = info.py;
        if (info.subArena && info.moveWithSub) {
            centerX += info.subx
            centerY += info.suby
        }
        const spawnRadius = Math.max(info.width, info.height) * 0.75 + 200; // farther than arena edge
        const count = info.actions[id]?.bulletsPerBurst || 5;
        const kLen = info.actions[id]?.knifeLength || 64;
        const kWid = info.actions[id]?.knifeWidth || 16;
        const kSpd = info.actions[id]?.enemySpeed || 8;
        for (let i = 0; i < count; i++) {
            const angle = (2 * Math.PI * i) / count;
            // Spawn far away in a ring
            const spawnX = centerX + Math.cos(angle) * spawnRadius;
            const spawnY = centerY + Math.sin(angle) * spawnRadius;
            // Aim at the current player position
            const dx = centerX - spawnX;
            const dy = centerY - spawnY;
            const dist = Math.hypot(dx, dy);
            const knifeAngle = Math.atan2(dy, dx);
            let bname = (kLen >= 100 || kWid >= 25) ? "bigKnife" : "knife"
            info.bullets.push({
                name: bname,
                boxRender: true, // RENDER IN BOX
                offScreen: true, // Bullets can be off screen
                x: spawnX,
                y: spawnY,
                angle: knifeAngle,
                r: kLen,
                width: kWid,
                vx: (dx / dist) * kSpd,
                vy: (dy / dist) * kSpd,
                timer: Date.now() - 500,
                draw(b, bossCtx) {
                    // Draw path line (red, thin) if knife is on screen, or if it left within the last 500ms
                    let knifeOnScreen = (
                        b.x > 0 && b.x < info.width &&
                        b.y > 0 && b.y < info.height
                    );
                    if (knifeOnScreen) {
                        b.timer = Date.now();
                    }
                    if (Date.now() - b.timer < 500) {
                        // Draw path line (red, thin)
                        bossCtx.save();
                        bossCtx.strokeStyle = '#f22';
                        bossCtx.lineWidth = 2;
                        bossCtx.beginPath();
                        bossCtx.moveTo(b.x, b.y);
                        // Draw line in the direction of the knife, long enough to cover the screen
                        let farX = b.x + Math.cos(b.angle) * 5000;
                        let farY = b.y + Math.sin(b.angle) * 5000;
                        bossCtx.lineTo(farX, farY);
                        bossCtx.stroke();
                        bossCtx.restore();
                    }
                    // Draw knife
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(b.angle);
                    bossCtx.beginPath();
                    bossCtx.moveTo(-b.r / 2, -b.width / 2);
                    bossCtx.lineTo(b.r / 2, 0);
                    bossCtx.lineTo(-b.r / 2, b.width / 2);
                    bossCtx.closePath();
                    bossCtx.fillStyle = '#ccc';
                    if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                    if (!options.performanceMode) bossCtx.shadowBlur = 6;
                    bossCtx.fill();
                    bossCtx.restore();
                }
            });
        }
    }

    info.triangleArea = (x1, y1, x2, y2, x3, y3) => {
        return Math.abs((x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) / 2);
    }

    info.isPointInTriangle = (px, py, x1, y1, x2, y2, x3, y3) => {
        const originalArea = info.triangleArea(x1, y1, x2, y2, x3, y3);

        const area1 = info.triangleArea(px, py, x2, y2, x3, y3);
        const area2 = info.triangleArea(x1, y1, px, py, x3, y3);
        const area3 = info.triangleArea(x1, y1, x2, y2, px, py);

        return Math.abs(originalArea - (area1 + area2 + area3)) < 10;
    }

    info.pointToSegmentDist = (px, py, x1, y1, x2, y2) => {
        const vx = x2 - x1, vy = y2 - y1;
        const wx = px - x1, wy = py - y1;
        const c = (vx * wx + vy * wy) / (vx * vx + vy * vy || 1);
        const t = Math.max(0, Math.min(1, c));
        const qx = x1 + vx * t, qy = y1 + vy * t;
        const dx = px - qx, dy = py - qy;
        return Math.hypot(dx, dy);
    }

    info.pointToTriangleDistance = (px, py, x1, y1, x2, y2, x3, y3) => {
        if (info.isPointInTriangle(px, py, x1, y1, x2, y2, x3, y3)) return 0;
        const d1 = info.pointToSegmentDist(px, py, x1, y1, x2, y2);
        const d2 = info.pointToSegmentDist(px, py, x2, y2, x3, y3);
        const d3 = info.pointToSegmentDist(px, py, x3, y3, x1, y1);
        return Math.min(d1, d2, d3);
    }

    // Pixel-perfect wall collision for smooth movement (DON'T USE WITH 'MOVE WITH SUBARENA')
    function canMoveTo(nx, ny) {
        // nx,ny: new player center (float, px)
        if (nx - info.pr < 0 || nx + info.pr > info.width || ny - info.pr < 0 || ny + info.pr > info.height) return false;
        // Find which cell the center is in
        let cx = Math.floor(nx / info.cellSize), cy = Math.floor(ny / info.cellSize);
        if (cx < 0 || cy < 0 || cx >= info.cols || cy >= info.rows) return false;
        const cell = info.maze[cy][cx];
        // Check each direction for wall collision
        // Top wall
        if (cell.walls[0] && ny - info.pr < cy * info.cellSize) return false;
        // Bottom wall
        if (cell.walls[2] && ny + info.pr > (cy + 1) * info.cellSize) return false;
        // Left wall
        if (cell.walls[3] && nx - info.pr < cx * info.cellSize) return false;
        // Right wall
        if (cell.walls[1] && nx + info.pr > (cx + 1) * info.cellSize) return false;
        // Also check adjacent cells if overlapping their walls
        // Up
        if (ny - info.pr < cy * info.cellSize && cy > 0) {
            const upCell = info.maze[cy - 1][cx];
            if (upCell.walls[2]) return false;
        }
        // Down
        if (ny + info.pr > (cy + 1) * info.cellSize && cy < info.rows - 1) {
            const downCell = info.maze[cy + 1][cx];
            if (downCell.walls[0]) return false;
        }
        // Left
        if (nx - info.pr < cx * info.cellSize && cx > 0) {
            const leftCell = info.maze[cy][cx - 1];
            if (leftCell.walls[1]) return false;
        }
        // Right
        if (nx + info.pr > (cx + 1) * info.cellSize && cx < info.cols - 1) {
            const rightCell = info.maze[cy][cx + 1];
            if (rightCell.walls[3]) return false;
        }
        return true;
    }

    // Does death is yes? (lmao)
    info.allCharactersDead = () => {
        if (!player || !player.bh || !player.bh.characters) return true;
        for (let i = 0; i < 3; i++) {
            if (player.bh.characters[i].id != "none" && Decimal.gt(player.bh.characters[i].health, 0)) return false
        }
        return true;
    }

    function exitGame(nextStuff = "battle", dealTimeoutDamage = false) {
        if (originalBhAttack) window.bhAttack = originalBhAttack;
        info.exitAction()
        if (!options.bhKeyboard) {
            window.removeEventListener("mousemove", mouseHandler);
            window.removeEventListener("touchmove", touchHandler);
            window.removeEventListener("click", clickHandler);
        } else {
            window.removeEventListener("keydown", keydownHandler);
            window.removeEventListener("keyup", keyupHandler);
            window.removeEventListener("click", clickHandler);
        }
        if (info.greenMode && !options.bhKeyboard) {
            window.removeEventListener("keydown", keydownHandler);
            window.removeEventListener("keyup", keyupHandler);
        }
        if (overlay.parentNode) overlay.remove();
        bhState.active = false;
        info.active = false;
        player.subtabs["bh"]["stuff"] = nextStuff;
        player.universe = "U3"
        options.fullscreen = info.full;
        if (dealTimeoutDamage && info.timed) bhAttack(Decimal.mul(player.bh.celestialite.damage, 3), 3, 0, "allPlayer")
        localStorage.setItem('bhState', JSON.stringify(info));
        if (bhState.timer) clearTimeout(bhState.timer)
    }

    function animate(ts) {
        if (!info.active) return;
        
        // Calculate real time vs animation time for time stop logic
        let nowReal = Date.now();
        if (!info.lastRealTime) info.lastRealTime = nowReal;
        let dtReal = nowReal - info.lastRealTime;
        info.lastRealTime = nowReal;

        if (!info.lastTs) info.lastTs = ts;
        let dtTs = Math.max(0, ts - info.lastTs);
        info.lastTs = ts;

        //  Global attack speed multiplier 
        // 1.0 = normal, 1.5 = 50% faster, 2.0 = double speed, etc.
        // Change this one constant to scale every attack, bullet, and physics step.
        const BH_SPEED_MULT = 1.5;

        // Delta time normalized to 60 fps (1.0 = one 60fps frame).
        // Clamped to prevent teleporting on long pauses or browser tab-out.
        let clampedDtMs = Math.min(dtTs, 100);
        let baseDt = clampedDtMs / (1000 / 60);

        let isTimeStopped = typeof player !== 'undefined' && player?.anl?.marcelTimeStop;

        // Player moves during Marcel time stop; world simulation pauses
        let playerDt = isTimeStopped ? baseDt : (baseDt * BH_SPEED_MULT);
        let simDt = isTimeStopped ? 0 : (baseDt * BH_SPEED_MULT);

        info.dt = simDt;
        info.dtMs = clampedDtMs * BH_SPEED_MULT;

        // End early if celestialite is dead
        if (player.bh.celestialite.id == "none" || (player.bh.celestialite.health.lte(0) && !BHC[player.bh.celestialite.id].immortal)) {
            exitGame("battle");
            return;
        }
        
        // End early if all characters are dead
        if (info.allCharactersDead()) {
            exitGame("dead");
            return;
        }

        // --- TIME STOP LOGIC ---
        // Shift timestamps if time is stopped so attacks don't skip ahead or expire instantly
        if (isTimeStopped) {
            info.endTime += dtReal;
            info.startTime += dtReal;
            
            for (let i in info.actions) {
                let act = info.actions[i];
                if (typeof act.startTime === 'number') act.startTime += dtReal;
                if (typeof act.lastTime === 'number') act.lastTime += dtTs;
                if (typeof act._seqStart === 'number') act._seqStart += dtReal;
                if (typeof act.lastLaserTime === 'number') act.lastLaserTime += dtTs;
                if (typeof act.lastKatanaTime === 'number') act.lastKatanaTime += dtTs;
                if (typeof act.lastTick === 'number') act.lastTick += dtTs;
                if (typeof act.lastRain === 'number') act.lastRain += dtReal;
                if (typeof act.lastCircleLaser === 'number') act.lastCircleLaser += dtReal;
                if (typeof act.lastRadialKatana === 'number') act.lastRadialKatana += dtReal;
                if (typeof act.lastSpikeDamageTime === 'number') act.lastSpikeDamageTime += dtReal;
            }

            for (let b of info.bullets) {
                if (typeof b.spawnTime === 'number') b.spawnTime += dtReal;
                if (typeof b.lastShotTime === 'number') b.lastShotTime += dtTs;
                if (typeof b.lastBurstTime === 'number') b.lastBurstTime += dtReal;
                if (typeof b.explodeTime === 'number') b.explodeTime += dtReal;
                if (typeof b._lastBounce === 'number') b._lastBounce += dtTs;
                if (typeof b.timer === 'number') b.timer += dtReal;
            }
        }

        // Check if duration has ended
        if (Date.now() >= info.endTime) {
            exitGame("battle", true);
            return;
        }

        // Move sub-arena (with DVD bounce logic)
        if (!isTimeStopped) {
            if (info.subArena) {
                info.subx += info.subvx * info.dt;
                info.suby += info.subvy * info.dt;
                if (info.subx <= 0) { info.subx = 0; info.subvx = Math.abs(info.subvx); }
                if (info.subx >= info.width - info.subWidth) { info.subx = info.width - info.subWidth; info.subvx = -Math.abs(info.subvx); }
                if (info.suby <= 0) { info.suby = 0; info.subvy = Math.abs(info.subvy); }
                if (info.suby >= info.height - info.subHeight) { info.suby = info.height - info.subHeight; info.subvy = -Math.abs(info.subvy); }
            }
        }

        // Move Player (normal or blue-mode platformer; skipped in greenMode  player is locked)
        // If blueMode: compute jump height from vertical distance between mouse and diamond (gravity stays constant)
        if (info.greenMode) {
            // Green mode: player stays locked at center, no movement
        } else if (info.blueMode) {
            // compute based on vertical distance (only consider mouse above the diamond for jump height)
            const dy = (info.py - (info.pos.y || info.py)); // positive if mouse is above
            const absdy = Math.max(0, Math.min(dy, info.height));
            const factor = info.height > 0 ? (absdy / info.height) : 0;
            const jMin = info.values.jumpMin ?? 40; // in pixels
            const jMax = info.values.jumpMax ?? 220; // in pixels
            info.computedJumpHeight = jMin + factor * (jMax - jMin); // desired jump apex height in px

            // Horizontal movement influenced by mouse X (info.pos.x) and keyboard arrows
            let targetX = info.pos.x || info.px;
            if (options.bhKeyboard) {
                let kx = 0;
                if (info.keys.left) kx -= 6;
                if (info.keys.right) kx += 6;
                info.px += kx * playerDt + (info.vx || 0) * playerDt;
            } else {
                // Smooth horizontal movement plus velocity (lerp factor scaled by playerDt for smoothness)
                info.px += (targetX - info.px) * (1 - Math.pow(1 - 0.08, playerDt)) + (info.vx || 0) * playerDt;
            }

            // Apply gravity (scaled by playerDt)
            info.vy = (info.vy || 0) + (info.gravity || 0.6) * 0.65 * playerDt;
            info.py += info.vy * playerDt;

            // Floor collision (respect subArena if used)
            let groundY = info.subArena && info.moveWithSub ? (info.subHeight - info.pr) : (info.height - info.pr);
            if (info.py >= groundY) {
                info.py = groundY;
                info.vy = 0;
                info.onGround = true;
            } else {
                info.onGround = false;
            }

            // Friction on horizontal velocity (frame-rate independent exponential decay)
            info.vx = (info.vx || 0) * Math.pow(0.9, playerDt);

            // Clamp horizontal position
            if (info.subArena) {
                if (info.moveWithSub) {
                    info.px = Math.max(info.pr, Math.min(info.subWidth - info.pr, info.px));
                } else {
                    info.px = Math.max(info.pr + info.subx, Math.min(info.subWidth + info.subx - info.pr, info.px));
                }
            } else {
                info.px = Math.max(info.pr, Math.min(gameCanvas.width - info.pr, info.px));
            }
        } else {
            let dx = 0; let dy = 0
            if (!options.bhKeyboard) {
                dx = info.pos.x - info.px
                dy = info.pos.y - info.py
                if (info.subArena && info.moveWithSub) {
                    dx -= info.subx 
                    dy -= info.suby
                }
            } else {
                if (info.keys.up) dy -= 5;
                if (info.keys.down) dy += 5;
                if (info.keys.left) dx -= 5;
                if (info.keys.right) dx += 5;
            }
            let dist = Math.hypot(dx, dy);
            if (dist > 1) {
                let angle = Math.atan2(dy, dx);
                const moveStep = options.bhKeyboard ? (info.speed * playerDt) : Math.min(dist, info.speed * playerDt);
                if (info.cellSize) {
                    let npx = info.px + Math.cos(angle) * moveStep, npy = info.py + Math.sin(angle) * moveStep;
                    // Try moving in both axes, then x only, then y only
                    if (canMoveTo(npx, npy)) {
                        info.px = npx; info.py = npy
                    } else if (canMoveTo(npx, info.py)) {
                        info.px = npx;
                    } else if (canMoveTo(info.px, npy)) {
                        info.py = npy
                    }
                } else {
                    info.px += Math.cos(angle) * moveStep;
                    info.py += Math.sin(angle) * moveStep;
                }
                if (info.subArena) {
                    if (info.moveWithSub) {
                        info.px = Math.max(info.pr, Math.min(info.subWidth - info.pr, info.px));
                        info.py = Math.max(info.pr, Math.min(info.subHeight - info.pr, info.py));
                    } else {
                        info.px = Math.max(info.pr + info.subx, Math.min(info.subWidth + info.subx - info.pr, info.px));
                        info.py = Math.max(info.pr + info.suby, Math.min(info.subHeight + info.suby - info.pr, info.py));
                    }
                } else {
                    info.px = Math.max(info.pr, Math.min(gameCanvas.width - info.pr, info.px));
                    info.py = Math.max(info.pr, Math.min(gameCanvas.height - info.pr, info.py));
                }
            }
        }

        // Check for reaching goal
        if (info.goalType) {
            let dist;
            if (info.goalType == "cell") {
                dist = Math.hypot(info.px - (info.goal.x * info.goal.d + info.goal.d / 2), info.py - (info.goal.y * info.goal.d + info.goal.d / 2));
            } else {
                let gx = info.subArena ? (info.px + info.subx) : info.px;
                let gy = info.subArena ? (info.py + info.suby) : info.py;
                dist = Math.hypot(gx - info.goal.x, gy - info.goal.y);
            }
            if (dist < info.goalRadius) {
                exitGame("battle");
                return;
            }
        }

        // Make bullets stop moving if time is stopped
        if (!isTimeStopped) {
            // Bullet movement/spawn code
            for (let i in info.actions) {
                if (info.actions[i].moveFunc && (!info.actions[i].duration || Date.now() < info.startTime + (info.actions[i].duration*1000))) info = info.actions[i].moveFunc(info, ts, i)
            }

            // Move bullets
            for (let b of info.bullets) {
                if (b.vx !== undefined) b.x += b.vx * info.dt;
                if (b.vy !== undefined) b.y += b.vy * info.dt;
            }
        }

        // In-place bullet array compaction (eliminates massive GC stutter from .filter())
        let writeIdx = 0;
        const bullets = info.bullets;
        const bCount = bullets.length;

        for (let i = 0; i < bCount; i++) {
            const b = bullets[i];
            let keep = true;

            if (b._dead || b._hitPlayer) {
                keep = false;
            } else if (b.offScreen) {
                keep = (b.x > info.boxLeft && b.x < info.boxLeft + info.width &&
                        b.y > info.boxTop && b.y < info.boxTop + info.height);
            } else if (b.name && (b.name == "bomb" || b.name == "minibomb") && b.exploded) {
                keep = false;
            } else if (b.name && b.name == "greenSpear") {
                const m = (b.r ?? 80) * 2 + info.width;
                keep = (b.x > -m && b.x < info.width + m && b.y > -m && b.y < info.height + m);
            } else if (b.name && (b.name == "knife" || b.name == "bigKnife")) {
                keep = (b.x > -b.r && b.x < info.width + b.r && b.y > -b.r && b.y < info.height + b.r);
            } else {
                keep = (b.x > -b.r && b.x < window.innerWidth + b.r && b.y > -b.r && b.y < window.innerHeight + b.r);
            }

            if (keep) {
                bullets[writeIdx++] = b;
            }
        }
        bullets.length = writeIdx;

        // Draw bullets (white circles) on bossCanvas
        info.bossCtx.clearRect(0, 0, bossCanvas.width, bossCanvas.height);

        if (info.blindness) {
            // Lazy initialization ensures canvases exist and match viewport dimensions
            if (!info.blindnessDark) {
                info.blindnessOffscreen = document.createElement("canvas");
                info.blindnessOffscreen.width = bossCanvas.width;
                info.blindnessOffscreen.height = bossCanvas.height;
                info.blindnessOffCtx = info.blindnessOffscreen.getContext("2d");

                info.blindnessDark = document.createElement("canvas");
                info.blindnessDark.width = bossCanvas.width;
                info.blindnessDark.height = bossCanvas.height;
                info.blindnessDarkCtx = info.blindnessDark.getContext("2d");
            }

            const gameRect = gameCanvas.getBoundingClientRect();
            const drawX = (info.subArena && info.moveWithSub) ? info.subx + info.px : info.px;
            const drawY = (info.subArena && info.moveWithSub) ? info.suby + info.py : info.py;
            const screenX = gameRect.left + drawX;
            const screenY = gameRect.top + drawY;
            const radius = info.blindness;

            const offscreen = info.blindnessOffscreen;
            const offCtx = info.blindnessOffCtx;
            const darkCanvas = info.blindnessDark;
            const darkCtx = info.blindnessDarkCtx;

            offCtx.clearRect(0, 0, bossCanvas.width, bossCanvas.height);
            darkCtx.clearRect(0, 0, bossCanvas.width, bossCanvas.height);

            // Step 1: Draw bullets onto offscreen layer
            if (!options.performanceMode) {
                offCtx.shadowColor = "#fff";
                offCtx.shadowBlur = 8;
            }
            for (let b of info.bullets) {
                if (b.boxRender) continue;
                b.draw(b, offCtx);
            }

            // Step 2: Clip offscreen layer to visible circle and stamp onto bossCanvas
            info.bossCtx.save();
            info.bossCtx.beginPath();
            info.bossCtx.arc(screenX, screenY, radius, 0, Math.PI * 2);
            info.bossCtx.clip();
            info.bossCtx.drawImage(offscreen, 0, 0);
            info.bossCtx.restore();

            // Step 3: Draw solid black screen on darkCanvas
            // Reset to source-over so fillRect paints opaque black over the cleared canvas
            darkCtx.globalCompositeOperation = "source-over";
            darkCtx.fillStyle = "black";
            darkCtx.fillRect(0, 0, darkCanvas.width, darkCanvas.height);

            // Cut out the radial hole centered on the player
            darkCtx.globalCompositeOperation = "destination-out";
            const gradient = darkCtx.createRadialGradient(screenX, screenY, radius * 0.65, screenX, screenY, radius);
            gradient.addColorStop(0, "rgba(0,0,0,1)");
            gradient.addColorStop(1, "rgba(0,0,0,0)");
            darkCtx.beginPath();
            darkCtx.arc(screenX, screenY, radius, 0, Math.PI * 2);
            darkCtx.fillStyle = gradient;
            darkCtx.fill();

            // Reset back to default composition mode
            darkCtx.globalCompositeOperation = "source-over";

            // Stamp the darkness mask over bossCanvas
            info.bossCtx.drawImage(darkCanvas, 0, 0);
        } else {
            info.bossCtx.save();
            if (!options.performanceMode) {
                info.bossCtx.shadowColor = "#fff";
                info.bossCtx.shadowBlur = 8;
            }
            for (let b of info.bullets) {
                if (b.boxRender) continue;
                b.draw(b, info.bossCtx);
            }
            info.bossCtx.restore();
        }

        // Only call takeDamage once per frame if hit
        let playerHit = false;

        // Check collision between player and each bullet (Optimized via AABB & squared distance)
        for (let b of info.bullets) {
            // Yellow spears that are still approaching or orbiting cannot hit the player yet
            if (b.yellow && b._yellowState !== "striking") continue;
            let playerX = info.px + (info.subArena ? info.subx : 0);
            let playerY = info.py + (info.subArena ? info.suby : 0);

            if (b.name && b.name == "knife") {
                // AABB broadphase pre-filter
                const maxReach = b.r + info.pr + b.width;
                if (Math.abs(playerX - b.x) > maxReach || Math.abs(playerY - b.y) > maxReach) continue;

                // Knife is a rectangle, check if player is within knife's rectangle (approximate as line segment + width)
                const dx = Math.cos(b.angle), dy = Math.sin(b.angle);
                // Project player onto knife axis
                const t = ((playerX - b.x) * dx + (playerY - b.y) * dy);
                if (t >= -b.r+info.pr && t <= b.r - info.pr) {
                    // Perpendicular distance
                    const perp = Math.abs((playerX - b.x) * dy - (playerY - b.y) * dx);
                    if (perp < info.pr + b.width / 2) {
                        playerHit = true;
                        break;
                    }
                }
            } else if (b.name && b.name == "bigKnife") {
                const playerGlobalX = info.boxLeft + playerX;
                const playerGlobalY = info.boxTop + playerY;

                // AABB broadphase pre-filter
                const maxKnifeReach = b.r + info.pr + b.width;
                if (Math.abs(playerGlobalX - b.x) > maxKnifeReach || Math.abs(playerGlobalY - b.y) > maxKnifeReach) continue;

                const x1 = (Math.cos(b.angle) * (-(b.r + info.pr) / 2)) - (Math.sin(b.angle) * (-(b.width + info.pr) / 2)) + b.x;
                const y1 = (Math.sin(b.angle) * (-(b.r + info.pr) / 2)) + (Math.cos(b.angle) * (-(b.width + info.pr) / 2)) + b.y;
                const x2 = (Math.cos(b.angle) * ((b.r + info.pr) / 2)) + b.x;
                const y2 = (Math.sin(b.angle) * ((b.r + info.pr) / 2)) + b.y;
                const x3 = (Math.cos(b.angle) * (-(b.r + info.pr) / 2)) - (Math.sin(b.angle) * ((b.width + info.pr) / 2)) + b.x;
                const y3 = (Math.sin(b.angle) * (-(b.r + info.pr) / 2)) + (Math.cos(b.angle) * ((b.width + info.pr) / 2)) + b.y;
                const dist = info.pointToTriangleDistance(playerGlobalX, playerGlobalY, x1, y1, x2, y2, x3, y3);
                if (dist <= info.pr) {
                    playerHit = true;
                    break;
                }
            } else if (b.boxRender) {
                const dx = playerX - b.x;
                const dy = playerY - b.y;
                const rSum = info.pr + b.r;
                if (dx * dx + dy * dy <= rSum * rSum) {
                    playerHit = true;
                    break;
                }
            } else {
                const dx = (info.boxLeft + playerX) - b.x;
                const dy = (info.boxTop + playerY) - b.y;
                const rSum = info.pr + b.r;
                if (dx * dx + dy * dy <= rSum * rSum) {
                    playerHit = true;
                    break;
                }
            }
        }

        // Consider platform/spike hits set by attacks
        if (info.platformHit) {
            playerHit = true;
            info.platformHit = false;
        }

        // Green-mode: deflect spears that physically touch the shield arc.
        // The shield is a circular arc at radius `info.shieldRadius` from the player center,
        // spanning `info.shieldArc` radians centered on `DIR_ANGLES[shieldDir]`.
        // A spear (line segment with half-width b.width/2) hits the shield when:
        //   1. Its closest point to the player is within shieldRadius Â± (halfLineWidth + spearHalfWidth)
        //   2. The angle from the player to that closest point falls within the shield arc.
        if (info.greenMode) {
            const GREEN_DIR_ANGLES = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4, Math.PI, 5*Math.PI/4, 3*Math.PI/2, 7*Math.PI/4];
            const shieldCenterAngle = GREEN_DIR_ANGLES[info.shieldDir];
            const halfArc    = info.shieldArc / 2;
            const shieldR    = info.shieldRadius;
            const shieldHalf = 5; // half of the drawn lineWidth (7px) for physical thickness

            // Helper: signed angular difference, result in -Ï€â€¦Ï€
            function angDiff(a, b) {
                let d = ((a - b) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI);
                if (d > Math.PI) d -= 2*Math.PI;
                return d;
            }

            let redShieldHit = false;

            for (let b of info.bullets) {
                if (b._greenDeflected) continue;
                // Yellow spears orbiting the shield are not yet striking â€“ skip shield check
                if (b.yellow && b._yellowState !== "striking") continue;

                // Build spear segment endpoints in arena coords
                const halfLen = (b.r ?? 40) * 0.45;
                const spearHalf = (b.width ?? 12) / 2;
                const cos_a = Math.cos(b.angle ?? 0);
                const sin_a = Math.sin(b.angle ?? 0);
                const x1 = b.x - cos_a * halfLen;
                const y1 = b.y - sin_a * halfLen;
                const x2 = b.x + cos_a * halfLen;
                const y2 = b.y + sin_a * halfLen;

                // Find the closest point on the segment to the player
                const segDx = x2 - x1, segDy = y2 - y1;
                const segLen2 = segDx * segDx + segDy * segDy;
                let t = 0;
                if (segLen2 > 0) {
                    t = ((info.px - x1) * segDx + (info.py - y1) * segDy) / segLen2;
                    t = Math.max(0, Math.min(1, t));
                }
                const closestX = x1 + t * segDx;
                const closestY = y1 + t * segDy;

                // Broadphase reach wide enough for the 4x parry window
                const maxReach = shieldR + (spearHalf + shieldHalf) * 4 + 10;
                if (Math.abs(closestX - info.px) > maxReach || Math.abs(closestY - info.py) > maxReach) continue;

                const dx = closestX - info.px;
                const dy = closestY - info.py;
                const dist = Math.hypot(dx, dy);

                const pointAngle = Math.atan2(dy, dx);
                const spearAngle = Math.atan2(b.vy ?? 0, b.vx ?? 0);
                const facingDot = Math.cos(spearAngle - shieldCenterAngle);
                const inShieldArc = Math.abs(angDiff(pointAngle, shieldCenterAngle)) <= halfArc;

                // Blue spear parry range: ONLY active if the spear is in front of the shield and moving toward it
                if (b.blue) {
                    b._inParryRange = inShieldArc && (facingDot < 0) &&
                                      (dist >= shieldR - (spearHalf + shieldHalf) * 4 &&
                                       dist <= shieldR + (spearHalf + shieldHalf) * 4);
                }

                // Distance must be within the physical shield ring
                const tolerance = spearHalf + shieldHalf;
                if (dist < shieldR - tolerance || dist > shieldR + tolerance) continue;

                // Spear must be travelling into the shield face, not away
                if (facingDot >= 0) continue;

                // Check if this angle is within the shield arc
                if (inShieldArc) {
                    if (b.red) {
                        // Red spear hits shield â†’ deal damage and disappear
                        b._greenDeflected = true;
                        b._hitPlayer = true;
                        redShieldHit = true;
                    } else if (b.blue) {
                        // Blue spear at the shield ring: parry only if input was triggered
                        if (info._parryPressed) {
                            info._parryPressed = false;
                            b._greenDeflected = true;
                            b._blueParried = true;
                            b._hitPlayer = true;
                        }
                    } else {
                        // Green or yellow spear hits shield â†’ deflect back
                        b._greenDeflected = true;
                        b.vx *= -1;
                        b.vy *= -1;
                        if (b.angle != null) b.angle = Math.atan2(b.vy, b.vx);
                        if (b.yellow) b._yellowState = "striking";
                    }
                }
            }

            // Apply early parry input only to blue spears that are verified within the shield arc
            if (info._parryPressed) {
                let closest = null, closestDist = Infinity;
                for (let b of info.bullets) {
                    if (!b.blue || b._greenDeflected) continue;
                    if (!b._inParryRange) continue;
                    const d = Math.hypot(b.x - info.px, b.y - info.py);
                    if (d < closestDist) { closestDist = d; closest = b; }
                }
                if (closest) {
                    closest._greenDeflected = true;
                    closest._blueParried = true;
                    closest._hitPlayer = true;
                }
                info._parryPressed = false;
            }

            // If a parry press is still unused (player clicked early, before the spear reached
            // the shield ring), apply it to the nearest in-range blue spear.
            if (info._parryPressed) {
                let closest = null, closestDist = Infinity;
                for (let b of info.bullets) {
                    if (!b.blue || b._greenDeflected) continue;
                    if (!b._inParryRange) continue;
                    const dx = b.x - info.px, dy = b.y - info.py;
                    const d = Math.hypot(dx, dy);
                    if (d < closestDist) { closestDist = d; closest = b; }
                }
                if (closest) {
                    closest._greenDeflected = true;
                    closest._blueParried = true;
                    closest._hitPlayer = true;
                }
                info._parryPressed = false;
            }

            // Strip playerHit for spears deflected before reaching the diamond.
            // Red spears that reach the player body bounce back with no damage.
            // Yellow spears that reach the player body deal damage (like green).
            if (playerHit) {
                playerHit = false;
                for (let b of info.bullets) {
                    if (b._greenDeflected) continue;
                    const dx = info.px - b.x;
                    const dy = info.py - b.y;
                    const rSum = info.pr + (b.width ?? b.r ?? 8) / 2;
                    if (dx * dx + dy * dy <= rSum * rSum) {
                        b._greenDeflected = true;
                        if (b.red) {
                            // Red spear hits player body â†’ bounce back, no damage
                            b.vx *= -1;
                            b.vy *= -1;
                            if (b.angle != null) b.angle = Math.atan2(b.vy, b.vx);
                        } else {
                            // Green, yellow, or blue spear hits player body â†’ deal damage and disappear
                            playerHit = true;
                            b._hitPlayer = true;
                        }
                        break;
                    }
                }
            }

            // Red/yellow shield hit deals damage regardless of the strip above
            if (redShieldHit) playerHit = true;

            // Parry input is consumed per-spear above; clear any remainder here as a safety net
            info._parryPressed = false;
        }

        // Take damage (only when in a BH stage)
        if (playerHit && player && player.bh && player.bh.currentStage && player.bh.currentStage != "none") {
            const now = Date.now();
            // Immortality frames: only allow damage every 100ms
            if (typeof window.lastDamageTime !== "number") window.lastDamageTime = Date.now();
            if (now - window.lastDamageTime > 100) {
                window.lastDamageTime = now;
                if (!info.greenMode && !info.blueMode) bhAttack(player.bh.celestialite.damage.mul(0.666), 3, 0, "randomPlayer")
                if (info.blueMode) bhAttack(player.bh.celestialite.damage.mul(0.333), 3, 0, "randomPlayer")
                if (info.greenMode) bhAttack(player.bh.celestialite.damage.mul(2), 3, 0, "randomPlayer")
            }
        }

        // Start draw
        info.ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
        // SUB ARENA STUFF
        if (info.subArena) {
            // Draw the full arena border (large arena, dashed, glowing)
            info.ctx.save();
            info.ctx.strokeStyle = '#fff';
            info.ctx.lineWidth = 4;
            if (!options.performanceMode) info.ctx.shadowColor = '#fff';
            if (!options.performanceMode) info.ctx.shadowBlur = 12;
            info.ctx.setLineDash([16, 12]);
            info.ctx.strokeRect(0, 0, info.width, info.height);
            info.ctx.setLineDash([]);
            info.ctx.restore();

            // Draw the small arena (solid, glowing)
            info.ctx.save();
            info.ctx.strokeStyle = '#0ff';
            info.ctx.lineWidth = 4;
            if (!options.performanceMode) info.ctx.shadowColor = '#0ff';
            if (!options.performanceMode) info.ctx.shadowBlur = 16;
            info.ctx.strokeRect(info.subx, info.suby, info.subWidth, info.subHeight);
            info.ctx.restore();
        }

        // Draw maze
        if (info.cellSize) {
            info.ctx.save();
            info.ctx.strokeStyle = "#fff";
            if (player.bh.currentStage == "roomTemple") info.ctx.strokeStyle = "#88f"
            info.ctx.lineWidth = 3;
            for (let y = 0; y < info.rows; y++) {
                for (let x = 0; x < info.cols; x++) {
                    const cell = info.maze[y][x];
                    const sx = x * info.cellSize, sy = y * info.cellSize;
                    if (cell.walls[0]) { // top
                        info.ctx.beginPath(); info.ctx.moveTo(sx, sy); info.ctx.lineTo(sx + info.cellSize, sy); info.ctx.stroke();
                    }
                    if (cell.walls[1]) { // right
                        info.ctx.beginPath(); info.ctx.moveTo(sx + info.cellSize, sy); info.ctx.lineTo(sx + info.cellSize, sy + info.cellSize); info.ctx.stroke();
                    }
                    if (cell.walls[2]) { // bottom
                        info.ctx.beginPath(); info.ctx.moveTo(sx + info.cellSize, sy + info.cellSize); info.ctx.lineTo(sx, sy + info.cellSize); info.ctx.stroke();
                    }
                    if (cell.walls[3]) { // left
                        info.ctx.beginPath(); info.ctx.moveTo(sx, sy + info.cellSize); info.ctx.lineTo(sx, sy); info.ctx.stroke();
                    }
                }
            }
            info.ctx.restore();
        }
        // Draw Timer
        if (info.timed) {
            info.ctx.save();
            let now = Date.now();
            let timeLeft = Math.max(0, Math.ceil((info.endTime - now) / 1000));
            info.ctx.font = 'bold 32px monospace';
            info.ctx.textAlign = 'center';
            info.ctx.textBaseline = 'top';
            info.ctx.fillStyle = timeLeft <= 3 ? '#f44' : '#fff';
            if (!options.performanceMode) info.ctx.shadowColor = '#000';
            if (!options.performanceMode) info.ctx.shadowBlur = 6;
            info.ctx.fillText(`Time Left: ${timeLeft}s`, info.width / 2, 10);
            info.ctx.restore();
        }
        // Draw Goal
        if (info.goalType) {
            info.ctx.save();
            info.ctx.beginPath();
            if (info.goalType == "cell") {
                info.ctx.arc(info.goal.x * info.goal.d + info.goal.d / 2, info.goal.y * info.goal.d + info.goal.d / 2, info.goalRadius, 0, 2 * Math.PI);
            } else {
                info.ctx.arc(info.goal.x, info.goal.y, info.goalRadius, 0, 2 * Math.PI);
            }
            info.ctx.fillStyle = "#2f4";
            if (!options.performanceMode) info.ctx.shadowColor = "#2f4";
            if (!options.performanceMode) info.ctx.shadowBlur = 16;
            info.ctx.fill();
            info.ctx.restore();
        }

        // Draw bullets
        info.ctx.save();
        for (let b of info.bullets) {
            if (b.boxRender) {
                b.draw(b, info.ctx)
            }
        }
        info.ctx.restore();

        // Draw sliding platforms and ground spikes if present
        if (info.platforms && info.platforms.length) {
            for (let p of info.platforms) {
                info.ctx.save();
                info.ctx.fillStyle = p.color || '#888';
                if (!options.performanceMode) {
                    info.ctx.shadowColor = '#000';
                    info.ctx.shadowBlur = 8;
                }
                info.ctx.fillRect(p.x, p.y, p.w, p.h);
                // Draw spikes on top of platform if present
                if (p.hasSpikes) {
                    info.ctx.fillStyle = p.spikeColor || '#ddd';
                    const spW = p.spikeW || 12;
                    const spH = p.spikeH || 12;
                    for (let sx = p.x; sx < p.x + p.w; sx += spW) {
                        info.ctx.beginPath();
                        info.ctx.moveTo(sx, p.y);
                        info.ctx.lineTo(Math.min(sx + spW / 2, p.x + p.w), p.y - spH);
                        info.ctx.lineTo(Math.min(sx + spW, p.x + p.w), p.y);
                        info.ctx.closePath();
                        info.ctx.fill();
                    }
                }
                info.ctx.restore();
            }
        }
        if (info.spikes && info.spikes.length) {
            info.ctx.save();
            info.ctx.fillStyle = '#ddd';
            for (let s of info.spikes) {
                const sx = s.x, sy = s.y, sw = s.w, sh = s.h;
                info.ctx.beginPath();
                info.ctx.moveTo(sx, sy + sh);
                info.ctx.lineTo(sx + sw / 2, sy);
                info.ctx.lineTo(sx + sw, sy + sh);
                info.ctx.closePath();
                info.ctx.fill();
            }
            info.ctx.restore();
        }
        // Draw player (red diamond) in the box
        info.ctx.save();
        if (info.subArena && info.moveWithSub) {
            info.ctx.translate(info.subx + info.px, info.suby + info.py);
        } else {
            info.ctx.translate(info.px, info.py);
        }
        if (Date.now() - window.lastDamageTime <= 200) info.ctx.scale(0.9, 0.9);
        info.ctx.rotate(Math.PI / 2);
        info.ctx.beginPath();
        info.ctx.moveTo(0, -info.pr);
        info.ctx.lineTo(info.pr, 0);
        info.ctx.lineTo(0, info.pr);
        info.ctx.lineTo(-info.pr, 0);
        info.ctx.closePath();
        // Blue-mode diamond color
        let invuln = Date.now() - window.lastDamageTime <= 200;
        if (info.blueMode) {
            info.ctx.fillStyle = invuln ? "#116" : "#22a";
        } else if (info.greenMode) {
            info.ctx.fillStyle = invuln ? "#1a4" : "#2e2";
        } else {
            info.ctx.fillStyle = invuln ? "#811" : "#e22";
        }
        if (!options.performanceMode) info.ctx.shadowColor = info.ctx.fillStyle;
        if (!options.performanceMode) info.ctx.shadowBlur = 8;
        info.ctx.fill();
        info.ctx.restore();

        // ── Render and update Black Heart floating combat text ───────────────
        if (info.floatingTexts && info.floatingTexts.length > 0) {
            for (let i = info.floatingTexts.length - 1; i >= 0; i--) {
                const ft = info.floatingTexts[i];
                ft.life--;
                ft.y -= 0.65; // Upward drift

                const progress = ft.life / ft.maxLife;
                const alpha = Math.min(1, progress * 1.6);

                info.ctx.save();
                info.ctx.globalAlpha = alpha;
                info.ctx.font = "bold 13px monospace";
                info.ctx.textAlign = "center";
                info.ctx.textBaseline = "bottom";

                // Dark stroke outline ensures legibility over bright lasers
                info.ctx.lineWidth = 3;
                info.ctx.strokeStyle = "rgba(0, 0, 0, 0.9)";
                info.ctx.strokeText(ft.text, ft.x, ft.y);

                if (!options.performanceMode) {
                    info.ctx.shadowColor = ft.color;
                    info.ctx.shadowBlur = 6;
                }
                info.ctx.fillStyle = ft.color;
                info.ctx.fillText(ft.text, ft.x, ft.y);
                info.ctx.restore();

                if (ft.life <= 0) {
                    info.floatingTexts.splice(i, 1);
                }
            }
        }

        // Green-mode: draw shield arc and 8 direction buttons over the diamond
        if (info.greenMode) {
            const GREEN_DIR_ANGLES = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4, Math.PI, 5*Math.PI/4, 3*Math.PI/2, 7*Math.PI/4];
            const shieldCenterAngle = GREEN_DIR_ANGLES[info.shieldDir];
            const halfArc = info.shieldArc / 2;
            const sR = info.shieldRadius;
            const drawX = (info.subArena && info.moveWithSub) ? info.subx + info.px : info.px;
            const drawY = (info.subArena && info.moveWithSub) ? info.suby + info.py : info.py;

            // Shield arc
            info.ctx.save();
            info.ctx.beginPath();
            info.ctx.arc(drawX, drawY, sR, shieldCenterAngle - halfArc, shieldCenterAngle + halfArc);
            info.ctx.lineWidth = 7;
            info.ctx.strokeStyle = "#0f0";
            if (!options.performanceMode) { info.ctx.shadowColor = "#0f0"; info.ctx.shadowBlur = 20; }
            info.ctx.stroke();
            info.ctx.beginPath();
            info.ctx.arc(drawX, drawY, sR, shieldCenterAngle - halfArc, shieldCenterAngle + halfArc);
            info.ctx.lineWidth = 3;
            info.ctx.strokeStyle = "#aff";
            if (!options.performanceMode) info.ctx.shadowBlur = 0;
            info.ctx.stroke();
            info.ctx.restore();
        }

        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);

    function mouseHandler(e) {
        updatePos(e);
        e.preventDefault();
    }
    function touchHandler(e) {
        updatePos(e, true);
        e.preventDefault();
    }
    function keydownHandler(e) {
        updateKeys(e, true);
        // Blue-spear parry: any keypress counts as a parry attempt in greenMode
        if (info.greenMode) info._parryPressed = true;
        // If blueMode and space pressed, jump
        if (info.blueMode && (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar')) {
            if (info.onGround) {
                const height = info.computedJumpHeight || (Math.abs(info.jumpStrength) || (info.values.jumpMin ?? 40));
                const g = Math.abs(info.gravity) || (info.values.gravity ?? 0.6);
                const vy0 = Math.sqrt(2 * g * height);
                info.vy = -vy0;
                info.onGround = false;
            }
            e.preventDefault();
            return;
        }
        e.preventDefault();
    }
    function keyupHandler(e) {
        updateKeys(e, false);
        e.preventDefault();
    }
    function clickHandler(e) {
        // Blue-spear parry: any click counts as a parry attempt in greenMode
        if (info.greenMode) info._parryPressed = true;
        // Green-mode: clicking sets the shield direction to whichever of the 8 sectors was clicked
        if (info.greenMode) {
            const cr = gameCanvas.getBoundingClientRect();
            const drawX = (info.subArena && info.moveWithSub) ? info.subx + info.px : info.px;
            const drawY = (info.subArena && info.moveWithSub) ? info.suby + info.py : info.py;
            const cx = e.clientX - cr.left - drawX;
            const cy = e.clientY - cr.top  - drawY;
            if (Math.hypot(cx, cy) >= info.pr) {
                let angle = Math.atan2(cy, cx);
                if (angle < 0) angle += 2 * Math.PI;
                info.shieldDir = Math.round(angle / (Math.PI / 4)) % 8;
            }
            e.preventDefault();
            return;
        }
        // Clicking jumps toward clicked horizontal position when in blueMode
        if (info.blueMode) {
            const clickX = e.clientX - info.boxLeft;
            const clickY = e.clientY - info.boxTop;
            // vertical jump toward clicked Y using computed jump height
            if (info.onGround) {
                const dy = info.py - clickY; // positive if click is above
                const absdy = Math.max(0, Math.min(dy, info.height));
                const factor = info.height > 0 ? (absdy / info.height) : 0;
                const jMin = info.values.jumpMin ?? 40;
                const jMax = info.values.jumpMax ?? 220;
                const height = jMin + factor * (jMax - jMin);
                const g = Math.abs(info.gravity) || (info.values.gravity ?? 0.6);
                const vy0 = Math.sqrt(2 * g * height);
                info.vy = -vy0;
                info.onGround = false;
            }
            // nudge horizontal velocity toward click
            const dx = clickX - info.px;
            info.vx = (info.vx || 0) + dx * 0.08;
            e.preventDefault();
            return;
        }
        updatePos(e);
        e.preventDefault();
    }

    if (!options.bhKeyboard) {
        window.addEventListener("mousemove", mouseHandler);
        window.addEventListener("touchmove", touchHandler);
        window.addEventListener("click", clickHandler);
    } else {
        window.addEventListener("keydown", keydownHandler);
        window.addEventListener("keyup", keyupHandler);
        window.addEventListener("click", clickHandler);
    }
    // Green-mode always needs keyboard for shield direction, regardless of bhKeyboard setting
    if (info.greenMode && !options.bhKeyboard) {
        window.addEventListener("keydown", keydownHandler);
        window.addEventListener("keyup", keyupHandler);
    }

    // Save handlers and overlay for cleanup on reload
    bhState.overlay = overlay;
    bhState.bossCanvas = bossCanvas;
    bhState.mouseHandler = mouseHandler;
    bhState.touchHandler = touchHandler;
    bhState.clickHandler = clickHandler;

    // End the minigame after duration
    bhState.timer = setTimeout(() => {
        if (info.active && Date.now() >= info.endTime) {
            exitGame("battle", true);
        }
    }, info.duration * 1000);
}

// --- AUTO-RESUME ON RELOAD ---

let storedInfo = localStorage.getItem('bhState')
if (storedInfo && storedInfo != "") {
    storedInfo = JSON.parse(storedInfo)
    if (storedInfo.active) {
        const bhState = storedInfo;
        // Calculate remaining time
        const elapsed = (Date.now() - (bhState.startTime || Date.now())) / 1000;
        const remaining = Math.max(0.1, (bhState.duration || 12) - elapsed);
        let newValues = bhState.values
        newValues.duration = remaining
        newValues.saveContent = true
        if (remaining > 0.1) {
            setTimeout(() => {
                bulletHell(bhState.actions, newValues);
            }, 500)
        } else {
            // If time is up, clean up state
            setTimeout(() => {
                if (storedInfo.exitAction) storedInfo.exitAction()
                player.subtabs["bh"]["stuff"] = "battle";
                player.universe = "U3"
                bhState.active = false;
                options.fullscreen = bhState.full;
                if (bhState.timed) bhAttack(Decimal.mul(player.bh.celestialite.damage, 3), 3, 0, "allPlayer")
                storedInfo.active = false
                localStorage.setItem('bhState', JSON.stringify(storedInfo));
            }, 500)
        }
    } else {
        setTimeout(() => {
            const bhState = storedInfo
            if (player && player.subtabs && player.subtabs["bh"]["stuff"] == "bullet") {
                if (storedInfo.exitAction) storedInfo.exitAction()
                player.subtabs["bh"]["stuff"] = "battle";
                player.universe = "U3"
                if (player.bh && player.bh.currentStage && player.bh.currentStage !== "none") {
                    bhState.active = false;
                    options.fullscreen = bhState.full;
                    if (bhState.timed) bhAttack(Decimal.mul(player.bh.celestialite.damage, 3), 3, 0, "allPlayer")
                } else {
                    options.fullscreen = false
                }
                storedInfo.active = false
                localStorage.setItem('bhState', JSON.stringify(storedInfo));
            }
        }, 1000)
    }
}

BHB.none = {}
BHB.diamondAttack = {
    //bulletHell({"diamondAttack": {diamondAmount: 2, intervalDiv: 1}}, {duration: 10})
    codeFunc() {
        const diamondRadius = bulletHellNeo.actions["diamondAttack"].diamondRadius ?? 40;
        for (let i = 0; i < bulletHellNeo.actions["diamondAttack"].diamondAmount; i++) {
            let angleOffset = (2 * Math.PI * i) / bulletHellNeo.actions["diamondAttack"].diamondAmount;
            bulletHellNeo.bullets.push({
                name: "diamond",
                x: bulletHellNeo.boxLeft + bulletHellNeo.px + 200 * Math.cos(angleOffset),
                y: bulletHellNeo.boxTop + bulletHellNeo.py + 200 * Math.sin(angleOffset),
                vx: 0,
                vy: 0,
                r: diamondRadius,
                orbitRadius: 200,
                orbitAngle: angleOffset,
                orbitSpeed: 0.015 + 0.003 * i, // slightly different speeds
                shootInterval: (500 + Math.floor(Math.random() * 600) + i * 150) / (bulletHellNeo.actions["diamondAttack"].intervalDiv || 1), // each diamond has a different interval
                lastShotTime: 0,
                draw(b, bossCtx) {
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(Math.PI / 2); // 90deg
                    bossCtx.beginPath();
                    bossCtx.moveTo(0, -b.r);
                    bossCtx.lineTo(b.r, 0);
                    bossCtx.lineTo(0, b.r);
                    bossCtx.lineTo(-b.r, 0);
                    bossCtx.closePath();
                    bossCtx.fillStyle = "#fff";
                    if (!options.performanceMode) bossCtx.shadowColor = "#fff";
                    if (!options.performanceMode) bossCtx.shadowBlur = 16;
                    bossCtx.fill();
                    bossCtx.resetTransform()
                }
            });
        }
    },
    moveFunc() {
        // Update each diamond's orbit and position, and handle shooting
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "diamond") {
                b.orbitAngle += b.orbitSpeed * bulletHellNeo.delta;
                const playerGlobalX = bulletHellNeo.boxLeft + bulletHellNeo.px;
                const playerGlobalY = bulletHellNeo.boxTop + bulletHellNeo.py;
                const targetBx = playerGlobalX + b.orbitRadius * Math.cos(b.orbitAngle);
                const targetBy = playerGlobalY + b.orbitRadius * Math.sin(b.orbitAngle);
                // Smoothly move boss towards target position (lerp)
                const lerpFactor = 1 - Math.pow(1 - 0.05, bulletHellNeo.delta ?? 1);
                b.x += (targetBx - b.x) * lerpFactor * bulletHellNeo.delta;
                b.y += (targetBy - b.y) * lerpFactor * bulletHellNeo.delta;

                // Each diamond shoots at its own interval
                const speed = bulletHellNeo.actions["diamondAttack"].enemySpeed ?? 5
                if (!b.lastShotTime) b.lastShotTime = Date.now();
                if (Date.now() - b.lastShotTime > b.shootInterval) {
                    bulletHellNeo.shootAtPlayer(b.x, b.y, "diamondAttack", speed);
                    b.lastShotTime = Date.now();
                }
            }
        }
    },
}

BHB.rotatingCircleRadialBurst = {
    //bulletHell({"rotatingCircleRadialBurst": {locX: 250, locY: 250, circleAmount: 4, burstInterval: 1200, orbitSpeed: 0.015, orbitRadius: 400, bulletsPerBurst: 6, enemySpeed: 6, bulletSpeed: 5}}, {width: 500, duration: 12})
    codeFunc() {
        for (let i = 0; i < bulletHellNeo.actions["rotatingCircleRadialBurst"].circleAmount; i++) {
            let angleOffset = (2 * Math.PI * i) / bulletHellNeo.actions["rotatingCircleRadialBurst"].circleAmount;
            bulletHellNeo.bullets.push({
                name: "circle",
                x: bulletHellNeo.boxLeft + bulletHellNeo.actions["rotatingCircleRadialBurst"].locX + 200 * Math.cos(angleOffset),
                y: bulletHellNeo.boxTop + bulletHellNeo.actions["rotatingCircleRadialBurst"].locY + 200 * Math.sin(angleOffset),
                vx: 0,
                vy: 0,
                r: 40,
                orbitRadius: bulletHellNeo.actions["rotatingCircleRadialBurst"].orbitRadius,
                orbitAngle: angleOffset,
                orbitSpeed: bulletHellNeo.actions["rotatingCircleRadialBurst"].orbitSpeed, // slightly different speeds
                lastBurstTime: 0,
                draw(b, ctx) {
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                    ctx.fillStyle = "#eee";
                    if (!options.performanceMode) ctx.shadowColor = "#fff";
                    if (!options.performanceMode) ctx.shadowBlur = 12;
                    ctx.fill()
                }
            });
        }
    },
    moveFunc() {
        // Ensure sensible defaults so bursts actually spawn
        bulletHellNeo.actions["rotatingCircleRadialBurst"].bulletsPerBurst = bulletHellNeo.actions["rotatingCircleRadialBurst"].bulletsPerBurst || 12;
        bulletHellNeo.actions["rotatingCircleRadialBurst"].bulletSpeed = bulletHellNeo.actions["rotatingCircleRadialBurst"].bulletSpeed || 5;

        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "circle") {
                b.orbitAngle += b.orbitSpeed * (bulletHellNeo.delta ?? 1);
                const playerGlobalX = bulletHellNeo.boxLeft + bulletHellNeo.actions["rotatingCircleRadialBurst"].locX;
                const playerGlobalY = bulletHellNeo.boxTop + bulletHellNeo.actions["rotatingCircleRadialBurst"].locY;
                const targetBx = playerGlobalX + b.orbitRadius * Math.cos(b.orbitAngle);
                const targetBy = playerGlobalY + b.orbitRadius * Math.sin(b.orbitAngle);
                // Smoothly move boss towards target position (frame-rate independent lerp)
                const lerpFactor = 1 - Math.pow(1 - 0.05, bulletHellNeo.delta ?? 1);
                b.x += (targetBx - b.x) * lerpFactor;
                b.y += (targetBy - b.y) * lerpFactor;

                // Burst
                if (!b.lastBurstTime) b.lastBurstTime = Date.now()
                if (Date.now() - b.lastBurstTime > bulletHellNeo.actions["rotatingCircleRadialBurst"].burstInterval) {
                    bulletHellNeo.fireRadialBurst(b.x, b.y, "rotatingCircleRadialBurst")
                    b.lastBurstTime = Date.now()
                }
            }
        }
    },
}

BHB.bulletRain = {
    //bulletHell({"bulletRain": {bulletPerSec: 10}}, {duration: 12})
    moveFunc() {
        // Rain Bullets
        const bulletRadius = bulletHellNeo.actions["bulletRain"].bulletRadius ?? 12;
        const bulletSpeed = bulletHellNeo.actions["bulletRain"].enemySpeed ?? 4;
        if (!bulletHellNeo.actions["bulletRain"].lastTime) bulletHellNeo.actions["bulletRain"].lastTime = Date.now();
        const bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["bulletRain"].lastTime) / 1000) * bulletHellNeo.actions["bulletRain"].bulletPerSec); // LAST NUMBER IS AMOUNT OF BULLETS PER SECOND
        for (let i = 0; i < bulletsToSpawn; i++) {
            let bx = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by = -bulletRadius;
            let bul = {x: bx, y: by, vx: 0, vy: bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul);
        }
        if (bulletsToSpawn > 0) bulletHellNeo.actions["bulletRain"].lastTime = Date.now();
    },
}

BHB.inverseRain = {
    //bulletHell({"inverseRain": {bulletPerSec: 10}}, {duration: 12})
    moveFunc() {
        // Rain Bullets
        const bulletRadius = bulletHellNeo.actions["inverseRain"].bulletRadius ?? 12;
        const bulletSpeed = 4;
        if (!bulletHellNeo.actions["inverseRain"].lastTime) bulletHellNeo.actions["inverseRain"].lastTime = Date.now();
        const bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["inverseRain"].lastTime) / 1000) * bulletHellNeo.actions["inverseRain"].bulletPerSec); // LAST NUMBER IS AMOUNT OF BULLETS PER SECOND
        for (let i = 0; i < bulletsToSpawn; i++) {
            let bx = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by = window.innerHeight + bulletRadius;
            let bul = {x: bx, y: by, vx: 0, vy: -bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul);
        }
        if (bulletsToSpawn > 0) bulletHellNeo.actions["inverseRain"].lastTime = Date.now();
    },
}

BHB.movingCircleRadialBurstAttack = {
    //bulletHell({"movingCircleRadialBurstAttack": {circleAmount: 1, burstInterval: 1200, bulletsPerBurst: 18, enemySpeed: 6, bulletSpeed: 5}}, {duration: 12})
    codeFunc() {
        for (let i = 0; i < bulletHellNeo.actions["movingCircleRadialBurstAttack"].circleAmount; i++) {
            bulletHellNeo.bullets.push({
                name: "circle",
                x: Math.random() * (bulletHellNeo.width - 120) + 60 + bulletHellNeo.boxLeft,
                y: Math.random() * (bulletHellNeo.height - 120) + 60 + bulletHellNeo.boxTop,
                vx: (Math.random() - 0.5) * bulletHellNeo.actions["movingCircleRadialBurstAttack"].enemySpeed * 2,
                vy: (Math.random() - 0.5) * bulletHellNeo.actions["movingCircleRadialBurstAttack"].enemySpeed * 2,
                r: 40,
                lastBurstTime: 0,
                draw(b, ctx) {
                    ctx.beginPath();
                    ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                    ctx.fillStyle = "#eee";
                    if (!options.performanceMode) ctx.shadowColor = "#fff";
                    if (!options.performanceMode) ctx.shadowBlur = 12;
                    ctx.fill()
                }
            });
        }
    },
    moveFunc() {
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "circle") {
                // Bounce off walls
                if (b.x < b.r + bulletHellNeo.boxLeft) {b.x = b.r + bulletHellNeo.boxLeft; b.vx *= -1}
                if (b.x > bulletHellNeo.width - b.r + bulletHellNeo.boxLeft) {b.x = bulletHellNeo.width - b.r + bulletHellNeo.boxLeft; b.vx *= -1}
                if (b.y < b.r + bulletHellNeo.boxTop) {b.y = b.r + bulletHellNeo.boxTop; b.vy *= -1}
                if (b.y > bulletHellNeo.height - b.r + bulletHellNeo.boxTop) {b.y = bulletHellNeo.height - b.r + bulletHellNeo.boxTop; b.vy *= -1}

                // Burst
                if (!b.lastBurstTime) b.lastBurstTime = Date.now()
                if (Date.now() - b.lastBurstTime > bulletHellNeo.actions["movingCircleRadialBurstAttack"].burstInterval) {
                    bulletHellNeo.fireRadialBurst(b.x, b.y, "movingCircleRadialBurstAttack")
                    b.lastBurstTime = Date.now()
                }
            }
        }
    },
}

BHB.knifeThrow = {
    //bulletHell({"knifeThrow": {knifeLength: 64, knifeWidth: 16, enemySpeed: 6, knifePerSec: 1.2}}, {width: 500, height: 300, duration: 15})
    moveFunc() {
        // Spawn knives
        if (!bulletHellNeo.actions["knifeThrow"].lastTime) bulletHellNeo.actions["knifeThrow"].lastTime = Date.now();
        const knivesToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["knifeThrow"].lastTime) / 1000) * bulletHellNeo.actions["knifeThrow"].knifePerSec);
        for (let i = 0; i < knivesToSpawn; i++) {
            bulletHellNeo.spawnKnife("knifeThrow");
        }
        if (knivesToSpawn > 0) bulletHellNeo.actions["knifeThrow"].lastTime = Date.now();
    },
}

BHB.bouncingDiamond = {
    //bulletHell({"bouncingDiamond": {diamondCount: 6, enemySpeed: 3}}, {duration: 15})
    codeFunc() {
        const br = 25;
        for (let i = 0; i < bulletHellNeo.actions["bouncingDiamond"].diamondCount; i++) {
            // Random position, not too close to player
            let angle = Math.random() * 2 * Math.PI;
            let dist = Math.random() * (bulletHellNeo.width / 2 - br - bulletHellNeo.pr) + br + bulletHellNeo.pr + 10;
            let bx = bulletHellNeo.width / 2 + Math.cos(angle) * dist + bulletHellNeo.boxLeft;
            let by = bulletHellNeo.height / 2 + Math.sin(angle) * dist + bulletHellNeo.boxTop;
            // Random velocity
            let theta = Math.random() * 2 * Math.PI;
            let vx = Math.cos(theta) * bulletHellNeo.actions["bouncingDiamond"].enemySpeed;
            let vy = Math.sin(theta) * bulletHellNeo.actions["bouncingDiamond"].enemySpeed;
            bulletHellNeo.bullets.push({
                name: "diamond",
                x: bx,
                y: by,
                vx: vx,
                vy: vy,
                r: br,
                bouncy: true,
                draw(b, bossCtx) {
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(Math.PI / 2); // 90deg
                    bossCtx.beginPath();
                    bossCtx.moveTo(0, -b.r);
                    bossCtx.lineTo(b.r, 0);
                    bossCtx.lineTo(0, b.r);
                    bossCtx.lineTo(-b.r, 0);
                    bossCtx.closePath();
                    bossCtx.fillStyle = "#fff";
                    if (!options.performanceMode) bossCtx.shadowColor = "#fff";
                    if (!options.performanceMode) bossCtx.shadowBlur = 16;
                    bossCtx.fill();
                    bossCtx.resetTransform()
                },
            });
        }
    },
}

BHB.radialKnifeBurstAttack = {
    //bulletHell({"radialKnifeBurstAttack": {knifeLength: 64, knifeWidth: 16, burstInterval: 1500, bulletsPerBurst: 5, enemySpeed: 8}}, {duration: 12, width: 500})
    moveFunc() {
        // Fire knife burst
        if (!bulletHellNeo.actions["radialKnifeBurstAttack"].lastTime) bulletHellNeo.actions["radialKnifeBurstAttack"].lastTime = Date.now();
        if (Date.now() - bulletHellNeo.actions["radialKnifeBurstAttack"].lastTime > bulletHellNeo.actions["radialKnifeBurstAttack"].burstInterval) {
            bulletHellNeo.fireKnifeBurst("radialKnifeBurstAttack");
            bulletHellNeo.actions["radialKnifeBurstAttack"].lastTime = Date.now();
        }
    },
}

//bulletHell({"bulletRain": {bulletPerSec: 10}, "knifeThrow": {knifeLength: 64, knifeWidth: 16, enemySpeed: 6, knifePerSec: 1.2}}, {duration: 15})

//bulletHell({}, {duration: 15, timed: true, cellSize: 50, start: "cell", goal: "cell"})
//bulletHell({"bouncingDiamond": {diamondCount: 6, enemySpeed: 3}}, {width: 1000, height: 700, duration: 60, timed: true, cellSize: 40, start: "cell", goal: "cell"})

//bulletHell({"knifeThrow": {knifeLength: 64, knifeWidth: 16, enemySpeed: 6, knifePerSec: 2}}, {width: 1000, height: 500, duration: 15, subArena: true, subWidth: 300})

BHB.bombAttack = {
    //bulletHell({"bombAttack": {bombsPerSecond: 1, bombFallSpeed: 4, miniBombCount: 3, miniBombSpeed: 5, miniBombDelay: 600, bulletCount: 5, bulletSpeed: 3}}, {duration: 15})
    moveFunc() {
        // Spawn bombs
        if (!bulletHellNeo.actions["bombAttack"].lastTime) bulletHellNeo.actions["bombAttack"].lastTime = Date.now();
        const bombsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["bombAttack"].lastTime) / 1000) * bulletHellNeo.actions["bombAttack"].bombsPerSecond);
        for (let i = 0; i < bombsToSpawn; i++) {
            let x = 60 + Math.random() * (bulletHellNeo.width - 120);
            bulletHellNeo.bullets.push({
                name: "bomb",
                boxRender: true, // RENDER IN BOX
                x: x,
                y: -24,
                r: 24,
                vx: 0,
                vy: bulletHellNeo.actions["bombAttack"].bombFallSpeed,
                exploded: false,
                explodeTime: null,
                draw(b, bossCtx) {
                    bossCtx.beginPath();
                    bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                    bossCtx.fillStyle = '#fff';
                    if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                    if (!options.performanceMode) bossCtx.shadowBlur = 12;
                    bossCtx.fill();
                },
            });
        }
        if (bombsToSpawn > 0) bulletHellNeo.actions["bombAttack"].lastTime = Date.now();

        // Move bombs
        for (let b of bulletHellNeo.bullets) {
            if (b.name == "bomb" && !b.exploded && b.y > bulletHellNeo.height * 0.7) {
                b.exploded = true
                b.explodeTime = Date.now()
                // Spawn mini-bullets in a radial pattern
                for (let j = 0; j < bulletHellNeo.actions["bombAttack"].miniBombCount; j++) {
                    let angle = (2 * Math.PI * j) / bulletHellNeo.actions["bombAttack"].miniBombCount
                    bulletHellNeo.bullets.push({
                        name: "minibomb",
                        boxRender: true, // RENDER IN BOX
                        x: b.x,
                        y: b.y,
                        r: 12,
                        vx: Math.cos(angle) * bulletHellNeo.actions["bombAttack"].miniBombSpeed,
                        vy: Math.sin(angle) * bulletHellNeo.actions["bombAttack"].miniBombSpeed,
                        exploded: false,
                        explodeTime: Date.now() + bulletHellNeo.actions["bombAttack"].miniBombDelay,
                        draw(b, bossCtx) {
                            bossCtx.beginPath();
                            bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                            bossCtx.fillStyle = '#fff';
                            if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                            if (!options.performanceMode) bossCtx.shadowBlur = 8;
                            bossCtx.fill();
                        },
                    })
                }
            }
            if (b.name == "minibomb" && !b.exploded && Date.now() >= b.explodeTime) {
                b.exploded = true
                // Spawn bullets in a radial pattern
                for (let k = 0; k < bulletHellNeo.actions["bombAttack"].bulletCount; k++) {
                    let angle = (2 * Math.PI * k) / bulletHellNeo.actions["bombAttack"].bulletCount;
                    bulletHellNeo.bullets.push({
                        boxRender: true, // RENDER IN BOX
                        x: b.x,
                        y: b.y,
                        r: 8,
                        vx: Math.cos(angle) * bulletHellNeo.actions["bombAttack"].bulletSpeed,
                        vy: Math.sin(angle) * bulletHellNeo.actions["bombAttack"].bulletSpeed,
                        draw(b, bossCtx) {
                            bossCtx.beginPath();
                            bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
                            bossCtx.fillStyle = '#fff';
                            if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                            if (!options.performanceMode) bossCtx.shadowBlur = 4;
                            bossCtx.fill();
                        },
                    });
                }
            }
        }
    },
}

//bulletHell({"bulletRain": {bulletPerSec: 18}, "knifeThrow": {knifeLength: 64, knifeWidth: 16, enemySpeed: 8, knifePerSec: 1.5}}, {width: window.innerWidth, height: window.innerHeight, duration: 15})

BHB.centerSpiralAttack = {
    //bulletHell({"centerSpiralAttack": {spiralAngle: 0, spiralRate: 0.325, spiralInterval: 30, radialStart: 64, bulletSpeed: 7, spiralKnives: true, knifeLength: 64, knifeWidth: 16}}, {width: window.innerWidth, height: window.innerHeight, duration: 15})
    moveFunc() {
        // Spiral fire
        if (!bulletHellNeo.actions["centerSpiralAttack"].lastTime) bulletHellNeo.actions["centerSpiralAttack"].lastTime = Date.now();
        if (Date.now() - bulletHellNeo.actions["centerSpiralAttack"].lastTime > bulletHellNeo.actions["centerSpiralAttack"].spiralInterval) {
            let spiX = bulletHellNeo.width / 2 + bulletHellNeo.boxLeft
            let spiY = bulletHellNeo.height / 2 + bulletHellNeo.boxTop
            if (bulletHellNeo.actions["centerSpiralAttack"].locX) spiX = bulletHellNeo.actions["centerSpiralAttack"].locX + bulletHellNeo.boxLeft
            if (bulletHellNeo.actions["centerSpiralAttack"].locY) spiY = bulletHellNeo.actions["centerSpiralAttack"].locY + bulletHellNeo.boxTop
            bulletHellNeo.spawnSpiralProjectile(spiX, spiY, bulletHellNeo.actions["centerSpiralAttack"].radialStart, "centerSpiralAttack")
            bulletHellNeo.actions["centerSpiralAttack"].spiralAngle += bulletHellNeo.actions["centerSpiralAttack"].spiralRate;
            bulletHellNeo.actions["centerSpiralAttack"].lastTime = Date.now();
        }
    },
}

BHB.centerSpreadAttack = {
    //bulletHell({"centerSpreadAttack": {bulletSpeed: 6, spreadInterval: 1000, spreadCount: 7, spreadAngle: Math.PI/3}}, {width: window.innerWidth, height: window.innerHeight, duration: 15})
    moveFunc() {
        if (!bulletHellNeo.actions["centerSpreadAttack"].lastTime) bulletHellNeo.actions["centerSpreadAttack"].lastTime = Date.now();
        if (Date.now() - bulletHellNeo.actions["centerSpreadAttack"].lastTime > bulletHellNeo.actions["centerSpreadAttack"].spreadInterval) {
            bulletHellNeo.shootSpreadAtPlayer(bulletHellNeo.width / 2 + bulletHellNeo.boxLeft, bulletHellNeo.height / 2 + bulletHellNeo.boxTop, "centerSpreadAttack");
            bulletHellNeo.actions["centerSpreadAttack"].lastTime = Date.now();
        }
    },
}

BHB.centerSingleAttack = {
    //bulletHell({"centerSingleAttack": {bulletSpeed: 6, shootInterval: 1000}}, {width: window.innerWidth, height: window.innerHeight, duration: 15})
    moveFunc() {
        if (!bulletHellNeo.actions["centerSingleAttack"].lastTime) bulletHellNeo.actions["centerSingleAttack"].lastTime = Date.now();
        if (Date.now() - bulletHellNeo.actions["centerSingleAttack"].lastTime > bulletHellNeo.actions["centerSingleAttack"].shootInterval) {
            bulletHellNeo.shootAtPlayer(bulletHellNeo.width / 2 + bulletHellNeo.boxLeft, bulletHellNeo.height / 2 + bulletHellNeo.boxTop, "centerSingleAttack", bulletHellNeo.actions["centerSingleAttack"].bulletSpeed);
            bulletHellNeo.actions["centerSingleAttack"].lastTime = Date.now();
        }
    },
}

BHB.centerIcon = {
    //bulletHell({"centerIcon": {radius: 64, fillColor: "#fff", strokeColor: "#e22", symbol: "⊘"}}, {width: window.innerWidth, height: window.innerHeight, duration: 15})
    codeFunc() {
        let curX = bulletHellNeo.width / 2 + bulletHellNeo.boxLeft
        let curY = bulletHellNeo.height / 2 + bulletHellNeo.boxTop
        if (bulletHellNeo.actions["centerIcon"].locX) curX = bulletHellNeo.actions["centerIcon"].locX
        if (bulletHellNeo.actions["centerIcon"].locY) curY = bulletHellNeo.actions["centerIcon"].locY
        bulletHellNeo.bullets.push({
            name: "symbol",
            boxRender: true,
            symbol: bulletHellNeo.actions["centerIcon"].symbol,
            fill: bulletHellNeo.actions["centerIcon"].fillColor,
            stroke: bulletHellNeo.actions["centerIcon"].strokeColor,
            angle: 0,
            x: curX,
            y: curY,
            vx: 0,
            vy: 0,
            r: bulletHellNeo.actions["centerIcon"].radius,
            draw(b, bossCtx) {
                // Draw big symbol (âŠ˜)
                bossCtx.save();
                bossCtx.translate(b.x, b.y);
                bossCtx.font = 'bold ' + b.r*2 + 'px serif';
                bossCtx.textAlign = 'center';
                bossCtx.textBaseline = 'middle';
                bossCtx.globalAlpha = 0.92;
                if (!options.performanceMode) bossCtx.shadowColor = b.fillColor;
                if (!options.performanceMode) bossCtx.shadowBlur = 32;
                bossCtx.fillStyle = b.fill;
                bossCtx.fillText(b.symbol, 0, 0);
                bossCtx.globalAlpha = 1;
                if (!options.performanceMode) bossCtx.shadowBlur = 0;
                bossCtx.lineWidth = 6;
                bossCtx.strokeStyle = b.stroke;
                bossCtx.strokeText(b.symbol, 0, 0);
                bossCtx.restore();
                /*
                // Draw a spiral pattern inside
                bossCtx.save();
                bossCtx.translate(b.x, b.y - 5);
                bossCtx.rotate(b.angle);
                bossCtx.strokeStyle = b.stroke;
                bossCtx.lineWidth = 2;
                for (let i = 0; i < 8; i++) {
                    bossCtx.beginPath();
                    bossCtx.arc(0, 0, b.r, i * Math.PI / 4, i * Math.PI / 4 + Math.PI / 8);
                    bossCtx.stroke();
                }
                bossCtx.restore();
                */
            },
        })
    },
    moveFunc() {
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "symbol") {
                b.angle += 1.44
            }
        }
    },
}

//bulletHell({"centerSpiralAttack": {spiralAngle: 0, spiralRate: 0.325, spiralInterval: 30, radialStart: 64, bulletSpeed: 7, spiralKnives: true, knifeLength: 64, knifeWidth: 16}, "bouncingDiamond": {diamondCount: 3, enemySpeed: 4}, "centerSpreadAttack": {bulletSpeed: 6, spreadInterval: 1000, spreadCount: 7, spreadAngle: Math.PI/3}, "centerIcon": {radius: 64, fillColor: "#fff", strokeColor: "#e22", symbol: "âŠ˜"}}, {width: window.innerWidth, height: window.innerHeight, duration: 15, transparent: true, saveContent: true})

BHB.finalMatosAttack = {
    //bulletHell({"finalMatosAttack": {radius: 64, fillColor: "#fff", strokeColor: "#e22", symbol: "⊘", burstBullets: 8, burstViolence: 0.5, lungeTimer: 0, lungeCooldown: 0, explosionBurstTimer: 0, explosionBurstCount: 0, lastTick: false}, "bulletRain": {bulletPerSec: 12, duration: 15}, "knifeThrow": {knifeLength: 64, knifeWidth: 16, enemySpeed: 8, knifePerSec: 1.2, duration: 15}}, {width: window.innerWidth, height: window.innerHeight, duration: 19, transparent: true, saveContent: true})
    codeFunc() {
        bulletHellNeo.bullets = bulletHellNeo.bullets.filter(b => {
            if (b.name && (b.name == "diamond" || b.name == "symbol")) return false
        });

        bulletHellNeo.bullets.push({
            name: "movingSymbol",
            boxRender: true,
            symbol: bulletHellNeo.actions["finalMatosAttack"].symbol,
            fill: bulletHellNeo.actions["finalMatosAttack"].fillColor,
            stroke: bulletHellNeo.actions["finalMatosAttack"].strokeColor,
            x: bulletHellNeo.width / 2,
            y: bulletHellNeo.height / 2,
            r: bulletHellNeo.actions["finalMatosAttack"].radius,
            vx: 0,
            vy: 0,
            pulse: 0,
            pulsingRed: false,
            visible: true,
            burst: false,
            startTime: Date.now(),
            draw(b, bossCtx) {
                if (b.visible) {
                    // Draw big symbol (âŠ˜)
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    let pulseScale = 1 + 0.18 * Math.sin(b.pulse * 2);
                    bossCtx.scale(pulseScale, pulseScale);
                    bossCtx.font = 'bold ' + b.r*2 + 'px serif';
                    bossCtx.textAlign = 'center';
                    bossCtx.textBaseline = 'middle';
                    bossCtx.globalAlpha = 0.92;
                    if (!options.performanceMode) bossCtx.shadowColor = b.pulsingRed ? '#e22' : '#fff';
                    if (!options.performanceMode) bossCtx.shadowBlur = 32;
                    bossCtx.fillStyle = b.pulsingRed ? '#e22' : b.fill;
                    bossCtx.fillText(b.symbol, 0, 0);
                    bossCtx.globalAlpha = 1;
                    if (!options.performanceMode) bossCtx.shadowBlur = 0;
                    bossCtx.lineWidth = 6;
                    bossCtx.strokeStyle = b.pulsingRed ? '#fff' : b.stroke;
                    bossCtx.strokeText(b.symbol, 0, 0);
                    bossCtx.restore();
                }
            },
        })
    },
    moveFunc() {
        let dt = Date.now() - (bulletHellNeo.actions["finalMatosAttack"].lastTick || Date.now());
        bulletHellNeo.actions["finalMatosAttack"].lastTick = Date.now();
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "movingSymbol") {
                if (b.visible && Date.now() > b.startTime + 15000) {
                    b.visible = false
                }
                
                // Phase 4: Symbol lunges, pulses, shoots in bursts, throws knives
                if (b.visible) {
                    // Lunge logic
                    if (!b.pulsingRed && bulletHellNeo.actions["finalMatosAttack"].lungeCooldown <= 0) {
                        bulletHellNeo.actions["finalMatosAttack"].lungeTimer = 1200;
                        let dx = bulletHellNeo.px - b.x;
                        let dy = bulletHellNeo.py - b.y;
                        let dist = Math.hypot(dx, dy);
                        b.vx = (dx / dist) * 7;
                        b.vy = (dy / dist) * 7;
                        b.pulsingRed = true;
                    } else if (!b.pulsingRed) {
                        bulletHellNeo.actions["finalMatosAttack"].lungeCooldown -= dt;
                    }
                    if (b.pulsingRed) {
                        bulletHellNeo.actions["finalMatosAttack"].lungeTimer -= dt;
                        if (bulletHellNeo.actions["finalMatosAttack"].lungeTimer <= 0) {
                            b.vx = 0;
                            b.vy = 0;
                            b.pulsingRed = false;
                            bulletHellNeo.actions["finalMatosAttack"].lungeCooldown = 1200 + Math.random() * 800;
                        }
                    }

                    // Pulse
                    b.pulse += dt * 0.008

                    // Shoot burst at player
                    if (!bulletHellNeo.actions["finalMatosAttack"].lastTime) bulletHellNeo.actions["finalMatosAttack"].lastTime = Date.now();
                    if (Date.now() - bulletHellNeo.actions["finalMatosAttack"].lastTime > 650) {
                        let dx = bulletHellNeo.px - b.x;
                        let dy = bulletHellNeo.py - b.y;
                        let baseAngle = Math.atan2(dy, dx);
                        for (let i = 0; i < bulletHellNeo.actions["finalMatosAttack"].burstBullets; i++) {
                            let spread = (i - (bulletHellNeo.actions["finalMatosAttack"].burstBullets - 1) / 2) * bulletHellNeo.actions["finalMatosAttack"].burstViolence;
                            let angle = baseAngle + spread + (Math.random() - 0.5) * 0.18;
                            let vx = Math.cos(angle) * 8 * (0.9 + Math.random() * 0.3);
                            let vy = Math.sin(angle) * 8 * (0.9 + Math.random() * 0.3);
                            bulletHellNeo.bullets.push({x: b.x, y: b.y, r: 12, vx, vy, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}});
                        }
                        // Randomize next burst
                        bulletHellNeo.actions["finalMatosAttack"].burstBullets = 7 + Math.floor(Math.random() * 4);
                        bulletHellNeo.actions["finalMatosAttack"].burstViolence = 0.25 + Math.random() * 0.5;

                        bulletHellNeo.actions["finalMatosAttack"].lastTime = Date.now();
                    }
                } else {
                    if (!b.burst) {
                        bulletHellNeo.actions["finalMatosAttack"].explosionBurstTimer += dt;
                        if (bulletHellNeo.actions["finalMatosAttack"].explosionBurstCount < 4 && bulletHellNeo.actions["finalMatosAttack"].explosionBurstTimer > 220) {
                            let N = 32;
                            let baseAngle = Math.random() * Math.PI * 2;
                            for (let i = 0; i < N; i++) {
                                let angle = baseAngle + (2 * Math.PI * i) / N;
                                let vx = Math.cos(angle) * 8 * (1.1 + Math.random() * 0.3);
                                let vy = Math.sin(angle) * 8 * (1.1 + Math.random() * 0.3);
                                bulletHellNeo.bullets.push({x: b.x, y: b.y, r: 12, vx, vy, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}});
                            }
                            bulletHellNeo.actions["finalMatosAttack"].explosionBurstCount++;
                            bulletHellNeo.actions["finalMatosAttack"].explosionBurstTimer = 0;
                        }
                        if (bulletHellNeo.actions["finalMatosAttack"].explosionBurstCount >= 4) {
                            b.burst = true;
                        }
                    }
                }
            }
        }
    },
}

BHB.chargingIcon = {
    //bulletHell({"chargingIcon": {locX: 600, locY: 250, radius: 64, fillColor: "#0091DC", strokeColor: "#094394", symbol: "⧖", enemySpeed: 5, bulletSpeed: 5, shootInterval: 1, burstBullets: 3, burstViolence: 0.5, lungeTimer: 0, lungeCooldown: 0, lastTick: false}}, {duration: 12})
    codeFunc() {
        let curX = bulletHellNeo.width / 2 + bulletHellNeo.boxLeft
        let curY = bulletHellNeo.height / 2 + bulletHellNeo.boxTop
        if (bulletHellNeo.actions["chargingIcon"].locX) curX = bulletHellNeo.actions["chargingIcon"].locX
        if (bulletHellNeo.actions["chargingIcon"].locY) curY = bulletHellNeo.actions["chargingIcon"].locY
        bulletHellNeo.bullets.push({
            name: "symbol",
            boxRender: true,
            symbol: bulletHellNeo.actions["chargingIcon"].symbol,
            fill: bulletHellNeo.actions["chargingIcon"].fillColor,
            stroke: bulletHellNeo.actions["chargingIcon"].strokeColor,
            x: curX,
            y: curY,
            r: bulletHellNeo.actions["chargingIcon"].radius,
            vx: 0,
            vy: 0,
            pulse: 0,
            pulsingRed: false,
            draw(b, bossCtx) {
                // Draw big symbol (âŠ˜)
                bossCtx.save();
                bossCtx.translate(b.x, b.y);
                let pulseScale = 1 + 0.18 * Math.sin(b.pulse * 2);
                bossCtx.scale(pulseScale, pulseScale);
                bossCtx.font = 'bold ' + b.r*2 + 'px serif';
                bossCtx.textAlign = 'center';
                bossCtx.textBaseline = 'middle';
                bossCtx.globalAlpha = 0.92;
                if (!options.performanceMode) bossCtx.shadowColor = b.pulsingRed ? '#e22' : '#fff';
                if (!options.performanceMode) bossCtx.shadowBlur = 32;
                bossCtx.fillStyle = b.pulsingRed ? '#e22' : b.fill;
                bossCtx.fillText(b.symbol, 0, 0);
                bossCtx.globalAlpha = 1;
                if (!options.performanceMode) bossCtx.shadowBlur = 0;
                bossCtx.lineWidth = 6;
                bossCtx.strokeStyle = b.pulsingRed ? '#fff' : b.stroke;
                bossCtx.strokeText(b.symbol, 0, 0);
                bossCtx.restore();
            },
        })
    },
    moveFunc() {
        let dt = Date.now() - (bulletHellNeo.actions["chargingIcon"].lastTick || Date.now());
        bulletHellNeo.actions["chargingIcon"].lastTick = Date.now();
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "symbol") {
                // Lunge logic
                if (!b.pulsingRed && bulletHellNeo.actions["chargingIcon"].lungeCooldown <= 0) {
                    bulletHellNeo.actions["chargingIcon"].lungeTimer = 1200;
                    let dx = bulletHellNeo.px - b.x;
                    let dy = bulletHellNeo.py - b.y;
                    let dist = Math.hypot(dx, dy);
                    b.vx = (dx / dist) * bulletHellNeo.actions["chargingIcon"].enemySpeed;
                    b.vy = (dy / dist) * bulletHellNeo.actions["chargingIcon"].enemySpeed;
                    b.pulsingRed = true;
                } else if (!b.pulsingRed) {
                    bulletHellNeo.actions["chargingIcon"].lungeCooldown -= dt;
                }
                if (b.pulsingRed) {
                    bulletHellNeo.actions["chargingIcon"].lungeTimer -= dt;
                    if (bulletHellNeo.actions["chargingIcon"].lungeTimer <= 0) {
                        b.vx = 0;
                        b.vy = 0;
                        b.pulsingRed = false;
                        bulletHellNeo.actions["chargingIcon"].lungeCooldown = 1200 + Math.random() * 800;
                    }
                }

                // Pulse
                b.pulse += dt * 0.008

                // Shoot burst at player
                let shootSpeed = 1000 / (bulletHellNeo.actions["chargingIcon"].shootInterval || 1.5)
                if (!bulletHellNeo.actions["chargingIcon"].lastTime) bulletHellNeo.actions["chargingIcon"].lastTime = Date.now();
                if (Date.now() - bulletHellNeo.actions["chargingIcon"].lastTime > shootSpeed) {
                    let dx = bulletHellNeo.px - b.x;
                    let dy = bulletHellNeo.py - b.y;
                    let baseAngle = Math.atan2(dy, dx);
                    let speed = bulletHellNeo.actions["chargingIcon"].bulletSpeed || 8
                    for (let i = 0; i < bulletHellNeo.actions["chargingIcon"].burstBullets; i++) {
                        let spread = (i - (bulletHellNeo.actions["chargingIcon"].burstBullets - 1) / 2) * bulletHellNeo.actions["chargingIcon"].burstViolence;
                        let angle = baseAngle + spread + (Math.random() - 0.5) * 0.18;
                        let vx = Math.cos(angle) * speed * (0.9 + Math.random() * 0.3);
                        let vy = Math.sin(angle) * speed * (0.9 + Math.random() * 0.3);
                        bulletHellNeo.bullets.push({x: b.x + bulletHellNeo.boxLeft, y: b.y + bulletHellNeo.boxTop, r: 12, vx, vy, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}});
                    }
                    // Randomize next burst
                    bulletHellNeo.actions["chargingIcon"].burstViolence = 0.25 + Math.random() * 0.5;

                    bulletHellNeo.actions["chargingIcon"].lastTime = Date.now();
                }
            }
        }
    },
}

BHB.bouncingIcon = {
    //bulletHell({"bouncingIcon": {locX: 600, locY: 250, radius: 64, fillColor: "#0091DC", strokeColor: "#094394", symbol: "⧖", enemySpeed: 6, shootInterval: 400}}, {duration: 12})
    codeFunc() {
        let curX = bulletHellNeo.width / 2 + bulletHellNeo.boxLeft
        let curY = bulletHellNeo.height / 2 + bulletHellNeo.boxTop
        if (bulletHellNeo.actions["bouncingIcon"].locX) curX = bulletHellNeo.actions["bouncingIcon"].locX
        if (bulletHellNeo.actions["bouncingIcon"].locY) curY = bulletHellNeo.actions["bouncingIcon"].locY
        // Random velocity
        let theta = Math.random() * 2 * Math.PI;
        let vx = Math.cos(theta) * bulletHellNeo.actions["bouncingIcon"].enemySpeed;
        let vy = Math.sin(theta) * bulletHellNeo.actions["bouncingIcon"].enemySpeed;
        bulletHellNeo.bullets.push({
            name: "symbol",
            boxRender: true,
            symbol: bulletHellNeo.actions["bouncingIcon"].symbol,
            fill: bulletHellNeo.actions["bouncingIcon"].fillColor,
            stroke: bulletHellNeo.actions["bouncingIcon"].strokeColor,
            x: curX,
            y: curY,
            r: bulletHellNeo.actions["bouncingIcon"].radius,
            vx: vx,
            vy: vy,
            bouncy: true,
            shootInterval: bulletHellNeo.actions["bouncingIcon"].shootInterval,
            lastShotTime: 0,
            draw(b, bossCtx) {
                // Draw big symbol (âŠ˜)
                bossCtx.save();
                bossCtx.translate(b.x, b.y);
                bossCtx.font = 'bold ' + b.r*2 + 'px serif';
                bossCtx.textAlign = 'center';
                bossCtx.textBaseline = 'middle';
                bossCtx.globalAlpha = 0.92;
                if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                if (!options.performanceMode) bossCtx.shadowBlur = 32;
                bossCtx.fillStyle = b.fill;
                bossCtx.fillText(b.symbol, 0, 0);
                bossCtx.globalAlpha = 1;
                if (!options.performanceMode) bossCtx.shadowBlur = 0;
                bossCtx.lineWidth = 6;
                bossCtx.strokeStyle = b.stroke;
                bossCtx.strokeText(b.symbol, 0, 0);
                bossCtx.restore();
            },
        })
    },
    moveFunc() {
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "symbol") {
                // Shoot at player
                if (!b.lastShotTime) b.lastShotTime = Date.now();
                if (Date.now() - b.lastShotTime > b.shootInterval) {
                    bulletHellNeo.shootAtPlayer(b.x + bulletHellNeo.boxLeft, b.y + bulletHellNeo.boxTop, "bouncingIcon");
                    b.lastShotTime = Date.now();
                }
            }
        }
    },
}

BHB.chargingBee = {
    //bulletHell({"chargingBee": {beeAmount: 5, radius: 20, enemySpeed: 5, lastTick: false}}, {width: 300, height: 300, duration: 10})
    codeFunc() {
        let amt = bulletHellNeo.actions["chargingBee"].beeAmount || 5
        for (let i = 0; i < amt; i++) {
            bulletHellNeo.bullets.push({
                name: "chargeBee",
                boxRender: true,
                offScreen: true, // Bullets can be off screen
                angle: 0,
                x: (bulletHellNeo.width / (amt + 1)) * (i + 1),
                y: -30,
                r: bulletHellNeo.actions["chargingBee"].radius || 20,
                vx: 0,
                vy: 0,
                pulsingRed: false,
                lungeTimer: 0,
                lungeCooldown: 300 + i * 250, // Stagger lunges so they don't all strike at once
                draw(b, bossCtx) {
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(b.angle);
                    bossCtx.strokeStyle = "#000";
                    bossCtx.lineWidth = b.r/10;
                    if (!options.performanceMode) bossCtx.shadowColor = b.pulsingRed ? '#e22' : "#fff";
                    if (!options.performanceMode) bossCtx.shadowBlur = 2;
                    // Wings
                    bossCtx.beginPath();
                    bossCtx.arcTo(0, 0, -b.r / 2, b.r / 2, b.r / 4);
                    bossCtx.arcTo(-b.r / 2, b.r / 2, -b.r, 0, b.r / 4);
                    bossCtx.arcTo(-b.r, 0, -b.r / 2, -b.r / 2, b.r / 4);
                    bossCtx.arcTo(-b.r / 2, -b.r / 2, 0, 0, b.r / 4);
                    bossCtx.arcTo(0, 0, b.r / 2, b.r / 2, b.r / 4);
                    bossCtx.arcTo(b.r / 2, b.r / 2, b.r, 0, b.r / 4);
                    bossCtx.arcTo(b.r, 0, b.r / 2, -b.r / 2, b.r / 4);
                    bossCtx.arcTo(b.r / 2, -b.r / 2, 0, 0, b.r / 4);
                    bossCtx.closePath();
                    bossCtx.fillStyle = b.pulsingRed ? '#e22' : "#aaf";
                    bossCtx.fill();
                    bossCtx.stroke();

                    // Abdomen
                    bossCtx.beginPath();
                    bossCtx.arcTo(0, 0, b.r / 4, b.r / 4, b.r / 4);
                    bossCtx.arcTo(b.r / 4, b.r / 4, b.r / 2, (b.r * 3) / 4, b.r / 4);
                    bossCtx.arcTo(b.r / 2, (b.r * 3) / 4, 0, b.r + (b.r / 2), b.r / 3);
                    bossCtx.arcTo(0, b.r + (b.r / 2), -b.r / 2, (b.r * 3) / 4, b.r / 3);
                    bossCtx.arcTo(-b.r / 2, (b.r * 3) / 4, -b.r / 4, b.r / 4, b.r / 3);
                    bossCtx.arcTo(-b.r / 4, b.r / 4, 0, 0, b.r / 4);
                    bossCtx.closePath();
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke();

                    // Stripes
                    bossCtx.beginPath();
                    bossCtx.moveTo(b.r / 4, b.r / 4);
                    bossCtx.quadraticCurveTo(b.r / 4, b.r / 2, 0, b.r / 2);
                    bossCtx.moveTo(-b.r / 4, b.r / 4);
                    bossCtx.quadraticCurveTo(-b.r / 4, b.r / 2, 0, b.r / 2);
                    bossCtx.moveTo(b.r / 2 - 1, (b.r * 3) / 4);
                    bossCtx.quadraticCurveTo(b.r / 3 - 1, b.r, 0, b.r);
                    bossCtx.moveTo(-b.r / 2 + 1, (b.r * 3) / 4);
                    bossCtx.quadraticCurveTo(-b.r / 3 + 1, b.r, 0, b.r);
                    bossCtx.stroke();

                    // Head
                    bossCtx.beginPath();
                    bossCtx.arcTo(0, 0, b.r / 2, -b.r / 2, b.r / 3);
                    bossCtx.arcTo(b.r / 2, -b.r / 2, 0, -b.r, b.r / 3);
                    bossCtx.arcTo(0, -b.r, -b.r / 2, -b.r / 2, b.r / 3);
                    bossCtx.arcTo(-b.r / 2, -b.r / 2, 0, 0, b.r / 3);
                    bossCtx.closePath();
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke();

                    // Antennae
                    bossCtx.beginPath();
                    bossCtx.moveTo(-b.r / 4, -(b.r * 3) / 4);
                    bossCtx.quadraticCurveTo(-b.r / 8, -(b.r + (b.r / 4)), (-b.r * 3) / 8, -(b.r + (b.r / 8)));
                    bossCtx.stroke();
                    bossCtx.beginPath();
                    bossCtx.moveTo(b.r / 4, -(b.r * 3) / 4);
                    bossCtx.quadraticCurveTo(b.r / 8, -(b.r + (b.r / 4)), (b.r * 3) / 8, -(b.r + (b.r / 8)));
                    bossCtx.stroke();

                    bossCtx.restore();
                }
            });
        }
    },
    moveFunc() {
        const dt = bulletHellNeo.deltaMs || 16.67;
        const speed = bulletHellNeo.actions["chargingBee"].enemySpeed || 5;

        for (let b of bulletHellNeo.bullets) {
            if (b.name === "chargeBee") {
                if (!b.pulsingRed) {
                    b.lungeCooldown -= dt;
                    if (b.lungeCooldown <= 0) {
                        b.lungeTimer = 750;
                        const targetX = bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
                        const targetY = bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);
                        const dx = (targetX + (Math.random() - 0.5) * 60) - b.x;
                        const dy = (targetY + (Math.random() - 0.5) * 60) - b.y;
                        const dist = Math.hypot(dx, dy) || 1;

                        b.vx = (dx / dist) * speed;
                        b.vy = (dy / dist) * speed;
                        b.angle = Math.atan2(dy, dx) + Math.PI / 2;
                        b.pulsingRed = true;
                    }
                } else {
                    b.lungeTimer -= dt;
                    if (b.lungeTimer <= 0) {
                        b.vx = 0;
                        b.vy = 0;
                        b.pulsingRed = false;
                        b.lungeCooldown = 1000 + Math.random() * 800;

                        // Reposition above if they lunged past the arena floor
                        if (b.y > bulletHellNeo.height + 20) b.y = -30;
                        if (b.x < -20) b.x = bulletHellNeo.width + 10;
                        if (b.x > bulletHellNeo.width + 20) b.x = -10;
                    }
                }
            }
        }
    },
}

BHB.shootBee = {
    //bulletHell({"shootBee": {beesPerSec: 2, radius: 20, enemySpeed: 5}}, {width: 400, height: 400, duration: 10})
    moveFunc() {
        // Spawn knives
        if (!bulletHellNeo.actions["shootBee"].lastTime) bulletHellNeo.actions["shootBee"].lastTime = Date.now();
        const beesToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["shootBee"].lastTime) / 1000) * bulletHellNeo.actions["shootBee"].beesPerSec);
        for (let i = 0; i < beesToSpawn; i++) {
            // Pick a random edge and a random point on that edge
            const edge = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
            let bx, by, angle;
            if (edge === 0) { // top
                bx = Math.random() * bulletHellNeo.width;
                by = -bulletHellNeo.actions["shootBee"].radius;
            } else if (edge === 1) { // right
                bx = bulletHellNeo.width + bulletHellNeo.actions["shootBee"].radius;
                by = Math.random() * bulletHellNeo.height;
            } else if (edge === 2) { // bottom
                bx = Math.random() * bulletHellNeo.width;
                by = bulletHellNeo.height + bulletHellNeo.actions["shootBee"].radius;
            } else { // left
                bx = -bulletHellNeo.actions["shootBee"].radius;
                by = Math.random() * bulletHellNeo.height;
            }
            // Angle toward player
            let dx = bulletHellNeo.px - bx;
            let dy = bulletHellNeo.py - by;
            if (bulletHellNeo.subArena && options.bhKeyboard) {
                dx += bulletHellNeo.subx
                dy += bulletHellNeo.suby
            }
            angle = Math.atan2(dy, dx);
            // Store initial spawn for path line
            bulletHellNeo.bullets.push({
                name: "Bee",
                boxRender: true, // RENDER IN BOX
                x: bx,
                y: by,
                angle: angle + Math.PI/2,
                r: bulletHellNeo.actions["shootBee"].radius,
                vx: Math.cos(angle) * bulletHellNeo.actions["shootBee"].enemySpeed,
                vy: Math.sin(angle) * bulletHellNeo.actions["shootBee"].enemySpeed,
                draw(b, bossCtx) {
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(b.angle);
                    bossCtx.strokeStyle = "#000";
                    bossCtx.lineWidth = b.r/10;
                    if (!options.performanceMode) bossCtx.shadowColor = "#fff";
                    if (!options.performanceMode) bossCtx.shadowBlur = 2;
                    // Wings
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, -b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, b.r/2, -b.r, 0, b.r/4)
                    bossCtx.arcTo(-b.r, 0, -b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.arcTo(0, 0, b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, b.r/2, b.r, 0, b.r/4)
                    bossCtx.arcTo(b.r, 0, b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#aaf";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Butt
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/4, b.r/4, b.r/4)
                    bossCtx.arcTo(b.r/4, b.r/4, b.r/2, (b.r*3)/4, b.r/4)
                    bossCtx.arcTo(b.r/2, (b.r*3)/4, 0, b.r+(b.r/2), b.r/3)
                    bossCtx.arcTo(0, b.r+(b.r/2), -b.r/2, (b.r*3)/4, b.r/3)
                    bossCtx.arcTo(-b.r/2, (b.r*3)/4, -b.r/4, b.r/4, b.r/3)
                    bossCtx.arcTo(-b.r/4, b.r/4, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Stripes
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(-b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(-b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(b.r/2-1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/3-1, b.r, 0, b.r)
                    bossCtx.moveTo(-b.r/2+1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/3+1, b.r, 0, b.r)
                    bossCtx.stroke()

                    // Head
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, -b.r, b.r/3)
                    bossCtx.arcTo(0, -b.r, -b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/3)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Antenna
                    bossCtx.beginPath()
                    bossCtx.moveTo(-b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/8, -(b.r+(b.r/4)), (-b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/8, -(b.r+(b.r/4)), (b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()

                    bossCtx.resetTransform()
                }
            })
        }
        if (beesToSpawn > 0) bulletHellNeo.actions["shootBee"].lastTime = Date.now();
    },
}

BHB.bouncingBees = {
    //bulletHell({"bouncingBees": {beeAmount: 10, radius: 20, enemySpeed: 3, chargeMult: 1.5, lastTick: false}}, {duration: 10})
    codeFunc() {
        for (let i = 0; i < bulletHellNeo.actions["bouncingBees"].beeAmount; i++) {
            // Random position, not too close to player
            let angle = Math.random() * 2 * Math.PI;
            let dist = Math.random() * (bulletHellNeo.width / 2 - bulletHellNeo.actions["bouncingBees"].radius - bulletHellNeo.pr) + bulletHellNeo.actions["bouncingBees"].radius + bulletHellNeo.pr + 10;
            let bx = bulletHellNeo.width / 2 + Math.cos(angle) * dist + bulletHellNeo.boxLeft;
            let by = bulletHellNeo.height / 2 + Math.sin(angle) * dist + bulletHellNeo.boxTop;
            // Random velocity
            let theta = Math.random() * 2 * Math.PI;
            let vx = Math.cos(theta) * bulletHellNeo.actions["bouncingBees"].enemySpeed;
            let vy = Math.sin(theta) * bulletHellNeo.actions["bouncingBees"].enemySpeed;
            bulletHellNeo.bullets.push({
                name: "bounceBee",
                x: bx,
                y: by,
                vx: vx,
                vy: vy,
                angle: theta,
                r: bulletHellNeo.actions["bouncingBees"].radius,
                bouncy: true,
                pulsingRed: false,
                lungeTimer: 0,
                lungeCooldown: 1000,
                draw(b, bossCtx) {
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(b.angle + Math.PI/2);
                    bossCtx.strokeStyle = "#000";
                    bossCtx.lineWidth = b.r/10;
                    if (!options.performanceMode) bossCtx.shadowColor = b.pulsingRed ? '#e22' : "#fff";
                    if (!options.performanceMode) bossCtx.shadowBlur = 2;
                    // Wings
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, -b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, b.r/2, -b.r, 0, b.r/4)
                    bossCtx.arcTo(-b.r, 0, -b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.arcTo(0, 0, b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, b.r/2, b.r, 0, b.r/4)
                    bossCtx.arcTo(b.r, 0, b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = b.pulsingRed ? '#e22' : "#aaf";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Butt
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/4, b.r/4, b.r/4)
                    bossCtx.arcTo(b.r/4, b.r/4, b.r/2, (b.r*3)/4, b.r/4)
                    bossCtx.arcTo(b.r/2, (b.r*3)/4, 0, b.r+(b.r/2), b.r/3)
                    bossCtx.arcTo(0, b.r+(b.r/2), -b.r/2, (b.r*3)/4, b.r/3)
                    bossCtx.arcTo(-b.r/2, (b.r*3)/4, -b.r/4, b.r/4, b.r/3)
                    bossCtx.arcTo(-b.r/4, b.r/4, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Stripes
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(-b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(-b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(b.r/2-1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/3-1, b.r, 0, b.r)
                    bossCtx.moveTo(-b.r/2+1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/3+1, b.r, 0, b.r)
                    bossCtx.stroke()

                    // Head
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, -b.r, b.r/3)
                    bossCtx.arcTo(0, -b.r, -b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/3)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Antenna
                    bossCtx.beginPath()
                    bossCtx.moveTo(-b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/8, -(b.r+(b.r/4)), (-b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/8, -(b.r+(b.r/4)), (b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()

                    bossCtx.resetTransform()
                },
            });
        }
    },
    moveFunc() {
        let dt = Date.now() - (bulletHellNeo.actions["bouncingBees"].lastTick || Date.now());
        bulletHellNeo.actions["bouncingBees"].lastTick = Date.now();
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "bounceBee") {
                // Lunge logic
                if (!b.pulsingRed && b.lungeCooldown <= 0) {
                    b.lungeTimer = 1000;
                    b.vx = b.vx * bulletHellNeo.actions["bouncingBees"].chargeMult;
                    b.vy = b.vy * bulletHellNeo.actions["bouncingBees"].chargeMult;
                    b.pulsingRed = true;
                } else if (!b.pulsingRed) {
                    b.lungeCooldown -= dt;
                }
                if (b.pulsingRed) {
                    b.lungeTimer -= dt;
                    if (b.lungeTimer <= 0) {
                        b.vx = b.vx / bulletHellNeo.actions["bouncingBees"].chargeMult;
                        b.vy = b.vy / bulletHellNeo.actions["bouncingBees"].chargeMult;
                        b.pulsingRed = false;
                        b.lungeCooldown = 1200 + (Math.random() * 800);
                    }
                }
            }
        }
    }
}

BHB.waveBees = {
    //bulletHell({"waveBees": {beeRate: 5, radius: 20, gapStart: 0, gap: 200, enemySpeed: 6, waveSpeed: 4}}, {duration: 10})
    moveFunc() {
        // Spawn bees
        let speedMod = 1.3 - (Math.abs(bulletHellNeo.actions["waveBees"].gapStart - ((bulletHellNeo.height-bulletHellNeo.actions["waveBees"].gap)/2))/((bulletHellNeo.height-bulletHellNeo.actions["waveBees"].gap)/2))
        bulletHellNeo.actions["waveBees"].gapStart = bulletHellNeo.actions["waveBees"].gapStart + (bulletHellNeo.actions["waveBees"].waveSpeed*speedMod)
        if (bulletHellNeo.actions["waveBees"].gapStart > bulletHellNeo.height-bulletHellNeo.actions["waveBees"].gap) {
            bulletHellNeo.actions["waveBees"].gapStart = bulletHellNeo.height-bulletHellNeo.actions["waveBees"].gap
            bulletHellNeo.actions["waveBees"].waveSpeed = bulletHellNeo.actions["waveBees"].waveSpeed * -1
        }
        if (bulletHellNeo.actions["waveBees"].gapStart < 0) {
            bulletHellNeo.actions["waveBees"].gapStart = 0
            bulletHellNeo.actions["waveBees"].waveSpeed = bulletHellNeo.actions["waveBees"].waveSpeed * -1
        }
        if (!bulletHellNeo.actions["waveBees"].lastTime) bulletHellNeo.actions["waveBees"].lastTime = Date.now();
        const beesToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["waveBees"].lastTime) / 1000) * bulletHellNeo.actions["waveBees"].beeRate)*2;
        for (let i = 0; i < beesToSpawn; i++) {
            bulletHellNeo.bullets.push({
                name: "Bee",
                boxRender: true, // RENDER IN BOX
                x: -bulletHellNeo.actions["waveBees"].radius,
                y: i%2 ? bulletHellNeo.actions["waveBees"].gapStart+bulletHellNeo.actions["waveBees"].gap : bulletHellNeo.actions["waveBees"].gapStart,
                angle: Math.PI/2,
                r: bulletHellNeo.actions["waveBees"].radius,
                vx: bulletHellNeo.actions["waveBees"].enemySpeed,
                vy: 0,
                draw(b, bossCtx) {
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(b.angle);
                    bossCtx.strokeStyle = "#000";
                    bossCtx.lineWidth = b.r/10;
                    if (!options.performanceMode) bossCtx.shadowColor = "#fff";
                    if (!options.performanceMode) bossCtx.shadowBlur = 2;
                    // Wings
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, -b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, b.r/2, -b.r, 0, b.r/4)
                    bossCtx.arcTo(-b.r, 0, -b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.arcTo(0, 0, b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, b.r/2, b.r, 0, b.r/4)
                    bossCtx.arcTo(b.r, 0, b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#aaf";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Butt
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/4, b.r/4, b.r/4)
                    bossCtx.arcTo(b.r/4, b.r/4, b.r/2, (b.r*3)/4, b.r/4)
                    bossCtx.arcTo(b.r/2, (b.r*3)/4, 0, b.r+(b.r/2), b.r/3)
                    bossCtx.arcTo(0, b.r+(b.r/2), -b.r/2, (b.r*3)/4, b.r/3)
                    bossCtx.arcTo(-b.r/2, (b.r*3)/4, -b.r/4, b.r/4, b.r/3)
                    bossCtx.arcTo(-b.r/4, b.r/4, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Stripes
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(-b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(-b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(b.r/2-1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/3-1, b.r, 0, b.r)
                    bossCtx.moveTo(-b.r/2+1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/3+1, b.r, 0, b.r)
                    bossCtx.stroke()

                    // Head
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, -b.r, b.r/3)
                    bossCtx.arcTo(0, -b.r, -b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/3)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#E9AB17";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Antenna
                    bossCtx.beginPath()
                    bossCtx.moveTo(-b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/8, -(b.r+(b.r/4)), (-b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/8, -(b.r+(b.r/4)), (b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()

                    bossCtx.resetTransform()
                }
            })
        }
        if (beesToSpawn > 0) bulletHellNeo.actions["waveBees"].lastTime = Date.now();
    }
}

// A wave of bees on the top and bottom of the screen, requiring you to move up and down

BHB.firingBees = {
    codeFunc() {
        for (let i = 0; i < bulletHellNeo.actions["firingBees"].beeAmount; i++) {
            let angleOffset = (2 * Math.PI * i) / bulletHellNeo.actions["firingBees"].beeAmount;
            // Position
            let bx = bulletHellNeo.boxLeft + bulletHellNeo.px + 200 * Math.cos(angleOffset)
            let by = bulletHellNeo.boxTop + bulletHellNeo.py + 200 * Math.sin(angleOffset)

            // Angle toward player
            let dx = bulletHellNeo.boxLeft + bulletHellNeo.px - bx;
            let dy = bulletHellNeo.boxTop + bulletHellNeo.py - by;
            if (bulletHellNeo.subArena && options.bhKeyboard) {
                dx += bulletHellNeo.subx
                dy += bulletHellNeo.suby
            }
            bulletHellNeo.bullets.push({
                name: "firingBee",
                x: bx,
                y: by,
                vx: 0,
                vy: 0,
                angle: Math.atan2(dy, dx) + Math.PI/2,
                r: bulletHellNeo.actions["firingBees"].radius,
                orbitRadius: 200,
                orbitAngle: angleOffset,
                orbitSpeed: 0.015 + 0.003 * i, // slightly different speeds
                shootInterval: (500 + Math.floor(Math.random() * 600) + i * 150) / (bulletHellNeo.actions["firingBees"].intervalDiv || 1), // each bee has a different interval
                lastShotTime: 0,
                draw(b, bossCtx) {
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(b.angle);
                    bossCtx.strokeStyle = "#000";
                    bossCtx.lineWidth = b.r/10;
                    if (!options.performanceMode) bossCtx.shadowColor = "#fff";
                    if (!options.performanceMode) bossCtx.shadowBlur = 2;
                    // Wings
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, -b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, b.r/2, -b.r, 0, b.r/4)
                    bossCtx.arcTo(-b.r, 0, -b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.arcTo(0, 0, b.r/2, b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, b.r/2, b.r, 0, b.r/4)
                    bossCtx.arcTo(b.r, 0, b.r/2, -b.r/2, b.r/4)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#aaf";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Butt
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/4, b.r/4, b.r/4)
                    bossCtx.arcTo(b.r/4, b.r/4, b.r/2, (b.r*3)/4, b.r/4)
                    bossCtx.arcTo(b.r/2, (b.r*3)/4, 0, b.r+(b.r/2), b.r/3)
                    bossCtx.arcTo(0, b.r+(b.r/2), -b.r/2, (b.r*3)/4, b.r/3)
                    bossCtx.arcTo(-b.r/2, (b.r*3)/4, -b.r/4, b.r/4, b.r/3)
                    bossCtx.arcTo(-b.r/4, b.r/4, 0, 0, b.r/4)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#97804c";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Stripes
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(-b.r/4, b.r/4)
                    bossCtx.quadraticCurveTo(-b.r/4, b.r/2, 0, b.r/2)
                    bossCtx.moveTo(b.r/2-1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/3-1, b.r, 0, b.r)
                    bossCtx.moveTo(-b.r/2+1, (b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/3+1, b.r, 0, b.r)
                    bossCtx.stroke()

                    // Head
                    bossCtx.beginPath()
                    bossCtx.arcTo(0, 0, b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(b.r/2, -b.r/2, 0, -b.r, b.r/3)
                    bossCtx.arcTo(0, -b.r, -b.r/2, -b.r/2, b.r/3)
                    bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/3)
                    bossCtx.closePath()
                    bossCtx.fillStyle = "#97804c";
                    bossCtx.fill();
                    bossCtx.stroke()
                    // Antenna
                    bossCtx.beginPath()
                    bossCtx.moveTo(-b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(-b.r/8, -(b.r+(b.r/4)), (-b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()
                    bossCtx.beginPath()
                    bossCtx.moveTo(b.r/4, -(b.r*3)/4)
                    bossCtx.quadraticCurveTo(b.r/8, -(b.r+(b.r/4)), (b.r*3)/8, -(b.r+(b.r/8)))
                    bossCtx.stroke()

                    bossCtx.resetTransform()
                },
            });
        }
    },
    moveFunc() {
        // Update each bee's orbit and position, and handle shooting
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "firingBee") {
                b.orbitAngle += b.orbitSpeed;
                const playerGlobalX = bulletHellNeo.boxLeft + bulletHellNeo.px;
                const playerGlobalY = bulletHellNeo.boxTop + bulletHellNeo.py;
                const targetBx = playerGlobalX + b.orbitRadius * Math.cos(b.orbitAngle);
                const targetBy = playerGlobalY + b.orbitRadius * Math.sin(b.orbitAngle);
                // Smoothly move boss towards target position (lerp)
                const lerpFactor = 0.05;
                b.x += (targetBx - b.x) * lerpFactor * bulletHellNeo.delta;
                b.y += (targetBy - b.y) * lerpFactor * bulletHellNeo.delta;

                // Each bee shoots at its own interval
                const speed = bulletHellNeo.actions["firingBees"].enemySpeed ?? 5
                if (!b.lastShotTime) b.lastShotTime = Date.now();
                if (Date.now() - b.lastShotTime > b.shootInterval) {
                    bulletHellNeo.shootAtPlayer(b.x, b.y, "firingBees", speed, "spike");
                    b.lastShotTime = Date.now();
                }

                // Angle toward player
                let dx = bulletHellNeo.boxLeft + bulletHellNeo.px - b.x;
                let dy = bulletHellNeo.boxTop + bulletHellNeo.py - b.y;
                if (bulletHellNeo.subArena && options.bhKeyboard) {
                    dx += bulletHellNeo.subx
                    dy += bulletHellNeo.suby
                }
                b.angle = (Math.atan2(dy, dx) + Math.PI/2)
            }
        }
    },
}

BHB.singularBee = {
    codeFunc() {
        bulletHellNeo.bullets.push({
            name: "singularBee",
            boxRender: true,
            offScreen: true, // Bullets can be off screen
            angle: Math.PI/2,
            x: -bulletHellNeo.actions["singularBee"].radius,
            y: bulletHellNeo.height / 2,
            r: bulletHellNeo.actions["singularBee"].radius,
            vx: bulletHellNeo.actions["singularBee"].enemySpeed,
            vy: 0,
            shooting: bulletHellNeo.actions["singularBee"].shooting || false,
            lastShotTime: 0,
            draw(b, bossCtx) {
                bossCtx.translate(b.x, b.y);
                bossCtx.rotate(b.angle);
                bossCtx.strokeStyle = "#000";
                bossCtx.lineWidth = b.r/10;
                if (!options.performanceMode) bossCtx.shadowColor = "#fff";
                if (!options.performanceMode) bossCtx.shadowBlur = 2;
                // Wings
                bossCtx.beginPath()
                bossCtx.arcTo(0, 0, -b.r/2, b.r/2, b.r/4)
                bossCtx.arcTo(-b.r/2, b.r/2, -b.r, 0, b.r/4)
                bossCtx.arcTo(-b.r, 0, -b.r/2, -b.r/2, b.r/4)
                bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/4)
                bossCtx.arcTo(0, 0, b.r/2, b.r/2, b.r/4)
                bossCtx.arcTo(b.r/2, b.r/2, b.r, 0, b.r/4)
                bossCtx.arcTo(b.r, 0, b.r/2, -b.r/2, b.r/4)
                bossCtx.arcTo(b.r/2, -b.r/2, 0, 0, b.r/4)
                bossCtx.closePath()
                bossCtx.fillStyle = "#aaf";
                bossCtx.fill();
                bossCtx.stroke()
                // Butt
                bossCtx.beginPath()
                bossCtx.arcTo(0, 0, b.r/4, b.r/4, b.r/4)
                bossCtx.arcTo(b.r/4, b.r/4, b.r/2, (b.r*3)/4, b.r/4)
                bossCtx.arcTo(b.r/2, (b.r*3)/4, 0, b.r+(b.r/2), b.r/3)
                bossCtx.arcTo(0, b.r+(b.r/2), -b.r/2, (b.r*3)/4, b.r/3)
                bossCtx.arcTo(-b.r/2, (b.r*3)/4, -b.r/4, b.r/4, b.r/3)
                bossCtx.arcTo(-b.r/4, b.r/4, 0, 0, b.r/4)
                bossCtx.closePath()
                bossCtx.fillStyle = "#E9AB17";
                bossCtx.fill();
                bossCtx.stroke()
                // Stripes
                bossCtx.beginPath()
                bossCtx.moveTo(b.r/4, b.r/4)
                bossCtx.quadraticCurveTo(b.r/4, b.r/2, 0, b.r/2)
                bossCtx.moveTo(-b.r/4, b.r/4)
                bossCtx.quadraticCurveTo(-b.r/4, b.r/2, 0, b.r/2)
                bossCtx.moveTo(b.r/2-1, (b.r*3)/4)
                bossCtx.quadraticCurveTo(b.r/3-1, b.r, 0, b.r)
                bossCtx.moveTo(-b.r/2+1, (b.r*3)/4)
                bossCtx.quadraticCurveTo(-b.r/3+1, b.r, 0, b.r)
                bossCtx.stroke()

                // Head
                bossCtx.beginPath()
                bossCtx.arcTo(0, 0, b.r/2, -b.r/2, b.r/3)
                bossCtx.arcTo(b.r/2, -b.r/2, 0, -b.r, b.r/3)
                bossCtx.arcTo(0, -b.r, -b.r/2, -b.r/2, b.r/3)
                bossCtx.arcTo(-b.r/2, -b.r/2, 0, 0, b.r/3)
                bossCtx.closePath()
                bossCtx.fillStyle = "#E9AB17";
                bossCtx.fill();
                bossCtx.stroke()
                // Antenna
                bossCtx.beginPath()
                bossCtx.moveTo(-b.r/4, -(b.r*3)/4)
                bossCtx.quadraticCurveTo(-b.r/8, -(b.r+(b.r/4)), (-b.r*3)/8, -(b.r+(b.r/8)))
                bossCtx.stroke()
                bossCtx.beginPath()
                bossCtx.moveTo(b.r/4, -(b.r*3)/4)
                bossCtx.quadraticCurveTo(b.r/8, -(b.r+(b.r/4)), (b.r*3)/8, -(b.r+(b.r/8)))
                bossCtx.stroke()

                bossCtx.resetTransform()
            },
        })
    },
    moveFunc() {
        // Update each bee's orbit and position, and handle shooting
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "singularBee" && b.shooting) {
                // Bee shoots on an interval
                const speed = bulletHellNeo.actions["singularBee"].bulletSpeed ?? 5
                const interval = bulletHellNeo.actions["singularBee"].interval ?? 1000
                if (!b.lastShotTime) b.lastShotTime = Date.now();
                if (Date.now() - b.lastShotTime > 1000) {
                    bulletHellNeo.shootAtPlayer(b.x + bulletHellNeo.boxLeft + (b.r*0.9), b.y + bulletHellNeo.boxTop, "singularBee", speed, "spike");
                    b.lastShotTime = Date.now();
                }
            }
        }
    },
}


//ZAR

BHB.diceAttack = {
    //bulletHell({"diceAttack": {diceAmount: 2, intervalDiv: 1}}, {duration: 10})
    codeFunc() {
        for (let i = 0; i < bulletHellNeo.actions["diceAttack"].diceAmount; i++) {
            let angleOffset = (2 * Math.PI * i) / bulletHellNeo.actions["diceAttack"].diceAmount;
            bulletHellNeo.bullets.push({
                name: "dice",
                x: bulletHellNeo.boxLeft + bulletHellNeo.px + 200 * Math.cos(angleOffset),
                y: bulletHellNeo.boxTop + bulletHellNeo.py + 200 * Math.sin(angleOffset),
                vx: 0,
                vy: 0,
                r: 20,
                orbitRadius: 200,
                orbitAngle: angleOffset,
                orbitSpeed: 0.005, // same speed
                shootInterval: (500 + Math.floor(Math.random() * 600) + i * 150) / (bulletHellNeo.actions["diceAttack"].intervalDiv || 1), // each dice has a different interval
                lastShotTime: 0,
                draw(b, bossCtx) {
                    const size = b.r * 2;
                    const cornerRadius = b.r * 0.2; // Adjust for roundness

                    bossCtx.translate(b.x, b.y);
                    // bossCtx.rotate(Math.PI / 2); // Optional: remove if you don't want it spinning 90deg

                    // 1. Draw the Die Body (Rounded Square)
                    bossCtx.beginPath();
                    bossCtx.roundRect(-b.r, -b.r, size, size, cornerRadius); 
                    bossCtx.fillStyle = "#fff";
    
                    if (!options.performanceMode) {
                        bossCtx.shadowColor = "#fff";
                        bossCtx.shadowBlur = 16;
                    }
                    bossCtx.fill();

                    // 2. Draw the Pips (Dots)
                    // Turning off shadow for the dots so they look like holes
                    bossCtx.shadowBlur = 0;
                    bossCtx.fillStyle = "#000"; // Black dots
    
                    const pipRadius = b.r * 0.2;
    
                    // Example: Drawing a "1" (Center Dot)
                    const offset = b.r * 0.5;
                    [[-offset, -offset], [offset, -offset], [-offset, offset], [offset, offset]].forEach(p => {
                        bossCtx.beginPath();
                        bossCtx.arc(p[0], p[1], pipRadius, 0, Math.PI * 2);
                        bossCtx.fill();
                    })
                    bossCtx.resetTransform();
                }
            });
        }
    },
    moveFunc() {
        // Update each dice's orbit and position, and handle shooting
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "dice") {
                b.orbitAngle += b.orbitSpeed * (bulletHellNeo.delta ?? 1);
                const playerGlobalX = bulletHellNeo.boxLeft + bulletHellNeo.px;
                const playerGlobalY = bulletHellNeo.boxTop + bulletHellNeo.py;
                const targetBx = playerGlobalX + b.orbitRadius * Math.cos(b.orbitAngle);
                const targetBy = playerGlobalY + b.orbitRadius * Math.sin(b.orbitAngle);
                // Smoothly move boss towards target position (frame-rate independent lerp)
                const lerpFactor = 1 - Math.pow(1 - 0.05, bulletHellNeo.delta ?? 1);
                b.x += (targetBx - b.x) * lerpFactor;
                b.y += (targetBy - b.y) * lerpFactor;

                // Each dice shoots at its own interval
                if (!b.lastShotTime) b.lastShotTime = Date.now();
                if (Date.now() - b.lastShotTime > b.shootInterval) {
                    bulletHellNeo.shootAtPlayer(b.x, b.y, "diceAttack", 2);
                    b.lastShotTime = Date.now();
                }
            }
        }
    },
}
BHB.bouncingDice = {
    //bulletHell({"bouncingDice": {diceCount: 6, enemySpeed: 2}}, {duration: 15})
    codeFunc() {
        const br = 25;
        for (let i = 0; i < bulletHellNeo.actions["bouncingDice"].diceCount; i++) {
            // Random position, not too close to player
            let angle = Math.random() * 2 * Math.PI;
            let dist = Math.random() * (bulletHellNeo.width / 2 - br - bulletHellNeo.pr) + br + bulletHellNeo.pr + 10;
            let bx = bulletHellNeo.width / 2 + Math.cos(angle) * dist + bulletHellNeo.boxLeft;
            let by = bulletHellNeo.height / 2 + Math.sin(angle) * dist + bulletHellNeo.boxTop;
            // Random velocity
            let theta = Math.random() * 2 * Math.PI;
            let vx = Math.cos(theta) * bulletHellNeo.actions["bouncingDice"].enemySpeed;
            let vy = Math.sin(theta) * bulletHellNeo.actions["bouncingDice"].enemySpeed;
            bulletHellNeo.bullets.push({
                name: "dice",
                x: bx,
                y: by,
                vx: vx,
                vy: vy,
                r: br,
                bouncy: true,
                shootInterval: (500 + Math.floor(Math.random() * 600) + i * 100) / (bulletHellNeo.actions["bouncingDice"].intervalDiv || 1), // each dice has a different interval
                lastShotTime: 0,
                draw(b, bossCtx) {
                    const size = b.r * 2;
                    const cornerRadius = b.r * 0.2; // Adjust for roundness

                    bossCtx.translate(b.x, b.y);
                    // bossCtx.rotate(Math.PI / 2); // Optional: remove if you don't want it spinning 90deg

                    // 1. Draw the Die Body (Rounded Square)
                    bossCtx.beginPath();
                    bossCtx.roundRect(-b.r, -b.r, size, size, cornerRadius); 
                    bossCtx.fillStyle = "#fff";
    
                    if (!options.performanceMode) {
                        bossCtx.shadowColor = "#fff";
                        bossCtx.shadowBlur = 16;
                    }
                    bossCtx.fill();

                    // 2. Draw the Pips (Dots)
                    // Turning off shadow for the dots so they look like holes
                    bossCtx.shadowBlur = 0;
                    bossCtx.fillStyle = "#000"; // Black dots
    
                    const pipRadius = b.r * 0.2;
    
                    // Example: Drawing a "1" (Center Dot)
                    const offset = b.r*0.5;
                    [[-offset, -offset], [-offset, offset], [offset, offset], [offset, -offset]].forEach(p => {
                        bossCtx.beginPath();
                        bossCtx.arc(p[0], p[1], pipRadius, 0, Math.PI * 2);
                        bossCtx.fill();
                    })
                    bossCtx.resetTransform();
                }
            });
        }
    },
    moveFunc() {
        for (let b of bulletHellNeo.bullets) {
            // Each dice shoots at its own interval
            if (!b.lastShotTime) b.lastShotTime = Date.now();
            if (Date.now() - b.lastShotTime > b.shootInterval) {
                bulletHellNeo.shootAtPlayer(b.x, b.y, "bouncingDice", 3);
                b.lastShotTime = Date.now();
            }
        }
    }
}


BHB.diceAttackNoOrbit = {
    //bulletHell({"diceAttackNoOrbit": {diceAmount: 3, intervalDiv: 0.75}}, {duration: 10})
    codeFunc() {
        for (let i = 0; i < bulletHellNeo.actions["diceAttackNoOrbit"].diceAmount; i++) {
            let angleOffset = (2 * Math.PI * i) / bulletHellNeo.actions["diceAttackNoOrbit"].diceAmount;
            bulletHellNeo.bullets.push({
                name: "dice",
                x: bulletHellNeo.boxLeft + bulletHellNeo.px + 200 * Math.cos(angleOffset),
                y: bulletHellNeo.boxTop + bulletHellNeo.py + 200 * Math.sin(angleOffset),
                vx: 0,
                vy: 0,
                r: 20,
                orbitRadius: 200,
                orbitAngle: angleOffset,
                orbitSpeed: 0, // same speed
                shootInterval: (500 + Math.floor(Math.random() * 600) + i * 150) / (bulletHellNeo.actions["diceAttackNoOrbit"].intervalDiv || 1), // each dice has a different interval
                lastShotTime: 0,
                draw(b, bossCtx) {
                    const size = b.r * 2;
                    const cornerRadius = b.r * 0.2; // Adjust for roundness

                    bossCtx.translate(b.x, b.y);
                    // bossCtx.rotate(Math.PI / 2); // Optional: remove if you don't want it spinning 90deg

                    // 1. Draw the Die Body (Rounded Square)
                    bossCtx.beginPath();
                    bossCtx.roundRect(-b.r, -b.r, size, size, cornerRadius); 
                    bossCtx.fillStyle = "#fff";
    
                    if (!options.performanceMode) {
                        bossCtx.shadowColor = "#fff";
                        bossCtx.shadowBlur = 16;
                    }
                    bossCtx.fill();

                    // 2. Draw the Pips (Dots)
                    // Turning off shadow for the dots so they look like holes
                    bossCtx.shadowBlur = 0;
                    bossCtx.fillStyle = "#000"; // Black dots
    
                    const pipRadius = b.r * 0.2;
    
                    // Example: Drawing a "1" (Center Dot)
                    const offset = 0;
                    [[offset, -offset]].forEach(p => {
                        bossCtx.beginPath();
                        bossCtx.arc(p[0], p[1], pipRadius, 0, Math.PI * 2);
                        bossCtx.fill();
                    })
                    bossCtx.resetTransform();
                }
            });
        }
    },
    moveFunc() {
        // Update each dice's orbit and position, and handle shooting
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "dice") {
                b.orbitAngle += b.orbitSpeed;
                const playerGlobalX = bulletHellNeo.boxLeft + bulletHellNeo.px;
                const playerGlobalY = bulletHellNeo.boxTop + bulletHellNeo.py;
                const targetBx = playerGlobalX + b.orbitRadius * Math.cos(b.orbitAngle);
                const targetBy = playerGlobalY + b.orbitRadius * Math.sin(b.orbitAngle);
                // Smoothly move boss towards target position (frame-rate independent lerp)
                const lerpFactor = 1 - Math.pow(1 - 0.05, bulletHellNeo.delta ?? 1);
                b.x += (targetBx - b.x) * lerpFactor;
                b.y += (targetBy - b.y) * lerpFactor;

                // Each dice shoots at its own interval
                if (!b.lastShotTime) b.lastShotTime = Date.now();
                if (Date.now() - b.lastShotTime > b.shootInterval) {
                    bulletHellNeo.shootAtPlayer(b.x, b.y, "diceAttackNoOrbit", 4);
                    b.lastShotTime = Date.now();
                }
            }
        }
    },
}
BHB.pipRain = {
    //bulletHell({"pipRain": {bulletPerSec: 7}}, {duration: 12})
    moveFunc(id = "pipRain") {
        // Rain Bullets
        const bulletRadius = bulletHellNeo.actions[id].bulletRadius ?? 12;
        const bulletSpeed = bulletHellNeo.actions[id].bulletSpeed ?? 4;
        if (!bulletHellNeo.actions[id].lastTime) bulletHellNeo.actions[id].lastTime = Date.now();
        const bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions[id].lastTime) / 1000) * bulletHellNeo.actions[id].bulletPerSec); // LAST NUMBER IS AMOUNT OF BULLETS PER SECOND
        for (let i = 0; i < bulletsToSpawn; i++) {
            let bx = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by = -bulletRadius;
            let bul = {x: bx, y: by, vx: 0, vy: bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul);
            let bx2 = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by2 = window.innerHeight + bulletRadius;
            let bul2 = {x: bx2, y: by2, vx: 0, vy: -bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#000000";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul2);
        }
        if (bulletsToSpawn > 0) bulletHellNeo.actions[id].lastTime = Date.now(); // Rain Bullets
    },
}
BHB.pipRainHorizontal = {
    //bulletHell({"pipRainHorizontal": {bulletPerSec: 7}}, {duration: 12})
    moveFunc(id = "pipRainHorizontal") {
        // Rain Bullets
        const bulletRadius = bulletHellNeo.actions[id].bulletRadius ?? 12;
        const bulletSpeed = bulletHellNeo.actions[id].bulletSpeed ?? 4;
        if (!bulletHellNeo.actions[id].lastTime) bulletHellNeo.actions[id].lastTime = Date.now();
        const bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions[id].lastTime) / 1000) * bulletHellNeo.actions[id].bulletPerSec); // LAST NUMBER IS AMOUNT OF BULLETS PER SECOND
        for (let i = 0; i < bulletsToSpawn; i++) {
            let bx = window.innerWidth + bulletRadius;
            let by = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop
            let bul = {x: bx, y: by, vx: -bulletSpeed, vy: 0, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul);
            let bx2 = 0;
            let by2 = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop;
            let bul2 = {x: bx2, y: by2, vx: bulletSpeed, vy: 0, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#000000";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul2);
        }
        if (bulletsToSpawn > 0) bulletHellNeo.actions[id].lastTime = Date.now(); // Rain Bullets
    },
}
BHB.pipRainUltimate = {
    //bulletHell({"pipRainUltimate": {bulletPerSec: 3}}, {duration: 12})
    moveFunc() {
        // Rain Bullets
        const bulletRadius = bulletHellNeo.actions["pipRainUltimate"].bulletRadius ?? 12;
        const bulletSpeed = bulletHellNeo.actions["pipRainUltimate"].bulletSpeed ?? 4;
        if (!bulletHellNeo.actions["pipRainUltimate"].lastTime) bulletHellNeo.actions["pipRainUltimate"].lastTime = Date.now();
        const bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["pipRainUltimate"].lastTime) / 1000) * bulletHellNeo.actions["pipRainUltimate"].bulletPerSec); // LAST NUMBER IS AMOUNT OF BULLETS PER SECOND
        for (let i = 0; i < bulletsToSpawn; i++) {
            let bx = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by = -bulletRadius;
            let bul = {x: bx, y: by, vx: 0, vy: bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul);
            let bx2 = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by2 = window.innerHeight + bulletRadius;
            let bul2 = {x: bx2, y: by2, vx: 0, vy: -bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#000000";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul2);
            let bx3 = window.innerWidth + bulletRadius;
            let by3 = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop
            let bul3 = {x: bx3, y: by3, vx: -bulletSpeed, vy: 0, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#fff";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul3);
            let bx4 = 0;
            let by4 = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop;
            let bul4 = {x: bx4, y: by4, vx: bulletSpeed, vy: 0, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#000000";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul4);
        }
        if (bulletsToSpawn > 0) bulletHellNeo.actions["pipRainUltimate"].lastTime = Date.now(); // Rain Bullets
    },
}
//bulletHellBlue({"bouncingDice": {diceCount: 4, enemySpeed: 2}}, {width:800, height:600, duration:15, jumpMin:6, jumpMax:150})

BHB.diceSpikes = {
    // bulletHell({"diceSpikes": {spawnPerSec: 6, bulletPerSec: 6, enemySpeed: 4, spikeSize: 28}}, {width: 1200, height: 600, duration: 12, transparent: false})
    // bulletHell({"diceSpikes": {spawnPerSec: 6, bulletPerSec: 6, enemySpeed: 4, bulletSpeed: 2, spikeSize: 28, rain: true}}, {width: 1200, height: 600, duration: 12, transparent: false})
    moveFunc(id = "diceSpikes") {
        const spikeSize = bulletHellNeo.actions[id].spikeSize ?? 28;
        const speed = bulletHellNeo.actions[id].enemySpeed ?? 6;
        const spawnPerSec = bulletHellNeo.actions[id].spawnPerSec ?? 2.2;
        const bulletPerSec = bulletHellNeo.actions[id].bulletPerSec ?? 6;

        if (!bulletHellNeo.actions[id].lastTime) bulletHellNeo.actions[id].lastTime = Date.now();
        const bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions[id].lastTime) / 1000) * spawnPerSec);

        // Allow `rain` to be specified on the action (bulletHellNeo.actions[id].rain)
        if ((bulletHellNeo.actions && bulletHellNeo.actions[id] && bulletHellNeo.actions[id].rain) || bulletHellNeo.rain) {
            // Reuse existing pipRain behavior so toggling `rain` matches pipRain effects.
            if (BHB && BHB.pipRain && typeof BHB.pipRain.moveFunc === 'function') {
                BHB.pipRain.moveFunc(id)
            }
            // Optionally spawn horizontal pip rain if configured
            if (bulletHellNeo.actions && bulletHellNeo.actions[id] && bulletHellNeo.actions[id].horizontalRain && BHB && BHB.pipRainHorizontal && typeof BHB.pipRainHorizontal.moveFunc === 'function') {
                BHB.pipRainHorizontal.moveFunc(id)
            }
        }

        for (let i = 0; i < bulletsToSpawn; i++) {
            // choose side: -1 = left, 1 = right
            const side = Math.random() < 0.5 ? -1 : 1;
            const x = side === -1 ? (bulletHellNeo.boxLeft - spikeSize) : (bulletHellNeo.boxLeft + bulletHellNeo.width + spikeSize);
            const y = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop;

            // velocity aimed roughly towards player with a small random offset
            const targetX = bulletHellNeo.px + bulletHellNeo.boxLeft ?? (bulletHellNeo.boxLeft + bulletHellNeo.width/2);
            const targetY = bulletHellNeo.py + bulletHellNeo.boxTop ?? (bulletHellNeo.boxTop + bulletHellNeo.height/2);
            const dx = (targetX + (Math.random() - 0.5) * 80) - x;
            const dy = (targetY + (Math.random() - 0.5) * 80) - y;
            const dist = Math.hypot(dx, dy) || 1;
            const vx = (dx / dist) * speed;
            const vy = (dy / dist) * speed;

            // triangular spike that points along velocity
            const color = Math.random() < 0.5 ? '#000' : '#fff';
            const bul = {
                x, y, vx, vy, r: spikeSize, color,
                draw(b, bossCtx) {
                    const angle = Math.atan2(b.vy, b.vx);
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    bossCtx.rotate(angle);
                    // triangle
                    bossCtx.beginPath();
                    bossCtx.moveTo(b.r, 0);
                    bossCtx.lineTo(-b.r * 0.6, b.r * 0.7);
                    bossCtx.lineTo(-b.r * 0.6, -b.r * 0.7);
                    bossCtx.closePath();
                    bossCtx.fillStyle = b.color;
                    bossCtx.fill();
                    bossCtx.lineWidth = 2;
                    bossCtx.strokeStyle = (b.color === '#000') ? '#fff' : '#000';
                    bossCtx.stroke();
                    bossCtx.restore();
                }
            };

            bulletHellNeo.bullets.push(bul);
        }

        if (bulletsToSpawn > 0) bulletHellNeo.actions[id].lastTime = Date.now();

        // update existing bullets' positions
        for (let b of bulletHellNeo.bullets) {
            if (b.vx !== undefined) {
                b.x += b.vx * bulletHellNeo.delta;
                b.y += b.vy * bulletHellNeo.delta;
            }
        }
    },
}
BHB.diceSpikesPlatformer = {
    // bulletHellBlue({"diceSpikesPlatformer": {bulletPerSec: 1.2, enemySpeed: 3, spikeHeight: 80, spikeWidth: 60}}, {width:800, height:300, duration:15, jumpMin:6, jumpMax:150, gravity: 0.2})
    moveFunc() {
        // Based on pipRainHorizontal: spawn groups of spikes sliding along bottom
        const spikeHeight = bulletHellNeo.actions["diceSpikesPlatformer"].spikeHeight ?? 64;
        const spikeWidth = bulletHellNeo.actions["diceSpikesPlatformer"].spikeWidth ?? 40;
        const bulletSpeed = bulletHellNeo.actions["diceSpikesPlatformer"].enemySpeed ?? 6;
        if (!bulletHellNeo.actions["diceSpikesPlatformer"].lastTime) bulletHellNeo.actions["diceSpikesPlatformer"].lastTime = Date.now();
        let bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["diceSpikesPlatformer"].lastTime) / 1000) * (bulletHellNeo.actions["diceSpikesPlatformer"].bulletPerSec ?? 1.2));
        if (!bulletHellNeo.actions["diceSpikesPlatformer"].__diceSpikesInit) { bulletHellNeo.actions["diceSpikesPlatformer"].__diceSpikesInit = true; bulletsToSpawn = Math.max(1, bulletsToSpawn); }

        for (let i = 0; i < bulletsToSpawn; i++) {
            const count = 1 + Math.floor(Math.random() * 4);
            if (!bulletHellNeo.actions["diceSpikesPlatformer"].noSkips && count === 4) continue
            const fromLeft = Math.random() < 0.5;
            let curSpikeHeight = spikeHeight;
            let curSpikeWidth = spikeWidth;
            if (bulletHellNeo.actions["diceSpikesPlatformer"].bigSpikes && count === 1) {
                curSpikeHeight = Math.round(spikeHeight * 1.6);
                curSpikeWidth = Math.round(spikeWidth * 1.5);
            }
            const spacing = curSpikeWidth * 1.15;

            // always place at bottom of the arena (center of spike sits curSpikeHeight/2 above bottom)
            const by = bulletHellNeo.boxTop + bulletHellNeo.height - curSpikeHeight / 2;

            if (fromLeft) {
                // shift group so the rightmost spike is just off-screen, preventing immediate culling
                const bxBase = bulletHellNeo.boxLeft - curSpikeWidth - 8 + (count - 1) * spacing;
                for (let k = 0; k < count; k++) {
                    const bx = bxBase - k * spacing;
                    bulletHellNeo.bullets.push({
                        name: "bigKnife",
                        x: bx,
                        y: by,
                        offScreen: true,
                        r: curSpikeHeight,
                        width: curSpikeWidth,
                        angle: -Math.PI/2,
                        vx: bulletSpeed,
                        vy: 0,
                        draw(b, bossCtx) {
                            bossCtx.save();
                            bossCtx.translate(b.x, b.y);
                            bossCtx.rotate(b.angle);
                            bossCtx.beginPath();
                            bossCtx.moveTo(-b.r / 2, -b.width / 2);
                            bossCtx.lineTo(b.r / 2, 0);
                            bossCtx.lineTo(-b.r / 2, b.width / 2);
                            bossCtx.closePath();

                                    bossCtx.fillStyle = b.color;
                                    if (!options.performanceMode) bossCtx.shadowColor = b.color;
                                    if (!options.performanceMode) bossCtx.shadowBlur = 8;
                                    bossCtx.fill();
                                    bossCtx.lineWidth = 2;
                                    bossCtx.strokeStyle = (b.color === '#000') ? '#fff' : '#000';
                                    bossCtx.stroke();

                            bossCtx.restore();
                        }
                    })
                }
            } else {
                // shift group so the leftmost spike is just off-screen on the right side
                const bxBase = bulletHellNeo.boxLeft + bulletHellNeo.width + curSpikeWidth + 8 - (count - 1) * spacing;
                for (let k = 0; k < count; k++) {
                    const bx = bxBase + k * spacing;
                    bulletHellNeo.bullets.push({
                        name: "bigKnife",
                        x: bx,
                        y: by,
                        offScreen: true,
                        r: curSpikeHeight,
                        width: curSpikeWidth,
                        angle: -Math.PI/2,
                        vx: -bulletSpeed,
                        vy: 0,
                        draw(b, bossCtx) {
                            bossCtx.save();
                            bossCtx.translate(b.x, b.y);
                            bossCtx.rotate(b.angle);
                            bossCtx.beginPath();
                            bossCtx.moveTo(-b.r / 2, -b.width / 2);
                            bossCtx.lineTo(b.r / 2, 0);
                            bossCtx.lineTo(-b.r / 2, b.width / 2);
                            bossCtx.closePath();
                            bossCtx.fillStyle = '#fff';
                            if (!options.performanceMode) bossCtx.shadowColor = '#fff';
                            if (!options.performanceMode) bossCtx.shadowBlur = 8;
                            bossCtx.fill();
                            bossCtx.lineWidth = 2;
                            bossCtx.strokeStyle = '#000';
                            bossCtx.stroke();

                            // no pips for platformer spikes; color handled above
                            bossCtx.restore();
                        }
                    })
                }
            }
        }

        if (bulletsToSpawn > 0) bulletHellNeo.actions["diceSpikesPlatformer"].lastTime = Date.now();
    },
}

BHB.spikePlatformAttack = {
    //bulletHellBlue({"spikePlatformAttack": {spikeHeight: 50, spikeWidth: 28, platformCount: 4, platformSpikeChance: 0.4, platformSpeed: 1.5, platformMinW: 203, platformMaxW: 203}}, {width:800, height:600, duration:15, jumpMin:6, jumpMax:250, gravity: 0.2})
    //bulletHellBlue({"spikePlatformAttack": {spikeHeight: 50, spikeWidth: 28, platformCount: 4, platformSpikeChance: 0.4, platformSpeed: 1.5, platformMinW: 203, platformMaxW: 203, rain: true, bulletPerSec: 10}}, {width:800, height:600, duration:15, jumpMin:6, jumpMax:250, gravity: 0.2})
    codeFunc() {
        // Create spikes filling the entire ground
        const spikeH = bulletHellNeo.actions["spikePlatformAttack"].spikeHeight || 36;
        const spikeW = bulletHellNeo.actions["spikePlatformAttack"].spikeWidth || 28;
        bulletHellNeo.spikes = [];
        for (let x = 0; x < bulletHellNeo.width; x += spikeW) {
            bulletHellNeo.spikes.push({ x: x, y: bulletHellNeo.height - spikeH, w: spikeW, h: spikeH });
        }

        // Create sliding platforms slightly above the spikes
        const pCount = bulletHellNeo.actions["spikePlatformAttack"].platformCount || 4;
        bulletHellNeo.platforms = [];
        // determine vertical slots so only 1 platform can appear at each height
        const minAbove = bulletHellNeo.actions["spikePlatformAttack"].platformMinAbove || 40;
        const maxAbove = bulletHellNeo.actions["spikePlatformAttack"].platformMaxAbove || Math.max(120, Math.min(220, bulletHellNeo.height - spikeH - 60));
        let heights = [];
        if (pCount <= 1) {
            heights = [bulletHellNeo.height - spikeH - Math.floor((minAbove + maxAbove) / 2)];
        } else {
            for (let i = 0; i < pCount; i++) {
                const t = i / (pCount - 1);
                const above = Math.floor(minAbove + t * (maxAbove - minAbove));
                heights.push(bulletHellNeo.height - spikeH - above);
            }
        }
        // shuffle heights so order is not predictable
        for (let i = heights.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [heights[i], heights[j]] = [heights[j], heights[i]];
        }

        const spikeChance = typeof bulletHellNeo.actions["spikePlatformAttack"].platformSpikeChance !== 'undefined' ? bulletHellNeo.actions["spikePlatformAttack"].platformSpikeChance : (bulletHellNeo.actions["spikePlatformAttack"].spikeOnPlatformPercent || 0.25);

        for (let i = 0; i < pCount; i++) {
            const w = Math.floor((bulletHellNeo.actions["spikePlatformAttack"].platformMinW || 80) + Math.random() * (((bulletHellNeo.actions["spikePlatformAttack"].platformMaxW || 160)) - (bulletHellNeo.actions["spikePlatformAttack"].platformMinW || 80)));
            const h = 14;
            const y = heights[i % heights.length];
            // place platform ensuring an extra horizontal gap between platforms
            const extraGap = typeof bulletHellNeo.actions["spikePlatformAttack"].platformExtraGap !== 'undefined' ? bulletHellNeo.actions["spikePlatformAttack"].platformExtraGap : 50;
            let x = Math.random() * (bulletHellNeo.width - w);
            let placed = false;
            let attempts = 0;
            while (!placed && attempts < 60) {
                let ok = true;
                for (let q of bulletHellNeo.platforms) {
                    if (!(x + w + extraGap <= q.x || x >= q.x + q.w + extraGap)) { ok = false; break; }
                }
                if (ok) { placed = true; break; }
                x = Math.random() * (bulletHellNeo.width - w);
                attempts++;
            }
            if (!placed) {
                // fallback: scan for first fitting position
                for (let cx = 0; cx <= bulletHellNeo.width - w; cx += 4) {
                    let ok2 = true;
                    for (let q of bulletHellNeo.platforms) {
                        if (!(cx + w + extraGap <= q.x || cx >= q.x + q.w + extraGap)) { ok2 = false; break; }
                    }
                    if (ok2) { x = cx; placed = true; break; }
                }
            }
            // if still not placed, x remains random (may overlap)
            const speed = ((Math.random() < 0.5) ? -1 : 1) * (bulletHellNeo.actions["spikePlatformAttack"].platformSpeed || 2.5) * (0.6 + Math.random() * 1.4);
            const hasSpikes = Math.random() < spikeChance;
            const pSpikeW = Math.max(8, Math.min((bulletHellNeo.actions["spikePlatformAttack"].platformSpikeWidth || Math.floor(spikeW/1.6)), Math.floor(w/3)));
            const pSpikeH = Math.max(6, Math.min((bulletHellNeo.actions["spikePlatformAttack"].platformSpikeHeight || Math.floor(spikeH*0.6)), 24));
            bulletHellNeo.platforms.push({ x: x, y: y, w: w, h: h, vx: speed, color: bulletHellNeo.actions["spikePlatformAttack"].platformColor || '#9aa', hasSpikes: hasSpikes, spikeW: pSpikeW, spikeH: pSpikeH });
        }

        // timing for spike damage
        bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime = bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime || 0;
    },
    moveFunc() {
        // Update platforms positions
        if (bulletHellNeo.platforms) {
            for (let p of bulletHellNeo.platforms) {
                p.x += (p.vx * bulletHellNeo.delta);
                // wrap-around horizontally
                if (p.vx > 0 && p.x > bulletHellNeo.width) p.x = -p.w;
                if (p.vx < 0 && p.x + p.w < 0) p.x = bulletHellNeo.width;
            }
        }

        // Player support and spike damage checks (only relevant in blueMode/platformer)
        if (bulletHellNeo.soul == "blue") {
            let playerX = bulletHellNeo.px;
            let playerY = bulletHellNeo.py;
            if (bulletHellNeo.subArena && options.bhKeyboard) { playerX += bulletHellNeo.subx; playerY += bulletHellNeo.suby}

            // Platforms: allow standing on top
            if (bulletHellNeo.platforms) {
                for (let p of bulletHellNeo.platforms) {
                    // check horizontal overlap with a small tolerance
                    if (playerX + bulletHellNeo.pr > p.x && playerX - bulletHellNeo.pr < p.x + p.w) {
                        const feetY = playerY + bulletHellNeo.pr;
                        // If player's feet are touching or just below the platform top and falling, snap to platform
                        if (feetY >= p.y - 6 && feetY <= p.y + 10 && (bulletHellNeo.pvy || 0) >= -2) {
                            bulletHellNeo.py = p.y - bulletHellNeo.pr;
                            bulletHellNeo.pvy = 0;
                            bulletHellNeo.onGround = true;
                            if (p.hasSpikes) {
                                const now = Date.now();
                                if (!bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime) bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime = 0;
                                if (now - bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime > 0) {
                                    bulletHellNeo.platformHit = true;
                                    bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime = now;
                                }
                            }
                        }
                    }
                }
            }

            // Spikes: if player's feet intersect the spike band, deal damage periodically
            if (bulletHellNeo.spikes && bulletHellNeo.spikes.length) {
                const spikeTop = bulletHellNeo.height - (bulletHellNeo.actions["spikePlatformAttack"].spikeHeight || 36);
                const feetY = bulletHellNeo.py + bulletHellNeo.pr;
                if (feetY >= spikeTop) {
                    // if player's x overlaps any spike
                    for (let s of bulletHellNeo.spikes) {
                        if (bulletHellNeo.px + bulletHellNeo.pr > s.x && bulletHellNeo.px - bulletHellNeo.pr < s.x + s.w) {
                            const now = Date.now();
                            if (!bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime) bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime = 0;
                            if (now - bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime > 0) {
                                bulletHellNeo.platformHit = true; // reuse central damage handling
                                bulletHellNeo.actions["spikePlatformAttack"].lastSpikeDamageTime = now;
                            }
                            break;
                        }
                    }
                }
            }
        }

        // Allow `rain` to be specified on the action (bulletHellNeo.actions["spikePlatformAttack"].rain)
        if ((bulletHellNeo.actions && bulletHellNeo.actions["spikePlatformAttack"] && bulletHellNeo.actions["spikePlatformAttack"].rain) || bulletHellNeo.rain) {
            // Reuse existing pipRain behavior so toggling `rain` matches pipRain effects.
            if (BHB && BHB.pipRain && typeof BHB.pipRain.moveFunc === 'function') {
                BHB.pipRain.moveFunc("spikePlatformAttack")
            }
            // Optionally spawn horizontal pip rain if configured
            if (bulletHellNeo.actions && bulletHellNeo.actions["spikePlatformAttack"] && bulletHellNeo.actions["spikePlatformAttack"].horizontalRain && BHB && BHB.pipRainHorizontal && typeof BHB.pipRainHorizontal.moveFunc === 'function') {
                BHB.pipRainHorizontal.moveFunc("spikePlatformAttack")
            }
        }
    },
}
//    bulletHellBlue({"spikePlatformAttack": {spikeHeight: 50, spikeWidth: 28, platformCount: 4, platformSpikeChance: 0.3, platformSpeed: 1.5, platformMinW: 203, platformMaxW: 203, rain: true, bulletPerSec: 3}}, {width:800, height:600, duration:15, jumpMin:6, jumpMax:250, gravity: 0.2})

BHB.dieBouncer = {
    //bulletHell({"dieBouncer": {dieAmount: 1, size: 50, enemySpeed: 3, chargeMult: 1.6, spikeSpeed:6, spikeRadius:36, lastTick:false}}, {width: 400, height: 400, duration: 10})
    codeFunc() {
        const amount = bulletHellNeo.actions["dieBouncer"].dieAmount || 1;
        for (let i = 0; i < amount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const speed = bulletHellNeo.actions["dieBouncer"].enemySpeed || 3;
            const bx = bulletHellNeo.width / 2 + Math.cos(theta) * (bulletHellNeo.width / 4) + bulletHellNeo.boxLeft;
            const by = bulletHellNeo.height / 2 + Math.sin(theta) * (bulletHellNeo.height / 4) + bulletHellNeo.boxTop;
            bulletHellNeo.bullets.push({
                name: "die",
                x: bx,
                y: by,
                vx: Math.cos(theta) * speed,
                vy: Math.sin(theta) * speed,
                r: bulletHellNeo.actions["dieBouncer"].size || 28,
                angle: theta,
                pulsingRed: false,
                lungeTimer: 0,
                bounceCooldown: 0,
                draw(b, bossCtx) {
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    // Die face
                    const s = b.r * 2;
                    bossCtx.fillStyle = b.pulsingRed ? '#f88' : '#fff';
                    bossCtx.strokeStyle = '#000';
                    bossCtx.lineWidth = Math.max(2, b.r/8);
                    bossCtx.fillRect(-b.r, -b.r, s, s);
                    bossCtx.strokeRect(-b.r, -b.r, s, s);
                    // Draw six pips (three left, three right)
                    bossCtx.fillStyle = '#000';
                    const pip = Math.max(1, Math.floor(b.r/6));
                    const ox = b.r * 0.6;
                    const oy = b.r * 0.45;
                    bossCtx.beginPath(); bossCtx.arc(-ox, -oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(-ox, 0, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(-ox, oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(ox, -oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(ox, 0, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(ox, oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.restore();
                }
            })
        }
    },
    moveFunc() {
        let dt = Date.now() - (bulletHellNeo.actions["dieBouncer"].lastTick || Date.now());
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "die") {
                let bounced = false;
                if (b.x < b.r + bulletHellNeo.boxLeft) { b.x = b.r + bulletHellNeo.boxLeft; b.vx *= -1; bounced = true; }
                if (b.x > bulletHellNeo.width - b.r + bulletHellNeo.boxLeft) { b.x = bulletHellNeo.width - b.r + bulletHellNeo.boxLeft; b.vx *= -1; bounced = true; }
                if (b.y < b.r + bulletHellNeo.boxTop) { b.y = b.r + bulletHellNeo.boxTop; b.vy *= -1; bounced = true; }
                if (b.y > bulletHellNeo.height - b.r + bulletHellNeo.boxTop) { b.y = bulletHellNeo.height - b.r + bulletHellNeo.boxTop; b.vy *= -1; bounced = true; }

                if (bounced && (!b._lastBounce || Date.now() - b._lastBounce > 60)) {
                    b._lastBounce = Date.now();
                    // Spawn 3 spikes aimed at player (centered + offsets)
                    let px = bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
                    let py = bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);
                    let base = Math.atan2(py - b.y, px - b.x);
                    for (let s = -1; s <= 1; s++) {
                        // Use exact diceSpikes aiming: spawn off-screen and aim roughly at player with random offset
                        const spikeSize = (bulletHellNeo.actions['diceSpikes'] && bulletHellNeo.actions['diceSpikes'].spikeSize) || bulletHellNeo.actions["dieBouncer"].spikeSize || bulletHellNeo.actions["dieBouncer"].spikeRadius || 28;
                        const speed = (bulletHellNeo.actions['diceSpikes'] && bulletHellNeo.actions['diceSpikes'].enemySpeed) || bulletHellNeo.actions["dieBouncer"].spikeSpeed || 6;
                        // spawn at screen edges (not arena) and aim directly at player
                        const side = Math.random() < 0.5 ? -1 : 1;
                        const sx = side === -1 ? -spikeSize : (window.innerWidth + spikeSize);
                        const sy = Math.random() * window.innerHeight;
                        const playerGlobalX = bulletHellNeo.boxLeft + (bulletHellNeo.px || 0) + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
                        const playerGlobalY = bulletHellNeo.boxTop + (bulletHellNeo.py || 0) + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);
                        const dx = playerGlobalX - sx;
                        const dy = playerGlobalY - sy;
                        const dist = Math.hypot(dx, dy) || 1;
                        const vx = (dx / dist) * speed;
                        const vy = (dy / dist) * speed;
                        const color = Math.random() < 0.5 ? '#000' : '#fff';
                        bulletHellNeo.bullets.push({
                            x: sx,
                            y: sy,
                            vx: vx,
                            vy: vy,
                            r: spikeSize,
                            color: color,
                            name: 'dieSpike',
                            draw(sb, bossCtx) {
                                const angle = Math.atan2(sb.vy, sb.vx);
                                bossCtx.save();
                                bossCtx.translate(sb.x, sb.y);
                                bossCtx.rotate(angle);
                                bossCtx.beginPath();
                                bossCtx.moveTo(sb.r, 0);
                                bossCtx.lineTo(-sb.r * 0.6, sb.r * 0.7);
                                bossCtx.lineTo(-sb.r * 0.6, -sb.r * 0.7);
                                bossCtx.closePath();
                                bossCtx.fillStyle = sb.color;
                                bossCtx.fill();
                                bossCtx.lineWidth = 2;
                                bossCtx.strokeStyle = (sb.color === '#000') ? '#fff' : '#000';
                                bossCtx.stroke();
                                bossCtx.restore();
                            }
                        })
                    }

                    // Charge briefly (speed up like charged bees)
                    if (!b.pulsingRed) {
                        b.vx *= (bulletHellNeo.actions["dieBouncer"].chargeMult || 1.6);
                        b.vy *= (bulletHellNeo.actions["dieBouncer"].chargeMult || 1.6);
                        b.pulsingRed = true;
                        b.lungeTimer = 700;
                    }
                }

                if (b.pulsingRed) {
                    b.lungeTimer -= dt;
                    if (b.lungeTimer <= 0) {
                        b.vx = b.vx / (bulletHellNeo.actions["dieBouncer"].chargeMult || 1.6);
                        b.vy = b.vy / (bulletHellNeo.actions["dieBouncer"].chargeMult || 1.6);
                        b.pulsingRed = false;
                    }
                }
            }
        }
        bulletHellNeo.actions["dieBouncer"].lastTick = Date.now();
    }
}

//bulletHellBlue({"dieBouncer": {dieAmount: 1, size: 50, enemySpeed: 3, chargeMult: 1.6, spikeSpeed:5, spikeRadius:30, lastTick:false}}, {width: 800, height: 600, duration: 10, jumpMin:6, jumpMax:250, gravity: 0.2})
//bulletHell({"dieBouncer": {dieAmount: 2, size: 50, enemySpeed: 3, chargeMult: 1.6, spikeSpeed:6, spikeRadius:30, lastTick:false}}, {width: 1200, height: 600, duration: 10})

BHB.movingDieRadialBurstAttack = {
    //bulletHell({"movingDieRadialBurstAttack": {circleAmount: 1, burstInterval: 1000, bulletsPerBurst: 7, enemySpeed: 1.5, bulletSpeed: 5}}, {duration: 12})
    codeFunc() {
        for (let i = 0; i < bulletHellNeo.actions["movingDieRadialBurstAttack"].circleAmount; i++) {
            bulletHellNeo.bullets.push({
                name: "circle",
                x: Math.random() * (bulletHellNeo.width - 120) + 60 + bulletHellNeo.boxLeft,
                y: bulletHellNeo.height + bulletHellNeo.boxTop,
                vx: bulletHellNeo.actions["movingDieRadialBurstAttack"].enemySpeed * 2,
                vy: 0,
                r: 40,
                lastBurstTime: 0,
                draw(b, bossCtx) {
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);
                    // Die face
                    const s = b.r * 2;
                    bossCtx.fillStyle = b.pulsingRed ? '#f88' : '#fff';
                    bossCtx.strokeStyle = '#000';
                    bossCtx.lineWidth = Math.max(2, b.r/8);
                    bossCtx.fillRect(-b.r, -b.r, s, s);
                    bossCtx.strokeRect(-b.r, -b.r, s, s);
                    // Draw six pips (three left, three right)
                    bossCtx.fillStyle = '#000';
                    const pip = Math.max(1, Math.floor(b.r/6));
                    const ox = b.r * 0.6;
                    const oy = b.r * 0.45;
                    bossCtx.beginPath(); bossCtx.arc(-ox, -oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(-ox, 0, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(-ox, oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(ox, -oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(ox, 0, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.beginPath(); bossCtx.arc(ox, oy, pip, 0, Math.PI*2); bossCtx.fill();
                    bossCtx.restore();
                }
            });
        }
    },
    moveFunc() {
        for (let b of bulletHellNeo.bullets) {
            if (b.name && b.name == "circle") {
                // Bounce off walls
                if (b.x < b.r + bulletHellNeo.boxLeft) {b.x = b.r + bulletHellNeo.boxLeft; b.vx *= -1}
                if (b.x > bulletHellNeo.width - b.r + bulletHellNeo.boxLeft) {b.x = bulletHellNeo.width - b.r + bulletHellNeo.boxLeft; b.vx *= -1}
                if (b.y < b.r + bulletHellNeo.boxTop) {b.y = b.r + bulletHellNeo.boxTop; b.vy *= -1}
                if (b.y > bulletHellNeo.height - b.r + bulletHellNeo.boxTop) {b.y = bulletHellNeo.height - b.r + bulletHellNeo.boxTop; b.vy *= -1}

                // Burst
                if (!b.lastBurstTime) b.lastBurstTime = Date.now()
                if (Date.now() - b.lastBurstTime > bulletHellNeo.actions["movingDieRadialBurstAttack"].burstInterval) {
                    bulletHellNeo.fireDiceSpikeRadialBurst(b.x, b.y, "movingDieRadialBurstAttack")
                    b.lastBurstTime = Date.now()
                }
            }
        }
    },
    
}
//bulletHellBlue({"movingDieRadialBurstAttack": {circleAmount: 1, burstInterval: 800, bulletsPerBurst: 6, enemySpeed: 1.5, bulletSpeed: 5}}, {width:800, height:600, duration:15, jumpMin:6, jumpMax:250, gravity: 0.2})

//bulletHell({"pipRainUltimate": {bulletPerSec: 6}}, {width: window.innerWidth, height: window.innerHeight, duration: 19, transparent: true, saveContent: true,})
//bulletHell({"dieBouncer": {dieAmount: 4, size: 60, enemySpeed: 3, chargeMult: 1.6, spikeSpeed:6, spikeRadius:30, lastTick:false}}, {width: window.innerWidth, height: window.innerHeight, duration: 19, transparent: true, saveContent: true,})

BHB.zarUltimateAttack = {
//bulletHellBlue({"zarUltimateAttack": {spikeHeight: 50, spikeWidth: 28, platformCount: 6, spawnPerSec: 4, bulletPerSec: 6, enemySpeed: 3, spikeSize: 28, platformSpikeChance: 0.1, platformSpeed: 1.5, platformMinW: 203, platformMaxW: 203, diceSpikes: true, bulletPerSec: 10}}, {width: window.innerWidth, height: window.innerHeight, duration: 19, transparent: true, saveContent: true, jumpMin:6, jumpMax:350, gravity: 0.2})
    codeFunc() {
        // Create spikes filling the entire ground
        const spikeH = bulletHellNeo.actions["zarUltimateAttack"].spikeHeight || 36;
        const spikeW = bulletHellNeo.actions["zarUltimateAttack"].spikeWidth || 28;
        bulletHellNeo.spikes = [];
        for (let x = 0; x < bulletHellNeo.width; x += spikeW) {
            bulletHellNeo.spikes.push({ x: x, y: bulletHellNeo.height - spikeH, w: spikeW, h: spikeH });
        }

        // Create sliding platforms slightly above the spikes
        const pCount = bulletHellNeo.actions["zarUltimateAttack"].platformCount || 6;
        bulletHellNeo.platforms = [];
        // determine vertical slots so only 1 platform can appear at each height
        const minAbove = bulletHellNeo.actions["zarUltimateAttack"].platformMinAbove || 80;
        const maxAbove = bulletHellNeo.actions["zarUltimateAttack"].platformMaxAbove || Math.max(120, Math.min(220, bulletHellNeo.height - spikeH - 60)) * 2;
        let heights = [];
        if (pCount <= 1) {
            heights = [bulletHellNeo.height - spikeH - Math.floor((minAbove + maxAbove) / 2)];
        } else {
            for (let i = 0; i < pCount; i++) {
                const t = i / (pCount - 1);
                const above = Math.floor(minAbove + t * (maxAbove - minAbove));
                heights.push(bulletHellNeo.height - spikeH - above);
            }
        }
        // shuffle heights so order is not predictable
        for (let i = heights.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [heights[i], heights[j]] = [heights[j], heights[i]];
        }

        const spikeChance = typeof bulletHellNeo.actions["zarUltimateAttack"].platformSpikeChance !== 'undefined' ? bulletHellNeo.actions["zarUltimateAttack"].platformSpikeChance : (bulletHellNeo.actions["zarUltimateAttack"].spikeOnPlatformPercent || 0.25);

        for (let i = 0; i < pCount; i++) {
            const w = Math.floor((bulletHellNeo.actions["zarUltimateAttack"].platformMinW || 80) + Math.random() * (((bulletHellNeo.actions["zarUltimateAttack"].platformMaxW || 160)) - (bulletHellNeo.actions["zarUltimateAttack"].platformMinW || 80)));
            const h = 14;
            const y = heights[i % heights.length];
            // place platform ensuring an extra horizontal gap between platforms
            const extraGap = typeof bulletHellNeo.actions["zarUltimateAttack"].platformExtraGap !== 'undefined' ? bulletHellNeo.actions["zarUltimateAttack"].platformExtraGap : 50;
            let x = Math.random() * (bulletHellNeo.width - w);
            let placed = false;
            let attempts = 0;
            while (!placed && attempts < 60) {
                let ok = true;
                for (let q of bulletHellNeo.platforms) {
                    if (!(x + w + extraGap <= q.x || x >= q.x + q.w + extraGap)) { ok = false; break; }
                }
                if (ok) { placed = true; break; }
                x = Math.random() * (bulletHellNeo.width - w);
                attempts++;
            }
            if (!placed) {
                // fallback: scan for first fitting position
                for (let cx = 0; cx <= bulletHellNeo.width - w; cx += 4) {
                    let ok2 = true;
                    for (let q of bulletHellNeo.platforms) {
                        if (!(cx + w + extraGap <= q.x || cx >= q.x + q.w + extraGap)) { ok2 = false; break; }
                    }
                    if (ok2) { x = cx; placed = true; break; }
                }
            }
            // if still not placed, x remains random (may overlap)
            const speed = ((Math.random() < 0.5) ? -1 : 1) * (bulletHellNeo.actions["zarUltimateAttack"].platformSpeed || 2.5) * (0.6 + Math.random() * 1.4);
            const hasSpikes = Math.random() < spikeChance;
            const pSpikeW = Math.max(8, Math.min((bulletHellNeo.actions["zarUltimateAttack"].platformSpikeWidth || Math.floor(spikeW/1.6)), Math.floor(w/3)));
            const pSpikeH = Math.max(6, Math.min((bulletHellNeo.actions["zarUltimateAttack"].platformSpikeHeight || Math.floor(spikeH*0.6)), 24));
            bulletHellNeo.platforms.push({ x: x, y: y, w: w, h: h, vx: speed, color: bulletHellNeo.actions["zarUltimateAttack"].platformColor || '#9aa', hasSpikes: hasSpikes, spikeW: pSpikeW, spikeH: pSpikeH });
        }

        // timing for spike damage
        bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime = bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime || 0;
    },
    moveFunc() {
        // Update platforms positions
        if (bulletHellNeo.platforms) {
            for (let p of bulletHellNeo.platforms) {
                p.x += (p.vx * bulletHellNeo.delta);
                // wrap-around horizontally
                if (p.vx > 0 && p.x > bulletHellNeo.width) p.x = -p.w;
                if (p.vx < 0 && p.x + p.w < 0) p.x = bulletHellNeo.width;
            }
        }

        // Player support and spike damage checks (only relevant in blueMode/platformer)
        if (bulletHellNeo.soul == "blue") {
            let playerX = bulletHellNeo.px;
            let playerY = bulletHellNeo.py;
            if (bulletHellNeo.subArena && options.bhKeyboard) { playerX += bulletHellNeo.subx; playerY += bulletHellNeo.suby }

            // Platforms: allow standing on top
            if (bulletHellNeo.platforms) {
                for (let p of bulletHellNeo.platforms) {
                    // check horizontal overlap with a small tolerance
                    if (playerX + bulletHellNeo.pr > p.x && playerX - bulletHellNeo.pr < p.x + p.w) {
                        const feetY = playerY + bulletHellNeo.pr;
                        // If player's feet are touching or just below the platform top and falling, snap to platform
                        if (feetY >= p.y - 6 && feetY <= p.y + 10 && (bulletHellNeo.pvy || 0) >= -2) {
                            bulletHellNeo.py = p.y - bulletHellNeo.pr;
                            bulletHellNeo.pvy = 0;
                            bulletHellNeo.onGround = true;
                            if (p.hasSpikes) {
                                const now = Date.now();
                                if (!bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime) bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime = 0;
                                if (now - bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime > 0) {
                                    bulletHellNeo.platformHit = true;
                                    bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime = now;
                                }
                            }
                        }
                    }
                }
            }

            // Spikes: if player's feet intersect the spike band, deal damage periodically
            if (bulletHellNeo.spikes && bulletHellNeo.spikes.length) {
                const spikeTop = bulletHellNeo.height - (bulletHellNeo.actions["zarUltimateAttack"].spikeHeight || 36);
                const feetY = bulletHellNeo.py + bulletHellNeo.pr;
                if (feetY >= spikeTop) {
                    // if player's x overlaps any spike
                    for (let s of bulletHellNeo.spikes) {
                        if (bulletHellNeo.px + bulletHellNeo.pr > s.x && bulletHellNeo.px - bulletHellNeo.pr < s.x + s.w) {
                            const now = Date.now();
                            if (!bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime) bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime = 0;
                            if (now - bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime > 0) {
                                bulletHellNeo.platformHit = true; // reuse central damage handling
                                bulletHellNeo.actions["zarUltimateAttack"].lastSpikeDamageTime = now;
                            }
                            break;
                        }
                    }
                }
            }
        }

        // Allow `rain` to be specified on the action (bulletHellNeo.actions["zarUltimateAttack"].rain)
        if ((bulletHellNeo.actions && bulletHellNeo.actions["zarUltimateAttack"] && bulletHellNeo.actions["zarUltimateAttack"].diceSpikes) || bulletHellNeo.diceSpikes) {
            // Reuse existing pipRain behavior so toggling `rain` matches pipRain effects.
            if (BHB && BHB.diceSpikes && typeof BHB.diceSpikes.moveFunc === 'function') {
                BHB.diceSpikes.moveFunc("zarUltimateAttack")
            }
        }
    },
}

//  BHB action: green spear rain 
// Spears are spawned from one of the 8 cardinal/diagonal directions and travel
// straight toward the player center.
// Usage: bulletHellGreen({"greenSpearRain": {spearPerSec: 2, spearSpeed: 5, spearLength: 80, spearWidth: 12}}, {width:500, height:500, duration:15})
BHB.greenSpearRain = {
    moveFunc() {
        const act      = bulletHellNeo.actions["greenSpearRain"];
        const len      = act.spearLength ?? 80;
        const wid      = act.spearWidth  ?? 12;
        const speed    = act.spearSpeed  ?? 5;
        const perSec   = act.spearPerSec ?? act.bulletPerSec ?? 2;
        const redChance    = act.redChance    ?? 0; // 0â€“1 probability of a spear being red
        const yellowChance = act.yellowChance ?? 0; // 0â€“1 probability of a spear being yellow
        const blueChance   = act.blueChance   ?? 0; // 0â€“1 probability of a spear being blue (parry)
        const orbitTriggerDist = act.orbitTriggerDist ?? 120;
        const orbitSpeed       = act.orbitSpeed       ?? 0.055;
        const fourDir = act.fourDir ?? false;
        const noRepeatDir = act.noRepeatDir ?? false; // if true, consecutive spears never share a direction

        if (!act.lastTime) act.lastTime = Date.now();
        const toSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * perSec);

        const DIR_ANGLES = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4, Math.PI, 5*Math.PI/4, 3*Math.PI/2, 7*Math.PI/4];

        for (let i = 0; i < toSpawn; i++) {
            const roll = Math.random();
            const isYellow = roll < yellowChance;
            const isBlue   = !isYellow && roll < yellowChance + blueChance;
            const isRed    = !isYellow && !isBlue && roll < yellowChance + blueChance + redChance;
            const dirCount = fourDir ? 4 : 8;
            let dirIdx;
            if (noRepeatDir && dirCount > 1) {
                do { dirIdx = Math.floor(Math.random() * dirCount); } while (dirIdx === act._lastDirIdx);
                if (fourDir) dirIdx *= 2;
            } else {
                dirIdx = Math.floor(Math.random() * dirCount);
                if (fourDir) dirIdx *= 2;
            }
            act._lastDirIdx = fourDir ? dirIdx / 2 : dirIdx;
            const inboundAngle = DIR_ANGLES[dirIdx] + Math.PI;
            const vx = Math.cos(inboundAngle) * speed;
            const vy = Math.sin(inboundAngle) * speed;
            const margin = len + 16;
            const cx = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx + bulletHellNeo.px : bulletHellNeo.px;
            const cy = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby + bulletHellNeo.py : bulletHellNeo.py;
            const bx = cx + Math.cos(DIR_ANGLES[dirIdx]) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);
            const by = cy + Math.sin(DIR_ANGLES[dirIdx]) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);
            const angle = Math.atan2(vy, vx);
            const outAngle = DIR_ANGLES[dirIdx];
            bulletHellNeo.bullets.push({
                name: "greenSpear",
                boxRender: true,
                x: bx, y: by,
                vx, vy,
                r: len,
                width: wid,
                angle,
                red: isRed,
                yellow: isYellow,
                blue: isBlue,
                _dirIdx: fourDir ? dirIdx / 2 : dirIdx, // source direction index (0â€“7)
                _yellowState: isYellow ? "approaching" : undefined,
                _orbitAngle:  isYellow ? outAngle : undefined,
                _orbitTarget: isYellow ? (outAngle + Math.PI) : undefined,
                _orbitDir:    isYellow ? 1 : undefined,
                _orbitRadius: isYellow ? orbitTriggerDist : undefined,
                _orbitTriggerDist: isYellow ? orbitTriggerDist : undefined,
                _orbitSpeed:  isYellow ? orbitSpeed : undefined,
                _strikeSpeed: isYellow ? speed : undefined,
                _yellowDeflected: false,
                _greenDeflected: false,
                draw(b, ctx) {
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    // Blue spears pulse white when in parry range (visual cue to press key/click)
                    const parryPulse = b.blue && b._inParryRange && (Math.floor(Date.now() / 80) % 2 === 0);
                    const shaftColor  = b.yellow && b._yellowState == "approaching" ? "#ff0"              : b.yellow ? "#bf0"              : b.red ? "#f44"            : b.blue ? (parryPulse ? "#fff" : "#44f")  : "#0f0";
                    const shaftFade   = b.yellow && b._yellowState == "approaching" ? "rgba(255,255,0,0)" : b.yellow ? "rgba(195,255,0,0)" : b.red ? "rgba(255,40,40,0)": b.blue ? (parryPulse ? "rgba(255,255,255,0)" : "rgba(40,40,255,0)") : "rgba(0,255,80,0)";
                    const tipColor    = b.yellow && b._yellowState == "approaching" ? "#ffe566"           : b.yellow ? "#bbe566"           : b.red ? "#f88"            : b.blue ? (parryPulse ? "#fff" : "#88f")  : "#4f4";
                    const glowColor   = b.yellow && b._yellowState == "approaching" ? "#ffcc00"           : b.yellow ? "#bbcc00"           : b.red ? "#f44"            : b.blue ? (parryPulse ? "#fff" : "#44f")  : "#0f0";
                    const grad = ctx.createLinearGradient(-b.r * 0.5, 0, b.r * 0.5, 0);
                    grad.addColorStop(0,   shaftFade);
                    grad.addColorStop(0.3, shaftColor);
                    grad.addColorStop(1,   "#fff");
                    ctx.beginPath();
                    ctx.moveTo(-b.r * 0.5, 0);
                    ctx.lineTo( b.r * 0.4, 0);
                    ctx.lineWidth   = b.width;
                    ctx.strokeStyle = grad;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 20 : 10; }
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(b.r * 0.65, 0);
                    ctx.lineTo(b.r * 0.3, -b.width * 0.7);
                    ctx.lineTo(b.r * 0.3,  b.width * 0.7);
                    ctx.closePath();
                    ctx.fillStyle = tipColor;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 24 : 16; }
                    ctx.fill();
                    ctx.restore();
                }
            });
        }
        if (toSpawn > 0) act.lastTime = Date.now();

        //  Update yellow spear orbit state for spears spawned by this action 
        // _orbitTick guard prevents double-processing when multiple actions run the same loop.
        for (let b of bulletHellNeo.bullets) {
            if (!b.yellow || b._yellowDeflected || b._yellowState === "striking") continue;
            if (b._orbitTick === Date.now()) continue;
            b._orbitTick = Date.now();
            const px   = bulletHellNeo.px;
            const py   = bulletHellNeo.py;
            const dx   = b.x - px;
            const dy   = b.y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const trigDist = b._orbitTriggerDist ?? 120;
            const orbitSpd = b._orbitSpeed ?? 0.055;

            if (b._yellowState === "approaching" && dist <= trigDist) {
                b._yellowState = "orbiting";
                b._orbitAngle  = Math.atan2(dy, dx);
                b._orbitTarget = b._orbitAngle + Math.PI;
                b._orbitDir    = 1;
                b._orbitRadius = dist;
                b.vx = 0;
                b.vy = 0;
            } else if (b._yellowState === "orbiting") {
                const orbitStep = orbitSpd * b._orbitDir * (bulletHellNeo.delta ?? 1);
                b._orbitAngle += orbitStep;
                b._orbitAngle  = ((b._orbitAngle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
                const orbitR   = b._orbitRadius ?? trigDist;
                b.x = px + Math.cos(b._orbitAngle) * orbitR;
                b.y = py + Math.sin(b._orbitAngle) * orbitR;
                const tangent  = b._orbitAngle + (b._orbitDir > 0 ? Math.PI / 2 : -Math.PI / 2);
                b.angle = tangent;
                b.vx = 0;
                b.vy = 0;
                let targetNorm = ((b._orbitTarget + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
                let diff = Math.abs(((b._orbitAngle - targetNorm + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
                if (diff < orbitSpd * 1.5 * (bulletHellNeo.delta ?? 1)) {
                    b._yellowState = "striking";
                    b._orbitAngle  = targetNorm;
                    b.x = px + Math.cos(targetNorm) * orbitR;
                    b.y = py + Math.sin(targetNorm) * orbitR;
                    const strikeAngle = targetNorm + Math.PI;
                    const spd = b._strikeSpeed ?? speed;
                    b.vx  = Math.cos(strikeAngle) * spd;
                    b.vy  = Math.sin(strikeAngle) * spd;
                    b.angle = Math.atan2(b.vy, b.vx);
                }
            }
        }
    },
}

//  BHB action: green spear choreography 
// Fires a scripted sequence of spears, each with its own timing and properties.
//
// Each entry in `sequence` is an object:
//   {
//     delay:   number   â€“ milliseconds after the action starts to fire this spear
//     dir:     number   â€“ direction index 0â€“7 (0=E 1=SE 2=S 3=SW 4=W 5=NW 6=N 7=NE)
//                         OR an angle in radians if >= 0 and < 2Ï€ (dir treated as raw angle when > 7)
//     speed:   number   â€“ pixels per frame (default 5)
//     length:  number   â€“ half-length of spear in px (default 80)
//     width:   number   â€“ thickness of spear in px (default 12)
//     loop:    boolean  â€“ if true, the whole sequence repeats once all entries have fired
//   }
//
// Usage:
//   bulletHellGreen({
//     "greenSpearChoreography": {
//       sequence: [
//         { delay: 0,    dir: 6, speed: 6, length: 80, width: 12 },   // N
//         { delay: 500,  dir: 2, speed: 6, length: 80, width: 12 },   // S
//         { delay: 1000, dir: 0, speed: 5, length: 60, width: 10 },   // E
//         { delay: 1000, dir: 4, speed: 5, length: 60, width: 10 },   // W
//       ],
//       loop: true   // repeat the sequence after all spears have fired
//     }
//   }, { width: 500, height: 500, duration: 20 })

BHB.greenSpearChoreography = {
    codeFunc() {
        const act = bulletHellNeo.actions["greenSpearChoreography"];
        // Timestamp when this action started (used to compute relative delays)
        act._seqStart  = Date.now();
        // Index of the next spear in the sequence yet to be fired
        act._seqIndex  = 0;
    },
    moveFunc() {
        const act = bulletHellNeo.actions["greenSpearChoreography"];
        if (!act.sequence || act.sequence.length === 0) return;

        // Initialise start time lazily (in case codeFunc wasn't called)
        if (!act._seqStart) act._seqStart = Date.now();
        if (act._seqIndex == null) act._seqIndex = 0;

        const elapsed = Date.now() - act._seqStart;

        // Fire all spears whose delay has been reached
        while (act._seqIndex < act.sequence.length) {
            const entry = act.sequence[act._seqIndex];
            if (elapsed < (entry.delay ?? 0)) break; // not yet time

            // Resolve direction
            const DIR_ANGLES = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4,
                                 Math.PI, 5*Math.PI/4, 3*Math.PI/2, 7*Math.PI/4];
            const dirIdx = entry.dir ?? 6;
            // If dir is an integer 0-7 use the lookup, otherwise treat as raw radian angle
            const outAngle = (Number.isInteger(dirIdx) && dirIdx >= 0 && dirIdx <= 7)
                ? DIR_ANGLES[dirIdx]
                : dirIdx;

            const speed  = entry.speed  ?? 5;
            const len    = entry.length ?? 80;
            const wid    = entry.width  ?? 12;
            // red/yellow/blue: true/false directly, OR redChance/yellowChance/blueChance: 0â€“1 probability
            // yellow takes priority over blue, blue over red
            const rollChoreo  = Math.random();
            const yChance     = entry.yellowChance ?? 0;
            const bChance     = entry.blueChance   ?? 0;
            const rChance     = entry.redChance    ?? 0;
            const isYellow    = entry.yellow ?? (rollChoreo < yChance);
            const isBlue      = !isYellow && (entry.blue ?? (rollChoreo < yChance + bChance));
            const isRed       = !isYellow && !isBlue && (entry.red ?? (rollChoreo < yChance + bChance + rChance));

            // Orbit params for yellow spears
            const orbitTriggerDist = entry.orbitTriggerDist ?? 120;
            const orbitSpeed       = entry.orbitSpeed       ?? 0.055;

            // Spear travels inward (opposite of outAngle)
            const inboundAngle = outAngle + Math.PI;
            const vx = Math.cos(inboundAngle) * speed;
            const vy = Math.sin(inboundAngle) * speed;
            const angle = Math.atan2(vy, vx);

            const margin = len + 16;
            const cx = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx + bulletHellNeo.px : bulletHellNeo.px;
            const cy = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby + bulletHellNeo.py : bulletHellNeo.py;
            const bx = cx + Math.cos(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);
            const by = cy + Math.sin(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);

            bulletHellNeo.bullets.push({
                name: "greenSpear",
                boxRender: true,
                x: bx, y: by,
                vx, vy,
                r: len,
                width: wid,
                angle,
                red: isRed,
                yellow: isYellow,
                blue: isBlue,
                _dirIdx: (Number.isInteger(dirIdx) && dirIdx >= 0 && dirIdx <= 7) ? dirIdx : null,
                _yellowState: isYellow ? "approaching" : undefined,
                _orbitAngle:  isYellow ? outAngle : undefined,
                _orbitTarget: isYellow ? (outAngle + Math.PI) : undefined,
                _orbitDir:    isYellow ? 1 : undefined,
                _orbitRadius: isYellow ? orbitTriggerDist : undefined,
                _orbitTriggerDist: isYellow ? orbitTriggerDist : undefined,
                _orbitSpeed:  isYellow ? orbitSpeed : undefined,
                _strikeSpeed: isYellow ? speed : undefined,
                _yellowDeflected: false,
                _greenDeflected: false,
                draw(b, ctx) {
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    // Blue spears pulse white when in parry range (visual cue to press key/click)
                    const parryPulse = b.blue && b._inParryRange && (Math.floor(Date.now() / 80) % 2 === 0);
                    const shaftColor  = b.yellow && b._yellowState == "approaching" ? "#ff0"              : b.yellow ? "#bf0"              : b.red ? "#f44"            : b.blue ? (parryPulse ? "#fff" : "#44f")  : "#0f0";
                    const shaftFade   = b.yellow && b._yellowState == "approaching" ? "rgba(255,255,0,0)" : b.yellow ? "rgba(195,255,0,0)" : b.red ? "rgba(255,40,40,0)": b.blue ? (parryPulse ? "rgba(255,255,255,0)" : "rgba(40,40,255,0)") : "rgba(0,255,80,0)";
                    const tipColor    = b.yellow && b._yellowState == "approaching" ? "#ffe566"           : b.yellow ? "#bbe566"           : b.red ? "#f88"            : b.blue ? (parryPulse ? "#fff" : "#88f")  : "#4f4";
                    const glowColor   = b.yellow && b._yellowState == "approaching" ? "#ffcc00"           : b.yellow ? "#bbcc00"           : b.red ? "#f44"            : b.blue ? (parryPulse ? "#fff" : "#44f")  : "#0f0";
                    const grad = ctx.createLinearGradient(-b.r * 0.5, 0, b.r * 0.5, 0);
                    grad.addColorStop(0,   shaftFade);
                    grad.addColorStop(0.3, shaftColor);
                    grad.addColorStop(1,   "#fff");
                    ctx.beginPath();
                    ctx.moveTo(-b.r * 0.5, 0);
                    ctx.lineTo( b.r * 0.4, 0);
                    ctx.lineWidth   = b.width;
                    ctx.strokeStyle = grad;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 20 : 10; }
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(b.r * 0.65, 0);
                    ctx.lineTo(b.r * 0.3, -b.width * 0.7);
                    ctx.lineTo(b.r * 0.3,  b.width * 0.7);
                    ctx.closePath();
                    ctx.fillStyle = tipColor;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 24 : 16; }
                    ctx.fill();
                    ctx.restore();
                }
            });

            act._seqIndex++;
        }

        // Loop: restart the sequence when all entries have fired
        const loop = act.loop ?? act.sequence[act.sequence.length - 1]?.loop ?? false;
        if (loop && act._seqIndex >= act.sequence.length) {
            act._seqStart = Date.now();
            act._seqIndex = 0;
        }

        //  Update yellow spear orbit state for spears spawned by this action 
        // _orbitTick guard prevents double-processing when multiple actions run the same loop.
        for (let b of bulletHellNeo.bullets) {
            if (!b.yellow || b._yellowDeflected || b._yellowState === "striking") continue;
            if (b._orbitTick === Date.now()) continue;
            b._orbitTick = Date.now();
            const px   = bulletHellNeo.px;
            const py   = bulletHellNeo.py;
            const dx   = b.x - px;
            const dy   = b.y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const trigDist = b._orbitTriggerDist ?? 120;
            const orbitSpd = b._orbitSpeed ?? 0.055;

            if (b._yellowState === "approaching" && dist <= trigDist) {
                b._yellowState = "orbiting";
                b._orbitAngle  = Math.atan2(dy, dx);
                b._orbitTarget = b._orbitAngle + Math.PI;
                b._orbitDir    = 1;
                b._orbitRadius = dist;
                b.vx = 0;
                b.vy = 0;
            } else if (b._yellowState === "orbiting") {
                const orbitStep = orbitSpd * b._orbitDir * (bulletHellNeo.delta ?? 1);
                b._orbitAngle += orbitStep;
                b._orbitAngle  = ((b._orbitAngle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
                const orbitR   = b._orbitRadius ?? trigDist;
                b.x = px + Math.cos(b._orbitAngle) * orbitR;
                b.y = py + Math.sin(b._orbitAngle) * orbitR;
                const tangent  = b._orbitAngle + (b._orbitDir > 0 ? Math.PI / 2 : -Math.PI / 2);
                b.angle = tangent;
                b.vx = 0;
                b.vy = 0;
                let targetNorm = ((b._orbitTarget + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
                let diff = Math.abs(((b._orbitAngle - targetNorm + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
                if (diff < orbitSpd * 1.5 * (bulletHellNeo.delta ?? 1)) {
                    b._yellowState = "striking";
                    b._orbitAngle  = targetNorm;
                    b.x = px + Math.cos(targetNorm) * orbitR;
                    b.y = py + Math.sin(targetNorm) * orbitR;
                    const strikeAngle = targetNorm + Math.PI;
                    // Retrieve original speed stored at spawn time
                    const spd = b._strikeSpeed ?? 5;
                    b.vx  = Math.cos(strikeAngle) * spd;
                    b.vy  = Math.sin(strikeAngle) * spd;
                    b.angle = Math.atan2(b.vy, b.vx);
                }
            }
        }
    },
}

//	direction index (0=E, 1=SE, 2=S, 3=SW, 4=W, 5=NW, 6=N, 7=NE
/*
bulletHellGreen({
    "greenSpearChoreography": {
        loop: true,
        sequence: [
            { delay: 300, dir: 6, speed: 4, loop: true, red: false },                                                                                                                                              
            { delay: 400, dir: 5, speed: 4, loop: true, red: false },             
            { delay: 600, dir: 4, speed: 4, loop: true, red: false },             
            { delay: 700, dir: 3, speed: 4, loop: true, red: false },             
            { delay: 900, dir: 2, speed: 4, loop: true, red: false },                                                                                                                                              
            { delay: 1000, dir: 1, speed: 4, loop: true, red: false },                                                                                                                                                                                                                                                                                     
            { delay: 1200, dir: 0, speed: 4, loop: true, red: false },                                                                                                                                                                                                                                                                                     
            { delay: 1300, dir: 7, speed: 4, loop: true, red: false },                                                                                                                                                                                                                                                                                     
        ]
    }
}, { width: 500, height: 500, duration: 18 }) 


*/


//  BHB action: yellow spear rain 
// Yellow spears approach the shield from a cardinal/diagonal direction.
// When they reach a trigger distance from the player (orbitTriggerDist), they
// smoothly orbit around the shield circumference to the exact opposite side
// (Nâ†’S, NEâ†’SW, etc.), then launch straight at the player.
//
// Yellow spears behave like red spears when they hit the shield (damage + disappear).
// If they somehow reach the player body without hitting the shield, they also deal damage.
//
// Usage:
//   bulletHellGreen({
//     "yellowSpearRain": {
//       spearPerSec: 1.5, spearSpeed: 4, spearLength: 80, spearWidth: 12,
//       orbitTriggerDist: 120,   // distance from player center where orbit begins
//       orbitSpeed: 0.06,        // radians per frame for orbiting
//     }
//   }, { width: 500, height: 500, duration: 15 })
BHB.yellowSpearRain = {
    moveFunc() {
        const act       = bulletHellNeo.actions["yellowSpearRain"];
        const len       = act.spearLength      ?? 80;
        const wid       = act.spearWidth       ?? 12;
        const speed     = act.spearSpeed       ?? 4;
        const perSec    = act.spearPerSec      ?? act.bulletPerSec ?? 1.5;
        const trigDist  = act.orbitTriggerDist ?? 120;
        const orbitSpd  = act.orbitSpeed       ?? 0.055;
        const fourDir   = act.fourDir          ?? false;
        const noRepeatDir = act.noRepeatDir ?? false;

        if (!act.lastTime) act.lastTime = Date.now();
        const toSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * perSec);

        const DIR_ANGLES = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4, Math.PI, 5*Math.PI/4, 3*Math.PI/2, 7*Math.PI/4];

        for (let i = 0; i < toSpawn; i++) {
            const dirCount = fourDir ? 4 : 8;
            let dirIdx;
            if (noRepeatDir && dirCount > 1) {
                do { dirIdx = Math.floor(Math.random() * dirCount); } while (dirIdx === act._lastDirIdx);
                if (fourDir) dirIdx *= 2;
            } else {
                dirIdx = Math.floor(Math.random() * dirCount);
                if (fourDir) dirIdx *= 2;
            }
            act._lastDirIdx = fourDir ? dirIdx / 2 : dirIdx;

            const outAngle     = DIR_ANGLES[dirIdx];
            const inboundAngle = outAngle + Math.PI;
            const vx = Math.cos(inboundAngle) * speed;
            const vy = Math.sin(inboundAngle) * speed;
            const margin = len + 16;
            const cx = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx + bulletHellNeo.px : bulletHellNeo.px;
            const cy = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby + bulletHellNeo.py : bulletHellNeo.py;
            const bx = cx + Math.cos(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);
            const by = cy + Math.sin(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);

            bulletHellNeo.bullets.push({
                name: "greenSpear",
                boxRender: true,
                x: bx, y: by,
                vx, vy,
                r: len,
                width: wid,
                angle: Math.atan2(vy, vx),
                yellow: true,
                _dirIdx: fourDir ? dirIdx / 2 : dirIdx,
                _yellowState: "approaching",
                _orbitAngle:       outAngle,
                _orbitTarget:      outAngle + Math.PI,
                _orbitDir:         1,
                _orbitRadius:      trigDist,
                _orbitTriggerDist: trigDist,
                _orbitSpeed:       orbitSpd,
                _strikeSpeed:      speed,
                _yellowDeflected:  false,
                _greenDeflected:   false,
                draw(b, ctx) {
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    const shaftColor  = b._yellowState == "approaching" ? "#ff0"              : "#bf0"
                    const shaftFade   = b._yellowState == "approaching" ? "rgba(255,255,0,0)" : "rgba(195,255,0,0)"
                    const tipColor    = b._yellowState == "approaching" ? "#ffe566"           : "#bbe566"
                    const glowColor   = b._yellowState == "approaching" ? "#ffcc00"           : "#bbcc00"
                    const grad = ctx.createLinearGradient(-b.r * 0.5, 0, b.r * 0.5, 0);
                    grad.addColorStop(0,   shaftFade);
                    grad.addColorStop(0.3, shaftColor);
                    grad.addColorStop(1,   "#fff");
                    ctx.beginPath();
                    ctx.moveTo(-b.r * 0.5, 0);
                    ctx.lineTo( b.r * 0.4, 0);
                    ctx.lineWidth   = b.width;
                    ctx.strokeStyle = grad;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = 12; }
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(b.r * 0.65, 0);
                    ctx.lineTo(b.r * 0.3, -b.width * 0.7);
                    ctx.lineTo(b.r * 0.3,  b.width * 0.7);
                    ctx.closePath();
                    ctx.fillStyle = tipColor;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = 16; }
                    ctx.fill();
                    ctx.restore();
                }
            });
        }
        if (toSpawn > 0) act.lastTime = Date.now();

        //  Update yellow spear orbit state 
        // _orbitTick guard prevents double-processing when multiple actions run the same loop.
        for (let b of bulletHellNeo.bullets) {
            if (!b.yellow || b._yellowDeflected || b._yellowState === "striking") continue;
            if (b._orbitTick === Date.now()) continue;
            b._orbitTick = Date.now();
            const px   = bulletHellNeo.px;
            const py   = bulletHellNeo.py;
            const dx   = b.x - px;
            const dy   = b.y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const td   = b._orbitTriggerDist ?? trigDist;
            const oSpd = b._orbitSpeed       ?? orbitSpd;

            if (b._yellowState === "approaching" && dist <= td) {
                b._yellowState = "orbiting";
                b._orbitAngle  = Math.atan2(dy, dx);
                b._orbitTarget = b._orbitAngle + Math.PI;
                b._orbitDir    = 1;
                b._orbitRadius = dist;
                b.vx = 0;
                b.vy = 0;
            } else if (b._yellowState === "orbiting") {
                const oStep = oSpd * b._orbitDir * (bulletHellNeo.delta ?? 1);
                b._orbitAngle += oStep;
                b._orbitAngle  = ((b._orbitAngle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
                const orbitR   = b._orbitRadius ?? td;
                b.x = px + Math.cos(b._orbitAngle) * orbitR;
                b.y = py + Math.sin(b._orbitAngle) * orbitR;
                b.angle = b._orbitAngle + (b._orbitDir > 0 ? Math.PI / 2 : -Math.PI / 2);
                b.vx = 0;
                b.vy = 0;
                const targetNorm = ((b._orbitTarget + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
                const diff = Math.abs(((b._orbitAngle - targetNorm + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
                if (diff < oSpd * 1.5 * (bulletHellNeo.delta ?? 1)) {
                    b._yellowState = "striking";
                    b.x = px + Math.cos(targetNorm) * orbitR;
                    b.y = py + Math.sin(targetNorm) * orbitR;
                    const strikeAngle = targetNorm + Math.PI;
                    const spd = b._strikeSpeed ?? speed;
                    b.vx   = Math.cos(strikeAngle) * spd;
                    b.vy   = Math.sin(strikeAngle) * spd;
                    b.angle = Math.atan2(b.vy, b.vx);
                }
            }
        }
    },
}

//  Blue spear shield/player interaction (handled in greenMode collision) 
// blueSpears that reach the shield arc â†’ parry window opens (spear pulses white).
//   â€¢ If player presses any arrow key, WASD, or clicks while the spear is in the shield arc
//     â†’ successful parry: spear vanishes, no damage.
//   â€¢ If player does NOT input in time â†’ spear passes through the shield and deals damage.
// blueSpears that reach the player body (without hitting the shield) â†’ deal damage.
// This is wired into the greenMode collision block via the `blue: true` property and
// the `_parryPressed` / `_inParryRange` / `_blueParryMissed` flags.


//  BHB action: blue spear rain 
// Like greenSpearRain but every spear requires a timed parry (key press or click)
// when it reaches the shield arc. Miss the parry and it passes through for damage.
//
// Usage: bulletHellGreen({"blueSpearRain": {spearPerSec: 1.5, spearSpeed: 5, spearLength: 80, spearWidth: 12}}, {width:500, height:500, duration:15})
BHB.blueSpearRain = {
    moveFunc() {
        const act    = bulletHellNeo.actions["blueSpearRain"];
        const len    = act.spearLength ?? 80;
        const wid    = act.spearWidth  ?? 12;
        const speed  = act.spearSpeed  ?? 5;
        const perSec = act.spearPerSec ?? act.bulletPerSec ?? 1.5;
        const fourDir     = act.fourDir     ?? false;
        const noRepeatDir = act.noRepeatDir ?? false;

        if (!act.lastTime) act.lastTime = Date.now();
        const toSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * perSec);

        const DIR_ANGLES = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4, Math.PI, 5*Math.PI/4, 3*Math.PI/2, 7*Math.PI/4];

        for (let i = 0; i < toSpawn; i++) {
            const dirCount = fourDir ? 4 : 8;
            let dirIdx;
            if (noRepeatDir && dirCount > 1) {
                do { dirIdx = Math.floor(Math.random() * dirCount); } while (dirIdx === act._lastDirIdx);
                if (fourDir) dirIdx *= 2;
            } else {
                dirIdx = Math.floor(Math.random() * dirCount);
                if (fourDir) dirIdx *= 2;
            }
            act._lastDirIdx = fourDir ? dirIdx / 2 : dirIdx;

            const outAngle     = DIR_ANGLES[dirIdx];
            const inboundAngle = outAngle + Math.PI;
            const vx = Math.cos(inboundAngle) * speed;
            const vy = Math.sin(inboundAngle) * speed;
            const margin = len + 16;
            const cx = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx + bulletHellNeo.px : bulletHellNeo.px;
            const cy = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby + bulletHellNeo.py : bulletHellNeo.py;
            const bx = cx + Math.cos(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);
            const by = cy + Math.sin(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);

            bulletHellNeo.bullets.push({
                name: "greenSpear",
                boxRender: true,
                x: bx, y: by,
                vx, vy,
                r: len,
                width: wid,
                angle: Math.atan2(vy, vx),
                blue: true,
                _greenDeflected: false,
                draw(b, ctx) {
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    const parryPulse = b._inParryRange && (Math.floor(Date.now() / 80) % 2 === 0);
                    const shaftColor = parryPulse ? "#fff" : "#44f";
                    const shaftFade  = parryPulse ? "rgba(255,255,255,0)" : "rgba(40,40,255,0)";
                    const tipColor   = parryPulse ? "#fff" : "#88f";
                    const glowColor  = parryPulse ? "#fff" : "#44f";
                    const grad = ctx.createLinearGradient(-b.r * 0.5, 0, b.r * 0.5, 0);
                    grad.addColorStop(0,   shaftFade);
                    grad.addColorStop(0.3, shaftColor);
                    grad.addColorStop(1,   "#fff");
                    ctx.beginPath();
                    ctx.moveTo(-b.r * 0.5, 0);
                    ctx.lineTo( b.r * 0.4, 0);
                    ctx.lineWidth   = b.width;
                    ctx.strokeStyle = grad;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 20 : 10; }
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(b.r * 0.65, 0);
                    ctx.lineTo(b.r * 0.3, -b.width * 0.7);
                    ctx.lineTo(b.r * 0.3,  b.width * 0.7);
                    ctx.closePath();
                    ctx.fillStyle = tipColor;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 24 : 16; }
                    ctx.fill();
                    ctx.restore();
                }
            });
        }
        if (toSpawn > 0) act.lastTime = Date.now();
    },
}

//  BHB action: blue spear choreography 
// Scripted sequence of blue spears (parry-required). Same structure as
// greenSpearChoreography but every spear is blue by default.
//
// Each entry supports:
//   delay, dir (0â€“7 or raw radian), speed, length, width, loop
//
// Usage:
//   bulletHellGreen({
//     "blueSpearChoreography": {
//       sequence: [
//         { delay: 0,   dir: 6, speed: 5, length: 80, width: 12 },
//         { delay: 800, dir: 2, speed: 5, length: 80, width: 12 },
//       ],
//       loop: true
//     }
//   }, { width: 500, height: 500, duration: 20 })
BHB.blueSpearChoreography = {
    codeFunc() {
        const act      = bulletHellNeo.actions["blueSpearChoreography"];
        act._seqStart  = Date.now();
        act._seqIndex  = 0;
    },
    moveFunc() {
        const act = bulletHellNeo.actions["blueSpearChoreography"];
        if (!act.sequence || act.sequence.length === 0) return

        if (!act._seqStart) act._seqStart = Date.now();
        if (act._seqIndex == null) act._seqIndex = 0;

        const elapsed = Date.now() - act._seqStart;

        while (act._seqIndex < act.sequence.length) {
            const entry = act.sequence[act._seqIndex];
            if (elapsed < (entry.delay ?? 0)) break;

            const DIR_ANGLES = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4,
                                 Math.PI, 5*Math.PI/4, 3*Math.PI/2, 7*Math.PI/4];
            const dirIdx   = entry.dir ?? 6;
            const outAngle = (Number.isInteger(dirIdx) && dirIdx >= 0 && dirIdx <= 7)
                ? DIR_ANGLES[dirIdx] : dirIdx;

            const speed = entry.speed  ?? 5;
            const len   = entry.length ?? 80;
            const wid   = entry.width  ?? 12;

            const inboundAngle = outAngle + Math.PI;
            const vx = Math.cos(inboundAngle) * speed;
            const vy = Math.sin(inboundAngle) * speed;

            const margin = len + 16;
            const cx = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx + bulletHellNeo.px : bulletHellNeo.px;
            const cy = bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby + bulletHellNeo.py : bulletHellNeo.py;
            const bx = cx + Math.cos(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);
            const by = cy + Math.sin(outAngle) * (Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.75 + margin);

            bulletHellNeo.bullets.push({
                name: "greenSpear",
                boxRender: true,
                x: bx, y: by,
                vx, vy,
                r: len,
                width: wid,
                angle: Math.atan2(vy, vx),
                blue: true,
                _greenDeflected: false,
                draw(b, ctx) {
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    const parryPulse = b._inParryRange && (Math.floor(Date.now() / 80) % 2 === 0);
                    const shaftColor = parryPulse ? "#fff" : "#44f";
                    const shaftFade  = parryPulse ? "rgba(255,255,255,0)" : "rgba(40,40,255,0)";
                    const tipColor   = parryPulse ? "#fff" : "#88f";
                    const glowColor  = parryPulse ? "#fff" : "#44f";
                    const grad = ctx.createLinearGradient(-b.r * 0.5, 0, b.r * 0.5, 0);
                    grad.addColorStop(0,   shaftFade);
                    grad.addColorStop(0.3, shaftColor);
                    grad.addColorStop(1,   "#fff");
                    ctx.beginPath();
                    ctx.moveTo(-b.r * 0.5, 0);
                    ctx.lineTo( b.r * 0.4, 0);
                    ctx.lineWidth   = b.width;
                    ctx.strokeStyle = grad;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 20 : 10; }
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(b.r * 0.65, 0);
                    ctx.lineTo(b.r * 0.3, -b.width * 0.7);
                    ctx.lineTo(b.r * 0.3,  b.width * 0.7);
                    ctx.closePath();
                    ctx.fillStyle = tipColor;
                    if (!options.performanceMode) { ctx.shadowColor = glowColor; ctx.shadowBlur = parryPulse ? 24 : 16; }
                    ctx.fill();
                    ctx.restore();
                }
            });

            act._seqIndex++;
        }

        // Loop: restart the sequence when all entries have fired
        const loop = act.loop ?? act.sequence[act.sequence.length - 1]?.loop ?? false;
        if (loop && act._seqIndex >= act.sequence.length) {
            act._seqStart = Date.now();
            act._seqIndex = 0;
        }
    },
}

BHB.darkKnifeThrow = {
    // Usage: bulletHell({"darkKnifeThrow": {katanaLength: 90, katanaWidth: 12, knivesPerThrow: 2, enemySpeed: 14, knifePerSec: 2, aimTime: 600}}, {width: window.innerWidth, height: window.innerHeight, duration: 15, blindness: 200})
    moveFunc() {
        const act = bulletHellNeo.actions["darkKnifeThrow"];
        
        if (!act.lastTime) act.lastTime = Date.now();
        
        const knivesToSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * (act.knifePerSec || 2));
        
        for (let i = 0; i < knivesToSpawn; i++) {
            for (let j = 0; j < (act.knivesPerThrow || 2); j++) {
                
                let length = act.katanaLength || 80;
                let edge = Math.floor(Math.random() * 4);
                let bx, by;
                
                // Spawn exactly 1 pixel inside the strict culling boundaries
                if (edge === 0) { bx = Math.random() * bulletHellNeo.width; by = -length + 1; } // Top
                else if (edge === 1) { bx = bulletHellNeo.width + length - 1; by = Math.random() * bulletHellNeo.height; } // Right
                else if (edge === 2) { bx = Math.random() * bulletHellNeo.width; by = bulletHellNeo.height + length - 1; } // Bottom
                else { bx = -length + 1; by = Math.random() * bulletHellNeo.height; } // Left

                bulletHellNeo.bullets.push({
                    name: "katanaTelegraph", // Harmless while aiming
                    boxRender: true,
                    x: bx,
                    y: by,
                    r: length,
                    width: act.katanaWidth || 20,
                    angle: 0,
                    vx: 0,
                    vy: 0,
                    spawnTime: Date.now(),
                    state: "aiming",
                    draw(b, ctx) {
                        let age = Date.now() - b.spawnTime;
                        let aimTime = act.aimTime || 600;

                        ctx.save();
                        ctx.translate(b.x, b.y);

                        // 1. Handle Aiming & Telegraph Line
                        if (b.state === "aiming") {
                            // Continuously track player local coordinates
                            let playerLocalX = bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
                            let playerLocalY = bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);
                            b.angle = Math.atan2(playerLocalY - b.y, playerLocalX - b.x);

                            let opacity = Math.min(1, age / aimTime);
                            ctx.rotate(b.angle);

                            // Dashed Telegraph Line
                            ctx.beginPath();
                            ctx.moveTo(0, 0);
                            ctx.lineTo(4000, 0); // Project far across the screen
                            ctx.lineWidth = 2;
                            ctx.strokeStyle = `rgba(136, 136, 255, ${opacity})`; // #88f
                            ctx.setLineDash([10, 15]);
                            ctx.stroke();
                            ctx.setLineDash([]);
                        } else {
                            // Lock rotation when firing
                            ctx.rotate(b.angle); 
                        }

                        // 2. Draw the Katana (Always visible)
                        // Katana Hilt (Dark Navy)
                        ctx.fillStyle = "#226";
                        ctx.fillRect(-b.r, -b.width / 2, b.r * 0.4, b.width);

                        // Tsuba / Guard (Bright Blue)
                        ctx.fillStyle = "#88f";
                        ctx.fillRect(-b.r * 0.6, -b.width, b.r * 0.06, b.width * 2);

                        // Katana Blade (White with bright blue aura)
                        ctx.beginPath();
                        ctx.moveTo(-b.r * 0.54, -b.width / 2);
                        ctx.lineTo(b.r - 8, -b.width / 2); 
                        ctx.lineTo(b.r, 0); 
                        ctx.quadraticCurveTo(b.r - 8, b.width / 2, -b.r * 0.54, b.width / 2); 
                        ctx.closePath();

                        ctx.fillStyle = "#fff";
                        if (!options.performanceMode) {
                            ctx.shadowColor = "#88f";
                            ctx.shadowBlur = 12;
                        }
                        ctx.fill();

                        ctx.restore();
                    }
                });
            }
        }
        
        if (knivesToSpawn > 0) act.lastTime = Date.now();

        // Update Physics & Transition States
        const aimTime = act.aimTime || 600;
        for (let b of bulletHellNeo.bullets) {
            // Apply logic only to this attack's specific bullets
            if (b.spawnTime && (b.name === "katanaTelegraph" || b.name === "knife")) {
                let age = Date.now() - b.spawnTime;
                
                if (b.state === "aiming" && age >= aimTime) {
                    // Fire!
                    b.state = "firing";
                    
                    // Changing name to "knife" engages your engine's OBB collision instantly
                    b.name = "knife"; 
                    
                    let speed = act.enemySpeed || 14;
                    b.vx = Math.cos(b.angle) * speed;
                    b.vy = Math.sin(b.angle) * speed;
                }
            }
        }
    }
}
BHB.darkRain = {
    moveFunc() {
        // Rain Bullets
        //bulletHell({"darkRain": {bulletPerSec: 7}}, {width: window.innerWidth, height: window.innerHeight, duration: 15, blindness: 200})
        const bulletRadius = bulletHellNeo.actions["darkRain"].bulletRadius ?? 12;
        const bulletSpeed = bulletHellNeo.actions["darkRain"].bulletSpeed ?? 2;
        if (!bulletHellNeo.actions["darkRain"].lastTime) bulletHellNeo.actions["darkRain"].lastTime = Date.now();
        const bulletsToSpawn = Math.floor(((Date.now() - bulletHellNeo.actions["darkRain"].lastTime) / 1000) * bulletHellNeo.actions["darkRain"].bulletPerSec); // LAST NUMBER IS AMOUNT OF BULLETS PER SECOND
        for (let i = 0; i < bulletsToSpawn; i++) {
            let bx = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by = -bulletRadius;
            let bul = {x: bx, y: by, vx: bulletSpeed, vy: bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul);
            let bx2 = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by2 = window.innerHeight + bulletRadius;
            let bul2 = {x: bx2, y: by2, vx: bulletSpeed, vy: -bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul2);
            let bx3 = window.innerWidth + bulletRadius;
            let by3 = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop
            let bul3 = {x: bx3, y: by3, vx: -bulletSpeed, vy: bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul3);
            let bx4 = 0;
            let by4 = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop;
            let bul4 = {x: bx4, y: by4, vx: -bulletSpeed, vy: -bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul4);
            let bx5 = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by5 = -bulletRadius;
            let bul5 = {x: bx5, y: by5, vx: 0, vy: bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul5);
            let bx6 = Math.random() * bulletHellNeo.width + bulletHellNeo.boxLeft;
            let by6 = window.innerHeight + bulletRadius;
            let bul6 = {x: bx6, y: by6, vx: 0, vy: -bulletSpeed,r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul6);
            let bx7 = window.innerWidth + bulletRadius;
            let by7 = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop
            let bul7 = {x: bx7, y: by7, vx: 0, vy: bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul7);
            let bx8 = 0;
            let by8 = Math.random() * bulletHellNeo.height + bulletHellNeo.boxTop;
            let bul8 = {x: bx8, y: by8, vx: 0, vy: -bulletSpeed, r: bulletRadius, draw(b, bossCtx) {bossCtx.beginPath();bossCtx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);bossCtx.fillStyle = "#88f";bossCtx.fill()}}
            bulletHellNeo.bullets.push(bul8);
        }
        if (bulletsToSpawn > 0) bulletHellNeo.actions["darkRain"].lastTime = Date.now(); // Rain Bullets
    },
}
//bulletHell({"darkKnifeThrow": {knifeLength: 80, knifeWidth: 20, knivesPerThrow: 1, enemySpeed: 9, knifePerSec: 2}}, {width: window.innerWidth,height: window.innerHeight, duration: 50, timed: true, cellSize: 75, start: "cell", goal: "cell", blindness: 150})
BHB.delayHomingSwarm = {
    // Usage: bulletHell({"delayHomingSwarm": {spawnPerSec: 4, driftTime: 1200, lockTime: 600, fireSpeed: 12, radius: 16}}, {width: window.innerWidth,height: window.innerHeight, duration: 15, blindness: 800})
    moveFunc() {
        const act = bulletHellNeo.actions["delayHomingSwarm"];
        
        // 1. Spawn the drifting orbs
        if (!act.lastTime) act.lastTime = Date.now();
        const toSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * (act.spawnPerSec || 3));
        
        for (let i = 0; i < toSpawn; i++) {
            let bx, by, distToPlayer;
            
            // Get the precise global coordinates of the player to calculate the safe zone
            let playerGlobalX = bulletHellNeo.boxLeft + bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
            let playerGlobalY = bulletHellNeo.boxTop + bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);
            
            // Randomly spawn anywhere in or slightly around the arena
            // The loop ensures they never spawn directly on top of the player
            do {
                bx = bulletHellNeo.boxLeft - 30 + Math.random() * (bulletHellNeo.width + 60);
                by = bulletHellNeo.boxTop - 30 + Math.random() * (bulletHellNeo.height + 60);
                distToPlayer = Math.hypot(playerGlobalX - bx, playerGlobalY - by);
            } while (distToPlayer < 80); // 80px safe zone
            
            bulletHellNeo.bullets.push({
                name: "hunterOrb",
                x: bx,
                y: by,
                vx: (Math.random() - 0.5) * 4, // Lazy drift velocity
                vy: (Math.random() - 0.5) * 4,
                r: act.radius || 15,
                spawnTime: Date.now(),
                state: "drifting", // State machine: drifting -> locked -> firing
                draw(b, bossCtx) {
                    bossCtx.save();
                    bossCtx.beginPath();
                    bossCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                    
                    if (b.state === "locked") {
                        // Warning state: Stop moving and glow intensely
                        bossCtx.fillStyle = "#f88";
                        if (!options.performanceMode) { bossCtx.shadowColor = "#f44"; bossCtx.shadowBlur = 16; }
                    } else if (b.state === "firing") {
                        // Attack state: Solid red, flying fast
                        bossCtx.fillStyle = "#f22";
                        if (!options.performanceMode) { bossCtx.shadowColor = "#f22"; bossCtx.shadowBlur = 12; }
                    } else {
                        // Drifting state: Harmless white glow
                        bossCtx.fillStyle = "#88f"; 
                        if (!options.performanceMode) { bossCtx.shadowColor = "#88f"; bossCtx.shadowBlur = 8; }
                    }
                    
                    bossCtx.fill();
                    bossCtx.restore();
                }
            });
        }
        if (toSpawn > 0) act.lastTime = Date.now();

        // 2. Update the state machine for each orb
        const driftTime = act.driftTime || 1200;
        const lockTime = act.lockTime || 600;
        const fireSpeed = act.fireSpeed || 12;

        for (let b of bulletHellNeo.bullets) {
            if (b.name === "hunterOrb") {
                let age = Date.now() - b.spawnTime;
                
                if (b.state === "drifting" && age > driftTime) {
                    // Lock onto player position and stop drifting
                    b.state = "locked";
                    b.vx = 0; 
                    b.vy = 0;
                } 
                else if (b.state === "locked" && age > driftTime + lockTime) {
                    // Fire directly at the player
                    b.state = "firing";
                    
                    let playerGlobalX = bulletHellNeo.boxLeft + bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
                    let playerGlobalY = bulletHellNeo.boxTop + bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);
                    
                    let dx = playerGlobalX - b.x;
                    let dy = playerGlobalY - b.y;
                    let dist = Math.hypot(dx, dy) || 1;
                    
                    b.vx = (dx / dist) * fireSpeed;
                    b.vy = (dy / dist) * fireSpeed;
                }
            }
        }
    }
}
BHB.abyssalCrossfire = {
    // Usage: bulletHell({"abyssalCrossfire": {laserPerSec: 0.8, katanaPerSec: 1.5, laserCharge: 1200, katanaAim: 800, katanaSpeed: 14}}, {width: window.innerWidth, height: window.innerHeight, duration: 20})
    moveFunc() {
        const act = bulletHellNeo.actions["abyssalCrossfire"];
        
        // Initialize separate timers for independent spawn rates
        if (!act.lastLaserTime) act.lastLaserTime = Date.now();
        if (!act.lastKatanaTime) act.lastKatanaTime = Date.now();
        
        const toSpawnLasers = Math.floor(((Date.now() - act.lastLaserTime) / 1000) * (act.laserPerSec || 0.8));
        const toSpawnKatanas = Math.floor(((Date.now() - act.lastKatanaTime) / 1000) * (act.katanaPerSec || 1.5));
        
        // ==========================================
        // 1. SPAWN LASERS (Area Denial)
        // ==========================================
        for (let i = 0; i < toSpawnLasers; i++) {
            let edge = Math.floor(Math.random() * 4);
            let bx, by;
            if (edge === 0) { bx = Math.random() * bulletHellNeo.width; by = 10; } 
            else if (edge === 1) { bx = bulletHellNeo.width - 10; by = Math.random() * bulletHellNeo.height; } 
            else if (edge === 2) { bx = Math.random() * bulletHellNeo.width; by = bulletHellNeo.height - 10; } 
            else { bx = 10; by = Math.random() * bulletHellNeo.height; } 
            
            bulletHellNeo.bullets.push({
                attackType: "laser",
                name: "crossfireTelegraph", // Harmless name
                boxRender: true,
                x: bx, y: by,
                r: 1, // Prevent 0-radius culling
                width: 0, angle: 0, vx: 0, vy: 0,
                spawnTime: Date.now(), 
                state: "charging", 
                draw(b, ctx) {
                    let age = Date.now() - b.spawnTime; 
                    let chargeTime = act.laserCharge || 1200;
                    let fireTime = act.laserFire || 400;
                    
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    
                    if (b.state === "charging" || b.state === "locked") {
                        let opacity = Math.min(1, age / chargeTime);
                        
                        ctx.beginPath();
                        ctx.moveTo(-4000, 0); 
                        ctx.lineTo(4000, 0);
                        
                        if (b.state === "charging") {
                            ctx.lineWidth = 2;
                            ctx.setLineDash([10, 10]);
                        } else {
                            ctx.lineWidth = 3;
                            ctx.setLineDash([]);
                        }
                        
                        ctx.strokeStyle = `rgba(136, 136, 255, ${opacity})`;
                        ctx.stroke();
                        ctx.setLineDash([]);
                        
                        ctx.beginPath();
                        ctx.arc(0, 0, 16 * opacity, 0, Math.PI * 2);
                        ctx.fillStyle = b.state === "locked" ? "#fff" : "#88f";
                        ctx.fill();
                        
                    } else if (b.state === "firing") {
                        let fireProgress = (age - chargeTime) / fireTime;
                        let beamThickness = b.width * Math.sin(fireProgress * Math.PI);
                        
                        if (beamThickness > 0) {
                            ctx.beginPath();
                            ctx.moveTo(-4000, 0);
                            ctx.lineTo(4000, 0);
                            ctx.lineWidth = beamThickness + 12;
                            ctx.strokeStyle = "rgba(34, 34, 102, 0.7)"; 
                            if (!options.performanceMode) { ctx.shadowColor = "#88f"; ctx.shadowBlur = 20; }
                            ctx.stroke();
                            
                            ctx.beginPath();
                            ctx.moveTo(-4000, 0);
                            ctx.lineTo(4000, 0);
                            ctx.lineWidth = beamThickness;
                            ctx.strokeStyle = "#88f"; 
                            if (!options.performanceMode) ctx.shadowBlur = 0;
                            ctx.stroke();
                        }
                    }
                    ctx.restore();
                }
            });
        }
        if (toSpawnLasers > 0) act.lastLaserTime = Date.now();

        // ==========================================
        // 2. SPAWN KATANAS (Targeted Pressure)
        // ==========================================
        for (let i = 0; i < toSpawnKatanas; i++) {
            let length = act.katanaLength || 80;
            let edge = Math.floor(Math.random() * 4);
            let bx, by;
            
            if (edge === 0) { bx = Math.random() * bulletHellNeo.width; by = -length + 1; } 
            else if (edge === 1) { bx = bulletHellNeo.width + length - 1; by = Math.random() * bulletHellNeo.height; } 
            else if (edge === 2) { bx = Math.random() * bulletHellNeo.width; by = bulletHellNeo.height + length - 1; } 
            else { bx = -length + 1; by = Math.random() * bulletHellNeo.height; } 

            bulletHellNeo.bullets.push({
                attackType: "katana",
                name: "crossfireTelegraph", // Harmless name
                boxRender: true,
                x: bx, y: by,
                r: length, width: act.katanaWidth || 20,
                angle: 0, vx: 0, vy: 0,
                spawnTime: Date.now(),
                state: "aiming",
                draw(b, ctx) {
                    let age = Date.now() - b.spawnTime;
                    let aimTime = act.katanaAim || 800;

                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);

                    if (b.state === "aiming") {
                        let opacity = Math.min(1, age / aimTime);
                        ctx.beginPath();
                        ctx.moveTo(0, 0);
                        ctx.lineTo(4000, 0);
                        ctx.lineWidth = 2;
                        ctx.strokeStyle = `rgba(136, 136, 255, ${opacity})`;
                        ctx.setLineDash([10, 15]);
                        ctx.stroke();
                        ctx.setLineDash([]);
                    }

                    // Hilt
                    ctx.fillStyle = "#226";
                    ctx.fillRect(-b.r, -b.width / 2, b.r * 0.4, b.width);
                    // Guard
                    ctx.fillStyle = "#88f";
                    ctx.fillRect(-b.r * 0.6, -b.width, b.r * 0.06, b.width * 2);

                    // Blade
                    ctx.beginPath();
                    ctx.moveTo(-b.r * 0.54, -b.width / 2);
                    ctx.lineTo(b.r - 8, -b.width / 2); 
                    ctx.lineTo(b.r, 0); 
                    ctx.quadraticCurveTo(b.r - 8, b.width / 2, -b.r * 0.54, b.width / 2); 
                    ctx.closePath();

                    ctx.fillStyle = "#fff";
                    if (!options.performanceMode) { ctx.shadowColor = "#88f"; ctx.shadowBlur = 12; }
                    ctx.fill();

                    // Fuller
                    ctx.beginPath();
                    ctx.moveTo(-b.r * 0.54, 0);
                    ctx.lineTo(b.r - 12, 0);
                    ctx.strokeStyle = "#88f";
                    ctx.lineWidth = 2;
                    if (!options.performanceMode) ctx.shadowBlur = 0;
                    ctx.stroke();

                    ctx.restore();
                }
            });
        }
        if (toSpawnKatanas > 0) act.lastKatanaTime = Date.now();

        // ==========================================
        // 3. PHYSICS & STATE MACHINES
        // ==========================================
        const laserCharge = act.laserCharge || 1200;
        const laserLock = act.laserLock || 300;
        const laserFire = act.laserFire || 400;
        const katanaAim = act.katanaAim || 800;
        
        let playerLocalX = bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
        let playerLocalY = bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);

        for (let b of bulletHellNeo.bullets) {
            if (!b.attackType) continue; // Skip generic bullets if any exist
            let age = Date.now() - b.spawnTime;
            
            // --- LASER LOGIC ---
            if (b.attackType === "laser") {
                if (b.state === "charging") {
                    b.angle = Math.atan2(playerLocalY - b.y, playerLocalX - b.x);
                    if (age >= laserCharge - laserLock) b.state = "locked";
                } 
                else if (b.state === "locked") {
                    if (age >= laserCharge) {
                        b.state = "firing";
                        b.name = "knife"; // OBB Collision ON
                        b.r = 8000; 
                        b.width = act.laserWidth || 36; 
                    }
                } 
                else if (b.state === "firing") {
                    let fireProgress = (age - laserCharge) / laserFire;
                    b.width = (act.laserWidth || 36) * Math.max(0, Math.sin(fireProgress * Math.PI));
                    if (age >= laserCharge + laserFire) b._dead = true;
                }
            } 
            
            // --- KATANA LOGIC ---
            else if (b.attackType === "katana") {
                if (b.state === "aiming") {
                    b.angle = Math.atan2(playerLocalY - b.y, playerLocalX - b.x);
                    if (age >= katanaAim) {
                        b.state = "firing";
                        b.name = "knife"; // OBB Collision ON
                        let speed = act.katanaSpeed || 14;
                        b.vx = Math.cos(b.angle) * speed;
                        b.vy = Math.sin(b.angle) * speed;
                    }
                } 
                else if (b.state === "firing") {
                    // Manual Garbage Collection for standard projectiles
                    let isOffScreen = b.x < -200 || b.x > bulletHellNeo.width + 200 || b.y < -200 || b.y > bulletHellNeo.height + 200;
                    if (isOffScreen) b._dead = true;
                }
            }
        }
        
        // 4. CLEANUP
        bulletHellNeo.bullets = bulletHellNeo.bullets.filter(b => !b._dead);
    }
}
BHB.abyssalLasers = {
    // Usage: bulletHell({"abyssalLasers": {laserPerSec: 2.5, chargeTime: 1200, lockDelay: 300, fireTime: 400, beamWidth: 24}}, {width: window.innerWidth, height: window.innerHeight, duration: 15, blindness: 500})
    moveFunc() {
        const act = bulletHellNeo.actions["abyssalLasers"];
        
        if (!act.lastTime) act.lastTime = Date.now();
        const toSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * (act.laserPerSec || 1.5));
        
        for (let i = 0; i < toSpawn; i++) {
            let edge = Math.floor(Math.random() * 4);
            let bx, by;
            if (edge === 0) { bx = Math.random() * bulletHellNeo.width; by = 10; } // top
            else if (edge === 1) { bx = bulletHellNeo.width - 10; by = Math.random() * bulletHellNeo.height; } // right
            else if (edge === 2) { bx = Math.random() * bulletHellNeo.width; by = bulletHellNeo.height - 10; } // bottom
            else { bx = 10; by = Math.random() * bulletHellNeo.height; } // left
            
            bulletHellNeo.bullets.push({
                name: "laserTelegraph",
                boxRender: true,
                x: bx,
                y: by,
                r: 1, 
                width: 0,
                angle: 0,
                vx: 0,
                vy: 0,
                spawnTime: Date.now(), 
                state: "charging", // States: charging -> locked -> firing
                draw(b, ctx) {
                    let age = Date.now() - b.spawnTime; 
                    let chargeTime = act.chargeTime || 1200;
                    let fireTime = act.fireTime || 400;
                    
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    
                    if (b.state === "charging" || b.state === "locked") {
                        let opacity = Math.min(1, age / chargeTime);
                        
                        // Telegraph Line
                        ctx.beginPath();
                        ctx.moveTo(-4000, 0); 
                        ctx.lineTo(4000, 0);
                        
                        if (b.state === "charging") {
                            ctx.lineWidth = 2;
                            ctx.setLineDash([10, 10]); // Dashed while tracking
                        } else {
                            ctx.lineWidth = 3;
                            ctx.setLineDash([]); // Solid and thicker when locked
                        }
                        
                        ctx.strokeStyle = `rgba(136, 136, 255, ${opacity})`; // #88f
                        ctx.stroke();
                        ctx.setLineDash([]);
                        
                        // Source Orb
                        ctx.beginPath();
                        ctx.arc(0, 0, 16 * opacity, 0, Math.PI * 2);
                        ctx.fillStyle = b.state === "locked" ? "#fff" : "#88f"; // Flash white when locked
                        ctx.fill();
                        
                    } else if (b.state === "firing") {
                        let fireProgress = (age - chargeTime) / fireTime;
                        let beamThickness = b.width * Math.sin(fireProgress * Math.PI);
                        
                        if (beamThickness > 0) {
                            // Outer dark aura
                            ctx.beginPath();
                            ctx.moveTo(-4000, 0);
                            ctx.lineTo(4000, 0);
                            ctx.lineWidth = beamThickness + 12;
                            ctx.strokeStyle = "rgba(34, 34, 102, 0.7)"; // #226
                            if (!options.performanceMode) { 
                                ctx.shadowColor = "#88f"; 
                                ctx.shadowBlur = 20; 
                            }
                            ctx.stroke();
                            
                            // Inner bright core
                            ctx.beginPath();
                            ctx.moveTo(-4000, 0);
                            ctx.lineTo(4000, 0);
                            ctx.lineWidth = beamThickness;
                            ctx.strokeStyle = "#88f"; 
                            if (!options.performanceMode) ctx.shadowBlur = 0;
                            ctx.stroke();
                        }
                    }
                    
                    ctx.restore();
                }
            });
        }
        if (toSpawn > 0) act.lastTime = Date.now();

        const chargeTime = act.chargeTime || 1200;
        const lockDelay = act.lockDelay || 300; // How long it freezes before firing
        const fireTime = act.fireTime || 400;
        
        for (let b of bulletHellNeo.bullets) {
            if (b.name === "laserTelegraph" || b.name === "knife") {
                let age = Date.now() - b.spawnTime;
                
                if (b.state === "charging") {
                    // Track player position while charging
                    let playerLocalX = bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
                    let playerLocalY = bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);
                    b.angle = Math.atan2(playerLocalY - b.y, playerLocalX - b.x);
                    
                    // Transition to locked state right before firing
                    if (age >= chargeTime - lockDelay) {
                        b.state = "locked";
                    }
                } else if (b.state === "locked") {
                    // Angle tracking stops here. Just wait for chargeTime to finish.
                    if (age >= chargeTime) {
                        b.state = "firing";
                        b.name = "knife"; 
                        b.r = 8000; 
                        b.width = act.beamWidth || 36; 
                    }
                } else if (b.state === "firing") {
                    let fireProgress = (age - chargeTime) / fireTime;
                    b.width = (act.beamWidth || 36) * Math.max(0, Math.sin(fireProgress * Math.PI));
                    
                    if (age >= chargeTime + fireTime) {
                        b._dead = true;
                    }
                }
            }
        }
        
        bulletHellNeo.bullets = bulletHellNeo.bullets.filter(b => !b._dead);
    }
}
BHB.spinningKatanaGrid = {
    // Usage: bulletHell({"spinningKatanaGrid": {spacing: 150, speed: 1.5, spinSpeed: 0.02, katanaLength: 70, katanaWidth: 14}}, {width: window.innerWidth, height: window.innerHeight, transparent: true, duration: 15, blindness: 300})
    codeFunc() {
        const act = bulletHellNeo.actions["spinningKatanaGrid"];
        
        act.spacing = act.spacing || 150;
        act.katanaLength = act.katanaLength || 60;
        act.spinSpeed = act.spinSpeed || 0.04;
        act.speed = act.speed || 4;

        // Calculate grid dimensions to cover the screen plus a buffer
        act.cols = Math.ceil(bulletHellNeo.width / act.spacing) + 20;
        act.rows = Math.ceil(bulletHellNeo.height / act.spacing) + 20;
        act.gridWidth = act.cols * act.spacing;
        act.gridHeight = act.rows * act.spacing;

        // Pick a random diagonal direction
        act.vx = (Math.random() < 0.5 ? 1 : -1) * act.speed;
        act.vy = (Math.random() < 0.5 ? 1 : -1) * act.speed;

        // Spawn the infinite grid once
        for (let r = 0; r < act.rows; r++) {
            for (let c = 0; c < act.cols; c++) {
                let bx = c * act.spacing - act.spacing;
                let by = r * act.spacing - act.spacing;


                let currentSpin = (r + c) % 2 === 0 ? act.spinSpeed : act.spinSpeed;

                bulletHellNeo.bullets.push({
                    name: "knife", 
                    boxRender: true,
                    x: bx,
                    y: by,
                    r: 4000, // Giant radius to survive culling
                    visualR: act.katanaLength,
                    width: -1000, // Mathematically impossible OBB collision
                    visualWidth: act.katanaWidth || 14,
                    vx: act.vx,
                    vy: act.vy,
                    angle: 0,
                    spinSpeed: currentSpin,
                    draw(b, ctx) {
                        b.angle += b.spinSpeed;
                        
                        ctx.save();
                        ctx.translate(b.x, b.y);
                        ctx.rotate(b.angle);

                        // Use the visual variables for drawing so it doesn't render the crazy hitbox sizes
                        let drawR = b.visualR;
                        let drawW = b.visualWidth;

                        // Katana Hilt
                        ctx.fillStyle = "#226";
                        ctx.fillRect(-drawR, -drawW / 2, drawR * 0.4, drawW);

                        // Tsuba / Guard
                        ctx.fillStyle = "#88f";
                        ctx.fillRect(-drawR * 0.6, -drawW, drawR * 0.06, drawW * 2);

                        // Katana Blade
                        ctx.beginPath();
                        ctx.moveTo(-drawR * 0.54, -drawW / 2);
                        ctx.lineTo(drawR - 8, -drawW / 2);
                        ctx.lineTo(drawR, 0);
                        ctx.quadraticCurveTo(drawR - 8, drawW / 2, -drawR * 0.54, drawW / 2);
                        ctx.closePath();

                        ctx.fillStyle = "#fff";
                        if (!options.performanceMode) {
                            ctx.shadowColor = "#88f";
                            ctx.shadowBlur = 12;
                        }
                        ctx.fill();


                        ctx.restore();
                    }
                });
            }
        }
    },
    
    moveFunc() {
        const act = bulletHellNeo.actions["spinningKatanaGrid"];
        
        for (let b of bulletHellNeo.bullets) {
            // Target only the grid katanas using the custom visualR property
            if (b.visualR !== undefined) {
                
                // Wrap-around logic to create the infinite scrolling illusion
                if (b.vx > 0 && b.x > bulletHellNeo.width + act.spacing) {
                    b.x -= act.gridWidth;
                } else if (b.vx < 0 && b.x < -act.spacing) {
                    b.x += act.gridWidth;
                }

                if (b.vy > 0 && b.y > bulletHellNeo.height + act.spacing) {
                    b.y -= act.gridHeight;
                } else if (b.vy < 0 && b.y < -act.spacing) {
                    b.y += act.gridHeight;
                }

                // Dynamically toggle hitbox status based on screen visibility
                let insideX = b.x >= -b.visualR && b.x <= bulletHellNeo.width + b.visualR;
                let insideY = b.y >= -b.visualR && b.y <= bulletHellNeo.height + b.visualR;
                
                if (insideX && insideY) {
                    b.r = b.visualR;         // Normal length
                    b.width = b.visualWidth; // Normal thickness (Collision turns ON)
                } else {
                    b.r = 4000;      // Survive engine off-screen culling
                    b.width = -1000; // Impossible negative width (Collision turns OFF)
                }
            }
        }
    }
}
BHB.safeZoneLasers = {
    // Usage: bulletHell({"safeZoneLasers": {interval: 2000, safeWidth: 120, chargeTime: 1000, fireTime: 500}}, {width: window.innerWidth, transparent: true, height: window.innerHeight, duration: 20, blindness: 300})
    moveFunc() {
        const act = bulletHellNeo.actions["safeZoneLasers"];
        
        if (!act.lastTime) act.lastTime = Date.now();
        
        if (Date.now() - act.lastTime > (act.interval || 5000)) {
            let safeWidth = act.safeWidth || 120; 
            
            // Pick a random point somewhat near the center of the arena
            let safeX = (bulletHellNeo.width / 2) + (Math.random() - 0.5) * (bulletHellNeo.width * 0.5);
            let safeY = (bulletHellNeo.height / 2) + (Math.random() - 0.5) * (bulletHellNeo.height * 0.5);
            
            // Pick any random angle for the safe strip
            let angle = Math.random() * Math.PI; 
            let perpAngle = angle + Math.PI / 2;

            // Massive widths to cover the screen regardless of rotation
            let dangerWidth = 6000; 
            let offsetDistance = (safeWidth / 2) + (dangerWidth / 2);

            const createZone = (bx, by, bAngle) => {
                bulletHellNeo.bullets.push({
                    name: "knife", // MUST remain "knife" to use the OBB math!
                    boxRender: true,
                    x: bx,
                    y: by,
                    r: 8000, 
                    width: -1000, // Mathematically impossible to hit while charging
                    targetWidth: dangerWidth,
                    angle: bAngle,
                    vx: 0, vy: 0,
                    spawnTime: Date.now(),
                    state: "charging",
                    draw(b, ctx) {
                        let age = Date.now() - b.spawnTime;
                        let chargeTime = act.chargeTime || 1500;
                        
                        ctx.save();
                        ctx.translate(b.x, b.y);
                        ctx.rotate(b.angle);
                        
                        if (b.state === "charging") {
                            // Flashing translucent blue warning
                            let flash = Math.floor(age / 150) % 2 === 0 ? 0.25 : 0.5;
                            ctx.fillStyle = `rgba(136, 136, 255, ${flash})`; // #88f
                            ctx.fillRect(-b.r, -b.targetWidth / 2, b.r * 2, b.targetWidth);
                            
                            // Solid blue line marking the safe zone edge
                            ctx.strokeStyle = "#88f";
                            ctx.lineWidth = 3;
                            ctx.beginPath();
                            ctx.moveTo(-b.r, -b.targetWidth / 2);
                            ctx.lineTo(b.r, -b.targetWidth / 2);
                            ctx.moveTo(-b.r, b.targetWidth / 2);
                            ctx.lineTo(b.r, b.targetWidth / 2);
                            ctx.stroke();
                            
                        } else if (b.state === "firing") {
                            // Active Lethal Laser Background
                            ctx.fillStyle = "rgba(34, 34, 102, 0.9)"; // #226
                            if (!options.performanceMode) {
                                ctx.shadowColor = "#88f";
                                ctx.shadowBlur = 20;
                            }
                            ctx.fillRect(-b.r, -b.targetWidth / 2, b.r * 2, b.targetWidth);
                            
                            // Bright borders bordering the safe zone
                            ctx.strokeStyle = "#88f";
                            ctx.lineWidth = 6;
                            if (!options.performanceMode) ctx.shadowBlur = 0;
                            ctx.beginPath();
                            ctx.moveTo(-b.r, -b.targetWidth / 2);
                            ctx.lineTo(b.r, -b.targetWidth / 2);
                            ctx.moveTo(-b.r, b.targetWidth / 2);
                            ctx.lineTo(b.r, b.targetWidth / 2);
                            ctx.stroke();
                        }
                        
                        ctx.restore();
                    }
                });
            };

            // Danger Zone 1
            let dz1x = safeX + Math.cos(perpAngle) * offsetDistance;
            let dz1y = safeY + Math.sin(perpAngle) * offsetDistance;
            createZone(dz1x, dz1y, angle);

            // Danger Zone 2
            let dz2x = safeX - Math.cos(perpAngle) * offsetDistance;
            let dz2y = safeY - Math.sin(perpAngle) * offsetDistance;
            createZone(dz2x, dz2y, angle);
            
            act.lastTime = Date.now();
        }

        const chargeTime = act.chargeTime || 1500;
        const fireTime = act.fireTime || 500;
        
        for (let b of bulletHellNeo.bullets) {
            // Target the wipes using targetWidth instead of name, since name is now "knife"
            if (b.targetWidth !== undefined) {
                let age = Date.now() - b.spawnTime;
                
                if (b.state === "charging" && age >= chargeTime) {
                    b.state = "firing";
                    b.width = b.targetWidth; // Enables the massive lethal hitbox instantly
                } 
                else if (b.state === "firing" && age >= chargeTime + fireTime) {
                    b._dead = true;
                }
            }
        }
        
        bulletHellNeo.bullets = bulletHellNeo.bullets.filter(b => !b._dead);
    }
}
BHB.abyssalSanctuary = {
    // Usage: bulletHell({"abyssalSanctuary": {}}, {width: window.innerWidth, height: window.innerHeight,transparent: true, duration: 32, blindness: })
    codeFunc() {
        const act = bulletHellNeo.actions["abyssalSanctuary"];
        act.startTime = Date.now();

        // 1. Spawn the Background Temple 
        bulletHellNeo.bullets.push({
            attackType: "temple",
            name: "knife", // MUST be "knife" to bypass the engine's generic circular collision
            boxRender: true,
            x: bulletHellNeo.width / 2,
            y: bulletHellNeo.height / 2,
            r: 16000, 
            width: -1000, // Mathematically impossible to collide with
            angle: 0, 
            vx: 0, 
            vy: 0, 
            draw(b, ctx) {
                ctx.save();
                ctx.translate(b.x, b.y);
                
                // Keep it in the background
                ctx.globalAlpha = 0.25; 
                ctx.scale(1.2, 1.2); 

                // Outer Octagon 
                ctx.beginPath();
                for (let i = 0; i <= 8; i++) {
                    let a = i * Math.PI / 4 + Math.PI / 8;
                    ctx.lineTo(Math.cos(a) * 440, Math.sin(a) * 440);
                }
                ctx.strokeStyle = "#226";
                ctx.lineWidth = 14;
                ctx.stroke();

                // Inner Octagon 
                ctx.beginPath();
                for (let i = 0; i <= 8; i++) {
                    let a = i * Math.PI / 4 + Math.PI / 8;
                    ctx.lineTo(Math.cos(a) * 380, Math.sin(a) * 380);
                }
                ctx.lineWidth = 5;
                ctx.stroke();

                // Torii Gate 
                ctx.fillStyle = "#88f";
                ctx.fillRect(-140, -40, 48, 280); // Left Pillar
                ctx.fillRect(92, -40, 48, 280);  // Right Pillar
                ctx.fillRect(-180, 20, 360, 32);  // Lower Bar
                ctx.fillRect(-30, -50, 60, 70);  // Center Block
                
                // Curved Roof
                ctx.beginPath();
                ctx.moveTo(-220, -120);
                ctx.quadraticCurveTo(0, -70, 220, -120);
                ctx.lineTo(180, -50);
                ctx.lineTo(-180, -50);
                ctx.closePath();
                ctx.fill();

                ctx.restore();
            }
        });
    },

    moveFunc() {
        const act = bulletHellNeo.actions["abyssalSanctuary"];
        const now = Date.now();
        let elapsed = now - act.startTime;

        let playerLocalX = bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
        let playerLocalY = bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);

        // ==========================================
        // SPAWN HELPERS
        // ==========================================
        const spawnRandomLaser = () => {
            let edge = Math.floor(Math.random() * 4);
            let bx, by;
            if (edge === 0) { bx = Math.random() * bulletHellNeo.width; by = 10; } 
            else if (edge === 1) { bx = bulletHellNeo.width - 10; by = Math.random() * bulletHellNeo.height; } 
            else if (edge === 2) { bx = Math.random() * bulletHellNeo.width; by = bulletHellNeo.height - 10; } 
            else { bx = 10; by = Math.random() * bulletHellNeo.height; } 

            bulletHellNeo.bullets.push({
                attackType: "randomLaser",
                name: "knife", 
                boxRender: true,
                x: bx, y: by, r: 8000, 
                width: -1000, // Safe while charging
                targetWidth: 32, 
                angle: 0, 
                vx: 0, vy: 0, 
                spawnTime: now,
                state: "charging",
                draw(b, ctx) {
                    let age = Date.now() - b.spawnTime; 
                    let chargeTime = 1200;
                    let fireTime = 400;
                    
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.rotate(b.angle);
                    
                    if (b.state === "charging" || b.state === "locked") {
                        let opacity = Math.min(1, age / chargeTime);
                        ctx.beginPath(); ctx.moveTo(-4000, 0); ctx.lineTo(4000, 0);
                        ctx.lineWidth = b.state === "charging" ? 2 : 3;
                        ctx.setLineDash(b.state === "charging" ? [10, 10] : []);
                        ctx.strokeStyle = `rgba(136, 136, 255, ${opacity})`;
                        ctx.stroke(); ctx.setLineDash([]);
                        
                        ctx.beginPath(); ctx.arc(0, 0, 16 * opacity, 0, Math.PI * 2);
                        ctx.fillStyle = b.state === "locked" ? "#fff" : "#88f";
                        ctx.fill();
                    } else if (b.state === "firing") {
                        let fireProgress = (age - chargeTime) / fireTime;
                        let beamThickness = b.targetWidth * Math.max(0, Math.sin(fireProgress * Math.PI));
                        if (beamThickness > 0) {
                            ctx.beginPath(); ctx.moveTo(-4000, 0); ctx.lineTo(4000, 0);
                            ctx.lineWidth = beamThickness + 12; ctx.strokeStyle = "rgba(34, 34, 102, 0.7)"; 
                            if (!options.performanceMode) { ctx.shadowColor = "#88f"; ctx.shadowBlur = 20; }
                            ctx.stroke();
                            
                            ctx.beginPath(); ctx.moveTo(-4000, 0); ctx.lineTo(4000, 0);
                            ctx.lineWidth = beamThickness; ctx.strokeStyle = "#88f"; 
                            if (!options.performanceMode) ctx.shadowBlur = 0;
                            ctx.stroke();
                        }
                    }
                    ctx.restore();
                }
            });
        };

        const spawnUltKatana = () => {
            let length = 80;
            let edge = Math.floor(Math.random() * 4);
            let bx, by;
            if (edge === 0) { bx = Math.random() * bulletHellNeo.width; by = -length + 1; } 
            else if (edge === 1) { bx = bulletHellNeo.width + length - 1; by = Math.random() * bulletHellNeo.height; } 
            else if (edge === 2) { bx = Math.random() * bulletHellNeo.width; by = bulletHellNeo.height + length - 1; } 
            else { bx = -length + 1; by = Math.random() * bulletHellNeo.height; } 

            bulletHellNeo.bullets.push({
                attackType: "katana",
                name: "knife",
                boxRender: true,
                x: bx, y: by, r: length, 
                width: -1000, // Safe while aiming
                targetWidth: 20,
                angle: 0, vx: 0, vy: 0,
                spawnTime: now,
                state: "aiming",
                draw(b, ctx) {
                    let age = Date.now() - b.spawnTime;
                    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle);
                    if (b.state === "aiming") {
                        let opacity = Math.min(1, age / 800);
                        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4000, 0);
                        ctx.lineWidth = 2; ctx.strokeStyle = `rgba(136, 136, 255, ${opacity})`;
                        ctx.setLineDash([10, 15]); ctx.stroke(); ctx.setLineDash([]);
                    }
                    ctx.fillStyle = "#226"; ctx.fillRect(-b.r, -10, b.r * 0.4, 20);
                    ctx.fillStyle = "#88f"; ctx.fillRect(-b.r * 0.6, -20, b.r * 0.06, 40);
                    ctx.beginPath(); ctx.moveTo(-b.r * 0.54, -10); ctx.lineTo(b.r - 8, -10); 
                    ctx.lineTo(b.r, 0); ctx.quadraticCurveTo(b.r - 8, 10, -b.r * 0.54, 10); ctx.closePath();
                    ctx.fillStyle = "#fff";
                    if (!options.performanceMode) { ctx.shadowColor = "#88f"; ctx.shadowBlur = 12; }
                    ctx.fill();
                    ctx.restore();
                }
            });
        };

        // ==========================================
        // TIMELINE CONTROLLER
        // ==========================================
        
        // PHASES 1 & 2: Dark Rain & Lasers (0s - 20s)
        if (elapsed < 20000) {
            
            // 1. Dark Rain
            let bulletRadius = 12;
            let bulletSpeed = 2; 
            if (!act.lastRain) act.lastRain = now;
            let bulletsToSpawn = Math.floor(((now - act.lastRain) / 1000) * 2); 
            
            for (let i = 0; i < bulletsToSpawn; i++) {
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: Math.random() * bulletHellNeo.width, y: -bulletRadius, vx: bulletSpeed, vy: bulletSpeed, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: Math.random() * bulletHellNeo.width, y: bulletHellNeo.height + bulletRadius, vx: bulletSpeed, vy: -bulletSpeed, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: bulletHellNeo.width + bulletRadius, y: Math.random() * bulletHellNeo.height, vx: -bulletSpeed, vy: bulletSpeed, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: -bulletRadius, y: Math.random() * bulletHellNeo.height, vx: -bulletSpeed, vy: -bulletSpeed, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: Math.random() * bulletHellNeo.width, y: -bulletRadius, vx: 0, vy: bulletSpeed, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: Math.random() * bulletHellNeo.width, y: bulletHellNeo.height + bulletRadius, vx: 0, vy: -bulletSpeed, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: bulletHellNeo.width + bulletRadius, y: Math.random() * bulletHellNeo.height, vx: -bulletSpeed, vy: 0, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
                bulletHellNeo.bullets.push({ name: "ultOrb", boxRender: true, x: -bulletRadius, y: Math.random() * bulletHellNeo.height, vx: bulletSpeed, vy: 0, r: bulletRadius, draw(b, ctx) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI); ctx.fillStyle = "#88f"; ctx.fill() } });
            }
            if (bulletsToSpawn > 0) act.lastRain = now;

            // 2. Abyssal Lasers
            if (!act.lastLaser || now - act.lastLaser > 1000) {
                spawnRandomLaser();
                act.lastLaser = now;
            }
        }
        
        // PHASE 2 ONLY (10s - 20s): Katanas
        if (elapsed >= 10000 && elapsed < 20000) {
            if (!act.lastKatana || now - act.lastKatana > 1200) {
                spawnUltKatana(); 
                act.lastKatana = now;
            }
        }
        
        // PHASE 3 (20s - 32s): Sans-Style Sequential Circle Lasers
        if (elapsed >= 20000 && elapsed < 32000) {
            // Spawn a new blaster slightly further along the circle every 80ms
            if (!act.lastCircleLaser || now - act.lastCircleLaser > 80) { 
                act.circleAngle = (act.circleAngle || 0) + 0.22; // Rotates perfectly around the arena
                
                let cx = bulletHellNeo.width / 2;
                let cy = bulletHellNeo.height / 2;
                let R = Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.65;
                
                let bx = cx + Math.cos(act.circleAngle) * R;
                let by = cy + Math.sin(act.circleAngle) * R;
                let aimAngle = act.circleAngle + Math.PI; // Aim directly at the center
                
                bulletHellNeo.bullets.push({
                    attackType: "circleLaser",
                    name: "knife",
                    boxRender: true,
                    x: bx, y: by, r: 8000, 
                    width: -1000, // Safe while charging
                    targetWidth: 46, // Extremely thick beams
                    angle: aimAngle,
                    vx: 0, vy: 0,
                    spawnTime: now,
                    state: "charging",
                    draw(b, ctx) {
                        let age = Date.now() - b.spawnTime;
                        let charge = 900; // Extremely fast charge to force continuous running
                        let fire = 400;

                        ctx.save();
                        ctx.translate(b.x, b.y);
                        ctx.rotate(b.angle);

                        if (b.state === "charging") {
                            let opacity = Math.min(1, age / charge);
                            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4000, 0);
                            ctx.lineWidth = 3; ctx.strokeStyle = `rgba(136, 136, 255, ${opacity})`;
                            ctx.setLineDash([10, 15]); ctx.stroke(); ctx.setLineDash([]);
                            
                            ctx.beginPath(); ctx.arc(0, 0, 24 * opacity, 0, Math.PI * 2);
                            ctx.fillStyle = "#88f"; ctx.fill();
                            ctx.beginPath(); ctx.arc(0, 0, 10 * opacity, 0, Math.PI * 2);
                            ctx.fillStyle = "#fff"; ctx.fill();
                            
                        } else if (b.state === "firing") {
                            let prog = (age - charge) / fire;
                            let beamThickness = b.targetWidth * Math.max(0, Math.sin(prog * Math.PI));
                            
                            if (beamThickness > 0) {
                                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4000, 0);
                                ctx.lineWidth = beamThickness + 16;
                                ctx.strokeStyle = "rgba(34, 34, 102, 0.9)"; 
                                if (!options.performanceMode) { ctx.shadowColor = "#88f"; ctx.shadowBlur = 25; }
                                ctx.stroke();
                                
                                ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4000, 0);
                                ctx.lineWidth = beamThickness;
                                ctx.strokeStyle = "#fff"; 
                                if (!options.performanceMode) ctx.shadowBlur = 0;
                                ctx.stroke();
                            }
                        }
                        ctx.restore();
                    }
                });
                act.lastCircleLaser = now;
            }
            
            // Keep the occasional Katana pressure going during the circle attack
            if (!act.lastRadialKatana || now - act.lastRadialKatana > 1500) {
                spawnUltKatana(); 
                act.lastRadialKatana = now;
            }
        }

        // ==========================================
        // PHYSICS & STATE MACHINE UPDATES
        // ==========================================
        for (let b of bulletHellNeo.bullets) {
            if (!b.attackType) continue; 
            let age = now - b.spawnTime;

            if (b.attackType === "randomLaser") {
                let chargeTime = 1200;
                let lockDelay = 300;
                let fireTime = 400;

                if (b.state === "charging") {
                    b.angle = Math.atan2(playerLocalY - b.y, playerLocalX - b.x);
                    if (age >= chargeTime - lockDelay) b.state = "locked"; 
                } else if (b.state === "locked") {
                    if (age >= chargeTime) {
                        b.state = "firing";
                        b.width = b.targetWidth; 
                    }
                } else if (b.state === "firing") {
                    let prog = (age - chargeTime) / fireTime;
                    b.width = b.targetWidth * Math.max(0, Math.sin(prog * Math.PI));
                    if (age >= chargeTime + fireTime) b._dead = true;
                }
            } 
            
            else if (b.attackType === "katana") {
                if (b.state === "aiming") {
                    b.angle = Math.atan2(playerLocalY - b.y, playerLocalX - b.x);
                    if (age >= 800) { 
                        b.state = "firing";
                        b.width = b.targetWidth; 
                        let speed = 15;
                        b.vx = Math.cos(b.angle) * speed;
                        b.vy = Math.sin(b.angle) * speed;
                    }
                } else if (b.state === "firing") {
                    let isOffScreen = b.x < -300 || b.x > bulletHellNeo.width + 300 || b.y < -300 || b.y > bulletHellNeo.height + 300;
                    if (isOffScreen) b._dead = true;
                }
            }

            else if (b.attackType === "circleLaser") {
                let charge = 900;
                let fire = 400;
                if (b.state === "charging" && age >= charge) {
                    b.state = "firing";
                    b.width = b.targetWidth;
                } else if (b.state === "firing") {
                    let prog = (age - charge) / fire;
                    b.width = b.targetWidth * Math.max(0, Math.sin(prog * Math.PI));
                    if (age >= charge + fire) b._dead = true;
                }
            }
            
            else if (b.name === "ultOrb") {
                let isOffScreen = b.x < -100 || b.x > bulletHellNeo.width + 100 || b.y < -100 || b.y > bulletHellNeo.height + 100;
                if (isOffScreen) b._dead = true;
            }
        }

        bulletHellNeo.bullets = bulletHellNeo.bullets.filter(b => !b._dead);
    }
};

// ============================================================================
// ANICIFFO SUITE: SPRITE CONFIG, SHARED PROJECTILES & ATTACK PATTERNS
// ============================================================================

// ==========================================
// 1. CONFIGURATION & SPRITE PRELOADING
// ==========================================

const BHB_ANICIFFO_FRAMES = [
    new Image(),
    new Image()
];

BHB_ANICIFFO_FRAMES[0].src = "resources/battle/aniciffo1.png";
BHB_ANICIFFO_FRAMES[1].src = "resources/battle/aniciffo2.png";

const BHB_ANICIFFO_CONFIG = {
    flipSpeedMs: 150,        // Milliseconds per animation frame
    defaultWidth: 100,      // Sprite width
    defaultHeight: 100,     // Sprite height
    spriteFacesRight: false  // Base artwork faces left: moving right flips scale to -1
};

// Internal motion trackers for automatic direction resolution
let _aniciffoLastX = null;
let _aniciffoLastTime = 0;
let _aniciffoCurrentFacing = 1;

// ==========================================
// 2. BOSS SPRITE DRAW FUNCTION
// ==========================================

/**
 * Draws Aniciffo with flipbook animation, size controls, and directional flipping.
 */
function BHB_drawAniciffo(
    ctx, 
    x, 
    y, 
    swordAng = 0, 
    phase = 1, 
    customWidth = null, 
    customHeight = null, 
    frameIndex = null,
    facing = "auto",
    drawProceduralSword = false
) {
    phase = phase || 1;

    // Support passing an entity object (e.g. 'b') directly as the second argument
    if (typeof x === "object" && x !== null) {
        const entity = x;
        x = entity.x;
        y = entity.y;
        if ((facing === "auto" || facing === null || facing === undefined) && typeof entity.vx === "number" && Math.abs(entity.vx) > 0.05) {
            facing = entity.vx > 0 ? 1 : -1;
        }
    }

    // 1. Determine active flipbook frame
    let currentFrame;
    if (frameIndex !== null && frameIndex !== undefined) {
        currentFrame = Math.abs(Math.floor(frameIndex)) % 2;
    } else {
        currentFrame = Math.floor(Date.now() / BHB_ANICIFFO_CONFIG.flipSpeedMs) % 2;
    }

    const sprite = BHB_ANICIFFO_FRAMES[currentFrame];
    if (!sprite.complete || sprite.naturalWidth === 0) return;

    // 2. Dimensions
    const drawWidth  = customWidth  || BHB_ANICIFFO_CONFIG.defaultWidth  || sprite.naturalWidth;
    const drawHeight = customHeight || BHB_ANICIFFO_CONFIG.defaultHeight || sprite.naturalHeight;

    // 3. Determine horizontal direction (1 = right, -1 = left)
    let moveDir = null;

    if (typeof facing === "number") {
        moveDir = facing < 0 ? -1 : 1;
    } else if (typeof facing === "string" && facing !== "auto") {
        moveDir = facing.toLowerCase() === "left" ? -1 : 1;
    } else if (typeof facing === "boolean") {
        moveDir = facing ? 1 : -1;
    } else if (typeof facing === "object" && facing !== null) {
        if (typeof facing.vx === "number" && Math.abs(facing.vx) > 0.05) {
            moveDir = facing.vx > 0 ? 1 : -1;
        } else if (typeof facing.facing === "number") {
            moveDir = facing.facing >= 0 ? 1 : -1;
        }
    }

    // Auto-detect direction from movement delta
    if (moveDir === null) {
        const now = Date.now();
        if (_aniciffoLastX !== null && (now - _aniciffoLastTime) < 300) {
            const dx = x - _aniciffoLastX;
            if (Math.abs(dx) >= 0.15 && Math.abs(dx) <= 150) {
                _aniciffoCurrentFacing = dx > 0 ? 1 : -1;
            }
        }
        _aniciffoLastX = x;
        _aniciffoLastTime = now;
        moveDir = _aniciffoCurrentFacing;
    } else {
        _aniciffoCurrentFacing = moveDir;
        _aniciffoLastX = x;
        _aniciffoLastTime = Date.now();
    }

    const horizontalScale = BHB_ANICIFFO_CONFIG.spriteFacesRight ? moveDir : -moveDir;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(horizontalScale, 1);

    // Phase 2 emerald glow
    if (phase === 2) {
        ctx.shadowColor = "#4ade80";
        ctx.shadowBlur = 15;
    }

    ctx.drawImage(sprite, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

    ctx.restore();
}

// ==========================================
// 3. SHARED ANICIFFO PROJECTILES
// ==========================================

const BHB_AniciffoProjectiles = {
    // Helper to find any existing Aniciffo boss in the arena
    getBoss() {
        return bulletHellNeo.bullets.find(b => b.isAniciffoBoss || b.name === "aniciffoIcon" || b.name === "bossAniciffo");
    },

    // ── A. BOMBS (Grid, Ground, and Air Bombs) ─────────────────────────────
    spawnBomb(x, y, vx, vy, options = {}) {
        const fuse = options.fuse ?? 38;
        const b = {
            name: "aniciffoBomb",
            boxRender: true,
            offScreen: true,
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            angle: options.angle ?? Math.atan2(vy, vx),
            pinRot: Math.random() * Math.PI * 2,
            r: options.radius ?? 11,
            fuse: fuse,
            maxFuse: fuse,
            detonating: 0,
            maxDetonating: options.maxDetonating ?? 25,
            explosionRadius: options.explosionRadius ?? 80,
            miniBombCount: options.miniBombCount ?? 5,
            miniBombSpeed: options.miniBombSpeed ?? 4,
            gravity: options.gravity ?? 0,
            hitPlayer: false,
            draw(bomb, ctx) {
                BHB_AniciffoProjectiles.drawBomb(bomb, ctx);
            }
        };
        bulletHellNeo.bullets.push(b);
        return b;
    },

    drawBomb(b, ctx) {
        ctx.save();
        ctx.translate(b.x, b.y);
        const fullReach = Math.max(bulletHellNeo.width, bulletHellNeo.height) * 2;

        if (b.detonating > 0) {
            const beamAlpha = Math.min(1, b.detonating / 8);
            const burstProgress = 1 - (b.detonating / b.maxDetonating);
            const blastRadius = b.explosionRadius || 80;

            ctx.save();
            ctx.rotate(b.angle || 0);

            // Cross-beam flash
            ctx.fillStyle = `rgba(34, 197, 94, ${0.45 * beamAlpha})`;
            ctx.fillRect(-fullReach, -16, fullReach * 2, 32);
            ctx.fillRect(-16, -fullReach, 32, fullReach * 2);

            ctx.fillStyle = `rgba(74, 222, 128, ${0.85 * beamAlpha})`;
            ctx.fillRect(-fullReach, -8, fullReach * 2, 16);
            ctx.fillRect(-8, -fullReach, 16, fullReach * 2);

            ctx.fillStyle = `rgba(255, 255, 255, ${beamAlpha})`;
            ctx.fillRect(-fullReach, -3, fullReach * 2, 6);
            ctx.fillRect(-3, -fullReach, 6, fullReach * 2);

            ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 * beamAlpha})`;
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 8]);
            ctx.beginPath();
            ctx.moveTo(-fullReach, -10); ctx.lineTo(fullReach, -10);
            ctx.moveTo(-fullReach, 10);  ctx.lineTo(fullReach, 10);
            ctx.moveTo(-10, -fullReach); ctx.lineTo(-10, fullReach);
            ctx.moveTo(10, -fullReach);  ctx.lineTo(10, fullReach);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // Expanding shockwave ring
            const expandR = burstProgress * blastRadius;
            ctx.beginPath();
            ctx.arc(0, 0, expandR, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(134, 239, 172, ${beamAlpha * 0.9})`;
            ctx.lineWidth = 4 * beamAlpha;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, expandR * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${0.3 * beamAlpha})`;
            ctx.fill();
        } else {
            const prog = 1 - (b.fuse / b.maxFuse);
            const flash = Math.sin(b.fuse * 0.45) > 0 ? 1 : 0.4;

            ctx.save();
            ctx.rotate(b.angle || 0);
            ctx.strokeStyle = `rgba(239, 68, 68, ${0.35 + prog * 0.5 * flash})`;
            ctx.lineWidth = 1.5 + prog * 2;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.moveTo(-fullReach, 0); ctx.lineTo(fullReach, 0);
            ctx.moveTo(0, -fullReach); ctx.lineTo(0, fullReach);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            if (b.fuse < 28) {
                ctx.font = "bold 13px monospace";
                ctx.fillStyle = `rgba(255, 70, 70, ${0.6 + prog * 0.4})`;
                ctx.textAlign = "left";
                ctx.fillText("Watch for Bombs", 18, -14);
            }

            ctx.save();
            ctx.rotate(b.pinRot);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let s = 0; s < 4; s++) {
                let sa = s * Math.PI / 2;
                ctx.moveTo(Math.cos(sa) * 4,  Math.sin(sa) * 4);
                ctx.lineTo(Math.cos(sa) * 12, Math.sin(sa) * 12);
            }
            ctx.stroke();
            ctx.restore();

            ctx.beginPath();
            ctx.arc(0, 4, b.r || 11, 0, Math.PI * 2);
            ctx.fillStyle = "#03160a";
            ctx.fill();
            ctx.strokeStyle = prog > 0.65 ? "#ef4444" : "#4ade80";
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 4, 4, 0, Math.PI * 2);
            ctx.fillStyle = prog > 0.65 ? "#ffffff" : "#bbf7d0";
            ctx.fill();
        }
        ctx.restore();
    },

    // ── B. MINI-BOMBS & ISOTOPE ORBS ──────────────────────────────────────
    spawnMiniBomb(x, y, vx, vy, r = 6) {
        bulletHellNeo.bullets.push({
            name: "aniciffoMiniBomb",
            boxRender: true,
            offScreen: true,
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            r: r,
            hitPlayer: false,
            draw(mb, ctx) {
                BHB_AniciffoProjectiles.drawOrb(mb, ctx);
            }
        });
    },

    drawOrb(b, ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "#03160a";
        ctx.fill();
        ctx.strokeStyle = "#4ade80";
        if (!options.performanceMode) {
            ctx.shadowColor = "#22c55e";
            ctx.shadowBlur = 8;
        }
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(b.x, b.y, Math.max(2, b.r * 0.4), 0, Math.PI * 2);
        ctx.fillStyle = "#86efac";
        ctx.fill();
        ctx.restore();
    },

    // ── C. LASERS (Parallel, Cross, and Sky Lasers) ────────────────────────
    spawnLaser(x, y, angle, options = {}) {
        const fuse = options.fuseTicks ?? 48;
        const detonating = options.detonatingTicks ?? 24;
        bulletHellNeo.bullets.push({
            name: "knife",
            isAniciffoLaser: true,
            boxRender: true,
            offScreen: true,
            x: x,
            y: y,
            angle: angle,
            r: 8000,
            width: -1000,
            targetWidth: options.beamWidth ?? 16,
            fuse: fuse,
            maxFuse: fuse,
            detonating: 0,
            maxDetonating: detonating,
            pinRot: Math.random() * Math.PI * 2,
            draw(laser, ctx) {
                BHB_AniciffoProjectiles.drawLaser(laser, ctx);
            }
        });
    },

    drawLaser(b, ctx) {
        const reach = 4000;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        if (b.detonating > 0) {
            const beamAlpha = Math.min(1, b.detonating / 8);

            ctx.fillStyle = `rgba(34, 197, 94, ${0.45 * beamAlpha})`;
            ctx.fillRect(-reach, -16, reach * 2, 32);

            ctx.fillStyle = `rgba(74, 222, 128, ${0.85 * beamAlpha})`;
            ctx.fillRect(-reach, -8, reach * 2, 16);

            ctx.fillStyle = `rgba(255, 255, 255, ${beamAlpha})`;
            ctx.fillRect(-reach, -3, reach * 2, 6);

            ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 * beamAlpha})`;
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 8]);
            ctx.beginPath();
            ctx.moveTo(-reach, -10); ctx.lineTo(reach, -10);
            ctx.moveTo(-reach, 10);  ctx.lineTo(reach, 10);
            ctx.stroke();
            ctx.setLineDash([]);
        } else if (b.fuse > 0) {
            const prog = 1 - (b.fuse / b.maxFuse);
            const flash = Math.sin(b.fuse * 0.45) > 0 ? 1 : 0.4;

            ctx.strokeStyle = `rgba(239, 68, 68, ${0.35 + prog * 0.5 * flash})`;
            ctx.lineWidth = 1.5 + prog * 2;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.moveTo(-reach, 0);
            ctx.lineTo(reach, 0);
            ctx.stroke();
            ctx.setLineDash([]);

            if (prog > 0.25) {
                ctx.save();
                if (Math.cos(b.angle) < -0.2) ctx.rotate(Math.PI);
                ctx.font = "bold 13px monospace";
                ctx.fillStyle = `rgba(255, 70, 70, ${0.65 + prog * 0.35})`;
                ctx.textAlign = "left";
                ctx.fillText("Watch for Lasers", 24, -14);
                ctx.restore();
            }
        }
        ctx.restore();
    },

    // ── D. RADIOACTIVE ARROWS (Red, Green, Yellow) ────────────────────────
    spawnArrow(x, y, vx, vy, colorType, options = {}) {
        bulletHellNeo.bullets.push({
            name: "knife",
            isArrowBullet: true,
            boxRender: true,
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            angle: Math.atan2(vy, vx),
            r: 8000,
            width: -1000,
            arrowLength: options.length ?? 72,
            arrowWidth: options.width ?? 12,
            headSize: options.headSize ?? 14,
            arrowSpeed: options.speed ?? Math.hypot(vx, vy),
            colorType: colorType,
            _entered: false,
            _yellowState: colorType === "yellow" ? "approaching" : undefined,
            _orbitAngle: 0,
            _orbitRemaining: Math.PI,
            _orbitRadius: options.orbitRadius ?? 140,
            _orbitSpeed: options.orbitSpeed ?? 0.08,
            draw(arrow, ctx) {
                BHB_AniciffoProjectiles.drawArrow(arrow, ctx);
            }
        });
    },

    drawArrow(b, ctx) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        const isR = b.colorType === "red";
        const isY = b.colorType === "yellow" && !b._yellowDeflected;
        const isYD = b.colorType === "yellow" && b._yellowDeflected;


        const shaftCol = isR ? "#f43f5e" : isY ? "#facc15" : isYD ? "#bacc15" : "#22c55e";
        const tipCol   = isR ? "#fda4af" : isY ? "#fef08a" : isYD ? "#bef08a" : "#86efac";
        const glowCol  = isR ? "#e11d48" : isY ? "#eab308" : isYD ? "#aab308" : "#16a34a";

        // Shaft
        const shaftBack = -b.arrowLength * 0.5;
        const shaftFront = b.arrowLength * 0.2;
        const grad = ctx.createLinearGradient(shaftBack, 0, shaftFront, 0);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.3, shaftCol);
        grad.addColorStop(1, "#ffffff");

        ctx.beginPath();
        ctx.moveTo(shaftBack, 0);
        ctx.lineTo(shaftFront, 0);
        ctx.lineWidth = b.arrowWidth;
        ctx.strokeStyle = grad;
        if (!options.performanceMode) {
            ctx.shadowColor = glowCol;
            ctx.shadowBlur = 14;
        }
        ctx.stroke();

        // Arrowhead
        const tipX = b.arrowLength * 0.55;
        const baseBackX = b.arrowLength * 0.12;
        ctx.beginPath();
        ctx.moveTo(tipX, 0);
        ctx.lineTo(baseBackX, -b.headSize);
        ctx.lineTo(baseBackX, b.headSize);
        ctx.closePath();
        ctx.fillStyle = tipCol;
        if (!options.performanceMode) {
            ctx.shadowColor = glowCol;
            ctx.shadowBlur = 18;
        }
        ctx.fill();

        ctx.restore();
    },

    // ── E. ENLARGED CRESCENT SLASH PROJECTILES ────────────────────────────
    spawnSlash(x, y, vx, vy, options = {}) {
        bulletHellNeo.bullets.push({
            name: "crescentSlash",
            boxRender: true,
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            r: options.radius ?? 40,            // Enlarged collision radius
            arcWidth: options.arcWidth ?? 110,   // Enlarged sweep
            draw(sb, ctx) {
                BHB_AniciffoProjectiles.drawSlash(sb, ctx);
            }
        });
    },

    drawSlash(b, ctx) {
        ctx.save();
        ctx.translate(b.x, b.y);

        const arcW = b.arcWidth || 110;
        const r = arcW * 0.55;

        // Outer wide radioactive aura
        ctx.beginPath();
        ctx.arc(0, -r * 0.35, r, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.lineWidth = 16;
        ctx.strokeStyle = "rgba(34, 197, 94, 0.4)";
        ctx.stroke();

        // Main luminous blade sweep
        ctx.beginPath();
        ctx.arc(0, -r * 0.35, r, 0.16 * Math.PI, 0.84 * Math.PI);
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#86efac";
        if (!options.performanceMode) {
            ctx.shadowColor = "#4ade80";
            ctx.shadowBlur = 18;
        }
        ctx.stroke();

        // Bright white cutting edge
        ctx.beginPath();
        ctx.arc(0, -r * 0.35, r, 0.20 * Math.PI, 0.80 * Math.PI);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        ctx.restore();
    }
};

// ==========================================
// 4. ANICIFFO ATTACK DEFINITIONS
// ==========================================

BHB.aniciffoBomb = {
    moveFunc() {
        const act = bulletHellNeo.actions["aniciffoBomb"];
        if (!act.lastTime) act.lastTime = Date.now();
        const bombsToSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * (act.bombsPerSecond || 1));

        for (let i = 0; i < bombsToSpawn; i++) {
            let x = 60 + Math.random() * (bulletHellNeo.width - 120);
            BHB_AniciffoProjectiles.spawnBomb(x, -24, 0, act.bombFallSpeed || 4, {
                radius: 24,
                fuse: 9999,
                miniBombCount: act.miniBombCount || 3,
                miniBombSpeed: act.miniBombSpeed || 5
            });
        }
        if (bombsToSpawn > 0) act.lastTime = Date.now();

        for (let b of bulletHellNeo.bullets) {
            if (b.name === "aniciffoBomb" && !b.exploded && b.y > bulletHellNeo.height * 0.7) {
                b.exploded = true;
                b._dead = true;
                for (let j = 0; j < (act.miniBombCount || 3); j++) {
                    let angle = (2 * Math.PI * j) / (act.miniBombCount || 3);
                    BHB_AniciffoProjectiles.spawnMiniBomb(b.x, b.y, Math.cos(angle) * (act.miniBombSpeed || 5), Math.sin(angle) * (act.miniBombSpeed || 5), 12);
                }
            }
        }
    }
};

BHB.aniciffoBombs = {
    codeFunc() {
        const act = bulletHellNeo.actions["aniciffoBombs"];
        // Only spawn Aniciffo if not already present from an earlier attack
        if (!BHB_AniciffoProjectiles.getBoss()) {
            let cx = act.locX != null ? act.locX : bulletHellNeo.boxLeft + bulletHellNeo.width / 2;
            let cy = act.locY != null ? act.locY : bulletHellNeo.boxTop + Math.max(80, bulletHellNeo.height * 0.22);
            bulletHellNeo.bullets.push({
                name: "aniciffoIcon",
                isAniciffoBoss: true,
                bossOwner: "aniciffoBombs", // Claims ownership of boss movement/state
                x: cx,
                y: cy,
                vx: 0,
                vy: 0,
                r: 44,
                swordAng: -0.4,
                draw(b, bossCtx) {
                    BHB_drawAniciffo(bossCtx, b.x, b.y, b.swordAng, 1, 100, 100, null, b.vx);
                }
            });
        }
    },

    moveFunc() {
        const act = bulletHellNeo.actions["aniciffoBombs"];
        const bombsPerBurst = act.bombsPerBurst ?? 3;
        const burstInterval = act.burstInterval ?? 2200;
        const bombSpeed     = act.bombSpeed     ?? 10;
        const fuseTicks     = act.fuseTicks     ?? 38;
        const miniBombCount = act.miniBombCount ?? 5;
        const miniBombSpeed = act.miniBombSpeed ?? 4;
        const enemySpeed    = act.enemySpeed    ?? 3;

        if (!act.lastTime) act.lastTime = Date.now();

        let playerGX = bulletHellNeo.boxLeft + bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
        let playerGY = bulletHellNeo.boxTop  + bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);

        let icon = BHB_AniciffoProjectiles.getBoss();

        // Only update Aniciffo's stance and position if this attack owns him
        if (icon && icon.bossOwner === "aniciffoBombs") {
            let dx = playerGX - icon.x;
            let dy = playerGY - icon.y;
            let dist = Math.hypot(dx, dy) || 1;

            if (dist > 180) {
                icon.vx += (dx / dist) * 0.45;
                icon.vy += (dy / dist) * 0.45;
            } else {
                icon.vx *= 0.82;
                icon.vy *= 0.82;
            }

            let spd = Math.hypot(icon.vx, icon.vy);
            if (spd > enemySpeed) {
                icon.vx = (icon.vx / spd) * enemySpeed;
                icon.vy = (icon.vy / spd) * enemySpeed;
            }

            icon.vx *= 0.90;
            icon.vy *= 0.90;
            icon.x  += icon.vx * (bulletHellNeo.delta ?? 1);
            icon.y  += icon.vy * (bulletHellNeo.delta ?? 1);

            let timeToBurst = burstInterval - (Date.now() - act.lastTime);
            icon.swordAng = timeToBurst < 500 ? -1.4 : -0.4 + Math.sin(Date.now() * 0.003) * 0.25;
        }

        // Drop bombs regardless of boss owner (spawns from current boss position)
        if (Date.now() - act.lastTime >= burstInterval) {
            act.lastTime = Date.now();
            let originX = icon ? icon.x : bulletHellNeo.width / 2 + bulletHellNeo.boxLeft;
            let originY = icon ? icon.y : bulletHellNeo.height / 2 + bulletHellNeo.boxTop;
            if (icon && icon.bossOwner === "aniciffoBombs") icon.swordAng = 1.4;

            let baseAng = Math.atan2(playerGY - originY, playerGX - originX);
            for (let b = 0; b < bombsPerBurst; b++) {
                let spread = bombsPerBurst === 2 ? (b === 0 ? -0.85 : 0.85) : ((b - (bombsPerBurst - 1) / 2) * 0.85);
                let ang = baseAng + spread + (Math.random() - 0.5) * 0.2;
                let spd = bombSpeed + Math.random() * 4;

                BHB_AniciffoProjectiles.spawnBomb(originX, originY, Math.cos(ang) * spd, Math.sin(ang) * spd, {
                    fuse: fuseTicks,
                    miniBombCount: miniBombCount,
                    miniBombSpeed: miniBombSpeed
                });
            }
        }

        // Process bombs
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            if (b.name !== "aniciffoBomb") continue;

            b.x += b.vx * (bulletHellNeo.delta ?? 1);
            b.y += b.vy * (bulletHellNeo.delta ?? 1);
            b.vx *= 0.92;
            b.vy *= 0.92;
            b.pinRot = (b.pinRot || 0) + 0.25;

            if (b.fuse > 0) {
                b.fuse--;
                if (b.fuse === 0) {
                    b.detonating = b.maxDetonating;
                    for (let j = 0; j < b.miniBombCount; j++) {
                        let ang = (2 * Math.PI * j) / b.miniBombCount;
                        BHB_AniciffoProjectiles.spawnMiniBomb(b.x, b.y, Math.cos(ang) * b.miniBombSpeed, Math.sin(ang) * b.miniBombSpeed);
                    }
                }
            } else if (b.detonating > 0) {
                b.detonating--;
                if (!b.hitPlayer) {
                    let relX = (bulletHellNeo.boxLeft + bulletHellNeo.px) - b.x;
                    let relY = (bulletHellNeo.boxTop  + bulletHellNeo.py) - b.y;
                    let cosA = Math.cos(b.angle || 0), sinA = Math.sin(b.angle || 0);
                    let perpH = Math.abs(-relX * sinA + relY * cosA);
                    let perpV = Math.abs(relX * cosA + relY * sinA);
                    if (perpH < 10 + bulletHellNeo.pr || perpV < 10 + bulletHellNeo.pr) {
                        b.hitPlayer = true;
                        if (typeof bhAttack === "function") bhAttack(32, 3, 0, "allPlayer");
                    }
                }
                if (b.detonating <= 0) bulletHellNeo.bullets.splice(i, 1);
            }
        }

        // Mini bomb player collision
        for (let b of bulletHellNeo.bullets) {
            if (b.name === "aniciffoMiniBomb" && !b.hitPlayer) {
                if (Math.hypot((bulletHellNeo.boxLeft + bulletHellNeo.px) - b.x, (bulletHellNeo.boxTop + bulletHellNeo.py) - b.y) < b.r + bulletHellNeo.pr) {
                    b.hitPlayer = true;
                    b._dead = true;
                    if (typeof bhAttack === "function") bhAttack(4, 3, 0, "allPlayer");
                }
            }
        }
    }
};

BHB.aniciffoDash = {
    // Restored continuous dashing loop until minigame finishes
    codeFunc() {
        const act = bulletHellNeo.actions["aniciffoDash"];
        if (!BHB_AniciffoProjectiles.getBoss()) {
            let sx = bulletHellNeo.boxLeft + Math.random() * bulletHellNeo.width;
            let sy = bulletHellNeo.boxTop + 54;

            bulletHellNeo.bullets.push({
                name: "aniciffoIcon",
                isAniciffoBoss: true,
                bossOwner: "aniciffoDash",
                x: sx,
                y: sy,
                vx: 0,
                vy: 0,
                _dvx: 0,
                _dvy: 0,
                r: 44,
                swordAng: -0.4,
                aimAng: 0,
                dashPhase: "telegraph",
                dashSubTimer: act.telegraphTicks ?? 32,
                dashTravelled: 0,
                slashEffect: 0,
                slashHoldTimer: 0,
                slashHit: false,
                slashProjFired: false,
                draw(b, bossCtx) {
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);

                    if (b.slashEffect > 0) {
                        bossCtx.save();
                        bossCtx.rotate(b.aimAng);
                        bossCtx.beginPath();
                        bossCtx.arc(20, 0, 44 + 130, -1.5, 1.5);
                        bossCtx.strokeStyle = `rgba(34, 197, 94, ${0.45 * b.slashEffect})`;
                        bossCtx.lineWidth = 36 * b.slashEffect;
                        bossCtx.stroke();
                        bossCtx.beginPath();
                        bossCtx.arc(20, 0, 44 + 115, -1.45, 1.45);
                        bossCtx.strokeStyle = `rgba(74, 222, 128, ${b.slashEffect})`;
                        bossCtx.lineWidth = 18 * b.slashEffect;
                        bossCtx.stroke();
                        bossCtx.beginPath();
                        bossCtx.arc(20, 0, 44 + 105, -1.35, 1.35);
                        bossCtx.strokeStyle = `rgba(255, 255, 255, ${b.slashEffect})`;
                        bossCtx.lineWidth = 8 * b.slashEffect;
                        bossCtx.stroke();
                        bossCtx.restore();
                    }

                    if (b.dashPhase === "telegraph") {
                        bossCtx.save();
                        bossCtx.rotate(b.aimAng);
                        bossCtx.beginPath();
                        bossCtx.moveTo(0, 0);
                        bossCtx.lineTo(2400, 0);
                        bossCtx.strokeStyle = "rgba(74, 222, 128, 0.65)";
                        bossCtx.lineWidth = 2.5;
                        bossCtx.setLineDash([10, 6]);
                        bossCtx.stroke();
                        bossCtx.setLineDash([]);
                        bossCtx.restore();
                    }

                    const facing = (b.dashPhase === "telegraph") 
                        ? (Math.cos(b.aimAng) >= 0 ? 1 : -1) 
                        : (b._dvx >= 0 ? 1 : -1);

                    BHB_drawAniciffo(bossCtx, 0, 0, b.swordAng, 1, 100, 100, null, facing);
                    bossCtx.restore();
                }
            });
        }
    },

    moveFunc() {
        const act = bulletHellNeo.actions["aniciffoDash"];
        const dt = bulletHellNeo.delta ?? 1;

        const dashSpeed      = act.dashSpeed      ?? 18;
        const dashDistance   = act.dashDistance   ?? Infinity;
        const telegraphTicks = act.telegraphTicks ?? 32;
        const slashRange     = act.slashRange     ?? 130;
        const slashDamage    = act.slashDamage    ?? 25;
        const projCount      = act.projCount      ?? 8;
        const projSpeed      = act.projSpeed      ?? 14;

        let playerGX = bulletHellNeo.boxLeft + bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
        let playerGY = bulletHellNeo.boxTop  + bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);

        let icon = BHB_AniciffoProjectiles.getBoss();
        if (!icon) return;

        if (icon.slashEffect > 0) {
            if (icon.slashHoldTimer > 0) {
                icon.slashHoldTimer -= dt;
            } else {
                icon.slashEffect = Math.max(0, icon.slashEffect - 0.10 * dt);
                if (icon.slashEffect === 0) icon.swordAng = -0.4;
            }
        }

        // Only progress the state machine if this action owns the boss
        if (icon.bossOwner === "aniciffoDash") {
            if (icon.dashPhase === "telegraph") {
                icon.vx = 0;
                icon.vy = 0;
                icon._dvx = 0;
                icon._dvy = 0;

                let dx = playerGX - icon.x;
                let dy = playerGY - icon.y;
                let diff = Math.atan2(dy, dx) - icon.aimAng;
                while (diff >  Math.PI) diff -= 2 * Math.PI;
                while (diff < -Math.PI) diff += 2 * Math.PI;
                icon.aimAng += diff * 0.28 * dt;
                icon.swordAng = -1.4;

                icon.dashSubTimer -= dt;
                if (icon.dashSubTimer <= 0) {
                    let launchAng = icon.aimAng;
                    icon._dvx = Math.cos(launchAng) * dashSpeed;
                    icon._dvy = Math.sin(launchAng) * dashSpeed;
                    icon.dashPhase      = "dashing";
                    icon.dashTravelled  = 0;
                    icon.slashHit       = false;
                    icon.slashProjFired = false;
                }
            } else if (icon.dashPhase === "dashing") {
                icon.vx = 0;
                icon.vy = 0;
                icon.x += icon._dvx * dt;
                icon.y += icon._dvy * dt;
                icon.dashTravelled += Math.hypot(icon._dvx, icon._dvy) * dt;

                let dx = playerGX - icon.x;
                let dy = playerGY - icon.y;
                let dist = Math.hypot(dx, dy) || 1;

                if (dist < slashRange) {
                    icon.slashEffect = 1.0;
                    icon.swordAng    = 1.3;

                    if (!icon.slashHit) {
                        icon.slashHit       = true;
                        icon.slashHoldTimer = 18;
                        if (typeof bhAttack === "function") bhAttack(slashDamage, 3, 0, "allPlayer");
                    }

                    if (!icon.slashProjFired) {
                        icon.slashProjFired = true;
                        let halfCount = Math.floor(projCount / 2);
                        for (let s = -halfCount; s <= halfCount; s++) {
                            let pAng = icon.aimAng + s * 0.32;
                            BHB_AniciffoProjectiles.spawnMiniBomb(
                                icon.x + Math.cos(pAng) * 54, 
                                icon.y + Math.sin(pAng) * 54, 
                                Math.cos(pAng) * projSpeed, 
                                Math.sin(pAng) * projSpeed, 
                                9
                            );
                        }
                    }
                }

                // Continuous loop: snap to edge and immediately restart telegraph
                let offLeft   = icon.x < bulletHellNeo.boxLeft - icon.r;
                let offRight  = icon.x > bulletHellNeo.boxLeft + bulletHellNeo.width  + icon.r;
                let offTop    = icon.y < bulletHellNeo.boxTop  - icon.r;
                let offBottom = icon.y > bulletHellNeo.boxTop  + bulletHellNeo.height + icon.r;

                if (offLeft || offRight || offTop || offBottom || icon.dashTravelled >= dashDistance) {
                    let edge = Math.floor(Math.random() * 4);
                    let margin = 54;
                    if      (edge === 0) { icon.x = bulletHellNeo.boxLeft + Math.random() * bulletHellNeo.width;  icon.y = bulletHellNeo.boxTop + margin; }
                    else if (edge === 1) { icon.x = bulletHellNeo.boxLeft + Math.random() * bulletHellNeo.width;  icon.y = bulletHellNeo.boxTop + bulletHellNeo.height - margin; }
                    else if (edge === 2) { icon.x = bulletHellNeo.boxLeft + margin;                       icon.y = bulletHellNeo.boxTop + Math.random() * bulletHellNeo.height; }
                    else                 { icon.x = bulletHellNeo.boxLeft + bulletHellNeo.width - margin;           icon.y = bulletHellNeo.boxTop + Math.random() * bulletHellNeo.height; }

                    icon.vx             = 0;
                    icon.vy             = 0;
                    icon._dvx           = 0;
                    icon._dvy           = 0;
                    icon.dashPhase      = "telegraph";
                    icon.dashSubTimer   = telegraphTicks;
                    icon.dashTravelled  = 0;
                    icon.slashHit       = false;
                    icon.slashProjFired = false;
                }
            }
        }

        // Orb player collision
        for (let b of bulletHellNeo.bullets) {
            if (b.name !== "aniciffoMiniBomb") continue;
            let px = bulletHellNeo.px, py = bulletHellNeo.py;
            if (bulletHellNeo.subArena && options.bhKeyboard) { px += bulletHellNeo.subx; py += bulletHellNeo.suby; }
            if (!b.hitPlayer && Math.hypot((bulletHellNeo.boxLeft + px) - b.x, (bulletHellNeo.boxTop + py) - b.y) < b.r + bulletHellNeo.pr) {
                b.hitPlayer = true;
                b._dead = true;
                if (typeof bhAttack === "function") bhAttack(slashDamage * 0.6, 3, 0, "allPlayer");
            }
        }

    }
};

BHB.aniciffoParallelLasers = {
    codeFunc() {
        const act = bulletHellNeo.actions["aniciffoParallelLasers"];
        if (!BHB_AniciffoProjectiles.getBoss()) {
            let cx = act.locX != null ? act.locX : bulletHellNeo.boxLeft + bulletHellNeo.width / 2;
            let cy = act.locY != null ? act.locY : bulletHellNeo.boxTop + Math.max(80, bulletHellNeo.height * 0.22);
            bulletHellNeo.bullets.push({
                name: "knife",
                isAniciffoBoss: true,
                bossOwner: "aniciffoParallelLasers",
                boxRender: true,
                x: cx,
                y: cy,
                vx: 0,
                vy: 0,
                r: 8000,
                width: -1000,
                swordAng: -0.4,
                phase: act.phase ?? 2,
                draw(b, ctx) {
                    BHB_drawAniciffo(ctx, b.x, b.y, b.swordAng, b.phase, 100, 100, null, b.vx);
                }
            });
        }
    },

    moveFunc() {
        const act = bulletHellNeo.actions["aniciffoParallelLasers"];
        const waveInterval = act.waveInterval ?? 2500;
        const spacing      = act.spacing      ?? 190;
        const columnCount  = act.columnCount  ?? 3;

        if (!act.lastTime) act.lastTime = Date.now();

        let boss = BHB_AniciffoProjectiles.getBoss();
        if (boss && boss.bossOwner === "aniciffoParallelLasers") {
            boss.swordAng = (Date.now() - act.lastTime >= waveInterval - 400) ? -1.4 : -0.4 + Math.sin(Date.now() * 0.003) * 0.25;
        }

        if (Date.now() - act.lastTime >= waveInterval) {
            act.lastTime = Date.now();
            let waveAngle = act.angleMode === "cardinal" ? (Math.random() < 0.5 ? 0 : Math.PI / 2) : Math.random() * Math.PI;
            let perpAngle = waveAngle + Math.PI / 2;
            let normX = Math.cos(perpAngle), normY = Math.sin(perpAngle);
            let halfCount = Math.floor(columnCount / 2);

            for (let i = -halfCount; i <= halfCount; i++) {
                let distOffset = i * spacing;
                let anchorX = bulletHellNeo.px + normX * distOffset;
                let anchorY = bulletHellNeo.py + normY * distOffset;
                BHB_AniciffoProjectiles.spawnLaser(anchorX, anchorY, waveAngle, {
                    beamWidth: act.beamWidth ?? 16,
                    fuseTicks: act.warningTicks ?? 48,
                    detonatingTicks: act.detonatingTicks ?? 24
                });
            }
        }

        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            if (!b.isAniciffoLaser) continue;
            if (b.fuse > 0) {
                b.fuse--;
                if (b.fuse === 0) {
                    b.detonating = b.maxDetonating;
                    b.width = b.targetWidth;
                }
            } else if (b.detonating > 0) {
                b.detonating--;
                if (b.detonating <= 0) {
                    b._dead = true;
                    bulletHellNeo.bullets.splice(i, 1);
                }
            }
        }
    }
};

BHB.aniciffoArrowChaos = {
    codeFunc(id = "aniciffoArrowChaos") {
        if (!BHB_AniciffoProjectiles.getBoss()) {
            bulletHellNeo.bullets.push({
                name: "knife",
                isAniciffoBoss: true,
                bossOwner: id,
                boxRender: true,
                x: bulletHellNeo.width / 2,
                y: 90,
                vx: 0,
                vy: 0,
                r: 8000,
                width: -1000,
                swordAng: -0.4,
                phase: 2,
                draw(b, ctx) {
                    BHB_drawAniciffo(ctx, b.x, b.y, b.swordAng, b.phase, 100, 100, null, b.vx);
                }
            });
        }
    },

    moveFunc(id = "aniciffoArrowChaos") {
        const act = bulletHellNeo.actions[id];
        const arrowPerSec = act.arrowPerSec ?? 2.2;
        const arrowSpeed  = act.arrowSpeed  ?? 4.8;
        const redChance   = act.redChance   ?? 0.33;
        const yellowChance= act.yellowChance?? 0.33;

        if (!act.lastTime) act.lastTime = Date.now();
        const arrowsToSpawn = Math.floor(((Date.now() - act.lastTime) / 1000) * arrowPerSec);

        for (let i = 0; i < arrowsToSpawn; i++) {
            const roll = Math.random();
            const colorType = roll < redChance ? "red" : (roll < redChance + yellowChance ? "yellow" : "green");

            const spawnAngle = Math.random() * Math.PI * 2;
            const spawnDist = Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.60 + 80;
            const spawnX = (bulletHellNeo.width / 2) + Math.cos(spawnAngle) * spawnDist;
            const spawnY = (bulletHellNeo.height / 2) + Math.sin(spawnAngle) * spawnDist;

            const aimAngle = Math.atan2(bulletHellNeo.py - spawnY, bulletHellNeo.px - spawnX);
            BHB_AniciffoProjectiles.spawnArrow(spawnX, spawnY, Math.cos(aimAngle) * arrowSpeed, Math.sin(aimAngle) * arrowSpeed, colorType, {
                speed: arrowSpeed
            });
        }
        if (arrowsToSpawn > 0) act.lastTime = Date.now();

        // Arrow mechanics & collision
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            if (!b.isArrowBullet) continue;

            if (b.x >= 0 && b.x <= bulletHellNeo.width && b.y >= 0 && b.y <= bulletHellNeo.height) b._entered = true;

            if (b.colorType === "yellow") {
                const dist = Math.hypot(bulletHellNeo.px - b.x, bulletHellNeo.py - b.y);
                if (b._yellowState === "approaching" && dist <= b._orbitRadius) {
                    b._yellowState = "orbiting";
                    b._orbitAngle = Math.atan2(b.y - bulletHellNeo.py, b.x - bulletHellNeo.px);
                    b._orbitRemaining = Math.PI;
                    b.vx = 0; b.vy = 0;
                } else if (b._yellowState === "orbiting") {
                    b._orbitAngle += b._orbitSpeed * (bulletHellNeo.delta ?? 1);
                    b._orbitRemaining -= b._orbitSpeed * (bulletHellNeo.delta ?? 1);
                    b.x = bulletHellNeo.px + Math.cos(b._orbitAngle) * b._orbitRadius;
                    b.y = bulletHellNeo.py + Math.sin(b._orbitAngle) * b._orbitRadius;
                    b.angle = b._orbitAngle + Math.PI / 2;

                    if (b._orbitRemaining <= 0) {
                        b._yellowState = "striking";
                        let strike = Math.atan2(bulletHellNeo.py - b.y, bulletHellNeo.px - b.x);
                        b.vx = Math.cos(strike) * (b.arrowSpeed * 1.25);
                        b.vy = Math.sin(strike) * (b.arrowSpeed * 1.25);
                        b.angle = strike;
                    }
                }
            }

            const dist = Math.hypot(bulletHellNeo.px - b.x, bulletHellNeo.py - b.y);
            const isHit = dist <= (bulletHellNeo.pr + b.headSize * 0.85);

            if (b.colorType === "red") {
                if (isHit) {
                    b._dead = true;
                } else if (b._entered && (b.x < -40 || b.x > bulletHellNeo.width + 40 || b.y < -40 || b.y > bulletHellNeo.height + 40)) {
                    b._dead = true;
                    if (typeof bhAttack === "function") bhAttack(40, 3, 0, "randomPlayer");
                }
            } else if (isHit && (b.colorType === "green" || b._yellowState === "striking")) {
                b._dead = true;
                if (typeof bhAttack === "function") bhAttack(40, 3, 0, "randomPlayer");
            }
        }
    }
};

BHB.aniciffoBombDash = {
    // Restored original alternating state machine: bombing -> telegraph -> dashing -> rest
    codeFunc() {
        const act = bulletHellNeo.actions["aniciffoBombDash"];
        if (!BHB_AniciffoProjectiles.getBoss()) {
            let cx = act.locX != null ? act.locX : bulletHellNeo.boxLeft + bulletHellNeo.width / 2;
            let cy = act.locY != null ? act.locY : bulletHellNeo.boxTop + Math.max(80, bulletHellNeo.height * 0.22);

            bulletHellNeo.bullets.push({
                name: "aniciffoIcon",
                isAniciffoBoss: true,
                bossOwner: "aniciffoBombDash",
                x: cx,
                y: cy,
                vx: 0,
                vy: 0,
                _dvx: 0,
                _dvy: 0,
                r: 44,
                swordAng: -0.4,
                aimAng: 0,
                phase: act.phase ?? 1,

                subState: "bombing",
                subTimer: act.bombWindupTicks ?? 70,
                slashEffect: 0,
                slashHoldTimer: 0,
                slashHit: false,
                slashProjFired: false,
                dashTravelled: 0,

                draw(b, bossCtx) {
                    bossCtx.save();
                    bossCtx.translate(b.x, b.y);

                    if (b.slashEffect > 0) {
                        bossCtx.save();
                        bossCtx.rotate(b.aimAng);
                        bossCtx.beginPath();
                        bossCtx.arc(15, 0, 44 + 90, -1.45, 1.45);
                        bossCtx.strokeStyle = `rgba(74, 222, 128, ${0.45 * b.slashEffect})`;
                        bossCtx.lineWidth = 28 * b.slashEffect;
                        bossCtx.stroke();
                        bossCtx.beginPath();
                        bossCtx.arc(15, 0, 44 + 90, -1.45, 1.45);
                        bossCtx.strokeStyle = `rgba(74, 222, 128, ${b.slashEffect})`;
                        bossCtx.lineWidth = 14 * b.slashEffect;
                        bossCtx.stroke();
                        bossCtx.beginPath();
                        bossCtx.arc(15, 0, 44 + 84, -1.35, 1.35);
                        bossCtx.strokeStyle = `rgba(255, 255, 255, ${b.slashEffect})`;
                        bossCtx.lineWidth = 6 * b.slashEffect;
                        bossCtx.stroke();
                        bossCtx.restore();
                    }

                    if (b.subState === "telegraph") {
                        bossCtx.save();
                        bossCtx.rotate(b.aimAng);
                        bossCtx.beginPath();
                        bossCtx.moveTo(0, 0);
                        bossCtx.lineTo(1800, 0);
                        bossCtx.strokeStyle = "rgba(74, 222, 128, 0.65)";
                        bossCtx.lineWidth = 2.5;
                        bossCtx.setLineDash([10, 6]);
                        bossCtx.stroke();
                        bossCtx.setLineDash([]);
                        bossCtx.restore();
                    }

                    const facing = (b.subState === "telegraph") 
                        ? (Math.cos(b.aimAng) >= 0 ? 1 : -1) 
                        : (b._dvx !== 0 ? (b._dvx > 0 ? 1 : -1) : b.vx);

                    BHB_drawAniciffo(bossCtx, 0, 0, b.swordAng, b.phase || 1, 100, 100, null, facing);
                    bossCtx.restore();
                }
            });
        }
    },

    moveFunc() {
        const act = bulletHellNeo.actions["aniciffoBombDash"];

        const bombsPerBurst = act.bombsPerBurst ?? 3;
        const bombSpeed     = act.bombSpeed     ?? 10;
        const fuseTicks     = act.fuseTicks     ?? 38;
        const miniBombCount = act.miniBombCount ?? 5;
        const miniBombSpeed = act.miniBombSpeed ?? 4;
        const enemySpeed    = act.enemySpeed    ?? 3;
        const preferredDist = act.preferredDist ?? 180;

        const dashSpeed      = act.dashSpeed      ?? 20;
        const telegraphTicks = act.telegraphTicks ?? 36;
        const slashRange     = act.slashRange     ?? 130;
        const slashDamage    = act.slashDamage    ?? 24;
        const projCount      = act.projCount      ?? 6;
        const projSpeed      = act.projSpeed      ?? 12;

        if (!act.lastTime) act.lastTime = Date.now();

        let playerGX = bulletHellNeo.boxLeft + bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
        let playerGY = bulletHellNeo.boxTop  + bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);

        let icon = BHB_AniciffoProjectiles.getBoss();
        if (!icon) return;

        if (icon.slashEffect > 0) {
            if (icon.slashHoldTimer > 0) {
                icon.slashHoldTimer--;
            } else {
                icon.slashEffect = Math.max(0, icon.slashEffect - 0.10);
                if (icon.slashEffect === 0 && icon.subState !== "telegraph") {
                    icon.swordAng = -0.4;
                }
            }
        }

        // Only manage alternating cycle if this action owns the boss
        if (icon.bossOwner === "aniciffoBombDash") {
            icon.subTimer--;

            if (icon.subState === "bombing") {
                let dx   = playerGX - icon.x;
                let dy   = playerGY - icon.y;
                let dist = Math.hypot(dx, dy) || 1;

                if (dist > preferredDist) {
                    icon.vx += (dx / dist) * 0.45;
                    icon.vy += (dy / dist) * 0.45;
                } else {
                    icon.vx *= 0.82;
                    icon.vy *= 0.82;
                }

                let spd = Math.hypot(icon.vx, icon.vy);
                if (spd > enemySpeed) {
                    icon.vx = (icon.vx / spd) * enemySpeed;
                    icon.vy = (icon.vy / spd) * enemySpeed;
                }

                icon.vx *= 0.90;
                icon.vy *= 0.90;
                icon.x  += icon.vx * (bulletHellNeo.delta ?? 1);
                icon.y  += icon.vy * (bulletHellNeo.delta ?? 1);

                icon.swordAng = icon.subTimer < 25 ? -1.4 : -0.4 + Math.sin(Date.now() * 0.003) * 0.25;

                let margin = icon.r + 10;
                let boxL = bulletHellNeo.boxLeft + margin;
                let boxR = bulletHellNeo.boxLeft + bulletHellNeo.width  - margin;
                let boxT = bulletHellNeo.boxTop  + margin;
                let boxB = bulletHellNeo.boxTop  + bulletHellNeo.height - margin;
                if (icon.x < boxL) { icon.x = boxL; icon.vx =  Math.abs(icon.vx); }
                if (icon.x > boxR) { icon.x = boxR; icon.vx = -Math.abs(icon.vx); }
                if (icon.y < boxT) { icon.y = boxT; icon.vy =  Math.abs(icon.vy); }
                if (icon.y > boxB) { icon.y = boxB; icon.vy = -Math.abs(icon.vy); }

                // Fire bombs when bombing timer elapses
                if (icon.subTimer <= 0) {
                    icon.swordAng = 1.4;
                    let baseAng = Math.atan2(playerGY - icon.y, playerGX - icon.x);

                    for (let b = 0; b < bombsPerBurst; b++) {
                        let spread = bombsPerBurst === 2 ? (b === 0 ? -0.85 : 0.85) : ((b - (bombsPerBurst - 1) / 2) * 0.85);
                        let ang = baseAng + spread + (Math.random() - 0.5) * 0.2;
                        let spd = bombSpeed + Math.random() * 4;

                        BHB_AniciffoProjectiles.spawnBomb(icon.x, icon.y, Math.cos(ang) * spd, Math.sin(ang) * spd, {
                            fuse: fuseTicks,
                            miniBombCount: miniBombCount,
                            miniBombSpeed: miniBombSpeed
                        });
                    }

                    icon.subState = "telegraph";
                    icon.subTimer = telegraphTicks;
                    icon.vx = 0;
                    icon.vy = 0;
                }
            } else if (icon.subState === "telegraph") {
                icon.vx = 0;
                icon.vy = 0;
                icon._dvx = 0;
                icon._dvy = 0;
                icon.swordAng = -1.4;

                let dx = playerGX - icon.x;
                let dy = playerGY - icon.y;
                let diff = Math.atan2(dy, dx) - icon.aimAng;
                while (diff >  Math.PI) diff -= 2 * Math.PI;
                while (diff < -Math.PI) diff += 2 * Math.PI;
                icon.aimAng += diff * 0.28;

                if (icon.subTimer <= 0) {
                    let launchAng = icon.aimAng + (Math.random() - 0.5) * 0.15;
                    icon._dvx = Math.cos(launchAng) * dashSpeed;
                    icon._dvy = Math.sin(launchAng) * dashSpeed;
                    icon.subState = "dashing";
                    icon.dashTravelled = 0;
                    icon.slashHit = false;
                    icon.slashProjFired = false;
                }
            } else if (icon.subState === "dashing") {
                icon.vx = 0;
                icon.vy = 0;
                icon.x += icon._dvx * (bulletHellNeo.delta ?? 1);
                icon.y += icon._dvy * (bulletHellNeo.delta ?? 1);
                icon.dashTravelled += Math.hypot(icon._dvx, icon._dvy) * (bulletHellNeo.delta ?? 1);

                let dx   = playerGX - icon.x;
                let dy   = playerGY - icon.y;
                let dist = Math.hypot(dx, dy) || 1;

                if (dist < slashRange) {
                    icon.slashEffect = 1.0;
                    icon.swordAng    = 1.3;

                    if (!icon.slashHit) {
                        icon.slashHit = true;
                        icon.slashHoldTimer = 18;
                        if (typeof bhAttack === "function") bhAttack(slashDamage, 3, 0, "allPlayer");
                    }

                    if (!icon.slashProjFired) {
                        icon.slashProjFired = true;
                        let halfCount = Math.floor(projCount / 2);
                        for (let s = -halfCount; s <= halfCount; s++) {
                            let pAng = icon.aimAng + s * 0.32;
                            BHB_AniciffoProjectiles.spawnMiniBomb(icon.x + Math.cos(pAng) * 54, icon.y + Math.sin(pAng) * 54, Math.cos(pAng) * projSpeed, Math.sin(pAng) * projSpeed, 9);
                        }
                    }
                }

                let offLeft   = icon.x < bulletHellNeo.boxLeft + icon.r;
                let offRight  = icon.x > bulletHellNeo.boxLeft + bulletHellNeo.width  - icon.r;
                let offTop    = icon.y < bulletHellNeo.boxTop   + icon.r;
                let offBottom = icon.y > bulletHellNeo.boxTop   + bulletHellNeo.height - icon.r;

                if (offLeft || offRight || offTop || offBottom || icon.dashTravelled >= Math.max(bulletHellNeo.width, bulletHellNeo.height) * 1.2) {
                    icon.subState = "rest";
                    icon.subTimer = act.restTicks ?? 32;
                    icon._dvx = 0;
                    icon._dvy = 0;
                }
            } else if (icon.subState === "rest") {
                icon.vx = 0;
                icon.vy = 0;
                icon.swordAng = -0.4;

                if (icon.subTimer <= 0) {
                    icon.subState = "bombing";
                    icon.subTimer = act.bombIntervalTicks ?? 85;
                }
            }
        }

        // Bomb processing
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            if (b.name !== "aniciffoBomb") continue;

            b.x += b.vx * (bulletHellNeo.delta ?? 1);
            b.y += b.vy * (bulletHellNeo.delta ?? 1);
            b.vx *= 0.92;
            b.vy *= 0.92;
            b.pinRot = (b.pinRot || 0) + 0.25;

            if (b.fuse > 0) {
                b.fuse--;
                if (b.fuse === 0) {
                    b.detonating = b.maxDetonating;
                    b.hitPlayer = false;

                    for (let j = 0; j < miniBombCount; j++) {
                        let ang = (2 * Math.PI * j) / miniBombCount;
                        BHB_AniciffoProjectiles.spawnMiniBomb(b.x, b.y, Math.cos(ang) * miniBombSpeed, Math.sin(ang) * miniBombSpeed);
                    }
                }
            } else if (b.detonating > 0) {
                b.detonating--;

                if (!b.hitPlayer) {
                    let px = bulletHellNeo.px, py = bulletHellNeo.py;
                    if (bulletHellNeo.subArena && options.bhKeyboard) { px += bulletHellNeo.subx; py += bulletHellNeo.suby; }

                    let relX = (bulletHellNeo.boxLeft + px) - b.x;
                    let relY = (bulletHellNeo.boxTop  + py) - b.y;
                    let distToBomb = Math.hypot(relX, relY);
                    let maxReach = Math.max(bulletHellNeo.width, bulletHellNeo.height) * 1.5;

                    if (distToBomb <= maxReach) {
                        let cosA = Math.cos(b.angle || 0), sinA = Math.sin(b.angle || 0);
                        let perpH = Math.abs(-relX * sinA + relY * cosA);
                        let perpV = Math.abs(relX * cosA + relY * sinA);
                        let beamHalfWidth = 10 + bulletHellNeo.pr;

                        if (perpH < beamHalfWidth || perpV < beamHalfWidth) {
                            b.hitPlayer = true;
                            if (typeof bhAttack === "function") bhAttack(32, 3, 0, "allPlayer");
                        }
                    }
                }

                if (b.detonating <= 0) bulletHellNeo.bullets.splice(i, 1);
            }
        }

        // Contact damage checks
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            let px = bulletHellNeo.px, py = bulletHellNeo.py;
            if (bulletHellNeo.subArena && options.bhKeyboard) { px += bulletHellNeo.subx; py += bulletHellNeo.suby; }

            if (b.name === "aniciffoMiniBomb") {
                if (Math.hypot((bulletHellNeo.boxLeft + px) - b.x, (bulletHellNeo.boxTop + py) - b.y) < b.r + bulletHellNeo.pr) {
                    if (typeof bhAttack === "function") bhAttack(4, 3, 0, "allPlayer");
                    bulletHellNeo.bullets.splice(i, 1);
                }
            } else if (b.name === "aniciffoOrb") {
                if (!b.hitPlayer && Math.hypot((bulletHellNeo.boxLeft + px) - b.x, (bulletHellNeo.boxTop + py) - b.y) < b.r + bulletHellNeo.pr) {
                    b.hitPlayer = true;
                    if (typeof bhAttack === "function") bhAttack(slashDamage * 0.6, 3, 0, "allPlayer");
                    bulletHellNeo.bullets.splice(i, 1);
                }
            }
        }
    }
};

BHB.aniciffoAirRaid = {
    // Shared projectiles + hovering Aniciffo bomb patrol
    codeFunc() {
        const act = bulletHellNeo.actions["aniciffoAirRaid"];
        act.bombInterval  = act.bombInterval || 1400;
        act.arrowPerSec   = act.arrowPerSec || 3.5;
        act.slashPerSec   = act.slashPerSec || 1.8;
        act.laserInterval = act.laserInterval || 1600;
        act.bossSpeed     = act.bossSpeed || 4;
        act.phase         = act.phase || 1;
        act.redChance     = act.redChance ?? 0.25;
        act.yellowChance  = act.yellowChance ?? 0.25;

        act._bombTimer = 400;
        act._laserTimer = 0;
        act._arrowAcc = 0;
        act._slashAcc = 0;

        if (!BHB_AniciffoProjectiles.getBoss()) {
            bulletHellNeo.bullets.push({
                name: "bossAniciffo",
                isAniciffoBoss: true,
                bossOwner: "aniciffoAirRaid",
                boxRender: true,
                x: bulletHellNeo.width / 2,
                y: 70,
                vx: act.bossSpeed,
                vy: 0,
                r: 44,
                phase: act.phase,
                swordAng: -0.4,
                hoverAnim: 0,
                throwAnim: 0,
                draw(b, ctx) {
                    const facing = b.vx >= 0 ? 1 : -1;
                    const bobY = b.y + Math.sin(b.hoverAnim) * 5;

                    if (b.throwAnim > 0) {
                        ctx.save();
                        ctx.beginPath();
                        ctx.arc(b.x, bobY, b.r + 14, 0, Math.PI * 2);
                        ctx.fillStyle = b.phase === 2 ? "rgba(134, 239, 172, 0.3)" : "rgba(74, 222, 128, 0.25)";
                        if (!options.performanceMode) {
                            ctx.shadowColor = "#4ade80";
                            ctx.shadowBlur = 16;
                        }
                        ctx.fill();
                        ctx.restore();
                    }

                    BHB_drawAniciffo(ctx, b.x, bobY, b.swordAng, b.phase, 100, 100, null, facing, true);
                }
            });
        }
    },

    moveFunc() {
        const act = bulletHellNeo.actions["aniciffoAirRaid"];
        const dt = bulletHellNeo.delta || 1;
        const dtMs = bulletHellNeo.deltaMs || 16.67;

        let b = BHB_AniciffoProjectiles.getBoss();

        // 1. Boss Patrol (only updated if this action owns Aniciffo)
        if (b && b.bossOwner === "aniciffoAirRaid") {
            b.hoverAnim += 0.06 * dt;
            b.x += b.vx * dt;

            const margin = 70;
            if (b.x < margin) { b.x = margin; b.vx = Math.abs(b.vx); }
            else if (b.x > bulletHellNeo.width - margin) { b.x = bulletHellNeo.width - margin; b.vx = -Math.abs(b.vx); }

            if (b.throwAnim > 0) { b.throwAnim -= dtMs; b.swordAng = -1.2; }
            else { b.swordAng = -0.4; }

            act._bombTimer = (act._bombTimer || 0) + dtMs;
            if (act._bombTimer >= act.bombInterval) {
                act._bombTimer %= act.bombInterval;
                b.throwAnim = 260;
                BHB_AniciffoProjectiles.spawnBomb(b.x, b.y + 25, b.vx * 0.35 + (Math.random() - 0.5) * 1.5, 2.2, {
                    radius: 16,
                    fuse: 80,
                    gravity: 0.14
                });
            }
        }

        // 2. Shared Raining Arrows
        act._arrowAcc = (act._arrowAcc || 0) + (dtMs / 1000) * act.arrowPerSec;
        const arrowsToSpawn = Math.floor(act._arrowAcc);
        if (arrowsToSpawn > 0) act._arrowAcc -= arrowsToSpawn;

        for (let i = 0; i < arrowsToSpawn; i++) {
            const rx = 30 + Math.random() * (bulletHellNeo.width - 60);
            const roll = Math.random();
            const colorType = roll < (act.yellowChance ?? 0.25) ? "yellow" : (roll < (act.yellowChance ?? 0.25) + (act.redChance ?? 0.25) ? "red" : "green");
            const vy = 5.6 + Math.random() * 2.0;
            const vx = (Math.random() - 0.5) * 1.6;

            BHB_AniciffoProjectiles.spawnArrow(rx, -30, vx, vy, colorType, {
                speed: vy,
                orbitRadius: 110,
                orbitSpeed: 0.065
            });
        }

        // 3. Shared Enlarged Crescent Slashes
        act._slashAcc = (act._slashAcc || 0) + (dtMs / 1000) * act.slashPerSec;
        const slashesToSpawn = Math.floor(act._slashAcc);
        if (slashesToSpawn > 0) act._slashAcc -= slashesToSpawn;

        for (let i = 0; i < slashesToSpawn; i++) {
            const sx = 40 + Math.random() * (bulletHellNeo.width - 80);
            BHB_AniciffoProjectiles.spawnSlash(sx, -35, (Math.random() - 0.5) * 1.2, 4.5 + Math.random() * 1.5);
        }

        // 4. Shared Sky Lasers
        act._laserTimer = (act._laserTimer || 0) + dtMs;
        if (act._laserTimer >= act.laserInterval) {
            act._laserTimer %= act.laserInterval;
            const lx = 50 + Math.random() * (bulletHellNeo.width - 100);
            BHB_AniciffoProjectiles.spawnLaser(lx, 0, Math.PI / 2, {
                beamWidth: 26,
                fuseTicks: 45,
                detonatingTicks: 24
            });
        }

        // 5. Update Bomb Gravity & Ground Detonation
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let bomb = bulletHellNeo.bullets[i];
            if (bomb.name === "aniciffoBomb" && bomb.gravity) {
                bomb.vy += bomb.gravity * dt;
                if (bomb.y >= bulletHellNeo.height - 35 && bomb.detonating <= 0) {
                    bomb.detonating = bomb.maxDetonating;
                    bomb.vx = 0; bomb.vy = 0;
                    for (let k = 0; k < 4; k++) {
                        let orbAng = -Math.PI * 0.15 - (k * Math.PI * 0.7) / 3;
                        BHB_AniciffoProjectiles.spawnMiniBomb(bomb.x, bomb.y - 10, Math.cos(orbAng) * 4.8, Math.sin(orbAng) * 4.8, 9);
                    }
                }
            }
        }

        // Delegate arrow mechanics to the shared arrow handler
        BHB.aniciffoArrowChaos.moveFunc("aniciffoAirRaid");
    }
};

function bulletHellAniciffoArrows(actionValues = {}, values = {}, exitAction = () => {}) {
    return bulletHell({
        "aniciffoArrowChaos": actionValues
    }, values, exitAction);
}

BHB.aniciffoUltimate = {
    // ============================================================================
    // ANICIFFO ULTIMATE: 50-SECOND PURE RED SOUL ENCOUNTER
    //   • Stage 1 (0s - 12.5s):    Perimeter orbit + aimed lasers at player
    //   • Stage 2 (12.5s - 25s):   Targeted vertical bomb rain
    //   • Stage 3 (25s - 37.5s):   Rapid-succession dash-slashes
    //   • Stage 4 (37.5s - 50s):   Overdrive Phase 2 - Mass bomb throw (No slashes)
    //   • Continuous (0s - 50s):   Tri-color radioactive arrows
    // ============================================================================

    codeFunc() {
        const act = bulletHellNeo.actions["aniciffoUltimate"];
        act.startTime = Date.now();
        bulletHellNeo.soul = "red";

        act._laserTimer = 0;
        act._bombRainAcc = 0;
        act._bombThrowTimer = 0;
        act._arrowAcc = 0;
        act._stage4Cleaned = false;

        if (!BHB_AniciffoProjectiles.getBoss()) {
            bulletHellNeo.bullets.push({
                name: "knife",
                isAniciffoBoss: true,
                bossOwner: "aniciffoUltimate",
                boxRender: true,
                x: bulletHellNeo.width / 2,
                y: 80,
                vx: 0,
                vy: 0,
                _dvx: 0,
                _dvy: 0,
                r: 8000,
                width: -1000,
                phase: 1,
                swordAng: -0.4,
                aimAng: 0,
                hoverAnim: 0,
                throwAnim: 0,
                dashPhase: "hover",
                dashTimer: 0,
                slashEffect: 0,
                slashHoldTimer: 0,
                slashHit: false,
                draw(b, ctx) {
                    ctx.save();
                    const bobY = b.y + (b.dashPhase === "hover" ? Math.sin(b.hoverAnim) * 5 : 0);

                    // Colossal Slash Arc (Only renders while slashEffect is active in Stage 3)
                    if (b.slashEffect > 0) {
                        ctx.save();
                        ctx.translate(b.x, bobY);
                        ctx.rotate(b.aimAng);
                        ctx.beginPath();
                        ctx.arc(20, 0, 44 + 130, -1.5, 1.5);
                        ctx.strokeStyle = `rgba(34, 197, 94, ${0.45 * b.slashEffect})`;
                        ctx.lineWidth = 36 * b.slashEffect;
                        ctx.stroke();

                        ctx.beginPath();
                        ctx.arc(20, 0, 44 + 115, -1.45, 1.45);
                        ctx.strokeStyle = `rgba(74, 222, 128, ${b.slashEffect})`;
                        ctx.lineWidth = 18 * b.slashEffect;
                        ctx.stroke();

                        ctx.beginPath();
                        ctx.arc(20, 0, 44 + 105, -1.35, 1.35);
                        ctx.strokeStyle = `rgba(255, 255, 255, ${b.slashEffect})`;
                        ctx.lineWidth = 8 * b.slashEffect;
                        ctx.stroke();
                        ctx.restore();
                    }

                    // Dash Aim Telegraph
                    if (b.dashPhase === "telegraph") {
                        ctx.save();
                        ctx.translate(b.x, bobY);
                        ctx.rotate(b.aimAng);
                        ctx.beginPath();
                        ctx.moveTo(0, 0);
                        ctx.lineTo(2400, 0);
                        ctx.strokeStyle = b.phase === 2 ? "rgba(134, 239, 172, 0.85)" : "rgba(74, 222, 128, 0.65)";
                        ctx.lineWidth = 3;
                        ctx.setLineDash([10, 6]);
                        ctx.stroke();
                        ctx.setLineDash([]);
                        ctx.restore();
                    }

                    // Aura
                    if (b.throwAnim > 0 || b.phase === 2) {
                        ctx.save();
                        ctx.beginPath();
                        ctx.arc(b.x, bobY, 44 + 18, 0, Math.PI * 2);
                        ctx.fillStyle = b.phase === 2 ? "rgba(134, 239, 172, 0.35)" : "rgba(74, 222, 128, 0.25)";
                        if (!options.performanceMode) {
                            ctx.shadowColor = "#4ade80";
                            ctx.shadowBlur = 16;
                        }
                        ctx.fill();
                        ctx.restore();
                    }

                    const facing = (b.dashPhase === "telegraph")
                        ? (Math.cos(b.aimAng) >= 0 ? 1 : -1)
                        : (b._dvx !== 0 ? (b._dvx > 0 ? 1 : -1) : (b.vx >= 0 ? 1 : -1));

                    BHB_drawAniciffo(ctx, b.x, bobY, b.swordAng, b.phase, 100, 100, null, facing, true);
                    ctx.restore();
                }
            });
        }
    },

    moveFunc() {
        const act = bulletHellNeo.actions["aniciffoUltimate"];
        const dt = bulletHellNeo.delta || 1;
        const dtMs = bulletHellNeo.deltaMs || 16.67;
        const elapsed = Date.now() - act.startTime;

        const boss = BHB_AniciffoProjectiles.getBoss();
        const px = bulletHellNeo.px + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.subx : 0);
        const py = bulletHellNeo.py + (bulletHellNeo.subArena && options.bhKeyboard ? bulletHellNeo.suby : 0);

        bulletHellNeo.soul = "red";

        // ====================================================================
        // CONTINUOUS HAZARD: ARROWS (0s - 50s)
        // ====================================================================
        act._arrowAcc = (act._arrowAcc || 0) + (dtMs / 1000) * (elapsed >= 37500 ? 3.4 : 2.6);
        const arrowsToSpawn = Math.floor(act._arrowAcc);
        if (arrowsToSpawn > 0) act._arrowAcc -= arrowsToSpawn;

        for (let i = 0; i < arrowsToSpawn; i++) {
            const roll = Math.random();
            const colorType = roll < 0.02 ? "red" : (roll < 0.3 ? "yellow" : "green");
            const spawnAngle = Math.random() * Math.PI * 2;
            const spawnDist = Math.max(bulletHellNeo.width, bulletHellNeo.height) * 0.60 + 80;
            const sx = bulletHellNeo.width / 2 + Math.cos(spawnAngle) * spawnDist;
            const sy = bulletHellNeo.height / 2 + Math.sin(spawnAngle) * spawnDist;
            const aim = Math.atan2(py - sy, px - sx);
            const spd = 7.2 + Math.random() * 1.8;

            BHB_AniciffoProjectiles.spawnArrow(sx, sy, Math.cos(aim) * spd, Math.sin(aim) * spd, colorType, {
                speed: spd,
                orbitRadius: 115,
                orbitSpeed: 0.08
            });
        }

        // ====================================================================
        // STAGE TIMELINE
        // ====================================================================

        // ── STAGE 1 (0s - 12.5s): Circle Perimeter Orbit + Aimed Lasers ─────
        if (elapsed < 12500) {
            if (boss && boss.bossOwner === "aniciffoUltimate") {
                boss.dashPhase = "hover";
                boss.hoverAnim += 0.06 * dt;

                const orbitRx = Math.max(120, (bulletHellNeo.width / 2) - 85);
                const orbitRy = Math.max(90, (bulletHellNeo.height / 2) - 75);
                const orbitAngle = elapsed * 0.0018;

                const nextX = (bulletHellNeo.width / 2) + Math.cos(orbitAngle) * orbitRx;
                const nextY = (bulletHellNeo.height / 2) + Math.sin(orbitAngle) * orbitRy;

                boss.vx = nextX - boss.x;
                boss.vy = nextY - boss.y;
                boss.x = nextX;
                boss.y = nextY;

                act._laserTimer = (act._laserTimer || 0) + dtMs;
                if (act._laserTimer >= 300) {
                    act._laserTimer = 0;
                    boss.throwAnim = 220;
                    boss.swordAng = 1.35;

                    const aimAtPlayer = Math.atan2(py - boss.y, px - boss.x);
                    BHB_AniciffoProjectiles.spawnLaser(boss.x, boss.y, aimAtPlayer, {
                        beamWidth: 20,
                        fuseTicks: 18,
                        detonatingTicks: 12
                    });
                } else if (boss.throwAnim <= 0) {
                    boss.swordAng = -0.4;
                }
                if (boss.throwAnim > 0) boss.throwAnim -= dtMs;
            }
        }

        // ── STAGE 2 (12.5s - 25s): High-Density Bomb Rain from Above ─────────
        else if (elapsed >= 12500 && elapsed < 25000) {
            if (boss && boss.bossOwner === "aniciffoUltimate") {
                boss.dashPhase = "hover";
                boss.hoverAnim += 0.05 * dt;

                boss.x += (bulletHellNeo.width / 2 + Math.sin(elapsed * 0.0025) * (bulletHellNeo.width * 0.38) - boss.x) * 0.08 * dt;
                boss.y += (70 - boss.y) * 0.08 * dt;
                boss.swordAng = -1.2;
                boss.vx = 0;
                boss.vy = 0;
            }

            act._bombRainAcc = (act._bombRainAcc || 0) + (dtMs / 1000) * 4.2;
            const bombsToRain = Math.floor(act._bombRainAcc);
            if (bombsToRain > 0) act._bombRainAcc -= bombsToRain;

            for (let i = 0; i < bombsToRain; i++) {
                const dropX = Math.random() < 0.65
                    ? px + (Math.random() - 0.5) * 220
                    : 40 + Math.random() * (bulletHellNeo.width - 80);

                const boundedX = Math.max(30, Math.min(bulletHellNeo.width - 30, dropX));
                const vy = 2.5 + Math.random() * 2.5;
                const vx = (Math.random() - 0.5) * 1.5;

                BHB_AniciffoProjectiles.spawnBomb(boundedX, 0, vx, vy, {
                    radius: 14,
                    fuse: 120,
                    gravity: 0.1,
                    miniBombCount: 6,
                    miniBombSpeed: 6.5
                });
            }
        }

        // ── STAGE 3 (25s - 37.5s): Rapid-Succession Dashes & Slashes ─────────
        else if (elapsed >= 25000 && elapsed < 37500) {
            if (boss && boss.bossOwner === "aniciffoUltimate") {
                if (boss.dashPhase === "hover") {
                    boss.dashPhase = "telegraph";
                    boss.dashTimer = 16;
                }

                if (boss.dashPhase === "telegraph") {
                    boss.vx = 0; boss.vy = 0; boss._dvx = 0; boss._dvy = 0;
                    const dx = px - boss.x, dy = py - boss.y;
                    let diff = Math.atan2(dy, dx) - boss.aimAng;
                    while (diff > Math.PI) diff -= 2 * Math.PI;
                    while (diff < -Math.PI) diff += 2 * Math.PI;
                    boss.aimAng += diff * 0.4 * dt;
                    boss.swordAng = -1.4;

                    boss.dashTimer -= dt;
                    if (boss.dashTimer <= 0) {
                        boss.dashPhase = "dashing";
                        boss._dvx = Math.cos(boss.aimAng) * 26;
                        boss._dvy = Math.sin(boss.aimAng) * 26;
                        boss.slashHit = false;
                    }
                } else if (boss.dashPhase === "dashing") {
                    boss.x += boss._dvx * dt;
                    boss.y += boss._dvy * dt;

                    if (Math.hypot(px - boss.x, py - boss.y) < 140) {
                        boss.slashEffect = 1.0;
                        boss.swordAng = 1.35;
                        if (!boss.slashHit) {
                            boss.slashHit = true;
                            boss.slashHoldTimer = 16;
                            if (typeof bhAttack === "function") bhAttack(100, 3, 0, "randomPlayer");
                        }
                    }

                    if (boss.x < -60 || boss.x > bulletHellNeo.width + 60 || boss.y < -60 || boss.y > bulletHellNeo.height + 60) {
                        const edge = Math.floor(Math.random() * 4);
                        if (edge === 0)      { boss.x = Math.random() * bulletHellNeo.width; boss.y = 50; }
                        else if (edge === 1) { boss.x = bulletHellNeo.width - 50; boss.y = Math.random() * bulletHellNeo.height; }
                        else if (edge === 2) { boss.x = Math.random() * bulletHellNeo.width; boss.y = bulletHellNeo.height - 50; }
                        else                 { boss.x = 50; boss.y = Math.random() * bulletHellNeo.height; }

                        boss._dvx = 0;
                        boss._dvy = 0;
                        boss.dashPhase = "telegraph";
                        boss.dashTimer = 16;
                    }
                }

                if (boss.slashEffect > 0) {
                    if (boss.slashHoldTimer > 0) boss.slashHoldTimer -= dt;
                    else boss.slashEffect = Math.max(0, boss.slashEffect - 0.14 * dt);
                }
            }
        }

        // ── STAGE 4 (37.5s - 50s): Overdrive Phase 2 - Mass Bomb Throw (NO SLASHES) ──
        else if (elapsed >= 37500) {
            // Purge any remaining slash projectiles and clear lingering melee slash arcs
            if (!act._stage4Cleaned) {
                act._stage4Cleaned = true;
                bulletHellNeo.bullets = bulletHellNeo.bullets.filter(b => b.name !== "crescentSlash");
            }

            if (boss && boss.bossOwner === "aniciffoUltimate") {
                boss.phase = 2; // Emerald transformation
                boss.dashPhase = "hover";
                boss._dvx = 0;
                boss._dvy = 0;
                boss.slashEffect = 0;
                boss.slashHoldTimer = 0;

                boss.hoverAnim += 0.08 * dt;
                boss.x += (bulletHellNeo.width / 2 + Math.sin(elapsed * 0.0035) * (bulletHellNeo.width * 0.36) - boss.x) * 0.09 * dt;
                boss.y += (85 + Math.cos(elapsed * 0.003) * 20 - boss.y) * 0.08 * dt;

                act._bombThrowTimer = (act._bombThrowTimer || 0) + dtMs;
                if (act._bombThrowTimer >= 450) {
                    act._bombThrowTimer = 0;
                    boss.throwAnim = 220;
                    boss.swordAng = 1.35;

                    const baseAng = Math.atan2(py - boss.y, px - boss.x);
                    const bombCount = 3;

                    for (let b = 0; b < bombCount; b++) {
                        const spread = (b - (bombCount - 1) / 2) * 0.38;
                        const ang = baseAng + spread + (Math.random() - 0.5) * 0.15;
                        const spd = 8.0 + Math.random() * 4.5;

                        BHB_AniciffoProjectiles.spawnBomb(boss.x, boss.y + 15, Math.cos(ang) * spd, Math.sin(ang) * spd, {
                            fuse: 52,
                            miniBombCount: 3,
                            miniBombSpeed: 6.5
                        });
                    }
                } else if (boss.throwAnim <= 0) {
                    boss.swordAng = -0.4;
                }
                if (boss.throwAnim > 0) boss.throwAnim -= dtMs;
            }
        }

        // ====================================================================
        // BULLET STATE MACHINES & DAMAGE RESOLUTION
        // ====================================================================

        // 1. Lasers
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            if (!b.isAniciffoLaser) continue;

            if (b.fuse > 0) {
                b.fuse -= dt;
                if (b.fuse <= 0) {
                    b.fuse = 0;
                    b.detonating = b.maxDetonating;
                    b.width = b.targetWidth;
                }
            } else if (b.detonating > 0) {
                b.detonating -= dt;
                b.width = b.targetWidth;
                if (b.detonating <= 0) {
                    b._dead = true;
                    bulletHellNeo.bullets.splice(i, 1);
                }
            }
        }

        // 2. Bombs
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            if (b.name !== "aniciffoBomb") continue;

            if (b.gravity) {
                b.vy += b.gravity * dt;
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                if (b.y >= bulletHellNeo.height - 35 && b.detonating <= 0) {
                    b.fuse = 0;
                    b.detonating = b.maxDetonating;
                    b.vx = 0;
                    b.vy = 0;
                    for (let k = 0; k < b.miniBombCount; k++) {
                        const orbAng = (2 * Math.PI * k) / b.miniBombCount;
                        BHB_AniciffoProjectiles.spawnMiniBomb(b.x, b.y, Math.cos(orbAng) * b.miniBombSpeed, Math.sin(orbAng) * b.miniBombSpeed, 7);
                    }
                }
            } else {
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.vx *= Math.pow(0.94, dt);
                b.vy *= Math.pow(0.94, dt);
            }

            b.pinRot = (b.pinRot || 0) + 0.25 * dt;

            if (b.fuse > 0) {
                b.fuse -= dt;
                if (b.fuse <= 0) {
                    b.fuse = 0;
                    b.detonating = b.maxDetonating;
                    b.hitPlayer = false;
                    for (let k = 0; k < b.miniBombCount; k++) {
                        const orbAng = (2 * Math.PI * k) / b.miniBombCount;
                        BHB_AniciffoProjectiles.spawnMiniBomb(b.x, b.y, Math.cos(orbAng) * b.miniBombSpeed, Math.sin(orbAng) * b.miniBombSpeed, 7);
                    }
                }
            } else if (b.detonating > 0) {
                b.detonating -= dt;
                if (!b.hitPlayer) {
                    const relX = px - b.x;
                    const relY = py - b.y;
                    const cosA = Math.cos(b.angle || 0);
                    const sinA = Math.sin(b.angle || 0);
                    const perpH = Math.abs(-relX * sinA + relY * cosA);
                    const perpV = Math.abs(relX * cosA + relY * sinA);
                    if (perpH < 12 + bulletHellNeo.pr || perpV < 12 + bulletHellNeo.pr) {
                        b.hitPlayer = true;
                        if (typeof bhAttack === "function") bhAttack(54, 3, 0, "allPlayer");
                    }
                }
                if (b.detonating <= 0) {
                    b._dead = true;
                    bulletHellNeo.bullets.splice(i, 1);
                }
            }
        }

        // 3. Mini-bombs
        for (let b of bulletHellNeo.bullets) {
            if (b.name === "aniciffoMiniBomb" && !b.hitPlayer) {
                if (Math.hypot(px - b.x, py - b.y) < b.r + bulletHellNeo.pr) {
                    b.hitPlayer = true;
                    b._dead = true;
                    if (typeof bhAttack === "function") bhAttack(15, 3, 0, "allPlayer");
                }
            }
        }

        // 4. Arrows
        for (let i = bulletHellNeo.bullets.length - 1; i >= 0; i--) {
            let b = bulletHellNeo.bullets[i];
            if (!b.isArrowBullet) continue;

            if (b.x >= 0 && b.x <= bulletHellNeo.width && b.y >= 0 && b.y <= bulletHellNeo.height) b._entered = true;

            if (b.colorType === "yellow") {
                const dist = Math.hypot(px - b.x, py - b.y);
                if (b._yellowState === "approaching" && dist <= b._orbitRadius) {
                    b._yellowState = "orbiting";
                    b._orbitAngle = Math.atan2(b.y - py, b.x - px);
                    b._orbitRemaining = Math.PI;
                    b.vx = 0;
                    b.vy = 0;
                } else if (b._yellowState === "orbiting") {
                    b._orbitAngle += b._orbitSpeed * dt;
                    b._orbitRemaining -= b._orbitSpeed * dt;
                    b.x = px + Math.cos(b._orbitAngle) * b._orbitRadius;
                    b.y = py + Math.sin(b._orbitAngle) * b._orbitRadius;
                    b.angle = b._orbitAngle + Math.PI / 2;

                    if (b._orbitRemaining <= 0) {
                        b._yellowState = "striking";
                        const strike = Math.atan2(py - b.y, px - b.x);
                        b.vx = Math.cos(strike) * (b.arrowSpeed * 1.25);
                        b.vy = Math.sin(strike) * (b.arrowSpeed * 1.25);
                        b.angle = strike;
                    }
                }
            }

            const dist = Math.hypot(px - b.x, py - b.y);
            const isHit = dist <= (bulletHellNeo.pr + b.headSize * 0.85);

            if (b.colorType === "red") {
                if (isHit) {
                    b._dead = true;
                } else if (b._entered && (b.x < -40 || b.x > bulletHellNeo.width + 40 || b.y < -40 || b.y > bulletHellNeo.height + 40)) {
                    b._dead = true;
                    if (typeof bhAttack === "function") bhAttack(26, 3, 0, "allPlayer");
                }
            } else if (isHit && (b.colorType === "green" || b._yellowState === "striking")) {
                b._dead = true;
                if (typeof bhAttack === "function") bhAttack(26, 3, 0, "allPlayer");
            }
        }
    }
};

// Global Execution Wrapper
window.bulletHellAniciffoUltimate = function(actionValues = {}, values = {}, exitAction = () => {}) {
    values = values || {};
    values.duration = 50;
    values.soul = "red";
    return bulletHell({ "aniciffoUltimate": actionValues }, values, exitAction);
};

BHB.warning = {
    codeFunc() {
        let text = bulletHellNeo.actions["warning"].text ?? ""
        let color = bulletHellNeo.actions["warning"].color ?? "#fff"
        let size = bulletHellNeo.actions["warning"].size ?? 32
        let life = bulletHellNeo.actions["warning"].duration ?? undefined
        bulletHellNeo.bullets.push({
            name: "text",
            boxRender: true,
            safe: true,
            x: bulletHellNeo.width / 2,
            y: bulletHellNeo.height / 2,
            vx: 0,
            vy: 0,
            r: size,
            text: text,
            color: color,
            lifespan: life,
            draw(b, ctx) {
                ctx.save();
                ctx.font = 'bold ' + size + 'px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillStyle = b.color;
                if (!options.performanceMode) {
                    ctx.shadowColor = '#000';
                    ctx.shadowBlur = 6;
                }
                ctx.fillText(b.text, bulletHellNeo.width / 2, bulletHellNeo.height / 2);
                ctx.restore();
            }
        });
    }
}

// ============================================================================
// TYPING DRAIN ATTACK (BHB.typingDrain) — HIGH-VISIBILITY HUD
// ============================================================================

BHB.bloodwordCurse = {
    codeFunc() {
        bulletHellNeo.actions["bloodwordCurse"].targetText = (bulletHellNeo.actions["bloodwordCurse"].targetText || "PURGE SYSTEM").toUpperCase();
        bulletHellNeo.actions["bloodwordCurse"].dps = bulletHellNeo.actions["bloodwordCurse"].dps || 100;
        bulletHellNeo.actions["bloodwordCurse"].damageInterval = bulletHellNeo.actions["bloodwordCurse"].damageInterval || 250;
        bulletHellNeo.actions["bloodwordCurse"].lockMovement = bulletHellNeo.actions["bloodwordCurse"].lockMovement ?? true;
        bulletHellNeo.actions["bloodwordCurse"].caseSensitive = bulletHellNeo.actions["bloodwordCurse"].caseSensitive ?? false;

        bulletHellNeo.actions["bloodwordCurse"]._typedIndex = 0;
        bulletHellNeo.actions["bloodwordCurse"]._completed = false;
        bulletHellNeo.actions["bloodwordCurse"]._damageTimer = 0;
        bulletHellNeo.actions["bloodwordCurse"]._errorFlash = 0;

        bulletHellNeo.duration = 999999;

        if (bulletHellNeo.actions["bloodwordCurse"].lockMovement) {
            bulletHellNeo.px = bulletHellNeo.width / 2;
            bulletHellNeo.py = bulletHellNeo.height * 0.65;
            bulletHellNeo.vx = 0;
            bulletHellNeo.vy = 0;
        }

        // Shared character validation logic
        const processInputChar = (rawChar) => {
            if (!bulletHellNeo.running || bulletHellNeo.actions["bloodwordCurse"]._completed) return;

            const expectedChar = bulletHellNeo.actions["bloodwordCurse"].targetText[bulletHellNeo.actions["bloodwordCurse"]._typedIndex];
            const inputChar = bulletHellNeo.actions["bloodwordCurse"].caseSensitive ? rawChar : rawChar.toUpperCase();
            const targetChar = bulletHellNeo.actions["bloodwordCurse"].caseSensitive ? expectedChar : expectedChar.toUpperCase();

            if (inputChar === targetChar) {
                bulletHellNeo.actions["bloodwordCurse"]._typedIndex++;
                if (bulletHellNeo.actions["bloodwordCurse"]._typedIndex >= bulletHellNeo.actions["bloodwordCurse"].targetText.length) {
                    bulletHellNeo.actions["bloodwordCurse"]._completed = true;

                    // Clean up DOM input and listeners
                    if (bulletHellNeo.actions["bloodwordCurse"]._mobileInput && bulletHellNeo.actions["bloodwordCurse"]._mobileInput.parentNode) {
                        bulletHellNeo.actions["bloodwordCurse"]._mobileInput.remove();
                    }
                    window.removeEventListener("keydown", bulletHellNeo.actions["bloodwordCurse"]._keyHandler);

                    if (bulletHellNeo.floatingTexts) {
                        bulletHellNeo.floatingTexts.push({
                            text: "Safe",
                            color: "#4ade80",
                            x: bulletHellNeo.width / 2,
                            y: bulletHellNeo.height * 0.35,
                            life: 70,
                            maxLife: 70
                        });
                    }

                    setTimeout(() => {
                        bulletHellNeo.duration = 0;
                    }, 500);
                }
            } else {
                bulletHellNeo.actions["bloodwordCurse"]._errorFlash = 14;
            }
        };

        // Desktop keyboard listener
        bulletHellNeo.actions["bloodwordCurse"]._keyHandler = function(e) {
            if (e.key.length === 1) {
                processInputChar(e.key);
                e.preventDefault();
            }
        };
        window.addEventListener("keydown", bulletHellNeo.actions["bloodwordCurse"]._keyHandler);

        // Mobile hidden input deployment
        const overlay = document.getElementById("bh-overlay");
        if (overlay) {
            const input = document.createElement("input");
            input.type = "text";
            input.autocomplete = "off";
            input.autocorrect = "off";
            input.autocapitalize = "characters";
            input.spellcheck = false;

            // Positioned offscreen to keep it invisible while maintaining focusability
            input.style.position = "absolute";
            input.style.opacity = "0";
            input.style.pointerEvents = "none";
            input.style.zIndex = "-1";
            input.style.left = "-9999px";
            input.style.top = "0";

            overlay.appendChild(input);
            bulletHellNeo.actions["bloodwordCurse"]._mobileInput = input;

            // Programmatic focus
            input.focus();

            // Mobile browsers require a user gesture to summon keyboards; bind touch/click as fallback
            bulletHellNeo.actions["bloodwordCurse"]._focusHandler = () => {
                if (!bulletHellNeo.actions["bloodwordCurse"]._completed && bulletHellNeo.actions["bloodwordCurse"]._mobileInput) bulletHellNeo.actions["bloodwordCurse"]._mobileInput.focus();
            };
            overlay.addEventListener("touchstart", bulletHellNeo.actions["bloodwordCurse"]._focusHandler, { passive: true });
            overlay.addEventListener("click", bulletHellNeo.actions["bloodwordCurse"]._focusHandler);

            // Listen to virtual keyboard input stream
            input.addEventListener("input", (e) => {
                if (e.data) {
                    // Extract the last typed character
                    const char = e.data.slice(-1);
                    processInputChar(char);
                }
                input.value = ""; // Clear buffer immediately
            });
        }

        // UI Entity configured for multi-line text wrapping
        bulletHellNeo.bullets.push({
            name: "knife",
            boxRender: true,
            x: bulletHellNeo.width / 2,
            y: bulletHellNeo.height * 0.28,
            r: 8000,
            width: -1000,
            angle: 0,
            vx: 0,
            vy: 0,
            draw(b, ctx) {
                ctx.save();
                ctx.translate(b.x, b.y);

                const text = bulletHellNeo.actions["bloodwordCurse"].targetText;
                const idx = bulletHellNeo.actions["bloodwordCurse"]._typedIndex;
                const completed = bulletHellNeo.actions["bloodwordCurse"]._completed;

                ctx.font = "bold 28px 'Courier New', monospace";
                ctx.textBaseline = "middle";

                const maxLineWidth = Math.max(220, bulletHellNeo.width - 100);
                const lineHeight = 38;

                // 1. Group characters into word tokens (preserving spaces)
                const tokens = [];
                let curToken = [];
                for (let i = 0; i < text.length; i++) {
                    const char = text[i];
                    const charWidth = ctx.measureText(char).width;
                    curToken.push({ char, width: charWidth, index: i });
                    if (char === " ") {
                        tokens.push(curToken);
                        curToken = [];
                    }
                }
                if (curToken.length > 0) tokens.push(curToken);

                // 2. Wrap whole word tokens onto lines
                const lines = [];
                let currentLine = [];
                let currentLineWidth = 0;

                for (const token of tokens) {
                    const tokenWidth = token.reduce((sum, item) => sum + item.width, 0);

                    if (currentLineWidth + tokenWidth <= maxLineWidth) {
                        currentLine.push(...token);
                        currentLineWidth += tokenWidth;
                    } else {
                        if (currentLine.length > 0) {
                            lines.push({ items: currentLine, width: currentLineWidth });
                            currentLine = [];
                            currentLineWidth = 0;
                        }

                        // Break by character only if a single word exceeds arena width
                        if (tokenWidth > maxLineWidth) {
                            for (const item of token) {
                                if (currentLineWidth + item.width > maxLineWidth && currentLine.length > 0) {
                                    lines.push({ items: currentLine, width: currentLineWidth });
                                    currentLine = [];
                                    currentLineWidth = 0;
                                }
                                currentLine.push(item);
                                currentLineWidth += item.width;
                            }
                        } else {
                            currentLine.push(...token);
                            currentLineWidth += tokenWidth;
                        }
                    }
                }
                if (currentLine.length > 0) {
                    lines.push({ items: currentLine, width: currentLineWidth });
                }

                // 3. Dynamic Container Dimensions
                const maxMeasuredWidth = Math.max(...lines.map(l => l.width));
                const boxW = Math.min(bulletHellNeo.width - 24, Math.max(maxMeasuredWidth + 50, 320));
                const boxH = Math.max(90, lines.length * lineHeight + 64);

                // 4. Backdrop & Frame
                ctx.fillStyle = "rgba(5, 12, 8, 0.92)";
                ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH);

                const borderColor = completed
                    ? "#540212"
                    : (bulletHellNeo.actions["bloodwordCurse"]._errorFlash > 0 ? "#540212" : "rgba(121, 36, 40, 0.7)");
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = borderColor;
                if (!options.performanceMode) {
                    ctx.shadowColor = borderColor;
                    ctx.shadowBlur = 12;
                }
                ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);
                ctx.shadowBlur = 0;

                // 5. Header Label
                ctx.font = "bold 12px monospace";
                ctx.textAlign = "center";
                ctx.fillStyle = completed
                    ? "#540212"
                    : (bulletHellNeo.actions["bloodwordCurse"]._errorFlash > 0 ? "#ef4444" : "#facc15");
                const label = completed
                    ? "OVERRIDE ACCEPTED — BLEED HALTED"
                    : (bulletHellNeo.actions["bloodwordCurse"]._errorFlash > 0 ? "INVALID KEYSTROKE — DECAY ACCELERATING" : "TYPE TO HALT HP DECAY");
                ctx.fillText(label, 0, -boxH / 2 + 18);

                // 6. Draw Centered Lines & Caret
                ctx.font = "bold 28px 'Courier New', monospace";
                ctx.textAlign = "left";

                const startY = -boxH / 2 + 42 + lineHeight / 2;

                for (let r = 0; r < lines.length; r++) {
                    const line = lines[r];
                    let cursorX = -line.width / 2;
                    const lineY = startY + r * lineHeight;

                    for (let c = 0; c < line.items.length; c++) {
                        const { char, width: charWidth, index: i } = line.items[c];

                        if (i < idx) {
                            ctx.fillStyle = "#540212";
                        } else if (i === idx && !completed) {
                            const pulse = (Math.sin(Date.now() * 0.015) + 1) * 0.5;
                            ctx.fillStyle = bulletHellNeo.actions["bloodwordCurse"]._errorFlash > 0 ? "#ef4444" : "#ffffff";

                            ctx.save();
                            ctx.fillStyle = bulletHellNeo.actions["bloodwordCurse"]._errorFlash > 0 ? "#ef4444" : `rgba(121, 36, 40, ${0.5 + pulse * 0.5})`;
                            ctx.fillRect(cursorX - 1, lineY + 16, charWidth + 2, 3);
                            ctx.restore();
                        } else {
                            ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
                        }

                        ctx.fillText(char, cursorX, lineY);
                        cursorX += charWidth;
                    }
                }

                // 7. Progress Bar
                const barWidth = boxW - 36;
                const progress = idx / text.length;
                ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
                ctx.fillRect(-barWidth / 2, boxH / 2 - 8, barWidth, 3);
                ctx.fillStyle = completed ? "#540212" : "#8f152d";
                ctx.fillRect(-barWidth / 2, boxH / 2 - 8, barWidth * progress, 3);

                ctx.restore();
            }
        });
    },

    moveFunc() {
        const dt = bulletHellNeo.delta || 1;
        const dtMs = bulletHellNeo.deltaMs || 16.67;


        if (!bulletHellNeo.actions["bloodwordCurse"]._completed) {
            bulletHellNeo.duration = 999999;
            bulletHellNeo.actions["bloodwordCurse"].duration = 999999
        }

        if (!bulletHellNeo.running) {
            if (bulletHellNeo.actions["bloodwordCurse"]._keyHandler) window.removeEventListener("keydown", bulletHellNeo.actions["bloodwordCurse"]._keyHandler);
            if (bulletHellNeo.actions["bloodwordCurse"]._mobileInput && bulletHellNeo.actions["bloodwordCurse"]._mobileInput.parentNode) bulletHellNeo.actions["bloodwordCurse"]._mobileInput.remove();
            return
        }

        if (bulletHellNeo.actions["bloodwordCurse"]._errorFlash > 0) bulletHellNeo.actions["bloodwordCurse"]._errorFlash -= dt;

        if (bulletHellNeo.actions["bloodwordCurse"].lockMovement && !bulletHellNeo.actions["bloodwordCurse"]._completed) {
            bulletHellNeo.px = bulletHellNeo.width / 2;
            bulletHellNeo.py = bulletHellNeo.height * 0.65;
            bulletHellNeo.vx = 0;
            bulletHellNeo.vy = 0;
        }

        if (!bulletHellNeo.actions["bloodwordCurse"]._completed) {
            bulletHellNeo.actions["bloodwordCurse"]._damageTimer = (bulletHellNeo.actions["bloodwordCurse"]._damageTimer || 0) + dtMs;

            if (bulletHellNeo.actions["bloodwordCurse"]._damageTimer >= bulletHellNeo.actions["bloodwordCurse"].damageInterval) {
                bulletHellNeo.actions["bloodwordCurse"]._damageTimer %= bulletHellNeo.actions["bloodwordCurse"].damageInterval;

                const damagePerTick = bulletHellNeo.actions["bloodwordCurse"].dps * (bulletHellNeo.actions["bloodwordCurse"].damageInterval / 1000);
                if (typeof bhAttack === "function") {
                    bhAttack(damagePerTick, 3, 0, "allPlayer");
                }
            }
        }
    }
};