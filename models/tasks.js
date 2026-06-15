import mongoose from "mongoose";
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    createdby: { type: String, required: true },
    assignedto: { type: String, required: true },
    priority: { type: Number, required: true },
    deadline: { type: String, required: true },
    status: { type: Number, required: true },
    vector: {type: [Number]}    
},
{
    timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' },
}
)
const Tasks = mongoose.model("Tasks", taskSchema);

export default Tasks;
