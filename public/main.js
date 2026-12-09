document.addEventListener("DOMContentLoaded", () => {
    let blockCounter = 0;
    const editor = document.getElementById('editor');
    const levelIdInput = document.getElementById('level-id');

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

    //TODO : Add Columns
    //TODO : Ceiling(Triangles)
    //TODO : Pigs (circle or something)
    //TODO : Explosives (maybe)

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

    document.getElementById("save-level").addEventListener("click", async () => { //Promises
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Please enter a Level ID to save. ");
            return;
        }
        const levelData = Array.from(document.querySelectorAll(".block"), (b) => { //You get any type of selector such as an id, class or whatever but you have to specified
            const { width, height } = contentSize(b);
            return {
                id: b.id,
                x: b.offsetLeft,
                y: b.offsetTop,
                width,
                height,
                type: "block"
            };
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

    function contentSize(el) {
        const cs = getComputedStyle(el); //This gives us the current style of the element in the dome
        return {
            width: el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), //This parse/convert something in to a float and we substract it by the element width
            height: el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
        };
    }
});