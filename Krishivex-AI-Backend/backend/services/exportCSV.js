const { Parser } = require("json2csv");

exports.generateCSV = (res, filename, data) => {
  try {
    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No Data Found",
      });
    }

    const parser = new Parser();

    const csv = parser.parse(data);

    res.header("Content-Type", "text/csv");

    res.attachment(`${filename}.csv`);

    return res.send(csv);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });

  }
};