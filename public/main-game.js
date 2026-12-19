let canvas = document.getElementById("canvas");
let ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - document.querySelector("header").offsetHeight - document.querySelector("footer").offsetHeight;
}
// TODO: Refactor so you have classes, OR objects via separate scripts.
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let pl = planck;

let world = new pl.World({
    gravity: pl.Vec2(0, -10)
});

let timeStep = 1 / 60;
let velocityIterations = 8;
let positionIterations = 3;

let scale = 30;

let levels = [];
let currentLevel = 0;
let score = 0;
let birdsRemaining = 3;
let isLevelComplete = false;
let pigs = [];
let boxes = [];
let bird;
let birdLaunched = false;


const EDITOR_HEIGHT = 600; 

const levelIds = ["2", "prueba4"];

async function loadLevels(){

    for (const id of levelIds) {
        try {
            const res = await fetch('/level/' + id);
            if (res.ok) {
                levels.push(await res.json());
            }

        } catch (err) {
            alert("Could not load level" + id);
        }
    }


} // TODO: This function should read the jsons saved by the editor assignment.
    

function editorToWorld(x, y, width, height) {
    return {
        x: (x + width / 2) / scale,
        y: (EDITOR_HEIGHT - (y + height / 2)) / scale,
        width: width / scale,
        height: height / scale
    };
}



    // levels = [
    //     {
    //         pigs: [{ x: 2, y: 1 }],
    //         boxes: [
    //             { x: 15, y: 1, width: 1, height: 2 },
    //             { x: 17, y: 1, width: 1, height: 2 },
    //             { x: 16, y: 3, width: 3, height: 0.5 }
    //         ]
    //     },
    //     {
    //         pigs: [{ x: 22, y: 1 }, { x: 24, y: 1 }],
    //         boxes: [
    //             { x: 20, y: 1, width: 1, height: 2 },
    //             { x: 22, y: 1, width: 1, height: 2 },
    //             { x: 24, y: 1, width: 1, height: 2 },
    //             { x: 21, y: 3, width: 3, height: 0.5 },
    //             { x: 23, y: 3, width: 3, height: 0.5 }
    //         ]
    //     }
    // ];


let ground = world.createBody();
ground.createFixture(pl.Edge(pl.Vec2(-50, 0), pl.Vec2(50, 0)), {
    friction: 0.6
});

// TODO: Functions to create the other shapes!
function createBox(x, y, width, height, dynamic) {
    let bodyDef = {
        position: pl.Vec2(x, y)
    };
    if (dynamic) {
        bodyDef.type = "dynamic";
    }
    let body = world.createBody(bodyDef);
    body.createFixture(pl.Box(width / 2, height / 2), {
        density: 1.0,
        friction: 0.5,
        restitution: 0.1
    });
    return body;
}

function createPig(x, y) {
    let pigRadius = 0.3;
    let pig = world.createDynamicBody(pl.Vec2(x, y));
    pig.createFixture(pl.Circle(pigRadius), {
        density: 0.5,
        friction: 0.5,
        restitution: 0.3,
        userData: 'pig'
    });
    pig.isPig = true;
    return pig;
}

function createExplosive(x, y) {
    let crate = createBox(x, y, 0.6, 0.6, true);
    crate.isExplosive = true;
    return crate;
}

