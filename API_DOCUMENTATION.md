# API 文档

## 目录

- [认证](#认证)
- [用户管理](#用户管理)
  - [注册新用户](#注册新用户)
  - [用户登录](#用户登录)
  - [获取用户列表](#获取用户列表)
  - [获取单个用户](#获取单个用户)
  - [更新用户信息](#更新用户信息)
  - [删除用户](#删除用户)
  - [批量删除用户](#批量删除用户)
- [分组管理](#分组管理)
  - [获取所有分组](#获取所有分组)
  - [获取单个分组](#获取单个分组)
  - [创建新分组](#创建新分组)
  - [更新分组信息](#更新分组信息)
  - [删除分组](#删除分组)
- [展览图片管理](#展览图片管理)
  - [获取所有展览图片](#获取所有展览图片)
  - [搜索展览图片](#搜索展览图片)
  - [获取元数据字段配置](#获取元数据字段配置)
  - [获取单个元数据字段](#获取单个元数据字段)
  - [创建元数据字段](#创建元数据字段)
  - [更新元数据字段](#更新元数据字段)
  - [删除元数据字段](#删除元数据字段)
  - [上传展览图片](#上传展览图片)
  - [更新图片元数据](#更新图片元数据)
  - [删除展览图片](#删除展览图片)

## 认证

### JWT 认证

所有 API 请求（除了登录和注册）都需要在请求头中包含 JWT 令牌：

```
Authorization: Bearer <token>
```

令牌有效期为 1 小时。

## 用户管理

### 注册新用户

**POST** `/api/users/register`

#### 请求参数

| 字段名   | 类型   | 必须 | 描述                 | 验证规则                          |
|---------|--------|------|----------------------|-----------------------------------|
| username| string | 是   | 用户名               | 不能为空，唯一                    |
| password| string | 是   | 密码                 | 不能为空                          |
| email   | string | 否   | 邮箱                 | 可选，唯一                        |
| phone   | string | 是   | 手机号码             | 11位有效手机号码，唯一            |
| group   | string | 否   | 用户分组             | 默认为"普通用户"                  |

#### 响应

**成功 (201 Created)**

```json
{
  "message": "注册成功",
  "user": {
    "id": "1",
    "username": "testuser",
    "email": "test@example.com",
    "phone": "13800138000",
    "group": "普通用户",
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

**错误响应**

- `400 Bad Request`: 缺少必填字段或验证失败
- `409 Conflict`: 用户名、邮箱或手机号码已存在

#### 示例代码

```javascript
// JavaScript (Fetch API)
fetch('/api/users/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'testuser',
    password: 'password123',
    email: 'test@example.com',
    phone: '13800138000',
    group: '普通用户'
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

### 用户登录

**POST** `/api/users/login`

#### 请求参数

| 字段名   | 类型   | 必须 | 描述                 | 验证规则                          |
|---------|--------|------|----------------------|-----------------------------------|
| username| string | 是   | 用户名/邮箱/手机号码  | 不能为空                          |
| password| string | 是   | 密码                 | 不能为空                          |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "登录成功",
  "user": {
    "id": "1",
    "username": "testuser",
    "email": "test@example.com",
    "phone": "13800138000",
    "group": "普通用户",
    "createdAt": "2023-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**错误响应**

- `400 Bad Request`: 缺少必填字段
- `401 Unauthorized`: 用户名或密码错误

#### 示例代码

```javascript
// JavaScript (Fetch API)
fetch('/api/users/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'testuser',
    password: 'password123'
  })
})
.then(response => response.json())
.then(data => {
  // 保存 token 到 localStorage
  localStorage.setItem('token', data.token);
  console.log(data.user);
});
```

### 获取用户列表

**GET** `/api/users`

#### 查询参数

| 字段名 | 类型   | 必须 | 描述                 | 默认值 |
|-------|--------|------|----------------------|--------|
| page  | number | 否   | 页码                 | 1      |
| limit | number | 否   | 每页数量             | 10     |
| search| string | 否   | 搜索关键词           | 空     |

#### 响应

**成功 (200 OK)**

```json
{
  "users": [
    {
      "id": "1",
      "username": "testuser",
      "email": "test@example.com",
      "phone": "13800138000",
      "group": "普通用户",
      "createdAt": "2023-01-01T00:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

#### 示例代码

```python
# Python (Requests)
import requests

token = "your-jwt-token"
headers = {"Authorization": f"Bearer {token}"}

response = requests.get("/api/users?page=1&limit=10", headers=headers)
print(response.json())
```

### 获取单个用户

**GET** `/api/users/:id`

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 用户ID               |

#### 响应

**成功 (200 OK)**

```json
{
  "id": "1",
  "username": "testuser",
  "email": "test@example.com",
  "phone": "13800138000",
  "group": "普通用户",
  "createdAt": "2023-01-01T00:00:00.000Z"
}
```

**错误响应**

- `404 Not Found`: 用户不存在

### 更新用户信息

**PUT** `/api/users/:id`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 用户ID               |

#### 请求体

| 字段名   | 类型   | 必须 | 描述                 | 验证规则                          |
|---------|--------|------|----------------------|-----------------------------------|
| username| string | 否   | 用户名               | 唯一                              |
| password| string | 否   | 密码                 | 可选                              |
| email   | string | 否   | 邮箱                 | 可选，唯一                        |
| phone   | string | 否   | 手机号码             | 11位有效手机号码，唯一            |
| group   | string | 否   | 用户分组             | 可选                              |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "更新成功",
  "user": {
    "id": "1",
    "username": "updateduser",
    "email": "updated@example.com",
    "phone": "13800138000",
    "group": "管理员",
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

**错误响应**

- `400 Bad Request`: 验证失败
- `403 Forbidden`: 权限不足
- `404 Not Found`: 用户不存在

### 删除用户

**DELETE** `/api/users/:id`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 用户ID               |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "删除成功"
}
```

**错误响应**

- `403 Forbidden`: 权限不足
- `404 Not Found`: 用户不存在

### 批量删除用户

**DELETE** `/api/users/batch/delete`

#### 认证要求

- 管理员权限

#### 请求体

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| ids   | array  | 是   | 用户ID数组           |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "成功删除 2 个用户",
  "deletedCount": 2
}
```

**错误响应**

- `400 Bad Request`: 无效的请求体
- `403 Forbidden`: 权限不足

## 分组管理

### 获取所有分组

**GET** `/api/groups`

#### 响应

**成功 (200 OK)**

```json
[
  {
    "id": "1",
    "name": "管理员",
    "createdAt": "2023-01-01T00:00:00.000Z"
  },
  {
    "id": "2",
    "name": "普通用户",
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
]
```

### 获取单个分组

**GET** `/api/groups/:id`

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 分组ID               |

#### 响应

**成功 (200 OK)**

```json
{
  "id": "1",
  "name": "管理员",
  "createdAt": "2023-01-01T00:00:00.000Z"
}
```

**错误响应**

- `404 Not Found`: 分组不存在

### 创建新分组

**POST** `/api/groups`

#### 认证要求

- 管理员权限

#### 请求体

| 字段名 | 类型   | 必须 | 描述                 | 验证规则                          |
|-------|--------|------|----------------------|-----------------------------------|
| name  | string | 是   | 分组名称             | 不能为空，唯一                    |

#### 响应

**成功 (201 Created)**

```json
{
  "message": "分组创建成功",
  "group": {
    "id": "3",
    "name": "编辑",
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

**错误响应**

- `400 Bad Request`: 验证失败
- `403 Forbidden`: 权限不足

### 更新分组信息

**PUT** `/api/groups/:id`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 分组ID               |

#### 请求体

| 字段名 | 类型   | 必须 | 描述                 | 验证规则                          |
|-------|--------|------|----------------------|-----------------------------------|
| name  | string | 否   | 分组名称             | 唯一，不能修改默认分组名称        |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "分组更新成功",
  "group": {
    "id": "3",
    "name": "高级编辑",
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

**错误响应**

- `400 Bad Request`: 验证失败
- `403 Forbidden`: 权限不足
- `404 Not Found`: 分组不存在

### 删除分组

**DELETE** `/api/groups/:id`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 分组ID               |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "分组删除成功"
}
```

**错误响应**

- `400 Bad Request`: 不能删除默认分组
- `403 Forbidden`: 权限不足
- `404 Not Found`: 分组不存在

## 展览图片管理

### 获取所有展览图片

**GET** `/api/exhibition`

#### 响应

**成功 (200 OK)**

```json
{
  "message": "获取展览图片成功",
  "images": [
    {
      "id": "1",
      "filename": "1765864563814-lhu30jbwl.png",
      "url": "/exhibition/1765864563814-lhu30jbwl.png",
      "size": 102400,
      "metadata": {
        "title": "示例图片",
        "description": "这是一张示例图片"
      },
      "createdAt": "2023-01-01T00:00:00.000Z"
    }
  ]
}
```

### 搜索展览图片

**GET** `/api/exhibition/search`

#### 查询参数

| 字段名   | 类型   | 必须 | 描述                 | 默认值 |
|---------|--------|------|----------------------|--------|
| keyword | string | 否   | 搜索关键词           | 空     |
| page    | number | 否   | 页码                 | 1      |
| pageSize| number | 否   | 每页数量             | 10     |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "搜索展览图片成功",
  "images": [
    {
      "id": "1",
      "filename": "1765864563814-lhu30jbwl.png",
      "url": "/exhibition/1765864563814-lhu30jbwl.png",
      "size": 102400,
      "metadata": {
        "title": "示例图片",
        "description": "这是一张示例图片"
      },
      "createdAt": "2023-01-01T00:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 10,
  "totalPages": 1
}
```

### 获取元数据字段配置

**GET** `/api/exhibition/metadata-fields`

#### 响应

**成功 (200 OK)**

```json
{
  "message": "获取元数据字段配置成功",
  "fields": [
    {
      "id": "1",
      "name": "title",
      "label": "标题",
      "type": "text",
      "required": true
    },
    {
      "id": "2",
      "name": "description",
      "label": "描述",
      "type": "textarea",
      "required": false
    }
  ]
}
```

### 获取单个元数据字段

**GET** `/api/exhibition/metadata-fields/:id`

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 元数据字段ID         |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "获取元数据字段成功",
  "field": {
    "id": "1",
    "name": "title",
    "label": "标题",
    "type": "text",
    "required": true
  }
}
```

**错误响应**

- `404 Not Found`: 元数据字段不存在

### 创建元数据字段

**POST** `/api/exhibition/metadata-fields`

#### 认证要求

- 管理员权限

#### 请求体

| 字段名   | 类型   | 必须 | 描述                 |
|---------|--------|------|----------------------|
| name    | string | 是   | 字段名               |
| label   | string | 是   | 显示标签             |
| type    | string | 是   | 字段类型             |
| required| boolean| 否   | 是否必填             |

#### 响应

**成功 (201 Created)**

```json
{
  "message": "创建元数据字段成功",
  "field": {
    "id": "3",
    "name": "author",
    "label": "作者",
    "type": "text",
    "required": false
  }
}
```

**错误响应**

- `400 Bad Request`: 验证失败
- `403 Forbidden`: 权限不足

### 更新元数据字段

**PUT** `/api/exhibition/metadata-fields/:id`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 元数据字段ID         |

#### 请求体

| 字段名   | 类型   | 必须 | 描述                 |
|---------|--------|------|----------------------|
| name    | string | 否   | 字段名               |
| label   | string | 否   | 显示标签             |
| type    | string | 否   | 字段类型             |
| required| boolean| 否   | 是否必填             |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "更新元数据字段成功",
  "field": {
    "id": "3",
    "name": "author",
    "label": "作者名称",
    "type": "text",
    "required": true
  }
}
```

**错误响应**

- `403 Forbidden`: 权限不足
- `404 Not Found`: 元数据字段不存在

### 删除元数据字段

**DELETE** `/api/exhibition/metadata-fields/:id`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 元数据字段ID         |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "删除元数据字段成功",
  "field": {
    "id": "3",
    "name": "author",
    "label": "作者名称",
    "type": "text",
    "required": true
  }
}
```

**错误响应**

- `403 Forbidden`: 权限不足
- `404 Not Found`: 元数据字段不存在

### 上传展览图片

**POST** `/api/exhibition/upload`

#### 认证要求

- 管理员权限

#### 请求参数

**表单数据 (multipart/form-data)**

| 字段名   | 类型   | 必须 | 描述                 | 验证规则                          |
|---------|--------|------|----------------------|-----------------------------------|
| image   | file   | 是   | 图片文件             | JPG、PNG、GIF、WebP，最大5MB      |
| metadata| object | 否   | 图片元数据           | 可选，根据元数据字段配置          |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "上传图片成功",
  "image": {
    "id": "2",
    "filename": "1765943406726-qy1qb2ove.png",
    "url": "/exhibition/1765943406726-qy1qb2ove.png",
    "size": 204800,
    "metadata": {
      "title": "新上传图片",
      "description": "这是一张新上传的图片"
    },
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

**错误响应**

- `400 Bad Request`: 验证失败
- `403 Forbidden`: 权限不足

#### 示例代码

```javascript
// JavaScript (Fetch API)
const token = localStorage.getItem('token');
const formData = new FormData();
formData.append('image', fileInput.files[0]);
formData.append('title', '新图片');
formData.append('description', '图片描述');

fetch('/api/exhibition/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
})
.then(response => response.json())
.then(data => console.log(data));
```

### 更新图片元数据

**PUT** `/api/exhibition/:id/metadata`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 图片ID               |

#### 请求体

| 字段名   | 类型   | 必须 | 描述                 |
|---------|--------|------|----------------------|
| metadata| object | 是   | 图片元数据           | 可选，根据元数据字段配置          |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "更新元数据成功",
  "image": {
    "id": "1",
    "filename": "1765864563814-lhu30jbwl.png",
    "url": "/exhibition/1765864563814-lhu30jbwl.png",
    "size": 102400,
    "metadata": {
      "title": "更新后的标题",
      "description": "更新后的描述"
    },
    "createdAt": "2023-01-01T00:00:00.000Z"
  }
}
```

**错误响应**

- `403 Forbidden`: 权限不足
- `404 Not Found`: 图片不存在

### 删除展览图片

**DELETE** `/api/exhibition/:id`

#### 认证要求

- 管理员权限

#### 路径参数

| 字段名 | 类型   | 必须 | 描述                 |
|-------|--------|------|----------------------|
| id    | string | 是   | 图片ID               |

#### 响应

**成功 (200 OK)**

```json
{
  "message": "删除图片成功"
}
```

**错误响应**

- `403 Forbidden`: 权限不足
- `404 Not Found`: 图片不存在
