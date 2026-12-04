import React, { useEffect, useState } from 'react';
import "./PlaceOrder.css";
import { useStore } from '../../hooks/useStore';
import type { FoodItem} from '../../context/StoreContext.tsx';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

type OrderItem = FoodItem & {
  quantity: number;
};

const PlaceOrder = () => {

  const {getTotalCartAmount,token,food_list,cartItems,url} = useStore();
  const navigate = useNavigate();

  const [data,setData] = useState({
    firstName:"",
    lastName:"",
    email:"",
    street:"",
    city:"",
    state:"",
    zipcode:"",
    country:"",
    phone:""
  })

  const onChangeHandler = (event:React.ChangeEvent<HTMLInputElement>) =>{
    const name = event.target.name;
    const value = event.target.value;
    setData(data=>({...data,[name]:value}))
  }

 const placeOrder = async (event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();

    const orderItems:OrderItem[] = [];

     food_list.map((item)=>{
      if(cartItems[item._id]>0){
         orderItems.push({
          ...item,
          quantity:cartItems[item._id]
         });
       }
    })
    let orderData = {
      address:data,
      items:orderItems,
      amount:getTotalCartAmount()+2,
    }
    let response = await axios.post(url+"/api/order/place",orderData,{headers:{token}})
    if(response.data.success){
      const {session_url} = response.data;
      window.location.replace(session_url);
    }else{
      alert("error")
    }
  }

  useEffect(()=>{
    if(!token){
        navigate('/cart')
    }
    else if(getTotalCartAmount()===0){
      navigate('/cart')
    }
  }, [cartItems, getTotalCartAmount, navigate, token])

  return (
    <form onSubmit={placeOrder} className='place-order'>
      <div className="place-order-left">
        <p className='title'>Delivery Information</p>
        <div className="multi-fields">
          <input required  name="firstName" value={data.firstName} onChange={onChangeHandler} type="text" placeholder='fisrt Name' />
          <input required  name="lastName"  value={data.lastName} onChange={onChangeHandler} type="text" placeholder='Last Name' />
        </div>
        <input required type="email" name ="email" value={data.email} onChange={onChangeHandler}  placeholder='email@example.com' />
        <input required type="text" name="street" value={data.street} onChange={onChangeHandler}  id="Street" />
        <div className="multi-fields">
          <input required type="text" name="city" value={data.city} onChange={onChangeHandler} placeholder='City' />
          <input required type="text" name="state" value={data.state} onChange={onChangeHandler} placeholder='State' />

        </div>
        <div className="multi-fields">
          <input required name ="zipcode" value={data.zipcode} onChange={onChangeHandler} type="text" placeholder='Zip Code' />
          <input required name ="country" value={data.country} onChange={onChangeHandler} type="text" placeholder='Country' />
        </div>
        <input required name ="phone" value={data.phone} onChange={onChangeHandler} type="text" placeholder='Phone'/>
      </div>
      <div className="place-order-right">
         <div className="cart-total">
          <h2>Cart Total</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>${getTotalCartAmount()}</p>
            </div>
              <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>${getTotalCartAmount()==0?0:2}</p>
            </div>
              <hr />
            <div className="cart-total-details">
              <p>Total</p>
              <b>${getTotalCartAmount()+(getTotalCartAmount()==0?0:2)}</b>

            </div>
            <button  type='submit'>PROCEED TO PAYMENT</button>
          </div>
        </div>
      </div>
      
    </form>
  )
}

export default PlaceOrder
