import Tasks from "../models/tasks.js";
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { generateVector, cosineSimilarity } from "./vectorService.js";

dotenv.config();

const SECRETE_KEY = process.env.SECRETE_KEY;

function getCurrentUser(payload) {
    return payload.crid || payload.sub || payload.email || payload.username;
}

export async function createTask(data, token) {
    console.log("DATA:", data);
    console.log("TOKEN:", token);

    try {
        const payload = jwt.verify(token, SECRETE_KEY);
        
        data.createdby = getCurrentUser(payload);
        data.vector = await generateVector(`${data.title} ${data.description}`);

        await Tasks.create(data);

        return { code: 200, message: "New task has been created" };
    } catch (error) {
        return { code: 500, message: error.message };
    }
}

export async function getAllTasks(page, size, token){
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY);
        const currentUser = getCurrentUser(payload);
        const skip = (page - 1) * size;
        const tasks = await Tasks.find({ createdby: currentUser })
            .skip(skip)
            .limit(size)
            .sort({ _id: 1 });
        const totalrecords = await Tasks.countDocuments({ createdby: currentUser });
        response = { code: 200, page: page, size: size, totalpages: Math.ceil(totalrecords / size), tasks: tasks };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function deleteTask(id, token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY); //Autorization
        await Tasks.findOneAndDelete({_id: id, createdby: getCurrentUser(payload)});
        response = {code: 200, message: "Task has been deleted"};
    }catch(e)
    {
        response = {code: 500, message: e.message};
    }
    return response;
}

export async function updateTask(id, data, token) {
    let response;
    try {
        const payload = jwt.verify(token, SECRETE_KEY); //Authorization
        const currentUser = getCurrentUser(payload);
        if(data.title || data.description)
        {
            const oldTask = await Tasks.findOne({_id: id, createdby: currentUser});
            data.vector = await generateVector(`${data.title || oldTask.title} ${data.description || oldTask.description}`);
        }
        await Tasks.findOneAndUpdate({ _id: id, createdby: currentUser }, data);
        response = { code: 200, message: "Task has been updated" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function getTask(id, token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY);
        const task = await Tasks.findOne({_id: id, createdby: getCurrentUser(payload)});
        response = {
            code: 200,
            task: task
        };
    }
    catch(e)
    {
        response = {
            code: 500,
            message: e.message
        };
    }
    return response;
}

export async function vectorSearch(query, token)
{
    let response;
    try{
        const payload = jwt.verify(token, SECRETE_KEY);
        const currentUser = getCurrentUser(payload);
        const queryVector = await generateVector(query);
        const tasks = await Tasks.find({ createdby: currentUser, vector: { $exists: true, $ne: [] } });
        const results = tasks
            .map(task => ({ task: task, score: cosineSimilarity(queryVector, task.vector) }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);
        response = { code: 200, tasks: results };
    }catch(e)
    {
        response = { code: 500, message: e.message };
    }
    return response;
}
