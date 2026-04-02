# 仓库协作指南

## 1. 仓库定位

本仓库是一个基于 Flask 的 CTFd 定制项目，核心目标不是只维护一个原版题库平台，而是在 CTFd 主体能力之上扩展动态题型、容器靶机、阿里云实例、攻防环境、FRP 转发、自定义主题与运维部署能力。

在阅读或修改代码时，应优先判断当前需求属于哪一层：

| 层级 | 主要位置 | 作用说明 | 典型实现 |
| --- | --- | --- | --- |
| 应用入口层 | `CTFd/__init__.py` | 创建 Flask App、初始化数据库/缓存/模板/插件、注册蓝图与错误处理器 | `create_app()`、`ThemeLoader`、`CTFdFlask` |
| 页面路由层 | `CTFd/views.py`、`CTFd/auth.py`、`CTFd/challenges.py`、`CTFd/teams.py`、`CTFd/users.py`、`CTFd/scoreboard.py` | 面向用户页面的 Web 路由与页面渲染 | 登录注册、首页、题目页、战队页、用户页、排行榜 |
| 管理后台层 | `CTFd/admin/` | 管理员配置、题目管理、用户与战队管理、导入导出、统计面板 | `admin/__init__.py` 与各子模块 |
| API 层 | `CTFd/api/` | 提供 `/api/v1/*` REST 接口，供前端异步请求与插件对接 | `flask_restplus` 命名空间注册 |
| 数据模型层 | `CTFd/models/__init__.py` | 定义核心 ORM 模型、关系、积分与排名相关属性方法 | `Users`、`Teams`、`Challenges`、`Solves` 等 |
| 通用能力层 | `CTFd/utils/` | 封装配置、鉴权、时间、可见性、上传、积分、初始化、邮件、日志等横切逻辑 | `utils/config`、`utils/scores`、`utils/security` |
| 插件扩展层 | `CTFd/plugins/` | 注册题型、Flag 校验器、自定义动态靶机与比赛环境扩展 | `dynamic_challenges`、`ctfd-owl`、`aliyun-instance`、`ctfd_glowworm` |
| 主题与静态资源层 | `CTFd/themes/` | 用户端与后台模板、样式、资源文件 | `core`、`H1ve-theme`、`admin` |
| 迁移与部署层 | `migrations/`、`single.yml`、`Dockerfile`、`docker-entrypoint.sh`、`frp/` | 数据库迁移、容器部署、服务启动、FRP 配置 | Alembic、Docker Compose、FRP 配置文件 |

---

## 2. 启动链路与初始化顺序

理解 `CTFd/__init__.py` 的初始化顺序非常重要，因为大部分系统行为都在这里接线：

| 顺序 | 实现位置 | 功能 |
| --- | --- | --- |
| 1 | `CTFdFlask` / `CTFdRequest` | 自定义 Flask 实例、Jinja 沙箱环境、缓存会话、请求路径行为 |
| 2 | `app.config.from_object(...)` | 加载 Flask 配置 |
| 3 | `ThemeLoader` | 根据 `ctf_theme` 动态切换主题模板目录，后台模板单独走 `admin/templates` |
| 4 | `create_database()` + `db.init_app()` + `migrations.init_app()` | 创建数据库连接、初始化 SQLAlchemy 与 Alembic |
| 5 | `db.create_all()` 或 `upgrade()` | 根据数据库类型执行建表/迁移 |
| 6 | `ma.init_app()` | 初始化 Marshmallow 序列化能力 |
| 7 | `cache.init_app()` | 初始化缓存 |
| 8 | `ProxyFix` | 支持反向代理部署场景 |
| 9 | `update_check()` 与版本检查 | 检查版本并在需要时执行升级流程 |
| 10 | `init_request_processors()` | 注册 `before_request`、CSRF、跟踪、首次安装检查等请求级逻辑 |
| 11 | `init_template_filters()` / `init_template_globals()` | 注入模板过滤器与模板全局函数 |
| 12 | 注册蓝图 | `views`、`teams`、`users`、`challenges`、`scoreboard`、`auth`、`api`、`events`、`admin` |
| 13 | 注册错误处理器 | 404 / 403 / 500 / 502 |
| 14 | `init_logs()` / `init_events()` / `init_plugins()` | 初始化日志、事件系统、插件系统 |