function explote(center) {
    let blastRadius = 4;
    for (let b = world.getBodyList(); b; b = b.getNext()) {
        if (!b.isDynamic()) {
            continue;
        }
        let direction = pl.Vec2.sub(b.getPosition(), center);
        let distance = direction.length();
        if (distance > 0 && distance < blastRadius) {
            direction.normalize();
            b.applyLinearImpulse(direction.mul(2), b.getWorldCenter(), true);
            if (b.isPig) {
                b.isDestroyed = true;
            }
        }
    }
}
function initLevel(levelIndex) {

    for (let b = world.getBodyList(); b; b = b.getNext()) {
        if (b !== ground) {
            world.destroyBody(b);
        }
    }


    pigs = [];
    boxes = [];
    isLevelComplete = false;
    birdLaunched = false;
    birdsRemaining = 3;

    let level = levels[levelIndex];
    level.forEach(function (element) {
        if (element.type == "block") {
            let newLevelParameters = editorToWorld(element.x, element.y, element.width, element.height);
            boxes.push(createBox(newLevelParameters.x, newLevelParameters.y, newLevelParameters.width, newLevelParameters.height, false));
        } else if (element.type == "wall") {
            let newLevelParameters = editorToWorld(element.x, element.y, element.width, element.height);
            boxes.push(createBox(newLevelParameters.x, newLevelParameters.y, newLevelParameters.width, newLevelParameters.height, true));
        } else if (element.type == "ceiling") {
            let newLevelParameters = editorToWorld(element.x, element.y, element.width, element.height);
            boxes.push(createBox(newLevelParameters.x, newLevelParameters.y, newLevelParameters.width, newLevelParameters.height, true));
        }
        else if (element.type == "enemy") {
            let newLevelparameters = editorToWorld(element.x, element.y, (element.radius * 2), (element.radius * 2));
            pigs.push(createPig(newLevelparameters.x, newLevelparameters.y));
            boxes.push(createExplosive(newLevelparameters.x - 1, newLevelparameters.y));
        }
        else if (element.type == "catapult") {
            let newLevelparameters = editorToWorld(element.x, element.y, 0, 0);
            birdStartPos = pl.Vec2(newLevelparameters.x, newLevelparameters.y);
        }
    })
    // TODO: logic to add the other shapes
    createBird();
}

let birdRadius = 0.5;
let birdStartPos = pl.Vec2(5, 5);
function createBird() {
    bird = world.createDynamicBody(birdStartPos);
    bird.createFixture(pl.Circle(birdRadius), {
        density: 1.5,
        friction: 0.5,
        restitution: 0.5
    })
}

let isMouseDown = false;
let mousePos = pl.Vec2(0, 0);
let launchVector = pl.Vec2(0, 0);

canvas.addEventListener('mousedown', function (e) {
    console.log("mouse pressed");
    if (birdsRemaining > 0 && !birdLaunched) {
        let rect = canvas.getBoundingClientRect();
        let mouseX = (e.clientX - rect.left) / scale;
        let mouseY = (canvas.height - (e.clientY - rect.top)) / scale;
        let birdPos = bird.getPosition();
        let dist = pl.Vec2.distance(birdPos, pl.Vec2(mouseX, mouseY));
        if (dist < birdRadius) {
            isMouseDown = true;
        }
    }
});

canvas.addEventListener('mousemove', function (e) {
    if (isMouseDown) {
        console.log("moving?");
        let rect = canvas.getBoundingClientRect();
        let mouseX = (e.clientX - rect.left) / scale;
        let mouseY = (canvas.height - (e.clientY - rect.top)) / scale;
        mousePos = pl.Vec2(mouseX, mouseY);
        launchVector = pl.Vec2.sub(bird.getPosition(), mousePos);
    }
});

canvas.addEventListener('mouseup', function (e) {
    if (isMouseDown) {
        isMouseDown = false;
        bird.setLinearVelocity(pl.Vec2(0, 0));
        bird.setAngularVelocity(0);
        bird.applyLinearImpulse(launchVector.mul(5), bird.getWorldCenter(), true);
        birdLaunched = true;
        birdsRemaining--;
    }
});

function update() {
    world.step(timeStep, velocityIterations, positionIterations);

    pigs = pigs.filter(function (pig) {
        if (pig.isDestroyed) {
            world.destroyBody(pig);
            score += 100;
            return false;
        }
        return true;
    });

    boxes = boxes.filter(function (box) {
        if (box.isExploded) {
            explode(box.getPosition());
            world.destroyBody(box);
            return false;
        }
        return true;
    })

    if (pigs.length === 0 && !isLevelComplete) {
        isLevelComplete = true;
        setTimeout(function () {
            alert("Level Complete");
            currentLevel++;
            if (currentLevel < level.length) {
                initLevel(currentLevel);
            } else {
                alert("You finished the level");
            }
        }, 500);
    }

    if (birdLaunched) {
        let birdPos = bird.getPosition();
        if (birdPos.x > 50 || birdPos.y < -10 || (bird.getLinearVelocity().length() < 0.1 && !isMouseDown)) {
            if (birdsRemaining > 0) {
                createBird();
                birdLaunched = false;
            } else if (!isLevelComplete) {
                birdLaunched = false;
                setTimeout(function () {
                    alert("Game Over");
                    initLevel(currentLevel);
                }, 500);

            }
        }
    }

    // TODO: Add explosive logic :).
}

