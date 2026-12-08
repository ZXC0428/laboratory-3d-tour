'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.mov':'video/quicktime','.mp4':'video/mp4','.txt':'text/plain; charset=utf-8'};
const server = http.createServer((req, res) => {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405, {'Allow':'GET, HEAD'}); return res.end(); }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); }
    catch { res.writeHead(400); return res.end(); }
    if (pathname.includes('\0')) { res.writeHead(400); return res.end(); }
    const target = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!target.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
    fs.stat(target, (error, stat) => {
        if (error || !stat.isFile()) { res.writeHead(404); return res.end('Not found'); }
        const headers = {'Content-Type': types[path.extname(target).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges':'bytes', 'Cache-Control':'no-cache'};
        let start = 0, end = stat.size - 1, status = 200;
        if (req.headers.range) {
            const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
            if (!range || (!range[1] && !range[2])) { res.writeHead(416, {'Content-Range': 'bytes */' + stat.size}); return res.end(); }
            if (!range[1]) { const suffix = Number(range[2]); start = Math.max(0, stat.size - suffix); }
            else { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); }
            if (start > end || start >= stat.size) { res.writeHead(416, {'Content-Range': 'bytes */' + stat.size}); return res.end(); }
            status = 206; headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + stat.size;
        }
        headers['Content-Length'] = end - start + 1; res.writeHead(status, headers);
        if (req.method === 'HEAD') return res.end();
        const stream = fs.createReadStream(target, {start, end});
        stream.on('error', () => res.destroy()); stream.pipe(res);
    });
});
server.on('error', error => { console.error('本機伺服器無法啟動：' + error.message); process.exitCode = 1; });
server.listen(4173, '127.0.0.1', () => {
    console.log('人工智慧暨巨量資料實驗室 3D 導覽');
    console.log('請在瀏覽器開啟 http://127.0.0.1:4173/');
    console.log('請保持此視窗開啟；按 Ctrl+C 可停止。');
});
