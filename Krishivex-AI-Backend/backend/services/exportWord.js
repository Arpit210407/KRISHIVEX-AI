const {
    Document,
    Packer,
    Paragraph,
    Table,
    TableRow,
    TableCell,
    TextRun,
    HeadingLevel,
    WidthType
} = require("docx");

/* ==========================================================
   GENERATE WORD REPORT
========================================================== */

exports.generateWord = async (
    res,
    title,
    filename,
    data
) => {

    try {

        const rows = [];

        if (data.length > 0) {

            const headers = Object.keys(data[0]);

            rows.push(

                new TableRow({

                    children: headers.map((header) =>

                        new TableCell({

                            children: [

                                new Paragraph({

                                    children: [

                                        new TextRun({

                                            text: header.toUpperCase(),

                                            bold: true

                                        })

                                    ]

                                })

                            ]

                        })

                    )

                })

            );

            data.forEach((item) => {

                rows.push(

                    new TableRow({

                        children: headers.map((header) =>

                            new TableCell({

                                children: [

                                    new Paragraph(

                                        String(

                                            item[header] ?? ""

                                        )

                                    )

                                ]

                            })

                        )

                    })

                );

            });

        }

        const doc = new Document({

            sections: [

                {

                    children: [

                        new Paragraph({

                            heading: HeadingLevel.TITLE,

                            children: [

                                new TextRun({

                                    text: "Krishivex AI",

                                    bold: true,

                                    size: 36

                                })

                            ]

                        }),

                        new Paragraph({

                            children: [

                                new TextRun({

                                    text: title,

                                    bold: true,

                                    size: 28

                                })

                            ]

                        }),

                        new Paragraph({

                            text:

                                "Generated : " +

                                new Date().toLocaleString()

                        }),

                        new Paragraph(""),

                        new Table({

                            width: {

                                size: 100,

                                type: WidthType.PERCENTAGE

                            },

                            rows

                        })

                    ]

                }

            ]

        });

        const buffer = await Packer.toBuffer(doc);

        res.setHeader(

            "Content-Type",

            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

        );

        res.setHeader(

            "Content-Disposition",

            `attachment; filename=${filename}.docx`

        );

        res.send(buffer);

    }

    catch (err) {

        console.error(err);

        res.status(500).json({

            success: false,

            message: err.message

        });

    }

};