import React, { useEffect, useRef, useState } from "react";
import { Heart, Backpack, Skull, Sparkles, RotateCcw } from "lucide-react";
import "./AdventureGame.css";
import outsideImage from "../images/start.jpeg";
import pathwayImage from "../images/pathway.jpg";
import foyerImage from "../images/foyer.jpg";
import libraryImage from "../images/library.jpeg";
import gardenImage from "../images/garden.jpg";
import kitchenImage from "../images/kitchen.jpg";
import outbackImage from "../images/outback.jpg";
import bushesImage from "../images/bushes.webp";
import secretRoomImage from "../images/secret room.webp";
import cellarImage from "../images/cellar.jpeg";
import vaultImage from "../images/vault.avif";
import bearImage from "../images/bear.jpeg";
import goblinImage from "../images/goblin.jpg";
import ratImage from "../images/rat.avif";

// ---------------------------------------------------------------------------
// Game constants
// ---------------------------------------------------------------------------
const VAULT_CODE = "python";
const WEAPONS = { sword: 15 };
const FISTS_DAMAGE = 5;
const HEALING_ITEMS = { potion: 30 };
const PLAYER_MAX_HEALTH = 100;

function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeWorld() {
    return {
        rooms: {
            outside: {
                name: "Outside the Manor",
                description:
                    "You are outside the large Manor. The door is unlocked. \nA path leads away from the house, where you came from.",
                exits: { north: "foyer", south: "pathway" },
                items: [],
                enemy: null
            },
            pathway: {
                name: "The Pathway",
                description:
                    "You are on a pathway leading away from the large Manor. \nWhy are we here again? \nOh right. the Manor. GO BACK",
                exits: { north: "outside" },
                items: [],
                enemy: null
            },
            foyer: {
                name: "The Foyer",
                description:
                    "You are in the foyer. Dust covers the floor. (gross) Doors lead east and west.",
                exits: { south: "outside", east: "library", west: "kitchen" },
                items: ["key"],
                enemy: null
            },
            library: {
                name: "The Library",
                description: "Tall bookshelves surround you. One book seems oddly out of place.",
                exits: { west: "foyer", east: "Garden" },
                items: ["book", "sword"],
                enemy: null
            },
            Garden: {
                name: "The Garden",
                description:
                    "You are in a beautiful Garden. it is peaceful.",
                exits: { west: "library" },
                items: ["potion"],
                enemy: null
            },
            kitchen: {
                name: "The Kitchen",
                description:
                    "You are in an old kitchen. A locked trapdoor is on the floor, and a door leads to the outback.",
                exits: { east: "foyer", outback: "outback", down: "cellar" },
                items: ["lantern"],
                enemy: null
            },
            outback: {
                name: "The Outback",
                description: "You are in the outback. you hear sturring in the bushes.",
                exits: { inside: "kitchen", investigate: "bushes" },
                items: ["potion"],
                enemy: null
            },
            bushes: {
                name: "The Bushes",
                description:
                    "You investigate the bushes and find a.. JESUS CHRIST WHAT IS THAT THING! \nYou really messed up this time!",
                exits: { back: "outback" },
                items: [],
                enemy: {
                    name: "Killer Bear",
                    health: 100,
                    maxHealth: 100,
                    attackPower: 25,
                    intro: "A massive bear with bloodshot eyes and sharp claws charges at you!",
                    deathMessage:
                        "With a final, desperate swing, you land the killing blow. \nThe Killer Bear lets out a earth-shaking roar and collapses onto the ground, \nyou need a new pair of pants after that one.",
                    playerDeathMessage:
                        "The Killer Bear swats you aside like a ragdoll. \nYou are really dumb for trying to fight a bear \nYour bloodline was weak and history will forget you. \nYou have died. Game over. Goodbye."
                }
            },
            "secret room": {
                name: "The Secret Room",
                description:
                    "You found a secret room filled with ancient markings. ooo wonder if that will be relevent. However it's too dark in here to see much.",
                exits: { south: "library" },
                items: [],
                enemy: {
                    name: "goblin",
                    health: 30,
                    maxHealth: 30,
                    attackPower: 8,
                    intro: "A screaming goblin guards the room! \nHe claims we broke into his house!",
                    deathMessage: null,
                    playerDeathMessage: "You know. You probably deserved this. You died."
                }
            },
            cellar: {
                name: "The Cellar",
                description:
                    "The cellar is dark and cold. You can barely make out the corners of the room.",
                exits: { up: "kitchen" },
                items: [],
                enemy: {
                    name: "giant rat",
                    health: 18,
                    maxHealth: 18,
                    attackPower: 5,
                    intro: "A giant rat hisses at you from the shadows!",
                    deathMessage: null,
                    playerDeathMessage: "Really. The rat?"
                }
            },
            vault: {
                name: "The Vault",
                description:
                    "A hidden vault behind the cellar wall. Something shiny rests in the corner.",
                exits: { up: "cellar" },
                items: ["ruby"],
                enemy: null
            }
        },
        flags: {
            secretRoomUnlocked: false,
            treasureRevealed: false,
            vaultCodeFound: false,
            vaultPassageRevealed: false,
            vaultUnlocked: false,
            trapdoorUnlocked: false
        }
    };
}

