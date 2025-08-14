'use strict';

// ############################################# //
// ##### Server Setup for TodoList Management API #####
// ############################################# //

// Importing packages
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// Initialize Express app
const app = express();
// Define the port for the server to listen on
const port = process.env.PORT || 3000; // Default port set to 3000

// Middleware setup
// Enable CORS (Cross-Origin Resource Sharing) for all routes
app.use(cors());
// Enable Express to parse JSON formatted request bodies
app.use(express.json());

// MongoDB connection string.
// This string is generated from the inputs provided in the UI.
mongoose.connect('mongodb+srv://userj:1234@cluster0.yqdlclo.mongodb.net/Task', {
    useNewUrlParser: true, // Use the new URL parser instead of the deprecated one
    useUnifiedTopology: true // Use the new server discovery and monitoring engine
})
.then(() => {
    console.log('Connected to MongoDB');
    // Start the Express server only after successfully connecting to MongoDB
    app.listen(port, () => {
        console.log('TodoList API Server is running on port ' + port);
    });
})
.catch((error) => {
    // Log any errors that occur during the MongoDB connection
    console.error('Error connecting to MongoDB:', error);
});


// ############################################# //
// ##### TodoList Model Setup #####
// ############################################# //

// Define Mongoose Schema Class
const Schema = mongoose.Schema;

// Create a Schema object for the TodoList model
// This schema defines the structure of todolist documents in the MongoDB collection.
const todolistSchema = new Schema({
    suspect: { type: String, required: true  },
    cycle: { type: Number, required: true  },
    duty: { type: String, required: true  }
});

// Create a Mongoose model from the todolistSchema.
// This model provides an interface to interact with the 'todolists' collection in MongoDB.
// Mongoose automatically pluralizes "TodoList" to "todolists" for the collection name.
const TodoList = mongoose.model("TodoList", todolistSchema);


// ############################################# //
// ##### TodoList API Routes Setup #####
// ############################################# //

// Create an Express Router instance to handle todolist-related routes.
const router = express.Router();

// Mount the router middleware at the '/api/todolists' path.
// All routes defined on this router will be prefixed with '/api/todolists'.
app.use('/api/todolists', router);

// Route to get all todolists from the database.
// Handles GET requests to '/api/todolists/'.
router.route("/")
    .get(async (req, res) => { // Added async
        try {
            const todolists = await TodoList.find(); // Added await
            res.json(todolists);
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to get a specific todolist by its ID.
// Handles GET requests to '/api/todolists/:id'.
router.route("/:id")
    .get(async (req, res) => { // Added async
        try {
            const todolist = await TodoList.findById(req.params.id); // Added await
            res.json(todolist);
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to add a new todolist to the database.
// Handles POST requests to '/api/todolists/add'.
router.route("/add")
    .post(async (req, res) => { // Added async
        // Extract attributes from the request body.
        const suspect = req.body.suspect;
        const cycle = req.body.cycle;
        const duty = req.body.duty;

        // Create a new TodoList object using the extracted data.
        const newTodoList = new TodoList({
            suspect,
            cycle,
            duty
        });

        try {
            await newTodoList.save(); // Added await
            res.json("TodoList added!");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to update an existing todolist by its ID.
// Handles PUT requests to '/api/todolists/update/:id'.
router.route("/update/:id")
    .put(async (req, res) => { // Added async
        try {
            const todolist = await TodoList.findById(req.params.id); // Added await
            if (!todolist) {
                return res.status(404).json("Error: TodoList not found");
            }

            // Update the todolist's attributes with data from the request body.
            todolist.suspect = req.body.suspect;
                todolist.cycle = req.body.cycle;
                todolist.duty = req.body.duty;

            await todolist.save(); // Added await
            res.json("TodoList updated!");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });

// Route to delete a todolist by its ID.
// Handles DELETE requests to '/api/todolists/delete/:id'.
router.route("/delete/:id")
    .delete(async (req, res) => { // Added async
        try {
            const deletedTodoList = await TodoList.findByIdAndDelete(req.params.id); // Added await
            if (!deletedTodoList) {
                return res.status(404).json("Error: TodoList not found");
            }
            res.json("TodoList deleted.");
        } catch (err) {
            res.status(400).json("Error: " + err);
        }
    });