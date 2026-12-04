import { useEffect } from 'react'
import axios from 'axios'
import './Verify.css'
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../hooks/useStore';

const Verify = () => {
    const [searchParams] = useSearchParams();
    const success = searchParams.get("success")
    const orderId = searchParams.get("orderId")
    const {url} = useStore();
    const navigate = useNavigate();

    useEffect(() => {
        const verifyPayment = async () => {
            if (!orderId || !success) {
                navigate("/");
                return;
            }
            try {
                const sessionId = searchParams.get("session_id");
                const response = await axios.post(`${url}/api/order/verify`, {success, orderId, sessionId});
                navigate(response.data.success ? "/myorders" : "/");
            } catch (error) {
                console.error("Unable to verify payment", error);
                navigate("/");
            }
        }
        void verifyPayment();
    }, [navigate, orderId, searchParams, success, url]);
    
  return (
    <div className='verify'>
        <div className="spinner"></div>
      
    </div>
  )
}

export default Verify
