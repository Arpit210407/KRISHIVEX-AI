import { Printer } from "lucide-react";

function PrintButton() {

    const handlePrint = () => {

        window.print();

    };

    return (

        <button
            className="print-btn"
            onClick={handlePrint}
        >

            <Printer size={18} />

            Print Report

        </button>

    );

}

export default PrintButton;