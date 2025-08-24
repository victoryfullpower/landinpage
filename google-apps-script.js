// Google Apps Script para Landing Page R36S
// Copia este código en tu Google Apps Script

function doPost(e) {
  try {
    // Obtener los datos del formulario
    let data;
    
    // Verificar si es una petición JSONP
    if (e.parameter.method === 'POST' && e.parameter.data) {
      // Petición JSONP
      data = JSON.parse(e.parameter.data);
    } else {
      // Petición POST normal
      data = JSON.parse(e.postData.contents);
    }
    
    // Obtener la hoja de cálculo
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Pedidos');
    if (!sheet) {
      // Crear la hoja si no existe
      createOrdersSheet();
    }
    
    // Preparar los datos para insertar
    const rowData = [
      new Date(), // Timestamp
      data.nombre || 'No proporcionado',
      data.departamento || 'No proporcionado',
      data.provincia || 'No proporcionado',
      data.distrito || 'No proporcionado',
      data.direccion || 'No proporcionado',
      data.telefono || 'No proporcionado',
      data.cantidad || '1',
      data.total || '0.00'
    ];
    
    // Insertar los datos
    sheet.appendRow(rowData);
    
    // Formatear la nueva fila
    const lastRow = sheet.getLastRow();
    formatOrderRow(sheet, lastRow);
    
    // Preparar respuesta
    const response = {
      success: true,
      message: 'Pedido registrado exitosamente',
      orderId: lastRow
    };
    
    // Verificar si es JSONP
    if (e.parameter.callback) {
      // Respuesta JSONP
      return ContentService
        .createTextOutput(`${e.parameter.callback}(${JSON.stringify(response)})`)
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    } else {
      // Respuesta JSON normal
      return ContentService
        .createTextOutput(JSON.stringify(response))
        .setMimeType(ContentService.MimeType.JSON);
    }
      
  } catch (error) {
    console.error('Error:', error);
    
    // Preparar respuesta de error
    const errorResponse = {
      success: false,
      message: 'Error al procesar el pedido: ' + error.message
    };
    
    // Verificar si es JSONP
    if (e.parameter.callback) {
      // Respuesta JSONP
      return ContentService
        .createTextOutput(`${e.parameter.callback}(${JSON.stringify(errorResponse)})`)
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    } else {
      // Respuesta JSON normal
      return ContentService
        .createTextOutput(JSON.stringify(errorResponse))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }
}

function createOrdersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.insertSheet('Pedidos');
  
  // Crear encabezados
  const headers = [
    'Timestamp',
    'Nombre',
    'Departamento',
    'Provincia', 
    'Distrito',
    'Dirección',
    'Teléfono',
    'Cantidad',
    'Total'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Formatear encabezados
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground('#667eea');
  headerRange.setFontColor('white');
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');
  
  // Ajustar ancho de columnas
  sheet.autoResizeColumns(1, headers.length);
  
  // Congelar primera fila
  sheet.setFrozenRows(1);
  
  // Crear hoja de resumen
  createSummarySheet();
}

function formatOrderRow(sheet, row) {
  // Formatear timestamp
  sheet.getRange(row, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
  
  // Formatear total como moneda (columna 9)
  sheet.getRange(row, 9).setNumberFormat('S/ #,##0.00');
  
  // Agregar bordes
  const range = sheet.getRange(row, 1, 1, 9);
  range.setBorder(true, true, true, true, true, true);
  
  // Colorear filas alternas
  if (row % 2 === 0) {
    range.setBackground('#f8f9fa');
  }
}

function createSummarySheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let summarySheet = ss.getSheetByName('Resumen');
  
  if (!summarySheet) {
    summarySheet = ss.insertSheet('Resumen');
  }
  
  // Crear resumen de pedidos
  summarySheet.getRange('A1').setValue('RESUMEN DE PEDIDOS');
  summarySheet.getRange('A1').setFontSize(18);
  summarySheet.getRange('A1').setFontWeight('bold');
  
  // Fórmulas de resumen
  summarySheet.getRange('A3').setValue('Total de Pedidos:');
  summarySheet.getRange('B3').setFormula('=COUNTA(Pedidos!A:A)-1');
  
  summarySheet.getRange('A4').setValue('Total Ventas:');
  summarySheet.getRange('B4').setFormula('=SUM(Pedidos!I:I)');
  summarySheet.getRange('B4').setNumberFormat('S/ #,##0.00');
  
  summarySheet.getRange('A6').setValue('Pedidos por Departamento:');
  summarySheet.getRange('A6').setFontWeight('bold');
  
  // Crear tabla dinámica de departamentos
  summarySheet.getRange('A7').setValue('Departamento');
  summarySheet.getRange('B7').setValue('Cantidad');
  summarySheet.getRange('C7').setValue('Total Ventas');
  
  // Formatear encabezados de tabla
  const tableHeader = summarySheet.getRange('A7:C7');
  tableHeader.setBackground('#667eea');
  tableHeader.setFontColor('white');
  tableHeader.setFontWeight('bold');
  
  // Ajustar ancho de columnas
  summarySheet.autoResizeColumns(1, 3);
}

// Función para probar la conexión
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'OK',
      message: 'Google Apps Script funcionando correctamente',
      timestamp: new Date().toISOString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Función para manejar peticiones OPTIONS (preflight CORS)
function doOptions(e) {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT);
}

// Función para configurar CORS en respuestas
function setCORSHeaders(response) {
  // En Google Apps Script, los headers CORS se manejan automáticamente
  // para peticiones web app cuando se despliega correctamente
  return response;
}
