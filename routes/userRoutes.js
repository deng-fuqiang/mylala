const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const UserDAO = require('../models/userModel');

// JWT配置
const JWT_SECRET = 'your-secret-key'; // 在实际项目中应该使用环境变量
const JWT_EXPIRES_IN = '1h';

// 简单的权限验证中间件
function verifyPermission(req, res, next) {
    // 允许GET请求、注册请求和登录请求通过
    if (req.method === 'GET' || req.path === '/register' || req.path === '/login') {
        return next();
    }
    
    // 对于其他请求，只允许管理员访问
    const user = req.user || req.body.user; // 优先从req.user获取（JWT验证后设置），兼容旧的req.body.user方式
    if (user && user.group === '管理员') {
        return next();
    }
    
    // 权限不足
    res.status(403).json({ message: '权限不足，只有管理员可以执行此操作' });
}

// 注册新用户
router.post('/register', (req, res) => {
    const { username, password, email, phone, group } = req.body;
    
    // 验证必填字段
    if (!username || !password || !phone) {
        return res.status(400).json({ message: '用户名、密码和手机号码不能为空' });
    }
    
    // 验证手机号码格式
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
        return res.status(400).json({ message: '请输入有效的11位手机号码' });
    }
    
    // 检查用户名是否已存在
    if (UserDAO.findByUsername(username)) {
        return res.status(400).json({ message: '用户名已存在' });
    }
    
    // 检查邮箱是否已存在（如果提供了邮箱）
    if (email && UserDAO.findByEmail(email)) {
        return res.status(400).json({ message: '邮箱已存在' });
    }
    
    // 检查手机号码是否已存在
    if (UserDAO.findByPhone(phone)) {
        return res.status(400).json({ message: '手机号码已存在' });
    }
    
    // 创建用户，默认分组为普通用户
    const newUser = UserDAO.create({
        username,
        password,
        email,
        phone,
        group: group || '普通用户' // 设置默认分组
    });
    
    // 返回创建的用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({
        message: '注册成功',
        user: userWithoutPassword
    });
});

// 用户登录
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    // 验证必填字段
    if (!username || !password) {
        return res.status(400).json({ message: '用户名和密码不能为空' });
    }
    
    // 查找用户（支持用户名、邮箱或手机号码登录）
    let user = UserDAO.findByUsername(username);
    if (!user) {
        user = UserDAO.findByEmail(username);
    }
    if (!user) {
        user = UserDAO.findByPhone(username);
    }
    
    // 验证用户和密码
    if (!user || user.password !== password) {
        return res.status(401).json({ message: '用户名或密码错误' });
    }
    
    // 返回登录成功信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user;
    
    // 生成JWT令牌
    const token = jwt.sign(userWithoutPassword, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
    });
    
    res.status(200).json({
        message: '登录成功',
        user: userWithoutPassword,
        token: token
    });
});

// 查询所有用户，支持搜索和分页
router.get('/', (req, res) => {
    // 解析查询参数
    const query = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    // 获取用户列表
    const result = UserDAO.findAll(query, page, limit);
    
    // 返回用户列表（不包含密码）
    const usersWithoutPassword = result.users.map(({ password: _, ...user }) => user);
    
    res.status(200).json({
        users: usersWithoutPassword,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages
    });
});

// 根据ID查询用户
router.get('/:id', (req, res) => {
    const user = UserDAO.findById(req.params.id);
    if (!user) {
        return res.status(404).json({ message: '用户不存在' });
    }
    
    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user;
    res.status(200).json(userWithoutPassword);
});

// 更新用户信息（需要管理员权限）
router.put('/:id', verifyPermission, (req, res) => {
    const userId = req.params.id;
    const userData = req.body;
    
    // 检查用户是否存在
    const existingUser = UserDAO.findById(userId);
    if (!existingUser) {
        return res.status(404).json({ message: '用户不存在' });
    }
    
    // 如果更新用户名，检查是否已存在
    if (userData.username && userData.username !== existingUser.username) {
        if (UserDAO.findByUsername(userData.username)) {
            return res.status(400).json({ message: '用户名已存在' });
        }
    }
    
    // 如果更新邮箱，检查是否已存在
    if (userData.email && userData.email !== existingUser.email) {
        if (UserDAO.findByEmail(userData.email)) {
            return res.status(400).json({ message: '邮箱已存在' });
        }
    }
    
    // 如果更新手机号码，验证格式和唯一性
    if (userData.phone) {
        // 验证手机号码格式
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(userData.phone)) {
            return res.status(400).json({ message: '请输入有效的11位手机号码' });
        }
        
        // 检查手机号码是否已存在（排除当前用户）
        const existingUserByPhone = UserDAO.findByPhone(userData.phone);
        if (existingUserByPhone && existingUserByPhone.id !== existingUser.id) {
            return res.status(400).json({ message: '手机号码已存在' });
        }
    }
    
    // 更新用户信息
    const updatedUser = UserDAO.update(userId, userData);
    
    // 返回更新后的用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = updatedUser;
    res.status(200).json({
        message: '更新成功',
        user: userWithoutPassword
    });
});

// 删除用户（需要管理员权限）
router.delete('/:id', verifyPermission, (req, res) => {
    const user = UserDAO.delete(req.params.id);
    if (!user) {
        return res.status(404).json({ message: '用户不存在' });
    }
    
    // 返回删除成功信息
    res.status(200).json({ message: '删除成功' });
});

// 批量删除用户（需要管理员权限）
router.delete('/batch/delete', verifyPermission, (req, res) => {
    const { ids } = req.body;
    
    // 验证必填字段
    if (!ids || !Array.isArray(ids)) {
        return res.status(400).json({ message: '请提供有效的用户ID数组' });
    }
    
    // 执行批量删除
    const deletedUsers = UserDAO.deleteBatch(ids);
    res.status(200).json({
        message: `成功删除 ${deletedUsers.length} 个用户`,
        deletedCount: deletedUsers.length
    });
});

module.exports = router;
