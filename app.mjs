import express from "express";
import questionRouter from "./route/question.mjs";
import answerRouter from "./route/answer.mjs";

const app = express();
const port = 4000;

app.use(express.json());


app.use("/",questionRouter)
app.use("/answer",answerRouter)


app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
