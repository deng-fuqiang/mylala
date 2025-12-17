// 展览图片数据模型 - JSON文件持久化方案
const fs = require('fs');
const path = require('path');

// 数据存储目录和文件 - 使用应用当前目录
const DATA_DIR = path.join(process.cwd(), 'data');
const EXHIBITION_FILE = path.join(DATA_DIR, 'exhibition.json');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 模拟数据库表结构

// 1. 图片元数据字段配置
class MetadataField {
    constructor(id, name, label, type, required = false, options = [], order = 0, created_at = new Date(), updated_at = new Date()) {
        this.id = id;
        this.name = name;           // 字段名（唯一标识符）
        this.label = label;         // 显示标签
        this.type = type;           // 字段类型：text, select, date, textarea等
        this.required = required;   // 是否必填
        this.options = options;     // 下拉选项（针对select类型）
        this.order = order;         // 显示顺序
        this.created_at = created_at;
        this.updated_at = updated_at;
    }
}

// 2. 展览图片
class ExhibitionImage {
    constructor(id, filename, url, size, metadata = {}, created_at = new Date(), updated_at = new Date()) {
        this.id = id;
        this.filename = filename;   // 原始文件名
        this.url = url;             // 访问URL
        this.size = size;           // 文件大小（字节）
        this.metadata = metadata;   // 动态元数据（JSON对象）
        this.created_at = created_at;
        this.updated_at = updated_at;
    }
}

// 从文件加载数据
function loadData() {
    try {
        if (fs.existsSync(EXHIBITION_FILE)) {
            const data = fs.readFileSync(EXHIBITION_FILE, 'utf8');
            const parsed = JSON.parse(data);
            return {
                metadataFields: parsed.metadataFields.map(field => {
                    return new MetadataField(
                        field.id,
                        field.name,
                        field.label,
                        field.type,
                        field.required,
                        field.options,
                        field.order,
                        new Date(field.created_at),
                        new Date(field.updated_at)
                    );
                }),
                exhibitionImages: parsed.exhibitionImages.map(image => {
                    return new ExhibitionImage(
                        image.id,
                        image.filename,
                        image.url,
                        image.size,
                        image.metadata,
                        new Date(image.created_at),
                        new Date(image.updated_at)
                    );
                }),
                nextFieldId: parsed.nextFieldId || 1,
                nextImageId: parsed.nextImageId || 1
            };
        }
    } catch (error) {
        console.error('Failed to load exhibition data:', error);
    }
    
    // 默认数据
    return {
        metadataFields: [],
        exhibitionImages: [],
        nextFieldId: 1,
        nextImageId: 1
    };
}

