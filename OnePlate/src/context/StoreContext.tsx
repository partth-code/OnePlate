import axios from "axios";
import {  createContext , useContext, useEffect, useState, type ReactNode} from "react";
 
type StoreContextProviderProps = {
    children: ReactNode;
};

export type FoodItem = {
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
    token:string;
    food_list: FoodItem[];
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

    const addToCart = async  (itemId:string) => {
        if(!cartItems[itemId]){
            setCartItems((prev)=>({...prev,[itemId]:1}))
        }
        else{
            setCartItems((prev)=>({...prev,[itemId]:prev[itemId]+1}))
        }
        if (token){
            await axios.post(url+"/api/cart/add",{itemId},{headers:{token}})
        }
    }

    const removeFromCart = async (itemId:string) =>{
        setCartItems((prev)=>({...prev,[itemId]:prev[itemId]-1}))
        if(token){
            await axios.post(url+"/api/cart/remove",{itemId},{headers:{token}})
        }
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
    
    const loadCartData = async (token: string) => {
    const response = await axios.post(
        url + "/api/cart/get",
        {},
        { headers: { token } }
    );

    console.log("Cart API response:", response.data);

    if (response.data.cartData) {
        setCartItems(response.data.cartData);
    } else {
        console.error("cartData is missing from API response");
    }
};

    useEffect(() =>{
        
        async function loadData() {
            await fetchFoodList();
            if(localStorage.getItem("token")){
            setToken(localStorage.getItem("token") ?? "");
            const token = localStorage.getItem("token"); 
            if(token) {
                await loadCartData(token);
            }   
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
        setToken,
        food_list
    };
    return(
        <StoreContext.Provider value={contextValue}>
            {children}
        </StoreContext.Provider>
    );
};



export default StoreContextProvider;