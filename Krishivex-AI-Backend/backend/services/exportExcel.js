const ExcelJS = require("exceljs");

exports.generateExcel = async (
  res,
  title,
  sheetName,
  data
) => {

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "Krishivex AI";

  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(sheetName);

  if (!data || data.length === 0) {

    worksheet.addRow(["No Data Found"]);

  } else {

    const headers = Object.keys(data[0]);

    worksheet.columns = headers.map((header) => ({
      header:
        header.charAt(0).toUpperCase() +
        header.slice(1),
      key: header,
      width: 25,
    }));

    headers.forEach((header, index) => {

      const cell = worksheet.getRow(1).getCell(index + 1);

      cell.font = {
        bold: true,
        color: {
          argb: "FFFFFFFF",
        },
      };

      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: "15803D",
        },
      };

      cell.alignment = {
        horizontal: "center",
      };

    });

    data.forEach((row) => {

      worksheet.addRow(row);

    });

  }

  worksheet.eachRow((row) => {

    row.alignment = {
      vertical: "middle",
      horizontal: "left",
    };

  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(
    "Content-Disposition",
    `attachment; filename=${sheetName}.xlsx`
  );

  await workbook.xlsx.write(res);

  res.end();

};