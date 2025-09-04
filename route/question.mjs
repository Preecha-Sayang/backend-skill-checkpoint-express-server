import { Router } from "express";

import connectionPool from "../utils/db.mjs";

const questionRouter = Router()

questionRouter.post("/questions",async (req,res)=>{
    try{
        const {title, description, category}= req.body
     if(!isNaN(title)){
            return res.status(400).json({"message": "Invalid request data."})
        }
    const Result = await connectionPool.query(`
        INSERT INTO questions (title, description, category)
        values($1,$2,$3)
        `,[title , description, category])

    
    return res.status(201).json({"message": "Question created successfully."})
    }catch(e){
        return res.status(500).json({"message": "Unable to create question."})
    }
})

questionRouter.get("/questions", async (req,res)=>{
    try{
        const Result = await connectionPool.query(`
            SELECT * FROM questions 
            `)
        return res.status(200).json({"data": Result.rows })

    }catch(e){
       return res.status(500).json({"message": "Unable to fetch questions."}) 
    }
})



questionRouter.get("/questions/search", async(req,res)=>{
    try{
        const  titlesearch = req.query.title 
        const categorysearch= req.query.category 
    
        const result = await connectionPool.query(`
            SELECT * FROM questions
            WHERE 
                (title = $1 OR $1 is null OR $1 = '')
            AND  (category=$2 OR $2 is null OR $2 ='')
        `,[titlesearch, categorysearch])

        if(result.rowCount === 0){
            return res.status(400).json({"message": "Invalid search parameters."})
            }
        return res.status(200).json({"message":"Question updated successfully.",
            "data": result.rows
        })

    }catch(e){
        return res.status(500).json({"message": "Unable to fetch a question."})
    }

    
})


questionRouter.get("/questions/:questionId", async (req,res)=>{
    try{
        const questionid = req.params.questionId
    const Result = await connectionPool.query(`
        SELECT * FROM questions 
        WHERE id = $1
        `,[questionid])

    if(Result.rowCount === 0){
        return res.status(404).json({"message": "Question not found."})
    }

    return res.status(200).json({ "data": Result.rows})

    }catch(e){
       return res.status(500).json({ "message": "Unable to fetch questions."})
    }
})

questionRouter.put("/questions/:questionId", async(req,res)=>{
    try{
        const qid=req.params.questionId
        const update= {...req.body}

        if(!isNaN(update.title)){
            return res.status(400).json({"message": "Invalid request data."})
        }
        const result= await connectionPool.query(`
            UPDATE questions 
            SET
                title=$1,
                description=$2,
                category=$3
            WHERE  id = $4
            RETURNING *
        `,[update.title,
            update.description,
            update.category,
            qid
        ])

    if(result.rowCount === 0){
        return res.status(404).json({"message": "Question not found."})
    }

    return res.status(200).json({
        "message":"Question updated successfully.",
        "data": result.rows
    })
    }catch(e){
        return res.status(500).json({"message": "Unable to fetch questions."})
    }
})

questionRouter.delete("/questions/:questionId",async(req,res)=>{
    try{
        const questionid = req.params.questionId
        if(!questionid){
            return res.status(404).json({"message": "Question not found."})
        }

        const result = await connectionPool.query(`
            DELETE FROM questions
            WHERE id=$1
        `,[questionid])

        if(result.rowCount == 0){
            return res.status(404).json({"message": "Question not found."})
        }

        const deleteanswer = await connectionPool.query(`
            DELETE FROM answers
            WHERE question_id = $1
        `,[questionid])

    return res.status(200).json({ "message": "Question post has been deleted successfully."})

 

    }catch(e){
        return res.status(500).json({"message": "Unable to delete question."})
    }
})



export default questionRouter