修改启动流程时，优先检查是否会影响以下能力：数据库迁移、主题切换、CSRF 校验、插件加载、反向代理路径、缓存一致性。

---

## 3. 核心模块说明

### 3.1 用户侧蓝图

| 模块 | 主要职责 | 关键实现 |
| --- | --- | --- |
| `CTFd/views.py` | 提供站点公共页面与系统基础路由 | `/setup` 首次初始化；`/` 与 `/<path:route>` 渲染自定义页面；`/files/*` 控制题目附件下载权限；`/themes/*` 提供主题静态资源 |
| `CTFd/auth.py` | 认证与账号生命周期 | 邮箱验证、密码重置、注册、登录、OAuth 登录/回调、注销 |
| `CTFd/challenges.py` | 题目列表页入口 | 仅负责渲染题目页壳子，具体题目数据依赖前端再请求 API；同时校验比赛时间、邮箱验证、可见性与队伍状态 |
| `CTFd/scoreboard.py` | 排行榜页入口 | 调用 `utils.scores.get_standings()` 获取排名，并使用缓存降低查询压力 |
| `CTFd/teams.py` | 战队模式页面 | 队伍列表、加入队伍、创建队伍、私有队伍页、公开队伍详情页 |
| `CTFd/users.py` | 用户模式页面 | 用户列表、个人主页、公开资料页 |
| `CTFd/errors.py` | 错误页处理 | 404/403/500/502 页面渲染 |
| `CTFd/events/` | 事件流相关蓝图与逻辑 | 与事件通知或事件总线集成相关 |

### 3.2 管理后台模块

`CTFd/admin/__init__.py` 负责注册后台总蓝图，并导入各后台子模块。后台的职责不是单一“配置页面”，而是整个运营控制面。

| 模块 | 功能重点 | 常见修改场景 |
| --- | --- | --- |
| `CTFd/admin/__init__.py` | 后台首页跳转、插件配置页、导入导出、CSV 导出、系统配置、全站重置 | 增加后台总入口、插件配置项、全局管理功能 |
| `CTFd/admin/challenges.py` | 题目管理、题型相关后台逻辑 | 新增题目字段、修改题目编辑流程 |
| `CTFd/admin/users.py` | 用户管理 | 封禁、隐藏、资料管理 |
| `CTFd/admin/teams.py` | 队伍管理 | 队伍状态、成员归属、封禁 |
| `CTFd/admin/submissions.py` | 提交记录管理 | 查看解题/错误提交记录 |
| `CTFd/admin/scoreboard.py` | 排行榜后台展示 | 后台查看冻结前后状态、审计排名 |
| `CTFd/admin/statistics.py` | 统计视图 | 总览站点运营数据 |
| `CTFd/admin/pages.py` | 自定义页面管理 | 首页、公告页、静态内容页维护 |
| `CTFd/admin/notifications.py` | 通知管理 | 站内通知发布与维护 |

---

## 4. API 结构

`CTFd/api/__init__.py` 将所有 v1 接口挂载到 `/api/v1`。该层通常承担前端异步请求、插件读取/写入题目数据、排行榜数据拉取等职责。

| 位置 | 作用 |
| --- | --- |
| `CTFd/api/__init__.py` | 创建 `api` 蓝图并注册命名空间 |
| `CTFd/api/v1/challenges.py` | 题目列表、题目详情、题目提交等接口 |
| `CTFd/api/v1/scoreboard.py` | 排行榜数据接口 |
| `CTFd/api/v1/users.py` / `teams.py` | 用户/队伍信息接口 |
| `CTFd/api/v1/submissions.py` | 提交记录接口 |
| `CTFd/api/v1/files.py` | 文件相关接口 |
| `CTFd/api/v1/config.py` | 配置读取接口 |
| `CTFd/api/v1/notifications.py` | 通知接口 |
| `CTFd/api/v1/pages.py` | 页面内容接口 |
| `CTFd/api/v1/statistics/` | 统计接口 |

