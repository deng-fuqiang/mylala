const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const ExhibitionDAO = require('../models/exhibitionModel');

// 图片存储目录 - 使用应用当前目录
const IMAGE_DIR = path.join(process.cwd(), 'uploads', 'exhibition');

// 支持的图片格式
const ALLOWED_IMAGE_TYPES = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp'
};

// 文件大小限制（5MB）
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// 获取所有展览图片
router.get('/', (req, res) => {
    try {
        // 从DAO获取所有图片，包括元数据
        const images = ExhibitionDAO.getAllImages();
        
        res.status(200).json({
            message: '获取展览图片成功',
            images: images
        });
    } catch (error) {
        console.error('获取展览图片失败:', error);
        res.status(500).json({ message: '获取展览图片失败', error: error.message });
    }
});

// 搜索展览图片
router.get('/search', (req, res) => {
    try {
        const keyword = req.query.keyword || '';
        const page = parseInt(req.query.page) || 1;
        const pageSize = parseInt(req.query.pageSize) || 10;
        
        // 从DAO获取搜索结果
        const searchResults = ExhibitionDAO.searchImages(keyword, page, pageSize);
        
        res.status(200).json({
            message: '搜索展览图片成功',
            ...searchResults
        });
    } catch (error) {
        console.error('搜索展览图片失败:', error);
        res.status(500).json({ message: '搜索展览图片失败', error: error.message });
    }
});

// 获取元数据字段配置
router.get('/metadata-fields', (req, res) => {
    try {
        const fields = ExhibitionDAO.getAllMetadataFields();
        res.status(200).json({
            message: '获取元数据字段配置成功',
            fields: fields
        });
    } catch (error) {
        console.error('获取元数据字段配置失败:', error);
        res.status(500).json({ message: '获取元数据字段配置失败', error: error.message });
    }
});

// 根据ID获取元数据字段
router.get('/metadata-fields/:id', (req, res) => {
    try {
        const id = req.params.id;
        const field = ExhibitionDAO.getMetadataFieldById(id);
        if (field) {
            res.status(200).json({
                message: '获取元数据字段成功',
                field: field
            });
        } else {
            res.status(404).json({ message: '元数据字段不存在' });
        }
    } catch (error) {
        console.error('获取元数据字段失败:', error);
        res.status(500).json({ message: '获取元数据字段失败', error: error.message });
    }
});

// 创建元数据字段
router.post('/metadata-fields', (req, res) => {
    try {
        const fieldData = req.body;
        const newField = ExhibitionDAO.createMetadataField(fieldData);
        res.status(201).json({
            message: '创建元数据字段成功',
            field: newField
        });
    } catch (error) {
        console.error('创建元数据字段失败:', error);
        res.status(500).json({ message: '创建元数据字段失败', error: error.message });
    }
});

// 更新元数据字段
router.put('/metadata-fields/:id', (req, res) => {
    try {
        const id = req.params.id;
        const fieldData = req.body;
        const updatedField = ExhibitionDAO.updateMetadataField(id, fieldData);
        if (updatedField) {
            res.status(200).json({
                message: '更新元数据字段成功',
                field: updatedField
            });
        } else {
            res.status(404).json({ message: '元数据字段不存在' });
        }
    } catch (error) {
        console.error('更新元数据字段失败:', error);
        res.status(500).json({ message: '更新元数据字段失败', error: error.message });
    }
});

// 删除元数据字段
router.delete('/metadata-fields/:id', (req, res) => {
    try {
        const id = req.params.id;
        const deletedField = ExhibitionDAO.deleteMetadataField(id);
        if (deletedField) {
            res.status(200).json({
                message: '删除元数据字段成功',
                field: deletedField
            });
        } else {
            res.status(404).json({ message: '元数据字段不存在' });
        }
    } catch (error) {
        console.error('删除元数据字段失败:', error);
        res.status(500).json({ message: '删除元数据字段失败', error: error.message });
    }
});

// 上传展览图片
router.post('/upload', (req, res) => {
    try {
        // 检查是否有文件上传
        if (!req.files || !req.files.image) {
            return res.status(400).json({ message: '请选择要上传的图片' });
        }
        
        const image = req.files.image;
        
        // 检查文件大小
        if (image.size > MAX_FILE_SIZE) {
            return res.status(400).json({ message: `图片大小不能超过${MAX_FILE_SIZE / 1024 / 1024}MB` });
        }
        
        // 检查文件类型
        if (!ALLOWED_IMAGE_TYPES[image.mimetype]) {
            return res.status(400).json({ message: '只支持JPG、PNG、GIF和WebP格式的图片' });
        }
        
        // 生成唯一文件名
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ALLOWED_IMAGE_TYPES[image.mimetype]}`;
        const filePath = path.join(IMAGE_DIR, fileName);
        
        // 确保保存目录存在
        if (!fs.existsSync(IMAGE_DIR)) {
            fs.mkdirSync(IMAGE_DIR, { recursive: true });
        }
        
        // 保存图片
        image.mv(filePath, (err) => {
            if (err) {
                console.error('上传图片失败:', err);
                return res.status(500).json({ message: '上传图片失败', error: err.message });
            }
            
            // 处理元数据
            let metadata = {};
            
            // 从req.body中提取元数据
            if (req.body) {
                // 遍历请求体，提取所有元数据字段
                for (const [key, value] of Object.entries(req.body)) {
                    // 跳过可能的用户信息等非元数据字段
                    if (key !== 'user') {
                        metadata[key] = value;
                    }
                }
            }
            
            // 将图片信息和元数据保存到DAO
            try {
                const newImage = ExhibitionDAO.createImage({
                    filename: fileName,
                    url: `/exhibition/${fileName}`,
                    size: image.size,
                    metadata: metadata
                });
                
                res.status(200).json({
                    message: '上传图片成功',
                    image: newImage
                });
            } catch (error) {
                console.error('保存图片信息失败:', error);
                return res.status(400).json({ message: error.message });
            }
        });
    } catch (error) {
        console.error('上传图片失败:', error);
        res.status(500).json({ message: '上传图片失败', error: error.message });
    }
});

// 更新图片元数据
router.put('/:id/metadata', (req, res) => {
    try {
        const id = req.params.id;
        const metadata = req.body;
        
        // 从DAO中更新图片元数据
        const updatedImage = ExhibitionDAO.updateImage(id, { metadata });
        if (updatedImage) {
            res.status(200).json({
                message: '更新元数据成功',
                image: updatedImage
            });
        } else {
            res.status(404).json({ message: '图片不存在' });
        }
    } catch (error) {
        console.error('更新元数据失败:', error);
        res.status(500).json({ message: '更新元数据失败', error: error.message });
    }
});

// 删除展览图片
router.delete('/:id', (req, res) => {
    try {
        const id = req.params.id;
        
        // 从DAO中获取图片信息
        const image = ExhibitionDAO.getImageById(id);
        if (!image) {
            return res.status(404).json({ message: '图片不存在' });
        }
        
        // 删除物理文件
        const filePath = path.join(IMAGE_DIR, image.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        // 从DAO中删除图片记录
        const deletedImage = ExhibitionDAO.deleteImage(id);
        
        if (deletedImage) {
            res.status(200).json({ message: '删除图片成功' });
        } else {
            res.status(404).json({ message: '图片不存在' });
        }
    } catch (error) {
        console.error('删除图片失败:', error);
        res.status(500).json({ message: '删除图片失败', error: error.message });
    }
});

module.exports = router;
