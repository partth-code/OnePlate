import React,{useState,useEffect} from "react";
import "./List.css"
import axios from "axios";
import { toast } from "react-toastify";

interface FoodItem {
    _id: string;
    name: string;
    category: string;
    price: number;
    image: string;
}

interface ListProps{
    url:string;
}

const List  = ({url}:ListProps) =>{

     const [list,setList] = useState<FoodItem[]>([]);

    const fetchList = async () => {
        const response = await axios.get(`${url}/api/food/list`);
 
        if (response.data.success){
            setList(response.data.data)
        }
        else{
            toast.error("Error")
        }
    }

    const removeFood = async(foodId:string) =>{
        const response = await axios.post(`${url}/api/food/remove`,{id:foodId})
        await fetchList();
        if (response.data.success){
            toast.success(response.data.message)
        }else{
            toast.error("error")
        }

    }

    useEffect(()=>{
        fetchList();
    },[])



    return(
        <div className="list add flex-col">
            <p>All Food List</p>
            <div className="list-table">
                <div className="list-table-format">
                    <b>Image</b>
                    <b>Name</b>
                    <b>Category</b>
                    <b>Price</b>
                    <b>Action</b>
                </div>
                {list.map((item,index)=>{
                    return(
                        <div key={index} className="list-table-format">
                            <img src={`${url}/images/`+item.image} alt="" />
                            <p>{item.name}</p>
                            <p>{item.category}</p>
                            <p>${item.price}</p>
                            <p onClick={() =>removeFood(item._id)}className="cursor">X</p>
                        </div>
                    )
                })}
            </div>

        </div>
    )
}

export default List;