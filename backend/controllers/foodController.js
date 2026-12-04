import foodModel from "../model/foodModel.js";
import fs from 'fs';
import path from 'path';


// Add food item

const addFood = async (req,res) =>{
    if (!req.file) {
        return res.status(400).json({success:false,message:"Image is required"});
    }
    let image_filename = `${req.file.filename}`;

    const food = new foodModel({
        name:req.body.name,
        description:req.body.description,
        price:req.body.price,
        category:req.body.category,
        image:image_filename

    })

    try {
        await food.save();
        res.json({success:true,message:"Food Added"})

    }catch (error){
        console.log(error)
        res.json({success:false,message:"Error"})
    }
    
}

//all food list
const listFood = async (req,res) => {
    try {
        const foods = await foodModel.find({});
        res.json({success:true,data:foods})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
        
    }
}

//remove food item
const removefood = async(req,res) =>{

    try {
        const food =  await foodModel.findById(req.body.id);
        if (!food) {
            return res.status(404).json({success:false,message:"Food item not found"});
        }

        await foodModel.findByIdAndDelete(req.body.id);
        const imagePath = path.join(process.cwd(), "uploads", path.basename(food.image));
        fs.unlink(imagePath, (error) => {
            if (error && error.code !== "ENOENT") {
                console.error("Unable to remove food image", error);
            }
        });
        res.json({"success":true , "message":"Food Removed"})
    } catch (error) {
        console.log(error);
        res.json({"success":false, "message":"Error"})
    }

}

export {addFood,listFood,removefood}