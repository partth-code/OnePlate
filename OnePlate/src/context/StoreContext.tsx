import axios from "axios";
import {  createContext , useContext, useEffect, useState, type ReactNode} from "react";
 
type StoreContextProviderProps = {
    children: ReactNode;
};

type FoodItem = {
    _id: string;
    name: string;
    price: number;
    description: string;
    image: string;
    category: string;
};

type StoreContextType = {
     cartItems: Record<string,number>;
    url:string;
    token:String;
    setToken:React.Dispatch<React.SetStateAction<string>>;
    setCartItems: React.Dispatch<
    React.SetStateAction<Record<string,number>>>;
   

    addToCart: (itemId: string) => void;
    removeFromCart: (itemId: string) => void;
    getTotalCartAmount: ()=> number;
} 
export const StoreContext = createContext<StoreContextType | null>(null);
 

const StoreContextProvider = ({children}:StoreContextProviderProps) => {

    const [cartItems,setCartItems] = useState<Record<string,number>>({});
    const url=  "http://localhost:4000";
    const [token,setToken]  = useState("");
    const [food_list,setFoodList] = useState<FoodItem[]>([])

    const addToCart = (itemId:string) => {
        if(!cartItems[itemId]){
            setCartItems((prev)=>({...prev,[itemId]:1}))
        }
        else{
            setCartItems((prev)=>({...prev,[itemId]:prev[itemId]+1}))
        }
    }

    const removeFromCart = (itemId:string) =>{
        setCartItems((prev)=>({...prev,[itemId]:prev[itemId]-1}))
    } 

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for(const item in cartItems){
            let itemInfo = food_list.find((product)=>
                product._id===item
            );
            if (itemInfo && cartItems[item]>0){
            totalAmount += itemInfo.price * cartItems[item]
            }
        
        }
        return totalAmount;
    }

    const fetchFoodList = async () =>{
        const response = await axios.get(url+"/api/food/list");
        setFoodList(response.data.data);
    }

    useEffect(() =>{
        
        async function loadData() {
            await fetchFoodList();
            if(localStorage.getItem("token")){
            setToken(localStorage.getItem("token") ?? "");
        }
        }
        loadData();
    },[])


    const contextValue: StoreContextType = {
         cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        url,
        token,
        setToken
    };
    return(
        <StoreContext.Provider value={contextValue}>
            {children}
        </StoreContext.Provider>
    );
};



export default StoreContextProvider;