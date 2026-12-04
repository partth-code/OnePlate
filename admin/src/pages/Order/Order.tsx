import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import "./Order.css";
import axios from "axios";
import { toast } from "react-toastify";
import { assets } from "../../assets/assets";

type OrderItem = {
    name: string;
    quantity: number;
};

type Order = {
    _id: string;
    items: OrderItem[];
    address: {
        firstName: string;
        lastName: string;
        street: string;
        city: string;
        state: string;
        country: string;
        zipcode: string;
        phone: string;
    };
    amount: number;
    status: string;
};

interface OrderProps{
    url:string;
}

const Order = ({url}:OrderProps)=>{

    const [orders, setOrders] = useState<Order[]>([]);

    const fetchAllOrders = useCallback(async () => {
        try {
            const response = await axios.get(`${url}/api/order/list`);
            if (response.data.success) {
                setOrders(response.data.data);
            } else {
                toast.error(response.data.message || "Unable to load orders");
            }
        } catch {
            toast.error("Unable to load orders");
        }
    }, [url]);

    const statusHandler = async (event: ChangeEvent<HTMLSelectElement>, orderId: string) => {
        try {
            const response = await axios.post(`${url}/api/order/status`, {
                orderId,
                status: event.target.value
            });
            if (response.data.success) {
                await fetchAllOrders();
            } else {
                toast.error(response.data.message || "Unable to update order status");
            }
        } catch {
            toast.error("Unable to update order status");
        }
    }

    useEffect(()=>{
        void fetchAllOrders();
    }, [fetchAllOrders])

    return(
        <div className="order add">
            <h3>Order Page</h3>
            <div className="order-list">
                {orders.map((order)=>(
                    <div key={order._id} className="order-item">
                        <img src={assets.parcel_icon} alt="" />
                        <div>
                            <p className="order-item-food">
                                {order.items.map((item,index)=>{
                                    if(index===order.items.length-1){
                                        return item.name + " x " + item.quantity
                                    }
                                    else{
                                        return item.name + " x " + item.quantity + ", "
                                    }
                                })}
                            </p>
                            <p className="order-item-name">{order.address.firstName+ " " +order.address.lastName}</p>
                            <div className="order-item-address">
                                <p>{order.address.street+ ", "}</p>
                                <p>{order.address.city+", "+order.address.state+", "+order.address.country+", "+order.address.zipcode}</p>

                            </div>
                            <p className="order-item-phone">{order.address.phone}</p>
                        </div>
                        <p>Items: {order.items.length}</p>
                        <p>${order.amount}</p>
                        <select onChange={(event) => void statusHandler(event, order._id)} value={order.status}>
                            <option value="Food Processing">Food Processing</option>
                            <option value="Out for delivery">Out for delivery</option>
                            <option value="Delivered">Delivered</option>
                        </select>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Order;