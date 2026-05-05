const { PDFParse } = require('pdf-parse');
const https = require('https');

https.get('https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', (res) => {
  let chunks = [];
  res.on('data', chunk => chunks.push(chunk));
  res.on('end', async () => {
    try {
      const buffer = Buffer.concat(chunks);
      console.log('Buffer size:', buffer.length);
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      console.log("Text length:", result.text?.length);
      
      try {
        const imgResult = await parser.getScreenshot({ scale: 1.0, first: 1 });
        console.log("Screenshot pages:", imgResult.pages.length);
        if (imgResult.pages.length > 0) {
           console.log("Screenshot data length:", imgResult.pages[0].data.length);
        }
      } catch (imgErr) {
        console.error("Screenshot failed:", imgErr.message);
      }
      
      await parser.destroy();
    } catch (err) {
      console.error("Error:", err);
    }
  });
});