world.on('post-solve', function (contact, impulse) {
    if (!impulse) {
        return;
    }
    let fixtureA = contact.getFixtureA();
    let fixtureB = contact.getFixtureB();
    let bodyA = fixtureA.getBody();
    let bodyB = fixtureB.getBody();

    function isGround(body) {
        return body === ground;
    }

    if (bodyA.isPig || bodyB.isPig) {
        let pigBody = bodyA.isPig ? bodyA : bodyB;
        let otherBody = bodyA.isPig ? bodyB : bodyA;

        if (isGround(otherBody)) return;

        let normalImpulse = impulse.normalImpulses[0];

        if (normalImpulse > 1.0) {
            pigBody.isDestroyed = true;
        }
    }

    if ((bodyA.isExplosive || bodyB.isExplosive) && impulse.normalImpulses[0] > 2, 0) {
        let crate = bodyA.isExplosive ? bodyA : bodyB;
        crate.isExplosive = true;
    }
    // TODO: Add explosive logic :).
});

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.strokeStyle = '#004d40';
    ctx.lineWidth = 2;
    ctx.stroke();

    boxes.forEach(function (box) {
        let position = box.getPosition();
        let angle = box.getAngle();
        let shape = box.getFixtureList().getShape();
        let vertices = shape.m_vertices;

        ctx.save();
        ctx.translate(position.x * scale, canvas.height - position.y * scale);
        ctx.rotate(-angle);
        ctx.beginPath();
        ctx.moveTo(vertices[0].x * scale, -vertices[0].y * scale);
        for (let i = 1; i < vertices.length; i++) {
            ctx.lineTo(vertices[i].x * scale, -vertices[i].y * scale);
        }
        ctx.closePath();
        ctx.fillStyle = box.isExplosive ? "#e53935" : "#795548" ;
        ctx.fill();
        ctx.restore();
    });

    pigs.forEach(function (pig) {
        let pigPos = pig.getPosition();
        ctx.beginPath();
        ctx.arc(pigPos.x * scale, canvas.height - pigPos.y * scale, 0.3 * scale, 0, 2 * Math.PI);
        ctx.fillStyle = "#8bc34a";
        ctx.fill();
    });

    if (bird) {
        let birdPos = bird.getPosition();
        ctx.beginPath();
        ctx.arc(birdPos.x * scale, canvas.height - birdPos.y * scale, birdRadius * scale, 0, 2 * Math.PI);
        ctx.fillStyle = "#f44336";
        ctx.fill();
    }

    if (isMouseDown) {
        let birdPos = bird.getPosition();
        ctx.beginPath();
        ctx.moveTo(birdPos.x * scale, canvas.height - birdPos.y * scale);
        ctx.lineTo(mousePos.x * scale, canvas.height - mousePos.y * scale);
        ctx.strokeStyle = '#9e9e9e';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    ctx.fillStyle = "#004d40";
    ctx.font = "20px Arial";
    ctx.fillText("Level: " + (currentLevel + 1), 20, 30);
    ctx.fillText("Birds left: " + birdsRemaining, 20, 60);
    ctx.fillText("Score: " + score, 20, 90);

    // TODO: Add UI! Simple stuff, birds left, score, level number...
}

async function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

loadLevels().then(() => {
    initLevel(currentLevel);
    loop();

});

// TODO: Beautify the game and the website. Make it look cute (maybe images, maybe better looking pigs). Cute colors, header and footer.