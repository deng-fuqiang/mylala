const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fileUpload = require('express-fileupload');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

// JWT配置
const JWT_SECRET = 'your-secret-key'; // 在实际项目中应该使用环境变量
// const JWT_EXPIRES_IN = '1h'; // 暂时未使用，注释掉

// 配置中间件
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
// 文件上传中间件
app.use(fileUpload({
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    abortOnLimit: true,
    responseOnLimit: '文件大小超过限制（5MB）'
}));

// 静态文件服务
// 先处理admin.html的认证检查
app.get('/admin.html', (req, res, next) => {
    // 对于直接的浏览器访问，我们先允许页面加载
    // 前端的JavaScript会在页面加载时检查localStorage中的token
    // 如果没有token，前端会自动重定向到登录页面
    // 我们保留这个路由处理，主要是为了API调用时的认证检查
    next();
});

// 其他静态文件直接提供
app.use(express.static(path.join(__dirname, 'public')));

// 添加上传图片的静态文件服务
const uploadPath = path.join(process.cwd(), 'uploads');
app.use('/exhibition', express.static(path.join(uploadPath, 'exhibition')));

// JWT验证中间件
function verifyJWT(req, res, next) {
    // 允许登录请求和注册请求通过，这是获取令牌的入口
    // 当中间件应用到/api/users路由时，req.path只会返回相对路径，如/login或/register
    if (req.path === '/login' || req.path === '/register') {
        return next();
    }
    
    console.log('=== JWT验证中间件开始执行 ===');
    console.log('请求路径:', req.path);
    console.log('请求方法:', req.method);
    console.log('原始URL:', req.originalUrl);
    
    // 从请求头中获取token
    const authHeader = req.headers['authorization'];
    console.log('Authorization头:', authHeader);
    
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    console.log('提取的token:', token);
    
    if (!token) {
        console.log('未提供认证令牌');
        return res.status(401).json({ message: '未提供认证令牌' });
    }
    
    // 验证token
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            console.log('无效的认证令牌:', err.message);
            return res.status(403).json({ message: '无效的认证令牌' });
        }
        
        console.log('验证成功，用户信息:', user);
        
        // 将用户信息保存到请求对象中
        req.user = user;
        console.log('设置req.user:', req.user);
        next();
    });
}

// 权限验证中间件
function verifyPermission(req, res, next) {
    // 对于GET请求，允许所有用户访问
    if (req.method === 'GET') {
        return next();
    }
    
    // 检查用户是否为管理员
    if (req.user && req.user.group === '管理员') {
        return next();
    }
    
    // 权限不足
    res.status(403).json({ message: '权限不足，只有管理员可以执行此操作' });
}

// 路由导入
const userRoutes = require('./routes/userRoutes');
const groupRoutes = require('./routes/groupRoutes');
const exhibitionRoutes = require('./routes/exhibitionRoutes');

// 使用路由，为用户和分组路由添加JWT验证
app.use('/api/users', verifyJWT, userRoutes);
app.use('/api/groups', verifyJWT, verifyPermission, groupRoutes);
app.use('/api/exhibition', verifyJWT, verifyPermission, exhibitionRoutes);

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});
