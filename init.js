const mongoose = require("mongoose");
const Chat = require("./models/chat.js");


main()
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.log("Error connecting to MongoDB:", err));

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/whatsapp");

}



let chats = [
    {
        from: "Ashwin",
        to: "Harsh",
        mssg: "Hello Harsh! How are you?"
    },
    {
        from: "Harsh",
        to: "Ashwin",
        mssg: "Hey Ashwin! I'm good, thanks for asking."
    },
    {
        from: "Alice",
        to: "joey",
        mssg: "Hi Joey, are we still on for the meeting tomorrow?"
    },
    {
        from: "Joey",
        to: "Alice",
        mssg: "Yes Alice, see you at 10 AM."
    }
]

Chat.insertMany(chats)
    .then(res => {
        console.log("Chats inserted:", res);
    })
    .catch(err => {
        console.log("Error inserting chats:", err);
    });