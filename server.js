const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs"); //this is the file system.

const app = express();
const port = 3000;

const cors = require("cors");
const path = require("path");

app.use(bodyParser.json());
app.use(express.static("public")); //This is enabaling express to serve public parts, such as the public folder.
app.use(cors());

let levels = {};



try {
    fs.mkdirSync('levels', { recursive: true });
    console.log("levels folder created");
} catch (e) {
    console.error('Error, the folder wasnt created', e);
}


let regex = /^[a-z0-9_-]{1,15}$/;


    app.get("/level/:id", (req, res) => {
        if (!regex.test(req.params.id)) {
            console.error("Error, this id is not using a valid syntax");
            return res.status(400).send("Invalid syntax");
        }
        const levelId = req.params.id;
        const filePath = path.join(__dirname, "levels", `${levelId}.json`); //This access the levels folder.
        fs.readFile(filePath, "utf-8", (err, data) => {
            
            if (err) {
                console.error("Error reading level data", err);
                return res.status(404).send("Level not found");
            }
            res.send(data);
        });
    });

    app.post("/level/:id", (req, res) => {
        if (!regex.test(req.params.id)) {
            console.error("Error, this id is not using a valid syntax");
            return res.status(400).send("Invalid syntax");
        }
        const levelId = req.params.id;
        const filePath = path.join(__dirname, "levels", `${levelId}.json`);
        const levelData = req.body;

        fs.writeFile(filePath, JSON.stringify(levelData), (err) => {
            if (err) {
                console.error("Error saving level data", err);
                return res.status(500).send("Server Error");
            }
            res.send("Level saved succesfully");
        });
    });



    app.listen(port, () => {
        console.log(`Server is running at http://localhost:${port}`);
    });