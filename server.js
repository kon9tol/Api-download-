const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const ytdl = require('ytdl-core');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Endpoint untuk download
app.post('/api/download', async (req, res) => {
    try {
        const { url, platform, format } = req.body;
        
        if (!url || !platform || !format) {
            return res.status(400).json({
                success: false,
                message: 'Parameter url, platform, dan format diperlukan'
            });
        }
        
        // Generate job ID
        const jobId = 'job_' + Math.random().toString(36).substr(2, 9);
        
        let downloadUrl;
        
        if (platform === 'youtube') {
            downloadUrl = await downloadYouTube(url, format, jobId);
        } else if (platform === 'tiktok') {
            downloadUrl = await downloadTikTok(url, format, jobId);
        } else {
            return res.status(400).json({
                success: false,
                message: 'Platform tidak didukung'
            });
        }
        
        res.json({
            success: true,
            message: 'Download berhasil diproses',
            data: {
                jobId,
                platform,
                format,
                downloadUrl
            }
        });
        
    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat memproses download'
        });
    }
});

// Fungsi untuk download YouTube
async function downloadYouTube(url, format, jobId) {
    try {
        // Validasi URL YouTube
        if (!ytdl.validateURL(url)) {
            throw new Error('URL YouTube tidak valid');
        }
        
        const info = await ytdl.getInfo(url);
        const outputPath = path.join(__dirname, 'downloads', `${jobId}.${format}`);
        
        if (format === 'mp3') {
            // Download sebagai audio
            const audio = ytdl(url, { 
                quality: 'highestaudio',
                filter: 'audioonly'
            });
            
            const writeStream = fs.createWriteStream(outputPath);
            audio.pipe(writeStream);
            
            return new Promise((resolve, reject) => {
                writeStream.on('finish', () => {
                    resolve(`/downloads/${jobId}.${format}`);
                });
                
                writeStream.on('error', reject);
                audio.on('error', reject);
            });
        } else {
            // Download sebagai video
            const video = ytdl(url, { 
                quality: 'highest'
            });
            
            const writeStream = fs.createWriteStream(outputPath);
            video.pipe(writeStream);
            
            return new Promise((resolve, reject) => {
                writeStream.on('finish', () => {
                    resolve(`/downloads/${jobId}.${format}`);
                });
                
                writeStream.on('error', reject);
                video.on('error', reject);
            });
        }
    } catch (error) {
        console.error('YouTube download error:', error);
        throw new Error('Gagal mendownload dari YouTube');
    }
}

// Fungsi untuk download TikTok (simulasi)
async function downloadTikTok(url, format, jobId) {
    try {
        // Simulasi download TikTok
        // Di production, gunakan API pihak ketiga yang valid
        const outputPath = path.join(__dirname, 'downloads', `${jobId}.${format}`);
        
        // Simulasi proses download
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Return path download (simulasi)
        return `/downloads/${jobId}.${format}`;
    } catch (error) {
        console.error('TikTok download error:', error);
        throw new Error('Gagal mendownload dari TikTok');
    }
}

// Endpoint untuk serve file download
app.get('/downloads/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'downloads', filename);
    
    if (fs.existsSync(filePath)) {
        res.download(filePath, filename, (err) => {
            if (err) {
                console.error('Download error:', err);
                res.status(500).send('Error downloading file');
            }
        });
    } else {
        res.status(404).send('File not found');
    }
});

// Buat folder downloads jika belum ada
const downloadsDir = path.join(__dirname, 'downloads');
if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir);
}

// Jalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});￼Enter