// ---------------------------------------------------------------------------
// Inventory helper functions
// ---------------------------------------------------------------------------
function hasItem(inventory, item) {
    return inventory[item] && inventory[item] > 0;
}

function addItem(inventory, item) {
    inventory[item] = (inventory[item] || 0) + 1;
}

function removeItem(inventory, item) {
    if (inventory[item]) {
        inventory[item]--;
        if (inventory[item] <= 0) {
            delete inventory[item];
        }
    }
}

function getInventoryArray(inventory) {
    return Object.entries(inventory)
        .filter(([_, count]) => count > 0)
        .map(([item, count]) => (count > 1 ? `${item} x${count}` : item));
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function AdventureGame() {
    const worldRef = useRef(null);
    if (!worldRef.current) worldRef.current = makeWorld();
    const world = worldRef.current;

    const idRef = useRef(0);
    function nextId() {
        idRef.current += 1;
        return idRef.current;
    }

    function pushLine(ctx, text, kind = "normal") {
        const parts = String(text).split("\n");
        for (const part of parts) {
            ctx.lines.push({ id: nextId(), text: part, kind });
        }
    }

    function describeRoom(ctx, roomKey) {
        const room = world.rooms[roomKey];
        pushLine(ctx, room.description, "room");
        if (room.enemy && room.enemy.health > 0) {
            pushLine(ctx, room.enemy.intro, "danger");
            pushLine(
                ctx,
                `(${room.enemy.name} HP: ${room.enemy.health}/${room.enemy.maxHealth})`,
                "danger"
            );
        }
        if (room.items.length) {
            pushLine(ctx, "You see: " + room.items.join(", "), "highlight");
        }
        pushLine(ctx, "Exits: " + Object.keys(room.exits).join(", "), "muted");
    }

    function showHelp(ctx) {
        pushLine(ctx, "Commands:", "system");
        pushLine(ctx, "  go north/east/south/west/up/down", "system");
        pushLine(ctx, "  take item", "system");
        pushLine(ctx, "  drop item", "system");
        pushLine(ctx, "  attack (or fight)", "system");
        pushLine(ctx, "  flee (or run)", "system");
        pushLine(ctx, "  use item", "system");
        pushLine(ctx, "  code XXXX", "system");
        pushLine(ctx, "  inventory", "system");
        pushLine(ctx, "  status", "system");
        pushLine(ctx, "  look", "system");
        pushLine(ctx, "  help", "system");
        pushLine(ctx, "  quit", "system");
    }

    function move(ctx, direction) {
        const room = world.rooms[ctx.currentRoom];
        const enemy = room.enemy;

        if (enemy && enemy.health > 0) {
            pushLine(
                ctx,
                `The ${enemy.name} blocks your way! You must fight or flee first.`,
                "error"
            );
            return;
        }

        if (!(direction in room.exits)) {
            pushLine(ctx, "You cannot go that way.", "error");
            return;
        }

        if (ctx.currentRoom === "kitchen" && direction === "down") {
            if (!world.flags.trapdoorUnlocked) {
                pushLine(ctx, "The trapdoor is locked. Maybe try using the key on it.", "error");
                return;
            }
        }

        ctx.previousRoom = ctx.currentRoom;
        ctx.currentRoom = room.exits[direction];
        describeRoom(ctx, ctx.currentRoom);
    }

    function takeItem(ctx, item) {
        const room = world.rooms[ctx.currentRoom];

        if (room.enemy && room.enemy.health > 0) {
            pushLine(
                ctx,
                `You can't grab anything while the ${room.enemy.name} is attacking you!`,
                "error"
            );
            return;
        }

        if (!room.items.includes(item)) {
            pushLine(ctx, "That item is not here.", "error");
            return;
        }

        room.items = room.items.filter((i) => i !== item);
        addItem(ctx.inventory, item);
        pushLine(ctx, `You picked up the ${item}.`, "success");

        checkWin(ctx);
    }

    function dropItem(ctx, item) {
        if (!hasItem(ctx.inventory, item)) {
            pushLine(ctx, "You do not have that item.", "error");
            return;
        }

        removeItem(ctx.inventory, item);
        world.rooms[ctx.currentRoom].items.push(item);
        pushLine(ctx, `You dropped the ${item}.`, "muted");
    }

    function getPlayerDamage(ctx) {
        let best = FISTS_DAMAGE;
        for (const [weapon, dmg] of Object.entries(WEAPONS)) {
            if (hasItem(ctx.inventory, weapon) && dmg > best) best = dmg;
        }
        const variance = randInt(-2, 3);
        return Math.max(1, best + variance);
    }

    function attack(ctx) {
        const room = world.rooms[ctx.currentRoom];
        const enemy = room.enemy;

        if (!enemy || enemy.health <= 0) {
            pushLine(ctx, "There is nothing here to fight.", "error");
            return;
        }

        const damage = getPlayerDamage(ctx);
        enemy.health -= damage;
        pushLine(ctx, `You attack the ${enemy.name} for ${damage} damage!`, "combat");

        if (enemy.health <= 0) {
            pushLine(
                ctx,
                enemy.deathMessage ? enemy.deathMessage : `You defeated the ${enemy.name}!`,
                "success"
            );
            return;
        }

        const incoming = Math.max(1, enemy.attackPower + randInt(-1, 2));
        ctx.health -= incoming;
        pushLine(ctx, `The ${enemy.name} attacks you for ${incoming} damage!`, "danger");
        pushLine(ctx, `Your health: ${ctx.health}/${PLAYER_MAX_HEALTH}`, "muted");

        checkDeath(ctx, enemy);
    }

    function flee(ctx) {
        const room = world.rooms[ctx.currentRoom];
        const enemy = room.enemy;

        if (!enemy || enemy.health <= 0) {
            pushLine(ctx, "There is nothing to flee from.", "error");
            return;
        }

        if (ctx.previousRoom === null) {
            pushLine(ctx, "There's nowhere to flee to!", "error");
            return;
        }

        pushLine(ctx, `You flee from the ${enemy.name}!`, "combat");
        const hit = Math.max(1, Math.floor(enemy.attackPower / 2));
        ctx.health -= hit;
        pushLine(
            ctx,
            `The ${enemy.name} gets a hit in as you run! You take ${hit} damage.`,
            "danger"
        );
        pushLine(ctx, `Your health: ${ctx.health}/${PLAYER_MAX_HEALTH}`, "muted");

        checkDeath(ctx, enemy);
        if (ctx.running) {
            ctx.currentRoom = ctx.previousRoom;
            describeRoom(ctx, ctx.currentRoom);
        }
    }

    function trySpecialUse(ctx, item) {
        if (item === "key" && ctx.currentRoom === "kitchen") {
            if (world.flags.trapdoorUnlocked) {
                pushLine(ctx, "The trapdoor is already unlocked.", "muted");
            } else {
                world.flags.trapdoorUnlocked = true;
                pushLine(ctx, "You fit the key into the trapdoor lock. It clicks open!", "success");
            }
            return true;
        }

        if (item === "book" && ctx.currentRoom === "library") {
            if (world.flags.secretRoomUnlocked) {
                pushLine(ctx, "You've already unlocked the passage to the north.", "muted");
            } else {
                world.flags.secretRoomUnlocked = true;
                world.rooms.library.exits.north = "secret room";
                pushLine(
                    ctx,
                    "Flipping through the odd book, you trigger a hidden mechanism.",
                    "success"
                );
                pushLine(ctx, "A passage opens to the north!", "success");
            }
            return true;
        }

        if (item === "lantern" && ctx.currentRoom === "secret room") {
            if (world.flags.treasureRevealed) {
                pushLine(ctx, "The lantern light already revealed everything in here.", "muted");
            } else {
                world.flags.treasureRevealed = true;
                world.flags.vaultCodeFound = true;
                world.rooms["secret room"].items.push("treasure");
                pushLine(
                    ctx,
                    "You hold up the lantern. Its light glints off something in the corner - treasure!",
                    "success"
                );
                pushLine(
                    ctx,
                    `The ancient markings on the wall resolve into a single word: "${VAULT_CODE}"`,
                    "highlight"
                );
                pushLine(ctx, "You should remember that.", "muted");
            }
            return true;
        }

        if (item === "lantern" && ctx.currentRoom === "cellar") {
            if (world.flags.vaultPassageRevealed) {
                pushLine(ctx, "The lantern light already revealed the hidden door.", "muted");
            } else {
                world.flags.vaultPassageRevealed = true;
                pushLine(
                    ctx,
                    "The lantern light reveals a hidden door set into the wall, sealed with a keypad.",
                    "success"
                );
                pushLine(ctx, "It looks like it needs a code. (try: code XXXX)", "muted");
            }
            return true;
        }

        return false;
    }

    function useItem(ctx, item) {
        if (!hasItem(ctx.inventory, item)) {
            pushLine(ctx, "You do not have that item.", "error");
            return;
        }

        if (trySpecialUse(ctx, item)) return;

        if (item in HEALING_ITEMS) {
            const heal = HEALING_ITEMS[item];
            ctx.health = Math.min(PLAYER_MAX_HEALTH, ctx.health + heal);
            removeItem(ctx.inventory, item);
            pushLine(ctx, `You use the ${item} and restore ${heal} health.`, "success");
            pushLine(ctx, `Health: ${ctx.health}/${PLAYER_MAX_HEALTH}`, "muted");
        } else {
            pushLine(ctx, `You can't use the ${item} right now.`, "error");
        }
    }

    function enterCode(ctx, code) {
        if (ctx.currentRoom !== "cellar") {
            pushLine(ctx, "There is no keypad here.", "error");
            return;
        }

        if (!world.flags.vaultPassageRevealed) {
            pushLine(ctx, "You don't see anything to enter a code into here.", "error");
            return;
        }

        if (world.flags.vaultUnlocked) {
            pushLine(ctx, "The vault door is already open.", "muted");
            return;
        }

        if (code === VAULT_CODE) {
            world.flags.vaultUnlocked = true;
            world.rooms.cellar.exits.down = "vault";
            pushLine(
                ctx,
                "The keypad beeps green. The hidden door slides open, revealing a passage down!",
                "success"
            );
        } else {
            pushLine(ctx, "The keypad flashes red. Incorrect code.", "error");
        }
    }

    function checkDeath(ctx, enemy) {
        if (ctx.health <= 0) {
            if (enemy && enemy.playerDeathMessage) {
                pushLine(ctx, enemy.playerDeathMessage, "danger");
            } else {
                pushLine(ctx, "You have died. Game over.", "danger");
            }
            ctx.running = false;
        }
    }

    function checkWin(ctx) {
        if (hasItem(ctx.inventory, "treasure") && hasItem(ctx.inventory, "ruby")) {
            pushLine(ctx, "You collected the treasure and the ruby!", "success");
            pushLine(ctx, "You win!", "success");
            ctx.running = false;
        }
    }

    function handleCommand(ctx, raw) {
        const command = raw.trim();
        if (command === "") {
            pushLine(ctx, "Please enter a command.", "error");
            return;
        }

        const words = command.toLowerCase().split(/\s+/);
        const verb = words[0];

        if (verb === "go") {
            if (words.length < 2) pushLine(ctx, "Go where?", "error");
            else move(ctx, words[1]);
        } else if (verb === "take") {
            if (words.length < 2) pushLine(ctx, "Take what?", "error");
            else takeItem(ctx, words.slice(1).join(" "));
        } else if (verb === "drop") {
            if (words.length < 2) pushLine(ctx, "Drop what?", "error");
            else dropItem(ctx, words.slice(1).join(" "));
        } else if (verb === "attack" || verb === "fight") {
            attack(ctx);
        } else if (verb === "flee" || verb === "run") {
            flee(ctx);
        } else if (verb === "use") {
            if (words.length < 2) pushLine(ctx, "Use what?", "error");
            else useItem(ctx, words.slice(1).join(" "));
        } else if (verb === "code") {
            if (words.length < 2) pushLine(ctx, "Enter what code?", "error");
            else enterCode(ctx, words[1]);
        } else if (verb === "inventory") {
            const items = getInventoryArray(ctx.inventory);
            pushLine(
                ctx,
                items.length ? "Inventory: " + items.join(", ") : "Your inventory is empty.",
                "muted"
            );
        } else if (verb === "status") {
            pushLine(ctx, `Health: ${ctx.health}/${PLAYER_MAX_HEALTH}`, "muted");
        } else if (verb === "look") {
            describeRoom(ctx, ctx.currentRoom);
        } else if (verb === "help") {
            showHelp(ctx);
        } else if (verb === "quit") {
            pushLine(ctx, "Thanks for playing!", "system");
            ctx.running = false;
        } else {
            pushLine(ctx, "I do not understand that command.", "error");
        }
    }

    function buildInitialState() {
        const ctx = {
            currentRoom: "outside",
            previousRoom: null,
            inventory: {},
            health: PLAYER_MAX_HEALTH,
            running: true,
            lines: []
        };
        pushLine(ctx, "Welcome to The Adventure Game!", "system");
        pushLine(ctx, "Type 'help' to see commands.", "system");
        describeRoom(ctx, ctx.currentRoom);
        return {
            currentRoom: ctx.currentRoom,
            previousRoom: ctx.previousRoom,
            inventory: ctx.inventory,
            health: ctx.health,
            running: ctx.running,
            log: ctx.lines
        };
    }

    const [state, setState] = useState(() => buildInitialState());
    const [inputValue, setInputValue] = useState("");
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(null);

    const logEndRef = useRef(null);
    const inputRef = useRef(null);

    const roomImages = {
        outside: outsideImage,
        pathway: pathwayImage,
        foyer: foyerImage,
        library: libraryImage,
        Garden: gardenImage,
        kitchen: kitchenImage,
        outback: outbackImage,
        bushes: bushesImage,
        "secret room": secretRoomImage,
        cellar: cellarImage,
        vault: vaultImage
    };

    const enemyImages = {
        "Killer Bear": bearImage,
        goblin: goblinImage,
        "giant rat": ratImage
    };

    useEffect(() => {
        if (logEndRef.current) {
            logEndRef.current.scrollIntoView({ block: "end" });
        }
    }, [state.log]);

    function runCommand(raw) {
        const ctx = {
            currentRoom: state.currentRoom,
            previousRoom: state.previousRoom,
            inventory: { ...state.inventory },
            health: state.health,
            running: state.running,
            lines: []
        };

        pushLine(ctx, `> ${raw}`, "prompt");
        handleCommand(ctx, raw);

        setState((s) => ({
            ...s,
            currentRoom: ctx.currentRoom,
            previousRoom: ctx.previousRoom,
            inventory: ctx.inventory,
            health: ctx.health,
            running: ctx.running,
            log: [...s.log, ...ctx.lines]
        }));
    }

    function handleSubmit(e) {
        e.preventDefault();
        const raw = inputValue;
        if (!raw.trim()) return;
        if (!state.running) return;
        runCommand(raw);
        setHistory((h) => [...h, raw]);
        setHistoryIndex(null);
        setInputValue("");
    }

    function handleKeyDown(e) {
        if (e.key === "ArrowUp") {
            e.preventDefault();
            if (history.length === 0) return;
            const nextIndex =
                historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
            setHistoryIndex(nextIndex);
            setInputValue(history[nextIndex]);
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (historyIndex === null) return;
            const nextIndex = historyIndex + 1;
            if (nextIndex >= history.length) {
                setHistoryIndex(null);
                setInputValue("");
            } else {
                setHistoryIndex(nextIndex);
                setInputValue(history[nextIndex]);
            }
        }
    }

    function resetGame() {
        worldRef.current = makeWorld();
        idRef.current = 0;
        setState(buildInitialState());
        setInputValue("");
        setHistory([]);
        setHistoryIndex(null);
    }

    const room = world.rooms[state.currentRoom];
    const roomLabel = room.name;
    const currentImage = roomImages[state.currentRoom] ?? null;
    const healthPct = Math.max(0, Math.min(100, (state.health / PLAYER_MAX_HEALTH) * 100));
    const healthTone = healthPct > 60 ? "good" : healthPct > 30 ? "warn" : "danger";
    const enemyAlive = room.enemy && room.enemy.health > 0;

    return (
        <div className="am-root">
            <div className="am-stage">
                {currentImage ? (
                    <img
                        className={`am-stage-image${state.currentRoom === "bushes" ? " fit-contain" : ""}`}
                        src={currentImage}
                        alt={roomLabel}
                    />
                ) : (
                    <div className="am-stage-empty">
                        <small>No image is available for {roomLabel}.</small>
                    </div>
                )}

                {enemyAlive && enemyImages[room.enemy.name] && (
                    <img
                        className="am-enemy-image"
                        src={enemyImages[room.enemy.name]}
                        alt={room.enemy.name}
                    />
                )}

                <div className="am-vignette" />
                <div className="am-corner am-corner-tl" />
                <div className="am-corner am-corner-tr" />
                <div className="am-corner am-corner-bl" />
                <div className="am-corner am-corner-br" />

                <div className="am-hud-top">
                    <div className="am-location">
                        <span className="am-location-eyebrow">Current location</span>
                        <span className="am-location-name">{roomLabel}</span>
                    </div>
                </div>

                {enemyAlive && (
                    <div className="am-enemy-banner">
                        <Skull size={13} />
                        {room.enemy.name} · {room.enemy.health}/{room.enemy.maxHealth} HP
                    </div>
                )}

                {Object.keys(state.inventory).length > 0 && (
                    <div className="am-inventory-strip">
                        {getInventoryArray(state.inventory).map((display) => (
                            <span className="am-chip" key={display}>
                                <Backpack size={11} />
                                {display}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div className="am-console">
                <div className="am-health-row">
                    <span className="am-health-label">
                        <Heart size={13} />
                        Health
                    </span>
                    <div className="am-health-track">
                        <div
                            className={`am-health-fill ${healthTone}`}
                            style={{ width: `${healthPct}%` }}
                        />
                    </div>
                    <span className="am-health-value">
                        {Math.max(0, state.health)}/{PLAYER_MAX_HEALTH}
                    </span>
                    <button className="am-reset-btn" onClick={resetGame}>
                        <RotateCcw size={11} />
                        Restart
                    </button>
                </div>

                <div className="am-log">
                    {state.log.map((line) => (
                        <div className={`am-log-line ${line.kind}`} key={line.id}>
                            {line.text}
                        </div>
                    ))}
                    <div ref={logEndRef} />
                </div>

                {state.running ? (
                    <form className="am-input-row" onSubmit={handleSubmit}>
                        <span className="am-prompt-glyph">{">"}</span>
                        <input
                            ref={inputRef}
                            className="am-input"
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="type a command… (try 'help')"
                            autoFocus
                            spellCheck={false}
                            autoComplete="off"
                        />
                    </form>
                ) : (
                    <div className="am-input-row ended">
                        <span className="am-ended-msg">
                            <Sparkles size={13} />
                            The tale has ended.
                        </span>
                        <button className="am-reset-btn" onClick={resetGame}>
                            <RotateCcw size={11} />
                            Play again
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
