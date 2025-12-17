# Mylala 项目说明文档

## 项目简介
Mylala 是一个基于 Node.js 的后端管理系统，提供用户管理、分组管理以及展览图片管理等功能。系统采用 JWT 进行身份认证，并通过 Express 框架实现 RESTful API 接口。

## 功能特性
- **用户管理**：支持注册、登录、获取用户列表、更新用户信息、删除用户及批量删除用户。
- **分组管理**：支持获取所有分组、获取单个分组、创建分组、更新分组信息及删除分组。
- **展览图片管理**：支持上传展览图片、获取所有展览图片、搜索展览图片、获取元数据字段配置、创建、更新和删除元数据字段及展览图片。
- **权限控制**：通过 JWT 认证和权限验证中间件确保接口安全访问。

## 技术栈
- **后端**：Node.js + Express
- **数据库**：本地文件模拟数据库（JSON 格式）
- **认证机制**：JWT（JSON Web Token）
- **前端界面**：HTML + JavaScript（含管理后台界面）

## 目录结构
```
mylala/
├── models/               # 数据模型定义
│   ├── exhibitionModel.js # 展览图片数据模型
│   ├── groupModel.js      # 分组数据模型
│   └── userModel.js       # 用户数据模型
├── routes/               # API 路由定义
│   ├── exhibitionRoutes.js# 展览图片相关路由
│   ├── groupRoutes.js     # 分组相关路由
│   └── userRoutes.js      # 用户相关路由
├── public/               # 静态资源文件
│   ├── admin.html         # 管理后台页面
│   └── index.html         # 用户注册/登录页面
├── server.js              # 服务启动入口文件
├── API_DOCUMENTATION.md  # API 接口文档
├── package.json           # 项目配置文件
└── .gitignore             # Git 忽略文件配置
```

## 安装与运行
1. **安装依赖**
   ```bash
   npm install
   ```

2. **启动服务**
   ```bash
   node server.js
   ```

3. **访问地址**
   - 前端页面：`http://localhost:3000`
   - 管理后台：`http://localhost:3000/admin.html`

## 接口文档
详见 [API_DOCUMENTATION.md](API_DOCUMENTATION.md) 文件，包含所有 API 接口的请求参数、响应格式及示例代码。

## 贡献指南
欢迎提交 Issue 和 Pull Request。请遵循项目代码风格并确保测试通过后再提交。

## 许可证
本项目采用 MIT 许可证，详见 LICENSE 文件。