如果一个需求是“页面展示错了”，先区分问题在模板层还是 API 数据层；很多用户页实际上只是壳，真正数据来自 `/api/v1/*`。

---

## 5. 数据模型与核心业务对象

核心数据模型集中在 `CTFd/models/__init__.py`，既包含表结构，也包含很多业务方法，不只是纯 ORM 定义。

| 模型 | 作用 | 关键实现细节 |
| --- | --- | --- |
| `Users` | 普通用户实体 | 密码写入时自动哈希；包含 `score`、`place`、`get_solves()`、`get_awards()` 等业务能力 |
| `Admins` | 管理员实体 | 继承 `Users`，使用多态区分 `type="admin"` |
| `Teams` | 战队实体 | 维护成员关系、队长、团队积分与团队排名 |
| `Challenges` | 题目基类 | 题目名称、描述、分值、分类、状态、题型、多态扩展入口 |
| `Hints` | 提示 | 题目提示内容、成本、前置条件 |
| `Flags` | Flag 校验对象 | 不同 `type` 对应不同 Flag 比对策略 |
| `Files` | 文件基类 | 统一存储资源位置；再细分题目文件与页面文件 |
| `ChallengeFiles` | 题目附件 | 与题目绑定，下载时受比赛时间/权限控制 |
| `PageFiles` | 页面资源 | 与自定义页面绑定 |
| `Solves` | 正确提交记录 | 排名、积分、解题统计的核心来源 |
| `Fails` | 错误提交记录 | 用于错误次数统计与审计 |
| `Awards` | 奖励分 | 可在普通题目积分之外附加分数 |
| `Tags` | 题目标签 | 分类检索与界面展示 |
| `Pages` | 自定义页面 | 首页、公告、静态内容页来源 |
| `Notifications` | 站内通知 | 展示给用户或队伍的消息 |
| `Tracking` | 访问跟踪 | 在 `before_request` 中记录用户访问情况 |
| `Configs` | 配置表 | 数据库存储的运行配置，由 `utils.get_config()` 读取 |

重要认知：

| 主题 | 说明 |
| --- | --- |
| 计分逻辑不只在路由层 | 用户/战队模型本身也提供 `get_score()`、`get_place()`，修改积分逻辑时必须同步评估 `utils.scores` 与模型方法 |
| 用户模式与战队模式并存 | `account_id`、排名与提交统计经常依赖当前 `user_mode` |
| 冻榜影响广泛 | `freeze` 配置会影响用户页、战队页、排行榜、模型内聚合方法 |

---

## 6. `utils` 通用能力层

`CTFd/utils/` 是这个项目最重要的横切层。涉及权限、配置、缓存、时间、上传、模板注入时，优先在这里找，而不是直接在路由里硬写。

