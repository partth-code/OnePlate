import { useCallback, useEffect, useState } from 'react'
import "./MyOrders.css"
import { useStore } from '../../hooks/useStore'
import axios from 'axios'
import { assets } from '../../assets/assets'

type OrderItem = {
    name: string;
    quantity: number;
};

type Order = {
    items: OrderItem[];
    amount: number;
    status: string;
};

const MyOrders = () => {

    const {url,token} = useStore();
    const [data,setData] = useState<Order[]>([]);

    const fetchOrders = useCallback(async () => {
        const response = await axios.post(`${url}/api/order/userOrders`, {}, {headers:{token}});
        if (response.data.success) {
            setData(response.data.data);
        }
    }, [token, url]);

    useEffect(()=>{
        if(token){
            void fetchOrders();
        }
    }, [token, fetchOrders])
  
    return (
    <div className='my-orders'>
        <h2>My Orders</h2>
        <div className="container">
            {data.map((order,index)=>{
                return(
                    <div key={index} className="my-orders-order">
                        <img src={assets.parcel_icon} alt="" />
                        <p>{order.items.map((item,index)=>{
                            if(index === order.items.length-1){
                                return item.name + " x "+item.quantity
                            }
                            return item.name + " x "+item.quantity+" , "
                        })}</p>
                        <p>${order.amount}.00</p>
                        <p>Items: {order.items.length}</p>
                        <p><span>&#x25cf;</span><b>{order.status}</b></p>
                        <button>Track Order</button>
                    </div>
                )
            })}
        </div>

      
    </div>
  )
}

export default MyOrders
