document.addEventListener("DOMContentLoaded", () => {
    let blockCounter = 0;
    let wallCounter = 0;
    let ceilingCounter = 0;
    let enemyCounter = 0;
    let catapultCounter = 0;
    const editor = document.getElementById('editor');
    const levelIdInput = document.getElementById('level-id');
    const loadIdInput = document.getElementById('load-id');

    function px(value) {
        return typeof value === 'number' ? `${value}px` : value; //if its a number we stringyfied, if its not a number we pass it as it is
    }

    function makeDraggable(el, container, onStop) {
        el.style.touchAction = 'none';
        el.addEventListener("pointerdown", (event) => {
            if (event.button != 0) return;

            event.preventDefault(); //prevents the default behavior of an event, such as a dropdown in a right click.

            const startX = event.clientX; //The x value of the click 
            const startY = event.clientY; //The y value of the click
            const startLeft = el.offsetLeft; // The left of the element, en este caso es el id=editor que esta en html
            const startTop = el.offsetTop; //The top of the element, en este caso es lo mismo que arriba

            const maxLeft = container.clientWidth - el.offsetWidth;
            const maxTop = container.clientHeight - el.offsetHeight;

            el.setPointerCapture(event.pointerId);

            function onMove(event) {
                const left = Math.min(Math.max(0, startLeft + event.clientX - startX), maxLeft); //Que putas es esto, no entiendo una monda. Estudialo, little big planet
                const top = Math.min(Math.max(0, startTop + event.clientY - startY), maxTop); //Recuerda que esto es un event listener, esto significa que estas esperando a ->
                //que haga click, cuando eso pasa ya el startX ya se guardo, cuando eso pasa despues esta el eventlistener de onMove, lo que significa que el event.clientX es diferente.
                el.style.left = `${left}px`;
                el.style.top = `${top}px`;
            }


            function onUp(event) {
                el.releasePointerCapture(event.pointerId);
                el.removeEventListener("pointermove", onMove);
                el.removeEventListener("pointerup", onUp);
                el.removeEventListener("pointercancel", onUp);
            }
            el.addEventListener("pointermove", onMove);
            el.addEventListener("pointerup", onUp);
            el.addEventListener("pointercancel", onUp);


        })
    }

    function createBlock(id, x, y) {
        const block = document.createElement("div");
        block.className = "block";
        block.id = id;
        block.style.top = px(x);
        block.style.left = px(y);
        editor.appendChild(block);
        return block;
    }
    function createWall(id, x, y) {
        const wall = document.createElement("div");
        wall.className = "wall";
        wall.id = id;
        wall.style.top = px(x);
        wall.style.left = px(y);
        editor.appendChild(wall);
        return wall;
    }
    function createCeiling(id, x, y) {
        const ceiling = document.createElement("div");
        ceiling.className = "ceiling";
        ceiling.id = id;
        ceiling.style.top = px(x);
        ceiling.style.left = px(y);
        editor.appendChild(ceiling);
        return ceiling;
    }
    function createEnemy(id, x, y) {
        const enemy = document.createElement("div");
        enemy.className = "enemy";
        enemy.id = id;
        enemy.style.top = px(x);
        enemy.style.left = px(y);
        editor.appendChild(enemy);
        return enemy;
    }
    function createCatapult(id, x, y) {
        const catapult = document.createElement("div");
        catapult.className = "catapult";
        catapult.id = id;
        catapult.style.top = px(x);
        catapult.style.left = px(y);
        editor.appendChild(catapult);
        return catapult;
    }

  

    document.getElementById("add-block").addEventListener("click", () => {
        const blockId = `block-${blockCounter++}`;
        const block = createBlock(blockId, "10px", "10px");
        makeDraggable(block, editor, (event) => { });

        block.addEventListener("click", (event) => {
            event.stopPropagation(); //Stop the click from doing more than one thing (aside the default behaviour).
        });

        block.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm("Delete this block?")) {
                block.remove();
            }
        })
    });


    document.getElementById("add-wall").addEventListener("click", () => {
        const wallId = `wall-${wallCounter++}`;
        const wall = createWall(wallId, "100px", "10px");
        makeDraggable(wall, editor, (event) => { });

        wall.addEventListener("click", (event) => {
            event.stopPropagation(); 
        });

        wall.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm("Delete this wall?")) {
                wall.remove();
            }
        })
    });

    document.getElementById("add-ceiling").addEventListener("click", () => {
        const ceilingId = `ceiling-${ceilingCounter++}`;
        const ceiling = createCeiling(ceilingId, "100px", "10px");
        makeDraggable(ceiling, editor, (event) => { });

        ceiling.addEventListener("click", (event) => {
            event.stopPropagation(); 
        });

        ceiling.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm("Delete this ceiling?")) {
                ceiling.remove();
            }
        })
    });
    document.getElementById("add-enemy").addEventListener("click", () => {
        const enemyId = `enemy-${enemyCounter++}`;
        const enemy = createEnemy(enemyId, "100px", "10px");
        makeDraggable(enemy, editor, (event) => { });

        enemy.addEventListener("click", (event) => {
            event.stopPropagation(); 
        });

        enemy.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm("Delete this enemy?")) {
                enemy.remove();
            }
        })
    });
    document.getElementById("add-catapult").addEventListener("click", () => {
        if (catapultCounter === 0) {
            const catapultId = `catapult-${catapultCounter++}`;
            const catapult = createCatapult(catapultId, "100px", "10px");
            makeDraggable(catapult, editor, (event) => { });
            catapult.addEventListener("click", (event) => {
                event.stopPropagation();
            });

            catapult.addEventListener("contextmenu", (e) => {
                e.preventDefault();
                if (confirm("Delete this catapult?")) {
                    catapult.remove();
                    catapultCounter--;
                }
            })
        } else {
            alert("There can only be one Catapult")
        }

    });

    

    document.getElementById("save-level").addEventListener("click", async () => { //Promises
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Please enter a Level ID to save. ");
            return;
        }
        const levelData = Array.from(document.querySelectorAll(".block, .wall, .ceiling, .enemy, .catapult"), (b) => { //You get any type of selector such as an id, class or whatever but you have to specified
            const { width, height } = contentSize(b);
            if (b.classList.contains("block")) {
                return {
                    id: b.id,
                    x: b.offsetLeft,
                    y: b.offsetTop,
                    width,
                    height,
                    type: "block"
                };
            } else if (b.classList.contains("wall")) {
                return {
                    id: b.id,
                    x: b.offsetLeft,
                    y: b.offsetTop,
                    width,
                    height,
                    type: "wall"
                };
            } else if (b.classList.contains("ceiling")) {
                return {
                    id: b.id,
                    x: b.offsetLeft,
                    y: b.offsetTop,
                    angle: 0,
                    width,
                    height,
                    type: "ceiling"
                };
            } else if (b.classList.contains("enemy")) {
                return {
                    id: b.id,
                    x: b.offsetLeft,
                    y: b.offsetTop,
                    radius : width/2,
                    type: "enemy"
                };
            } else if (b.classList.contains("catapult")) {
                return {
                    id: b.id,
                    x: b.offsetLeft,
                    y: b.offsetTop,
                    type: "catapult"
                };
            }
        });

        if (levelData.length == 0) {
            alert("The level is empty. C'mon bro, what are you doing?")
            return;
        }

        try {
            const res = await fetch('/level/' + encodeURIComponent(levelId), { //encodeURIComponent hace que encoding este bien hecho syntaxwise
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(levelData) //Esto es lo opuesto de res.JSON() que convierte el json en algo en lo que javascript si puede hacer acciones
            })

            const text = await res.text();
            if (!res.ok) {
                alert("Error saving level: " + text);
                return;
            }

            alert(text);
        } catch (err) {
            alert("Error saving level: " + err.message);
        }
        // TODO: Do what Xiao said. Return data from server, not just message.
    });

    document.getElementById("load-level").addEventListener("click", async () => {
        const loadId = loadIdInput.value;

        if (!loadId) {
            alert("This level id doesn't exist");
            return;
        }

        try {
            const res = await fetch('/level/' + encodeURIComponent(loadId))

            if (res.ok) {
                const json = await res.json();
                editor.innerHTML = "";
                catapultCounter = 0;
                json.forEach((item) => {
                    const el = CreateDecider(item);
                    setupElement(el, item.type);
                    if (item.type === "catapult") {
                        catapultCounter++;
                    }
                });

            } else {
                const text = await res.text();
                alert("Error loading level: " + text);
            }
            
        } catch (err) {
            alert("Error loading level: " + err.message);
        }
    })

    function CreateDecider(item) {
        if (item.type === "block") {
            let block = createBlock(item.id, item.y, item.x);
            return block;
        }
        else if (item.type === "wall") {
            let wall = createWall(item.id, item.y, item.x);
            return wall;
        }
        else if (item.type === "ceiling") {
            let ceiling = createCeiling(item.id, item.y, item.x);
            return ceiling;
        }
        else if (item.type === "enemy") {
            let enemy = createEnemy(item.id, item.y, item.x);
            return enemy;
        }
        else if (item.type === "catapult"){
            let catapult = createCatapult(item.id, item.y, item.x);
            return catapult;
        }
    }

    function setupElement(el, name) {
        makeDraggable(el, editor, (event) => { });

        el.addEventListener("click", (event) => {
            event.stopPropagation();
        });

        el.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            if (confirm(`Delete this ${name}?`)) {
                el.remove();
                if (name === "catapult") {
                    catapultCounter--;
                }
            }
        });
    }
    function contentSize(el) {
        const cs = getComputedStyle(el); //This gives us the current style of the element in the dome
        return {
            width: el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), //This parse/convert something in to a float and we substract it by the element width
            height: el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
        };
    }
});