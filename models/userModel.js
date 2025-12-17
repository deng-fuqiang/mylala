// 用户数据模型 - JSON文件持久化方案
const fs = require('fs');
const path = require('path');

// 数据存储目录和文件 - 使用应用当前目录
const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 模拟数据库表结构
class User {
    constructor(id, username, password, email, phone, group = "普通用户", created_at = new Date(), updated_at = new Date()) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.email = email;
        this.phone = phone;
        this.group = group; // 用户分组/角色，默认为普通用户
        this.created_at = created_at;
        this.updated_at = updated_at;
    }
}

// 从文件加载数据
function loadData() {
    try {
        if (fs.existsSync(USERS_FILE)) {
            const data = fs.readFileSync(USERS_FILE, 'utf8');
            const parsed = JSON.parse(data);
            return {
                users: parsed.users.map(user => {
                    // 转换日期字符串为Date对象
                    return new User(
                        user.id,
                        user.username,
                        user.password,
                        user.email,
                        user.phone,
                        user.group,
                        new Date(user.created_at),
                        new Date(user.updated_at)
                    );
                }),
                nextId: parsed.nextId || 1
            };
        }
    } catch (error) {
        console.error('Failed to load users data:', error);
    }
    
    // 默认数据
    return {
        users: [],
        nextId: 1
    };
}

// 保存数据到文件
function saveData() {
    try {
        const data = {
            users: users,
            nextId: nextId
        };
        fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error('Failed to save users data:', error);
    }
}

// 初始化数据
let { users, nextId } = loadData();

// 应用启动时自动创建一个管理员用户（如果不存在）
if (users.length === 0) {
    users.push(new User(
        nextId++,
        "admin",
        "admin123",
        "admin@example.com",
        "13800138000",
        "管理员"
    ));
    saveData();
}

// 数据访问对象
const UserDAO = {
    // 创建用户
    create: (userData) => {
        const user = new User(
            nextId++,
            userData.username,
            userData.password,
            userData.email,
            userData.phone,
            userData.group // 添加用户分组参数
        );
        users.push(user);
        saveData();
        return user;
    },
    
    // 根据ID查询用户
    findById: (id) => {
        return users.find(user => user.id === parseInt(id));
    },
    
    // 根据用户名查询用户
    findByUsername: (username) => {
        return users.find(user => user.username === username);
    },
    
    // 根据邮箱查询用户
    findByEmail: (email) => {
        return users.find(user => user.email === email);
    },
    
    // 根据手机号码查询用户
    findByPhone: (phone) => {
        return users.find(user => user.phone === phone);
    },
    
    // 查询所有用户，支持搜索和分页
    findAll: (query = {}, page = 1, limit = 10) => {
        let filteredUsers = [...users];
        
        // 搜索功能
        if (query.username) {
            filteredUsers = filteredUsers.filter(user => 
                user.username.toLowerCase().includes(query.username.toLowerCase())
            );
        }
        
        if (query.email) {
            filteredUsers = filteredUsers.filter(user => 
                user.email.toLowerCase().includes(query.email.toLowerCase())
            );
        }
        
        if (query.phone) {
            filteredUsers = filteredUsers.filter(user => 
                user.phone && user.phone.includes(query.phone)
            );
        }
        
        if (query.group) {
            filteredUsers = filteredUsers.filter(user => 
                user.group.toLowerCase().includes(query.group.toLowerCase())
            );
        }
        
        if (query.id) {
            filteredUsers = filteredUsers.filter(user => 
                user.id.toString().includes(query.id.toString())
            );
        }
        
        // 分页功能
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
        
        return {
            users: paginatedUsers,
            total: filteredUsers.length,
            page: page,
            limit: limit,
            totalPages: Math.ceil(filteredUsers.length / limit)
        };
    },
    
    // 更新用户信息
    update: (id, userData) => {
        const index = users.findIndex(user => user.id === parseInt(id));
        if (index !== -1) {
            users[index] = {
                ...users[index],
                ...userData,
                updated_at: new Date(),
                id: parseInt(id) // 确保ID不被修改
            };
            saveData();
            return users[index];
        }
        return null;
    },
    
    // 删除用户
    delete: (id) => {
        const index = users.findIndex(user => user.id === parseInt(id));
        if (index !== -1) {
            const deletedUser = users[index];
            users.splice(index, 1);
            saveData();
            return deletedUser;
        }
        return null;
    },
    
    // 批量删除用户
    deleteBatch: (ids) => {
        const deletedUsers = [];
        ids.forEach(id => {
            const index = users.findIndex(user => user.id === parseInt(id));
            if (index !== -1) {
                const deletedUser = users[index];
                users.splice(index, 1);
                deletedUsers.push(deletedUser);
            }
        });
        saveData();
        return deletedUsers;
    }
};

module.exports = UserDAO;
