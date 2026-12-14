const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

async function generateInvoicePDF(order, invoiceNumber) {
  const invoicesDir = path.join(
    __dirname,
    "..",
    "uploads",
    "invoices"
  );

  if (!fs.existsSync(invoicesDir)) {
    fs.mkdirSync(invoicesDir, {
      recursive: true,
    });
  }

  const fileName = `${invoiceNumber}.pdf`;
  const filePath = path.join(invoicesDir, fileName);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      margin: 50,
      size: "A4",
    });

    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    doc
      .fontSize(22)
      .font("Helvetica-Bold")
      .text("KRISHIMITRA AI", {
        align: "center",
      });

    doc
      .fontSize(11)
      .font("Helvetica")
      .text("Agricultural Marketplace", {
        align: "center",
      });

    doc.moveDown();

    doc
      .fontSize(18)
      .font("Helvetica-Bold")
      .text("INVOICE", {
        align: "center",
      });

    doc.moveDown();

    doc.fontSize(11);

    doc.text(`Invoice Number: ${invoiceNumber}`);
    doc.text(`Order ID: ${order.orderId}`);
    doc.text(
      `Order Date: ${new Date(
        order.createdAt
      ).toLocaleString("en-IN")}`
    );

    doc.moveDown();

    doc
      .font("Helvetica-Bold")
      .text("CUSTOMER");

    doc.font("Helvetica");

    doc.text(
      `Name: ${order.shippingAddress?.fullName || order.buyerName}`
    );

    doc.text(
      `Mobile: ${order.shippingAddress?.mobile || order.buyerMobile}`
    );

    doc.text(
      `Email: ${order.shippingAddress?.email || order.buyerEmail}`
    );

    doc.text(
      `Address: ${order.shippingAddress?.address || ""}`
    );

    doc.text(
      `${order.shippingAddress?.village || ""}, ${
        order.shippingAddress?.district || ""
      }`
    );

    doc.text(
      `${order.shippingAddress?.state || ""} - ${
        order.shippingAddress?.pincode || ""
      }`
    );

    doc.moveDown();

    doc
      .font("Helvetica-Bold")
      .text("ORDER ITEMS");

    doc.moveDown(0.5);

    order.items.forEach((item, index) => {
      doc
        .font("Helvetica")
        .text(
          `${index + 1}. ${item.productName}`
        );

      doc.text(
        `   Quantity: ${item.quantity}    Price: ₹${item.price}    Total: ₹${item.total}`
      );

      doc.moveDown(0.3);
    });

    doc.moveDown();

    doc
      .font("Helvetica-Bold")
      .text("PAYMENT SUMMARY");

    doc.font("Helvetica");

    doc.text(
      `Subtotal: ₹${order.subtotal.toFixed(2)}`
    );

    doc.text(
      `Delivery Charge: ₹${order.deliveryCharge.toFixed(2)}`
    );

    doc.text(
      `Discount: ₹${order.discount.toFixed(2)}`
    );

    doc.moveDown(0.3);

    doc
      .font("Helvetica-Bold")
      .fontSize(14)
      .text(
        `TOTAL: ₹${order.totalAmount.toFixed(2)}`
      );

    doc.fontSize(11).font("Helvetica");

    doc.moveDown();

    doc.text(
      `Payment Method: ${order.paymentMethod}`
    );

    doc.text(
      `Payment Status: ${order.paymentStatus}`
    );

    doc.text(
      `Order Status: ${order.orderStatus}`
    );

    doc.moveDown(2);

    doc
      .fontSize(10)
      .text(
        "Thank you for shopping with Krishivex AI.",
        {
          align: "center",
        }
      );

    doc.text(
      "This is a computer-generated invoice.",
      {
        align: "center",
      }
    );

    doc.end();

    stream.on("finish", () => {
      resolve({
        fileName,
        filePath,
      });
    });

    stream.on("error", reject);
  });
}

module.exports = generateInvoicePDF;