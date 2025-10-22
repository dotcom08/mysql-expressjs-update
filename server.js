import express from 'express';
import 'dotenv/config';
import { connectDB } from './config/database.js';
import userRouter from './routes/user.route.js';


const app = express();


app.use(express.json());
app.use(express.urlencoded({extended : true}));

const PORT = process.env.PORT;

app.use("/api/v1/users", userRouter);

app.get("/", (req, res) => {
    res.send("Welcome to my api");
})

app.listen(PORT, async () =>{
    try {
        await connectDB();
        console.log(`Server is running on http://localhost:${PORT}`);
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
})