| 目录/文件 | 功能 | 实现重点 |
| --- | --- | --- |
| `CTFd/utils/__init__.py` | 配置读写与 Markdown 能力 | `get_config()` 带缓存；`set_config()` 写库并清缓存 |
| `CTFd/utils/config/__init__.py` | 配置派生逻辑 | 用户模式、主题名、比赛名、邮件能力、是否完成初始化 |
| `CTFd/utils/config/pages.py` | 页面读取逻辑 | 自定义页面获取 |
| `CTFd/utils/config/visibility.py` | 页面/题目/分数可见性 | 控制注册页、题目页、排行榜、账户页是否开放 |
| `CTFd/utils/initialization/__init__.py` | 应用初始化与请求处理链 | 模板全局、日志初始化、事件初始化、CSRF、访问跟踪、安装检查 |
| `CTFd/utils/security/auth.py` | Session 登录态 | `login_user()` / `logout_user()` |
| `CTFd/utils/security/csrf.py` | CSRF nonce | 所有写请求校验依赖这里 |
| `CTFd/utils/security/signing.py` | 签名与反序列化 | 邮件验证、重置密码、下载 token 等场景使用 |
| `CTFd/utils/security/passwords.py` | 密码相关安全策略 | 密码长度、复杂度等逻辑可能在此扩展 |
| `CTFd/utils/scores/__init__.py` | 排名与积分聚合 | 通过 `Solves + Awards` 联合计算排名，支持冻结榜 |
| `CTFd/utils/uploads/__init__.py` | 文件上传/删除入口 | 根据 `UPLOAD_PROVIDER` 选择本地或 S3 上传器 |
| `CTFd/utils/uploads/uploaders.py` | 上传器实现 | `FilesystemUploader` 与 `S3Uploader` |
| `CTFd/utils/decorators/` | 各类路由装饰器 | 管理员校验、登录校验、频率限制、比赛时间限制、队伍模式限制 |
| `CTFd/utils/email/` | 邮件发送适配 | SMTP / Mailgun |
| `CTFd/utils/modes/` | 用户模式与战队模式抽象 | 决定积分主体和账户 URL 生成方式 |
| `CTFd/utils/user/` | 当前用户、当前队伍、IP 等上下文 | 页面权限和提交流程广泛依赖 |
| `CTFd/utils/events/` | 事件管理器 | Redis / 本地事件实现切换 |
| `CTFd/utils/logging/` | 业务日志输出 | 登录、注册、提交等日志 |
| `CTFd/utils/migrations/` | 迁移辅助 | 创建数据库、版本标记等 |
| `CTFd/utils/validators/` | 表单与输入校验 | 邮箱、安全 URL 等 |
| `CTFd/utils/dates/` | 时间相关工具 | 比赛开始/结束/暂停/冻结判断 |

---

## 7. 插件系统与自定义扩展

插件通过 `CTFd/plugins/__init__.py` 的 `init_plugins(app)` 自动扫描并调用每个插件的 `load(app)`。这意味着：

1. 只要目录在 `CTFd/plugins/` 下且满足插件结构，就会被自动加载。
2. 插件可以注册静态资源、蓝图、菜单、题型、Flag 类型。
3. 插件问题经常影响启动流程，因为 `create_app()` 最后会统一加载插件。

### 7.1 基础插件

| 插件 | 作用 | 关键实现 |
| --- | --- | --- |
| `CTFd/plugins/challenges/` | 标准题型插件 | 定义 `BaseChallenge` 与 `CTFdStandardChallenge`；封装题目创建、读取、更新、删除、判题、正确/错误提交流程 |
| `CTFd/plugins/flags/` | Flag 比对插件 | 提供 `static` 与 `regex` 两类 Flag 校验器 |
| `CTFd/plugins/dynamic_challenges/` | 动态分值题型 | 根据解题人数衰减分数，核心是 `DynamicChallenge` 模型与 `DynamicValueChallenge` 题型类 |

### 7.2 仓库定制插件

| 插件 | 主要功能 | 关键实现特征 |
| --- | --- | --- |
| `CTFd/plugins/ctfd-owl/` | 基于容器/FRP 的动态靶机题型 | 注册 `dynamic_check_docker` 题型；提供管理员配置、容器列表、实例创建/销毁/续期；依赖 `DBUtils`、`ControlUtil`、`FrpUtils` |
| `CTFd/plugins/aliyun-instance/` | 基于阿里云 ECS 的实例型题目 | 为用户分配云实例；包含实例创建、销毁、续期、自动清理与 FRP 更新等逻辑 |
| `CTFd/plugins/ctfd_glowworm/` | 攻防赛/轮转环境类扩展 | 管理环境初始化、容器信息、攻击记录、Flag 更新、定时任务、环境编排 |
| `CTFd/plugins/ctfd-matrix-scoreboard/` | 矩阵式排行榜显示 | 提供额外的排行榜展示样式 |

### 7.3 插件内常见实现分层

自定义插件通常不是单文件实现，而是按职责拆分：

