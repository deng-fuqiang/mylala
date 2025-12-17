// 用户分组数据模型 - JSON文件持久化方案
const fs = require('fs');
const path = require('path');

// 数据存储目录和文件 - 使用应用当前目录
const DATA_DIR = path.join(process.cwd(), 'data');
const GROUPS_FILE = path.join(DATA_DIR, 'groups.json');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 模拟数据库表结构
class Group {
    constructor(id, name, description, created_at = new Date(), updated_at = new Date()) {
        this.id = id;
        this.name = name; // 分组名称，如"管理员"、"普通用户"
        this.description = description; // 分组描述
        this.created_at = created_at;
        this.updated_at = updated_at;
    }
}

// 从文件加载数据
function loadData() {
    try {
        if (fs.existsSync(GROUPS_FILE)) {
            const data = fs.readFileSync(GROUPS_FILE, 'utf8');
            const parsed = JSON.parse(data);
            return {
                groups: parsed.groups.map(group => {
                    return new Group(
                        group.id,
                        group.name,
                        group.description,
                        new Date(group.created_at),
                        new Date(group.updated_at)
                    );
                }),
                nextId: parsed.nextId || 3
            };
        }
    } catch (error) {
        console.error('Failed to load groups data:', error);
    }
    
    // 默认数据
    return {
        groups: [
            // 默认创建两个基本分组
            new Group(1, "管理员", "系统管理员，拥有所有权限"),
            new Group(2, "普通用户", "普通系统用户，拥有基本权限")
        ],
        nextId: 3
    };
}

// 保存数据到文件
function saveData() {
    try {
        const data = {
            groups: groups,
            nextId: nextId
        };
        fs.writeFileSync(GROUPS_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error('Failed to save groups data:', error);
    }
}

// 初始化数据
let { groups, nextId } = loadData();

// 数据访问对象
const GroupDAO = {
    // 创建分组
    create: (groupData) => {
        const group = new Group(
            nextId++,
            groupData.name,
            groupData.description
        );
        groups.push(group);
        saveData();
        return group;
    },
    
    // 根据ID查询分组
    findById: (id) => {
        return groups.find(group => group.id === parseInt(id));
    },
    
    // 根据名称查询分组
    findByName: (name) => {
        return groups.find(group => group.name === name);
    },
    
    // 查询所有分组
    findAll: () => {
        return groups;
    },
    
    // 更新分组信息
    update: (id, groupData) => {
        const index = groups.findIndex(group => group.id === parseInt(id));
        if (index !== -1) {
            groups[index] = {
                ...groups[index],
                ...groupData,
                updated_at: new Date(),
                id: parseInt(id) // 确保ID不被修改
            };
            saveData();
            return groups[index];
        }
        return null;
    },
    
    // 删除分组
    delete: (id) => {
        const index = groups.findIndex(group => group.id === parseInt(id));
        if (index !== -1) {
            // 不能删除默认分组
            if (groups[index].name === "管理员" || groups[index].name === "普通用户") {
                return null;
            }
            const deletedGroup = groups[index];
            groups.splice(index, 1);
            saveData();
            return deletedGroup;
        }
        return null;
    }
};

module.exports = GroupDAO;