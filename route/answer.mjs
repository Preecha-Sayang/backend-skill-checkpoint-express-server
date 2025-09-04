import { Router  } from "express";
import connectionPool from "../utils/db.mjs";

const answerRouter = Router()


answerRouter.post("/questions/:questionId/answers", async(req,res)=>{
    try{
        const questionid = req.params.questionId
        const {content}= req.body
        if(!content||content.length > 300){
            return res.status(400).json({ message: "Invalid request data." })
        }
        
        const checkid = await connectionPool.query(`
            SELECT * FROM questions WHERE id=$1    
        `,[questionid])
        if(checkid.rowCount === 0){
            return res.status(404).json({"message": "Question not found."})
        }

        const result= await connectionPool.query(`
            INSERT INTO answers (question_id, content)
            values($1,$2)
        `,[questionid, content])

        return res.status(200).json({"message": "Answer created successfully."})

    }catch(e){
        return res.status(500).json({"message": "Unable to create answers."})
    }
})

answerRouter.get("/questions/:questionId/answers", async(req, res)=>{
    try{
        const questionid = req.params.questionId
        const result = await connectionPool.query(`
            SELECT * FROM answers WHERE question_id =$1
            `,[questionid])
        if(result.rowCount === 0){
            return res.status(404).json({"message": "Question not found."})
        }
        return res.status(200).json({"data": result.rows})
    }catch(e){
        return res.status(500).json({"message": "Unable to fetch answers."})
    }
})


answerRouter.delete("/questions/:questionId/answers",async (req,res)=>{
    try{
        const questionid = req.params.questionId
        
        const checkid =await connectionPool.query(`
            SELECT * FROM questions 
            WHERE id =$1
            `,[questionid])
        if(checkid.rowCount===0){
            return res.status(404).json({"message": "Question not found."})
        }

        const result = await connectionPool.query(`
            DELETE FROM answers
            WHERE question_id =$1
            `,[questionid])

        
        return res.status(200).json({"message": "All answers for the question have been deleted successfully."})

    }catch(e){
        return res.status(500).json({"message": "Unable to delete answers."})
    }
})

export default answerRouter