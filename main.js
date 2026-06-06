const { app, BrowserWindow, protocol } = require('electron');
const path = require('path');
const fs = require('fs');

// Đăng ký custom scheme 'app' với các đặc quyền để chạy như giao diện web thông thường
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      allowServiceWorkers: true
    }
  }
]);

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
    },
    autoHideMenuBar: true,
  });

  // Tải index.html thông qua protocol app://game/
  mainWindow.loadURL('app://game/index.html');
}

app.whenReady().then(() => {
  // Đăng ký bộ xử lý cho protocol 'app'
  protocol.handle('app', async (request) => {
    let url = request.url;
    let urlPath = new URL(url).pathname;
    
    // Decode đường dẫn để hỗ trợ các ký tự đặc biệt (khoảng trắng, dấu tiếng Việt...)
    urlPath = decodeURIComponent(urlPath);
    
    // Chuẩn hóa đường dẫn để tránh lỗi bảo mật directory traversal
    urlPath = path.normalize(urlPath).replace(/^(\.\.(\/|\\))+/, '');

    const baseDir = app.getAppPath();
    let filePath = path.join(baseDir, 'out', urlPath);

    // Nếu đường dẫn là thư mục hoặc tệp không tồn tại, thử tìm file .html tương ứng hoặc fallback về index.html
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      const htmlPath = filePath + '.html';
      if (fs.existsSync(htmlPath)) {
        filePath = htmlPath;
      } else {
        const indexPath = path.join(baseDir, 'out', 'index.html');
        if (fs.existsSync(indexPath)) {
          filePath = indexPath;
        }
      }
    }

    try {
      const mimeType = getMimeType(filePath);
      const data = fs.readFileSync(filePath);
      return new Response(data, {
        headers: { 'content-type': mimeType }
      });
    } catch (err) {
      console.error('Lỗi khi đọc file tĩnh:', filePath, err);
      return new Response('Không tìm thấy tài nguyên', { status: 404 });
    }
  });

  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Hàm lấy MIME type tương ứng của file
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.html': return 'text/html';
    case '.js': return 'application/javascript';
    case '.css': return 'text/css';
    case '.json': return 'application/json';
    case '.png': return 'image/png';
    case '.jpg': return 'image/jpeg';
    case '.svg': return 'image/svg+xml';
    case '.gif': return 'image/gif';
    case '.ico': return 'image/x-icon';
    case '.woff': return 'font/woff';
    case '.woff2': return 'font/woff2';
    case '.ttf': return 'font/ttf';
    case '.otf': return 'font/otf';
    case '.eot': return 'application/vnd.ms-fontobject';
    default: return 'application/octet-stream';
  }
}
