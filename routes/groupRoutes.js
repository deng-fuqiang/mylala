const express = require('express');
const router = express.Router();
const GroupDAO = require('../models/groupModel');

// 简单的权限验证中间件
function verifyPermission(req, res, next) {
    // 允许GET请求通过
    if (req.method === 'GET') {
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

// 应用权限验证中间件
router.use(verifyPermission);

// 获取所有分组
router.get('/', (req, res) => {
    const groups = GroupDAO.findAll();
    res.status(200).json(groups);
});

// 根据ID获取分组
router.get('/:id', (req, res) => {
    const group = GroupDAO.findById(req.params.id);
    if (!group) {
        return res.status(404).json({ message: '分组不存在' });
    }
    res.status(200).json(group);
});

// 创建新分组
router.post('/', (req, res) => {
    const { name } = req.body;
    
    // 验证必填字段
    if (!name) {
        return res.status(400).json({ message: '分组名称不能为空' });
    }
    
    // 检查分组名称是否已存在
    if (GroupDAO.findByName(name)) {
        return res.status(400).json({ message: '分组名称已存在' });
    }
    
    // 创建分组
    const newGroup = GroupDAO.create(req.body);
    res.status(201).json({
        message: '分组创建成功',
        group: newGroup
    });
});

// 更新分组信息
router.put('/:id', (req, res) => {
    const groupId = req.params.id;
    const groupData = req.body;
    
    // 检查分组是否存在
    const existingGroup = GroupDAO.findById(groupId);
    if (!existingGroup) {
        return res.status(404).json({ message: '分组不存在' });
    }
    
    // 不能修改默认分组的名称
    if (existingGroup.name === "管理员" || existingGroup.name === "普通用户") {
        if (groupData.name && groupData.name !== existingGroup.name) {
            return res.status(400).json({ message: '不能修改默认分组的名称' });
        }
    } else {
        // 检查新名称是否已存在
        if (groupData.name && groupData.name !== existingGroup.name) {
            if (GroupDAO.findByName(groupData.name)) {
                return res.status(400).json({ message: '分组名称已存在' });
            }
        }
    }
    
    // 更新分组信息
    const updatedGroup = GroupDAO.update(groupId, groupData);
    res.status(200).json({
        message: '分组更新成功',
        group: updatedGroup
    });
});

// 删除分组
router.delete('/:id', (req, res) => {
    const group = GroupDAO.delete(req.params.id);
    if (!group) {
        return res.status(400).json({ message: '不能删除默认分组或分组不存在' });
    }
    
    res.status(200).json({ message: '分组删除成功' });
});

module.exports = router;