| 文件类型 | 常见职责 |
| --- | --- |
| `__init__.py` | 插件注册入口、蓝图注册、路由绑定 |
| `models.py` | 插件私有表结构和题型模型 |
| `db_utils.py` | 插件配置和数据库读写封装 |
| `control_utils.py` | 容器/云实例/环境控制逻辑 |
| `docker_utils.py` / `ecs_utils.py` | 外部资源编排能力 |
| `frp_utils.py` | FRP 映射或代理规则更新 |
| `extensions.py` | 模式判断或插件级工具函数 |
| `templates/` | 插件后台和用户页面模板 |
| `assets/` | JS/CSS/前端静态资源 |

修改插件时要优先判断变更属于哪一层：题型规则、资源调度、配置存储、页面展示、还是后台运维控制。

---

## 8. 主题与前端结构

| 目录 | 作用 |
| --- | --- |
| `CTFd/themes/core/` | 原生主题基础实现 |
| `CTFd/themes/H1ve-theme/` | 当前项目默认主题；`views.setup()` 会将 `ctf_theme` 默认设置为 `H1ve-theme` |
| `CTFd/themes/admin/` | 后台模板与静态资源 |

补充说明：

| 主题机制 | 说明 |
| --- | --- |
| 模板选择 | `ThemeLoader` 会根据数据库配置 `ctf_theme` 从对应主题目录加载模板 |
| 后台模板例外 | 以 `admin/` 开头的模板请求不会走普通主题，而是直接映射到后台模板目录 |
| 自定义首页 | 首次安装时，`views.setup()` 会写入一份默认 `index` 页面 HTML 到 `Pages` 表 |

涉及前端问题时，先判断内容来自哪里：

| 现象 | 优先排查位置 |
| --- | --- |
| 首页/静态页文案不对 | `Pages` 数据、`views.static_html()`、主题模板 |
| 题目页框架正常但数据不对 | `/api/v1/challenges` 相关接口与前端脚本 |
| 后台管理页面异常 | `CTFd/admin/*` + `themes/admin/` |
| 插件页面异常 | 对应插件的 `templates/` 与 `assets/` |

---

## 9. 迁移、部署与运行环境

| 位置 | 功能 |
| --- | --- |
| `migrations/` | Alembic 迁移脚本 |
| `manage.py` | 管理命令入口 |
| `Dockerfile` / `Dockerfile_Basic` | 镜像构建 |
| `single.yml` / `single-nginx.yml` | 容器编排，通常包含 CTFd、MariaDB、Redis、FRP 等组件 |
| `docker-entrypoint.sh` | 容器启动前后的初始化逻辑 |
| `frp/` | FRP 客户端/服务端配置与镜像文件 |
| `nginx/` | Nginx 配置 |
| `serve.py` / `wsgi.py` | 应用启动入口 |

对部署层的改动尤其要关注以下风险：

| 风险点 | 说明 |
| --- | --- |
| 插件依赖外部服务 | `ctfd-owl`、`aliyun-instance`、`ctfd_glowworm` 可能依赖 Docker、云 API、FRP、定时任务 |
| 路径/代理问题 | `APPLICATION_ROOT`、`REVERSE_PROXY`、`ProxyFix`、FRP/Nginx 配置会共同影响访问路径 |
| 数据库迁移 | 新增字段或模型时，不能只改 ORM，不补迁移会导致运行环境不一致 |

---

## 10. 开发与验证命令

| 命令 | 作用 |
| --- | --- |
| `pip install -r development.txt` | 安装开发依赖 |
| `make serve` | 启动本地 Flask 开发服务器，默认 `127.0.0.1:4000` |
| `python manage.py db upgrade` | 执行数据库迁移 |
| `make lint` | 运行 `flake8`、`black --check`、`prettier --check` |
| `make test` | 运行 `pytest --cov=CTFd --disable-warnings -n auto` 与 `bandit` |
| `docker compose -f single.yml up --build` | 启动完整本地栈 |
| `npm --prefix docs run docs:dev` | 启动文档站点开发环境 |

---

## 11. 修改代码时的推荐策略