// 保存数据到文件
function saveData() {
    try {
        const data = {
            metadataFields: metadataFields,
            exhibitionImages: exhibitionImages,
            nextFieldId: nextFieldId,
            nextImageId: nextImageId
        };
        fs.writeFileSync(EXHIBITION_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error('Failed to save exhibition data:', error);
    }
}

// 初始化数据
let { metadataFields, exhibitionImages, nextFieldId, nextImageId } = loadData();

// 应用启动时自动创建一些默认元数据字段（如果不存在）
if (metadataFields.length === 0) {
    metadataFields.push(new MetadataField(
        nextFieldId++,
        "image_name",
        "图片名称",
        "text",
        true,
        [],
        1
    ));
    metadataFields.push(new MetadataField(
        nextFieldId++,
        "era",
        "时代/时期",
        "select",
        false,
        ["古代", "近代", "现代", "当代"],
        2
    ));
    metadataFields.push(new MetadataField(
        nextFieldId++,
        "description",
        "描述",
        "textarea",
        false,
        [],
        3
    ));
    saveData();
}

// 元数据验证方法
const validateMetadata = (metadata) => {
    const errors = [];
    
    for (const field of metadataFields) {
        const value = metadata[field.name];
        
        // 必填字段验证
        if (field.required && !value) {
            errors.push(`字段 ${field.label} 是必填项`);
            continue;
        }
        
        // 如果字段值不存在，跳过后续验证
        if (!value) continue;
        
        // 类型验证
        switch (field.type) {
            case 'text':
            case 'textarea':
                if (typeof value !== 'string') {
                    errors.push(`字段 ${field.label} 必须是文本类型`);
                }
                break;
                
            case 'select':
                if (!field.options.includes(value)) {
                    errors.push(`字段 ${field.label} 的值必须是 ${field.options.join(', ')} 之一`);
                }
                break;
                
            case 'date': {
                const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
                if (!dateRegex.test(value)) {
                    errors.push(`字段 ${field.label} 必须是有效的日期格式 (YYYY-MM-DD)`);
                }
                break;
            }
                
            // 可以根据需要添加更多类型验证
        }
    }
    
    return errors;
};

// 数据访问对象
const ExhibitionDAO = {
    // ************************
    // 元数据字段管理
    // ************************
    
    // 获取所有元数据字段
    getAllMetadataFields: () => {
        return [...metadataFields].sort((a, b) => a.order - b.order);
    },
    
    // 根据ID获取元数据字段
    getMetadataFieldById: (id) => {
        return metadataFields.find(field => field.id === parseInt(id));
    },
    
    // 创建元数据字段
    createMetadataField: (fieldData) => {
        const newField = new MetadataField(
            nextFieldId++,
            fieldData.name,
            fieldData.label,
            fieldData.type,
            fieldData.required || false,
            fieldData.options || [],
            fieldData.order || 0
        );
        metadataFields.push(newField);
        saveData();
        return newField;
    },
    
    // 更新元数据字段
    updateMetadataField: (id, fieldData) => {
        const index = metadataFields.findIndex(field => field.id === parseInt(id));
        if (index !== -1) {
            const oldField = metadataFields[index];
            const updatedField = {
                ...oldField,
                ...fieldData,
                updated_at: new Date(),
                id: parseInt(id) // 确保ID不被修改
            };
            
            // 处理字段名称变更
            if (oldField.name !== updatedField.name) {
                // 更新所有图片中的元数据字段名
                for (const image of exhibitionImages) {
                    if (image.metadata[oldField.name]) {
                        image.metadata[updatedField.name] = image.metadata[oldField.name];
                        delete image.metadata[oldField.name];
                    }
                }
            }
            
            metadataFields[index] = updatedField;
            saveData();
            return updatedField;
        }
        return null;
    },
    
    // 删除元数据字段
    deleteMetadataField: (id) => {
        const index = metadataFields.findIndex(field => field.id === parseInt(id));
        if (index !== -1) {
            const deletedField = metadataFields[index];
            metadataFields.splice(index, 1);
            
            // 联动清理：删除所有图片中对应的元数据
            for (const image of exhibitionImages) {
                if (image.metadata[deletedField.name]) {
                    delete image.metadata[deletedField.name];
                }
            }
            
            saveData();
            return deletedField;
        }
        return null;
    },
    
    // ************************
    // 展览图片管理
    // ************************
    
    // 获取所有展览图片
    getAllImages: () => {
        return [...exhibitionImages];
    },
    
    // 根据ID获取展览图片
    getImageById: (id) => {
        return exhibitionImages.find(image => image.id === parseInt(id));
    },
    
    // 创建展览图片
    createImage: (imageData) => {
        // 验证元数据
        const metadata = imageData.metadata || {};
        const validationErrors = validateMetadata(metadata);
        if (validationErrors.length > 0) {
            throw new Error(`元数据验证失败: ${validationErrors.join(', ')}`);
        }
        
        const newImage = new ExhibitionImage(
            nextImageId++,
            imageData.filename,
            imageData.url,
            imageData.size,
            metadata
        );
        exhibitionImages.push(newImage);
        saveData();
        return newImage;
    },
    
    // 更新展览图片
    updateImage: (id, imageData) => {
        const index = exhibitionImages.findIndex(image => image.id === parseInt(id));
        if (index !== -1) {
            // 如果更新了元数据，进行验证
            if (imageData.metadata) {
                const validationErrors = validateMetadata(imageData.metadata);
                if (validationErrors.length > 0) {
                    throw new Error(`元数据验证失败: ${validationErrors.join(', ')}`);
                }
            }
            
            exhibitionImages[index] = {
                ...exhibitionImages[index],
                ...imageData,
                updated_at: new Date(),
                id: parseInt(id) // 确保ID不被修改
            };
            saveData();
            return exhibitionImages[index];
        }
        return null;
    },
    
    // 删除展览图片
    deleteImage: (id) => {
        const index = exhibitionImages.findIndex(image => image.id === parseInt(id));
        if (index !== -1) {
            const deletedImage = exhibitionImages[index];
            exhibitionImages.splice(index, 1);
            saveData();
            return deletedImage;
        }
        return null;
    },

    // 搜索展览图片
    searchImages: (keyword, page = 1, pageSize = 10) => {
        // 如果没有关键字，返回所有图片
        if (!keyword) {
            return {
                images: [...exhibitionImages],
                total: exhibitionImages.length,
                page: 1,
                pageSize: exhibitionImages.length
            };
        }

        // 搜索逻辑：遍历所有图片，检查元数据中是否包含关键字
        const searchResults = exhibitionImages.filter(image => {
            // 搜索文件名
            if (image.filename.toLowerCase().includes(keyword.toLowerCase())) {
                return true;
            }
            
            // 搜索元数据
            for (const [, value] of Object.entries(image.metadata)) {
                if (value && value.toString().toLowerCase().includes(keyword.toLowerCase())) {
                    return true;
                }
            }
            
            return false;
        });

        // 分页处理
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedResults = searchResults.slice(startIndex, endIndex);

        return {
            images: paginatedResults,
            total: searchResults.length,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        };
    },

};

module.exports = ExhibitionDAO;