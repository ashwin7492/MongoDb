const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Chat = require("./models/chat.js");
const methodOverride = require("method-override");
const ExpressError = require("./ExpressError");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));


main()
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.log("Error connecting to MongoDB:", err));

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/whatsapp");

}

// Index route
app.get("/chats", async (req, res) => {

    try {
        let chats = await Chat.find({});
        // console.log(chats);
        res.render("index.ejs", { chats });
    } catch (err) {
        console.log(err);
        res.send("error occurred");
    }
})

// new chats 

app.get("/chats/new", (req, res) => {
    res.render("new.ejs");
});

app.post("/chats", async (req, res) => {
    try {
        let { from, to, mssg } = req.body;
        let chat = new Chat({ from, to, mssg });
        await chat.save();
        res.redirect("/chats");
    } catch (err) {
        console.error(err);
        res.send("Error occurred while saving chat");
    }
});

// asyncWrap function

function asyncWrap(fn) {
    return function (req, res, next) {
        fn(req, res, next).catch((err) => next(err));
    }
} // we can use function asyncwrap also to catch async errors instead of try catch

app.get("/chats/:id", asyncWrap(async (req, res, next) => {
    let { id } = req.params;
    let chat = await Chat.findById(id);
    if (!chat) {
        next(new ExpressError(404, "Chat not found"));
    }
    res.render("edit.ejs", { chat });
}));

// NEW - show route // for error handling in asynchronous errors

// app.get("/chats/:id", async (req, res, next) => {
//     try {
//         let { id } = req.params;
//         let chat = await Chat.findById(id);
//         if (!chat) {
//             next(new ExpressError(404, "Chat not found"));
//         }
//         res.render("edit.ejs", { chat });
//     } catch (err) {
//         next(err);
//     }
// });

// Edit chats

app.get("/chats/:id/edit", async (req, res) => {
    let { id } = req.params;
    let chat = await Chat.findById(id);
    res.render("edit.ejs", { chat });
});

// Update chats

app.patch("/chats/:id", async (req, res) => {
    try {
        let { id } = req.params;
        let { mssg } = req.body;
        await Chat.findByIdAndUpdate(id, { mssg }, { new: true, runValidators: true });
        res.redirect("/chats");
    } catch (err) {
        console.error(err);
        res.send("Error occurred while updating chat");
    }
});

// Delete chats

app.delete("/chats/:id", async (req, res) => {
    try {
        let { id } = req.params;
        await Chat.findByIdAndDelete(id);
        console.log("Chat deleted");
        res.redirect("/chats");
    } catch (err) {
        console.error(err);
        res.send("Error occurred while deleting chat");
    }
});

app.get("/", (req, res) => {
    res.send("Welcome to the Home Page");
});

// Mongoose Error

const handleValidationEror = (err) => {
    console.log("Handling Validation Error...");
    console.dir(err.message);
    return err;
}

app.use((err, req, res, next) => {
    console.log(err.name);
    if (err.name === "ValidationError") {
        err = handleValidationEror(err);
    }
    next(err);
});

// Custom Error handling

app.use((err, req, res, next) => {
    let { status = 500, message = "Something Went Wrong!!" } = err;
    res.status(status).send(message);
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
