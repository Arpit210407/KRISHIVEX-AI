import { useState } from "react";
import api from "../../services/api";
import "./WithdrawModal.css";

function WithdrawModal({
    open,
    onClose,
    balance,
    onSuccess
}) {

    const [amount,setAmount]=useState("");

    const [loading,setLoading]=useState(false);

    const [error,setError]=useState("");

    if(!open) return null;

    const submit=async()=>{

        setError("");

        const value=Number(amount);

        if(!value){

            return setError("Enter withdrawal amount");

        }

        if(value<100){

            return setError("Minimum withdrawal ₹100");

        }

        if(value>balance){

            return setError("Insufficient balance");

        }

        try{

            setLoading(true);

            await api.post("/seller/wallet/withdraw",{

                amount:value

            });

            setAmount("");

            onSuccess();

            onClose();

        }

        catch(err){

            setError(

                err.response?.data?.message ||

                "Withdrawal failed"

            );

        }

        finally{

            setLoading(false);

        }

    };

    return(

        <div className="withdraw-overlay">

            <div className="withdraw-modal">

                <div className="withdraw-header">

                    <h2>Withdraw Money</h2>

                    <button onClick={onClose}>✕</button>

                </div>

                <div className="balance-box">

                    <span>Available Balance</span>

                    <h1>

                        ₹{balance.toLocaleString("en-IN")}

                    </h1>

                </div>

                <label>

                    Withdrawal Amount

                </label>

                <input

                    type="number"

                    value={amount}

                    onChange={(e)=>setAmount(e.target.value)}

                    placeholder="Enter amount"

                />

                {error &&

                    <div className="withdraw-error">

                        {error}

                    </div>

                }

                <div className="withdraw-footer">

                    <button

                        className="cancel-btn"

                        onClick={onClose}

                    >

                        Cancel

                    </button>

                    <button

                        className="withdraw-btn"

                        onClick={submit}

                        disabled={loading}

                    >

                        {

                            loading

                            ?

                            "Processing..."

                            :

                            "Withdraw"

                        }

                    </button>

                </div>

            </div>

        </div>

    );

}

export default WithdrawModal;