| 场景 | 推荐切入点 |
| --- | --- |
| 登录、注册、邮箱验证问题 | `CTFd/auth.py` + `utils/security` + `utils/email` |
| 题目显示、提交、积分异常 | `CTFd/api/v1/challenges.py`、`plugins/challenges/`、`plugins/dynamic_challenges/`、`models`、`utils/scores` |
| 排行榜错误 | `CTFd/scoreboard.py`、`utils/scores/__init__.py`、`Users/Teams.get_score()` |
| 页面可见性不符合预期 | `utils/config/visibility.py`、对应装饰器 |
| 文件下载权限问题 | `CTFd/views.py` 的 `/files/*` 路由 + `utils/uploads` |
| 队伍相关问题 | `CTFd/teams.py` + `Teams` 模型 + `utils/modes` |
| 用户资料相关问题 | `CTFd/users.py` + `Users` 模型 |
| 后台配置未生效 | `CTFd/admin/__init__.py`、`utils.get_config()`、缓存清理逻辑 |
| 插件页面或实例调度问题 | 对应插件的 `__init__.py`、`db_utils.py`、`control_utils.py` |

---

## 12. 编码规范

| 规则 | 说明 |
| --- | --- |
| Python 风格 | 使用兼容 Black 的 4 空格缩进 |
| 命名规范 | 模块/函数/变量使用 `snake_case`；类使用 `PascalCase`；常量使用 `UPPER_SNAKE_CASE` |
| 入口模式 | 遵循现有 app-factory、蓝图注册、插件 `load(app)` 模式，不新增随意入口 |
| 主题修改 | 尽量限制在选定主题目录内，避免把主题逻辑硬编码到后端 |
| 插件扩展 | 能复用现有插件注册机制时，不直接在核心代码里写死插件逻辑 |

---

## 13. 测试要求

| 类型 | 要求 |
| --- | --- |
| 回归测试 | 对认证、积分、模型、迁移、插件控制流的修改，优先补回归测试 |
| 测试位置 | 新测试放在顶层 `tests/`，文件名使用 `test_*.py` |
| 测试方式 | 优先使用聚焦、可复现的数据库测试；仅靠手动点后台页面不够 |
| 提交前验证 | 理想情况下运行 `make test`；若未运行，需明确说明未验证部分 |

---

## 14. 提交与 PR 约定

| 项目 | 约定 |
| --- | --- |
| Commit 风格 | 使用简短祈使句，可加作用域，例如 `plugins: fix frp port allocation` |
| 变更颗粒度 | 每次提交尽量单一职责，不把主题、模型、部署混在一个提交里 |
| PR 内容 | 说明行为变化、配置/迁移影响、相关 issue、界面截图 |
| 特别标注 | 涉及 `single.yml`、`frp/*.ini`、密钥处理、数据库结构变更时必须明确说明 |

---

## 15. 安全与配置注意事项

| 项目 | 要求 |
| --- | --- |
| 禁止提交 | `.ctfd_secret_key`、数据库凭据、FRP 凭据、上传文件、日志、`.data/` 运行时状态 |
| 配置优先级 | 本地覆盖优先使用环境变量，例如 `DATABASE_URL`、`REDIS_URL`、`SECRET_KEY` |
| 高风险区域 | `docker-entrypoint.sh`、插件中的实例控制逻辑、FRP 配置、上传路径、签名与认证逻辑 |

如无充分必要，不要直接修改以下内容：

| 路径 | 原因 |
| --- | --- |
| `docs/node_modules/` | 第三方依赖目录，不应手改 |
| `CTFd/uploads/`、`CTFd/logs/` | 运行期产物 |
| `.data/` 或其他运行态目录 | 容易污染仓库状态 |

---

## 16. 给后续协作者的工作建议

1. 先定位需求属于核心层、插件层、主题层还是部署层，再决定改动入口。
2. 涉及积分、题型、用户模式、冻榜时，不要只改一个函数，务必检查模型方法、API 返回和页面展示是否一致。
3. 涉及插件实例调度时，优先阅读对应插件的 `__init__.py`、`models.py`、`db_utils.py`、`control_utils.py`。
4. 涉及首页或静态页面时，先确认内容来自数据库中的 `Pages`，不是模板硬编码。
5. 涉及“配置修改未生效”时，优先排查 `get_config()` 缓存、后台保存逻辑与插件私有配置表。
