import orderModel from "../model/orderModel.js";
import userModel from "../model/userModel.js";
import foodModel from "../model/foodModel.js";
import Stripe from "stripe";

const placeOrder = async (req, res) => {
    let order;
    try {
        const requestedItems = req.body.items;
        if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
            return res.status(400).json({success:false,message:"Order must contain items"});
        }

        const quantities = new Map();
        for (const item of requestedItems) {
            if (!item?._id || !Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({success:false,message:"Invalid order items"});
            }
            quantities.set(item._id, item.quantity);
        }

        const foods = await foodModel.find({_id:{$in:[...quantities.keys()]}});
        if (foods.length !== quantities.size) {
            return res.status(400).json({success:false,message:"One or more items are unavailable"});
        }

        const orderItems = foods.map((food) => ({
            _id: food._id,
            name: food.name,
            price: food.price,
            quantity: quantities.get(food._id.toString())
        }));
        const totalAmount = orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            2
        );

        order = new orderModel({
            userId: req.body.userId,
            items: orderItems,
            amount: totalAmount,
            address: req.body.address
        });
        await order.save();

        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("STRIPE_SECRET_KEY is not configured");
        }
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const lineItems = orderItems.map((item) => ({
            price_data: {
                currency: "inr",
                product_data: {name: item.name},
                unit_amount: Math.round(item.price * 100 * 80)
            },
            quantity: item.quantity
        }));
        lineItems.push({
            price_data: {
                currency: "inr",
                product_data: {name: "Delivery Charges"},
                unit_amount: 2 * 100 * 80
            },
            quantity: 1
        });

        const session = await stripe.checkout.sessions.create({
            line_items: lineItems,
            mode: "payment",
            metadata: {orderId: order._id.toString()},
            success_url: `${frontendUrl}/verify?success=true&orderId=${order._id}&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${frontendUrl}/verify?success=false&orderId=${order._id}`
        });

        await userModel.findByIdAndUpdate(req.body.userId, {cartData:{}});
        res.json({success:true,session_url:session.url});
    } catch (error) {
        if (order) {
            await orderModel.findByIdAndDelete(order._id);
        }
        console.error(error);
        res.status(500).json({success:false,message:"Unable to create payment session"});
    }
};

const verifyOrder = async (req, res) => {
    const {orderId, success, sessionId} = req.body;
    try {
        if (success !== "true") {
            await orderModel.findByIdAndDelete(orderId);
            return res.json({success:false,message:"Payment was not completed"});
        }

        if (!orderId || !sessionId || !process.env.STRIPE_SECRET_KEY) {
            return res.status(400).json({success:false,message:"Invalid payment verification"});
        }
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.payment_status !== "paid" || session.metadata?.orderId !== orderId) {
            return res.status(400).json({success:false,message:"Payment could not be verified"});
        }

        await orderModel.findByIdAndUpdate(orderId, {payment:true});
        return res.json({success:true,message:"Paid"});
    } catch (error) {
        console.error(error);
        return res.status(500).json({success:false,message:"Unable to verify payment"});
    }
};

const userOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({userId:req.body.userId});
        res.json({success:true,data:orders});
    } catch (error) {
        console.error(error);
        res.status(500).json({success:false,message:"Unable to fetch orders"});
    }
};

//Listing Order For Admin

const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({});
        res.json({success:true,data:orders});
    } catch (error) {
        console.error(error);
        res.status(500).json({success:false,message:"Unable to fetch orders"});
    }
};

const updateStatus = async (req, res) => {
    try {
        const order = await orderModel.findByIdAndUpdate(
            req.body.orderId,
            {status:req.body.status},
            {new:true}
        );
        if (!order) {
            return res.status(404).json({success:false,message:"Order not found"});
        }
        res.json({success:true,message:"Status Updated"});
    } catch (error) {
        console.error(error);
        res.status(500).json({success:false,message:"Unable to update order status"});
    }
};

export {placeOrder,verifyOrder,userOrders,listOrders,updateStatus};