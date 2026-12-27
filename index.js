require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")
const Restaurant = require("./models/restaurant.model")

const app = express()

app.use(express.json())

const PORT = process.env.PORT || 3000
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restaurantDB"

// Runs a query and sends the result, or a 404 / 500 error
async function sendResult(res, query) {
    try {
        const result = await query
        if (!result || result.length === 0) {
            return res.status(404).json({ error: "Restaurant not found" })
        }
        res.json(result)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "Failed to fetch restaurant data" })
    }
}

// 1. All restaurants
app.get("/restaurants", (req, res) => {
    sendResult(res, Restaurant.find())
})

// 2. Restaurant by name
app.get("/restaurants/:restaurantName", (req, res) => {
    sendResult(res, Restaurant.findOne({ name: req.params.restaurantName }))
})

// 3. Restaurant by phone number
app.get("/restaurants/directory/:phoneNumber", (req, res) => {
    sendResult(res, Restaurant.findOne({ phoneNumber: req.params.phoneNumber }))
})

// 4. Restaurants by cuisine
app.get("/restaurants/cuisine/:cuisineName", (req, res) => {
    sendResult(res, Restaurant.find({ cuisine: req.params.cuisineName }))
})

// 5. Restaurants by location
app.get("/restaurants/location/:restaurantLocation", (req, res) => {
    sendResult(res, Restaurant.find({ location: req.params.restaurantLocation }))
})

// Create a new restaurant
app.post("/restaurants", async (req, res) => {
    try {
        const restaurant = await Restaurant.create(req.body || {})
        res.status(201).json({ message: "Restaurant added successfully", restaurant })
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message })
        }
        console.error(error)
        res.status(500).json({ error: "Failed to add restaurant" })
    }
})

// Delete a restaurant by ID
app.delete("/restaurants/:restaurantId", async (req, res) => {
    const { restaurantId } = req.params

    if (!mongoose.isValidObjectId(restaurantId)) {
        return res.status(400).json({ error: "Invalid restaurant ID" })
    }

    try {
        const restaurant = await Restaurant.findByIdAndDelete(restaurantId)
        if (!restaurant) {
            return res.status(404).json({ error: "Restaurant not found" })
        }
        res.json({ message: "Restaurant deleted successfully", restaurant })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "Failed to delete restaurant" })
    }
})

// Update a restaurant by ID
app.post("/restaurants/:restaurantId", async (req, res) => {
    const { restaurantId } = req.params

    if (!mongoose.isValidObjectId(restaurantId)) {
        return res.status(400).json({ error: "Invalid restaurant ID" })
    }

    try {
        const restaurant = await Restaurant.findByIdAndUpdate(restaurantId, req.body || {}, {
            returnDocument: "after",
            runValidators: true,
        })
        if (!restaurant) {
            return res.status(404).json({ error: "Restaurant not found" })
        }
        res.json({ message: "Restaurant updated successfully", restaurant })
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({ error: error.message })
        }
        console.error(error)
        res.status(500).json({ error: "Failed to update restaurant" })
    }
})

mongoose
    .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log("Connected to database")
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`)
        })
    })
    .catch((error) => {
        console.error("Error connecting to database:", error.message)
    })
