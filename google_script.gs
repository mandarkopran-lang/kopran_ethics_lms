function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    // Auto-create headers if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Employee ID", "Employee Name", "Date", "Completed", "Score", "Result", "Attempt Number"]);
    }
    
    sheet.appendRow([
      data.empId,
      data.name,
      data.date,
      data.completed,
      data.score,
      data.result,
      data.attempt
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({"result": "success"}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({"result": "error", "error": err.message}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}