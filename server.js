import express from 'express';
import 'dotenv/config';
import { connectDB } from './config/database.js';
import userRouter from './routes/user.route.js';
import postRouter from './routes/post.route.js';
import commentRouter from './routes/comment.route.js';


const app = express();

const PORT = process.env.PORT;

app.use((req, res, next) => {
    console.log('Method:', req.method);
    console.log('URL:', req.url);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    next();
});


app.use(express.json());

app.use(express.urlencoded({extended : true}));




app.use("/api/v1/users", userRouter);
app.use("/api/v1/posts", postRouter);
app.use("/api/v1/comments", commentRouter)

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