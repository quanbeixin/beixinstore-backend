# 独立业务线部署交付包

本交付包用于在空 MySQL 数据库中初始化一套不含现有业务数据的系统。结构快照包含 85 张基础表；核心 seed 只包含通用字典、角色权限和基础流程配置。

## 明确不包含

用户、部门、需求、项目、Bug、矩阵包、开发者账号、附件、评论、通知日志、飞书绑定、群聊 ID、AI 配置、密码、Token、Cookie、AccessKey 和当前环境连接信息均未导出。

## 前置条件

- MySQL 8.0 或兼容版本
- Node.js 18+
- 已安装后端项目依赖（管理员脚本使用后端的 mysql2、bcryptjs 和 dotenv）
- 一个已创建的空数据库和具备建表、写入权限的数据库账号

## 1. 配置后端

将 `config/backend.env.example` 中需要的变量填写到后端项目的 `.env`。请为新环境单独生成数据库密码、JWT 密钥和所有第三方 Token，禁止复用来源环境密钥。

## 2. 初始化数据库

在当前终端设置连接变量：

```bash
export DB_HOST=your-db-host.example.com
export DB_PORT=your-db-port
export DB_USER=your-db-username
export DB_PASSWORD='your-db-password'
export DB_NAME=your-db-name
```

只安装结构和核心配置：

```bash
./scripts/install-database.sh
```

需要复用来源系统的项目和流程模板时：

```bash
./scripts/install-database.sh --with-templates
```

安装脚本默认拒绝非空数据库。不要在已有业务库中设置 `ALLOW_NON_EMPTY_DATABASE=1`，除非已经人工审查影响。

## 3. 创建首个管理员

从后端项目目录执行本交付包中的脚本，避免在命令历史中传递密码：

```bash
export BOOTSTRAP_ADMIN_USERNAME=admin
export BOOTSTRAP_ADMIN_REAL_NAME='系统管理员'
export BOOTSTRAP_ADMIN_PASSWORD='replace-with-a-strong-password-123'
node deployment-handoff/scripts/create-admin.js --env .env
unset BOOTSTRAP_ADMIN_PASSWORD
```

脚本会创建账号并关联 `SUPER_ADMIN` 角色，不会打印明文密码。

## 4. 前端配置与启动

根据 `config/frontend.env.example` 配置前端构建环境。生产环境建议由 Nginx 将 `/api` 代理到后端服务。

## 5. 接收方验证

本交付包生成时未创建临时数据库，也未执行导入验证。接收方导入后可执行：

```bash
export MYSQL_PWD="$DB_PASSWORD"
mysql --protocol=TCP -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$DB_NAME" < database/verify.sql
unset MYSQL_PWD
```

然后启动后端，检查 `GET /health` 并使用首次管理员登录。

## 文件完整性

```bash
shasum -a 256 -c checksums.sha256
```

详细文件范围和行数见 `MANIFEST.md`。
